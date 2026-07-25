import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const donation = await prisma.donation.findUnique({
      where: { id },
      include: {
        donationRequest: {
          include: {
            category: true,
            beneficiary: { include: { user: true } },
            ngo: { include: { user: true } },
          },
        },
        donor: true,
      },
    });

    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    return NextResponse.json(donation);
  } catch (error: any) {
    console.error("Get donation detail error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
