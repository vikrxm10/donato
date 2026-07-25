import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { action, donationId, amount, bankDetails } = await req.json();

    // ACTION 1: ADMIN RELEASES ESCROW FUNDS TO BENEFICIARY/NGO WALLET
    if (action === "RELEASE_ESCROW") {
      if (user.role !== "ADMIN") {
        return NextResponse.json({ error: "Admins only" }, { status: 403 });
      }

      if (!donationId) {
        return NextResponse.json({ error: "Missing donationId" }, { status: 400 });
      }

      const donation = await prisma.donation.findUnique({
        where: { id: donationId },
        include: {
          donationRequest: {
            include: {
              beneficiary: { include: { user: true } },
              ngo: { include: { user: true } },
            },
          },
        },
      });

      if (!donation) {
        return NextResponse.json({ error: "Donation record not found" }, { status: 404 });
      }

      if (donation.trackingStatus === "Transferred" || donation.trackingStatus === "Utilized" || donation.trackingStatus === "Completed") {
        return NextResponse.json({ error: "Funds already released for this donation" }, { status: 400 });
      }

      // Identify target user ID (the beneficiary user or NGO user)
      const targetUserId = donation.donationRequest.ngo
        ? donation.donationRequest.ngo.user.id
        : donation.donationRequest.beneficiary.user.id;

      // Platform fee calculations
      const feePercent = 2.0; // 2%
      const grossAmount = donation.amount;
      const feeAmount = (grossAmount * feePercent) / 100;
      const netAmount = grossAmount - feeAmount;

      const adminUser = await prisma.user.findFirst({ where: { role: "ADMIN" } });
      if (!adminUser) {
        return NextResponse.json({ error: "Platform admin wallet not found" }, { status: 500 });
      }

      await prisma.$transaction(async (tx) => {
        // 1. Update Donation tracking status
        await tx.donation.update({
          where: { id: donationId },
          data: { trackingStatus: "Transferred" },
        });

        // 2. Debit Escrow Wallet (Deduct gross amount)
        await tx.wallet.updateMany({
          where: { ownerId: adminUser.id, ownerType: "ESCROW" },
          data: {
            balance: { decrement: grossAmount },
            totalTransferred: { increment: grossAmount },
          },
        });

        const escrowWallet = await tx.wallet.findFirst({
          where: { ownerId: adminUser.id, ownerType: "ESCROW" },
        });

        if (escrowWallet) {
          await tx.walletTransaction.create({
            data: {
              walletId: escrowWallet.id,
              type: "DEBIT",
              amount: grossAmount,
              description: `Released escrow hold for donation ID ${donationId}`,
              referenceId: donationId,
              status: "COMPLETED",
            },
          });
        }

        // 3. Credit target User's Wallet (Add net amount)
        await tx.wallet.update({
          where: { ownerId: targetUserId },
          data: {
            balance: { increment: netAmount },
            totalReceived: { increment: netAmount },
          },
        });

        const targetWallet = await tx.wallet.findUnique({
          where: { ownerId: targetUserId },
        });

        if (targetWallet) {
          await tx.walletTransaction.create({
            data: {
              walletId: targetWallet.id,
              type: "CREDIT",
              amount: netAmount,
              description: `Received payout for donation request "${donation.donationRequest.title}"`,
              referenceId: donationId,
              status: "COMPLETED",
            },
          });
        }
      });

      // Log audit trail
      await prisma.auditLog.create({
        data: {
          userId: user.userId,
          action: "ESCROW_FUNDS_RELEASED",
          details: `Released ₹${netAmount} (Net of ₹${feeAmount} fee) to User ID ${targetUserId} for Donation ID ${donationId}`,
        },
      });

      return NextResponse.json({
        message: "Escrow funds successfully transferred to beneficiary wallet",
      });
    }

    // ACTION 2: BENEFICIARY/NGO WITHDRAWS WALLET BALANCE TO BANK
    if (action === "WITHDRAW_TO_BANK") {
      if (user.role !== "NGO" && user.role !== "BENEFICIARY") {
        return NextResponse.json({ error: "NGOs and Beneficiaries only" }, { status: 403 });
      }

      if (!amount || !bankDetails) {
        return NextResponse.json({ error: "Missing amount or bankDetails" }, { status: 400 });
      }

      const withdrawAmount = parseFloat(amount);
      if (withdrawAmount <= 0) {
        return NextResponse.json({ error: "Withdraw amount must be positive" }, { status: 400 });
      }

      const wallet = await prisma.wallet.findUnique({
        where: { ownerId: user.userId },
      });

      if (!wallet || wallet.balance < withdrawAmount) {
        return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
      }

      // Execute withdrawal transaction
      await prisma.$transaction(async (tx) => {
        await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: { decrement: withdrawAmount },
            totalTransferred: { increment: withdrawAmount },
          },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: "DEBIT",
            amount: withdrawAmount,
            description: `Transferred funds to bank account: ${bankDetails}`,
            status: "COMPLETED",
          },
        });
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.userId,
          action: "BANK_WITHDRAWAL",
          details: `Withdrew ₹${withdrawAmount} to bank: ${bankDetails}`,
        },
      });

      return NextResponse.json({
        message: "Withdrawal request processed. Funds transferred to your bank account.",
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Wallet transfer error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
