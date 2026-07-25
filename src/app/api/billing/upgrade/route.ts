import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || user.role !== "NGO") {
      return NextResponse.json({ error: "Unauthorized access. NGOs only." }, { status: 403 });
    }

    const { planId, billingCycle } = await req.json(); // billingCycle = 'monthly' | 'yearly'

    if (!planId) {
      return NextResponse.json({ error: "Plan ID is required" }, { status: 400 });
    }

    const ngo = await prisma.ngo.findUnique({
      where: { userId: user.userId },
    });

    if (!ngo) {
      return NextResponse.json({ error: "NGO profile not found" }, { status: 404 });
    }

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json({ error: "Subscription plan not found" }, { status: 404 });
    }

    const amount = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
    const durationDays = billingCycle === "yearly" ? 365 : 30;

    // Run transaction to upgrade plan
    const result = await prisma.$transaction(async (tx) => {
      // Deactivate old subscriptions
      await tx.ngoSubscription.updateMany({
        where: { ngoId: ngo.id, subscriptionStatus: "ACTIVE" },
        data: { subscriptionStatus: "CANCELLED" },
      });

      // Create new subscription
      const sub = await tx.ngoSubscription.create({
        data: {
          ngoId: ngo.id,
          planId: plan.id,
          startDate: new Date(),
          endDate: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
          autoRenew: true,
          paymentStatus: amount > 0 ? "COMPLETED" : "PENDING",
          subscriptionStatus: "ACTIVE",
        },
      });

      // Create PlatformRevenue record if price > 0
      if (amount > 0) {
        await tx.platformRevenue.create({
          data: {
            revenueType: "SUBSCRIPTION",
            amount: amount,
            subscriptionId: sub.id,
          },
        });

        // Debit NGO wallet (simulate payment charge)
        const ngoWallet = await tx.wallet.findUnique({
          where: { ownerId: user.userId },
        });

        if (ngoWallet) {
          await tx.wallet.update({
            where: { id: ngoWallet.id },
            data: {
              balance: { decrement: amount },
              totalTransferred: { increment: amount },
            },
          });

          await tx.walletTransaction.create({
            data: {
              walletId: ngoWallet.id,
              type: "DEBIT",
              amount: amount,
              description: `Paid for ${plan.name} (${billingCycle} renewal)`,
              referenceId: sub.id,
              status: "COMPLETED",
            },
          });
        }
      }

      return sub;
    });

    // Log audit log
    await prisma.auditLog.create({
      data: {
        userId: user.userId,
        action: "SUBSCRIPTION_UPGRADED",
        details: `NGO upgraded to subscription plan "${plan.name}" (Amount: ₹${amount})`,
      },
    });

    return NextResponse.json({
      message: `Successfully upgraded to ${plan.name}`,
      subscription: result,
    });
  } catch (error: any) {
    console.error("Billing upgrade error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
