import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    const { campaignId, amount, isAnonymous, paymentGateway, serviceFeePercent } = await req.json();

    if (!campaignId || !amount) {
      return NextResponse.json({ error: "Missing campaignId or amount" }, { status: 400 });
    }

    const parsedAmount = parseFloat(amount);
    if (parsedAmount <= 0) {
      return NextResponse.json({ error: "Amount must be greater than zero" }, { status: 400 });
    }

    const campaign = await prisma.donationRequest.findUnique({
      where: { id: campaignId },
      include: { category: true, beneficiary: true },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // Determine platform fee percent (default 2% if not supplied)
    const feePercent = serviceFeePercent !== undefined ? parseFloat(serviceFeePercent) : 2.0;
    const platformFee = (parsedAmount * feePercent) / 100;
    const netBeneficiaryAmount = parsedAmount - platformFee;

    // Run transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Donation Record
      const donation = await tx.donation.create({
        data: {
          donationRequestId: campaignId,
          donorId: user ? user.userId : null,
          amount: parsedAmount,
          paymentStatus: "COMPLETED",
          paymentGateway: paymentGateway || "STRIPE",
          gatewayPaymentId: `pay_mock_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          isAnonymous: !!isAnonymous,
          trackingStatus: "Donation Received",
          receiptUrl: `/documents/receipts/receipt_${Date.now()}.pdf`,
          taxCertificateUrl: `/documents/certificates/tax_80g_${Date.now()}.pdf`,
        },
      });

      // 2. Log Platform Revenue (if fee > 0)
      if (platformFee > 0) {
        await tx.platformRevenue.create({
          data: {
            revenueType: "PLATFORM_FEE",
            amount: platformFee,
            donationId: donation.id,
          },
        });
      }

      // 3. Update Campaign Raised Amount
      await tx.donationRequest.update({
        where: { id: campaignId },
        data: {
          raisedAmount: { increment: parsedAmount },
          status: campaign.raisedAmount + parsedAmount >= campaign.targetAmount ? "COMPLETED" : "APPROVED",
        },
      });

      // 4. Update Wallets: Credit Escrow Wallet
      // Find admin user to identify escrow wallet
      const adminUser = await tx.user.findFirst({ where: { role: "ADMIN" } });
      if (adminUser) {
        // Increment escrow balance
        await tx.wallet.updateMany({
          where: { ownerId: adminUser.id, ownerType: "ESCROW" },
          data: {
            balance: { increment: parsedAmount },
            totalReceived: { increment: parsedAmount },
          },
        });

        // Get admin escrow wallet to record transaction
        const escrowWallet = await tx.wallet.findFirst({
          where: { ownerId: adminUser.id, ownerType: "ESCROW" },
        });

        if (escrowWallet) {
          await tx.walletTransaction.create({
            data: {
              walletId: escrowWallet.id,
              type: "CREDIT",
              amount: parsedAmount,
              description: `Escrow hold for donation to campaign "${campaign.title}"`,
              referenceId: donation.id,
              status: "COMPLETED",
            },
          });
        }
      }

      // 5. Gamification Badges check (only if registered donor)
      if (user && user.role === "DONOR") {
        const donorUser = await tx.user.findUnique({
          where: { id: user.userId },
          include: { badges: true },
        });

        if (donorUser) {
          const earnedBadgeNames = donorUser.badges.map((b) => b.name);
          const connectBadges: { id: string }[] = [];

          // Badge 1: First Giver
          if (!earnedBadgeNames.includes("First Giver")) {
            const b = await tx.badge.findUnique({ where: { name: "First Giver" } });
            if (b) connectBadges.push({ id: b.id });
          }

          // Badge 2: Healthcare Champion
          if (campaign.category.slug === "medical" && parsedAmount >= 5000 && !earnedBadgeNames.includes("Healthcare Champion")) {
            const b = await tx.badge.findUnique({ where: { name: "Healthcare Champion" } });
            if (b) connectBadges.push({ id: b.id });
          }

          // Badge 3: Philanthropist Elite (check cumulative donations)
          const allDonations = await tx.donation.findMany({
            where: { donorId: user.userId, paymentStatus: "COMPLETED" },
            select: { amount: true },
          });
          const totalSpent = allDonations.reduce((sum, d) => sum + d.amount, 0) + parsedAmount;
          if (totalSpent >= 25000 && !earnedBadgeNames.includes("Philanthropist Elite")) {
            const b = await tx.badge.findUnique({ where: { name: "Philanthropist Elite" } });
            if (b) connectBadges.push({ id: b.id });
          }

          if (connectBadges.length > 0) {
            await tx.user.update({
              where: { id: user.userId },
              data: {
                badges: { connect: connectBadges },
              },
            });

            // Log notification for each badge earned
            for (const badge of connectBadges) {
              const b = await tx.badge.findUnique({ where: { id: badge.id } });
              if (b) {
                await tx.notification.create({
                  data: {
                    userId: user.userId,
                    title: "🏆 New Badge Earned!",
                    message: `Congratulations! You unlocked the "${b.name}" badge.`,
                    type: "SYSTEM",
                  },
                });
              }
            }
          }
        }
      }

      // 6. Create audit logs
      await tx.auditLog.create({
        data: {
          userId: user ? user.userId : null,
          action: "DONATION_COMPLETED",
          details: `Donation of ₹${parsedAmount} received for Campaign ID ${campaignId}. Platform fee: ₹${platformFee}. Beneficiary net: ₹${netBeneficiaryAmount}.`,
        },
      });

      return { donation, platformFee, netBeneficiaryAmount };
    });

    return NextResponse.json({
      message: "Donation processed successfully",
      donation: result.donation,
      fee: result.platformFee,
      netAmount: result.netBeneficiaryAmount,
    });
  } catch (error: any) {
    console.error("Post donation error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
