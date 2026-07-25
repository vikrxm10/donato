import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || user.role !== "NGO") {
      return NextResponse.json({ error: "Unauthorized role access" }, { status: 403 });
    }

    const { registrationNumber, website, address, missionStatement, description, verificationDocumentUrl } = await req.json();

    const ngo = await prisma.ngo.findUnique({
      where: { userId: user.userId },
    });

    if (!ngo) {
      return NextResponse.json({ error: "NGO profile not found" }, { status: 404 });
    }

    const updatedNgo = await prisma.ngo.update({
      where: { id: ngo.id },
      data: {
        registrationNumber: registrationNumber || ngo.registrationNumber,
        website: website || ngo.website,
        address: address || ngo.address,
        missionStatement: missionStatement || ngo.missionStatement,
        description: description || ngo.description,
        verificationDocumentUrl: verificationDocumentUrl || ngo.verificationDocumentUrl,
        status: "PENDING", // Enters review state again
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: user.userId,
        action: "NGO_DOCUMENTS_UPLOADED",
        details: `NGO "${user.name}" uploaded registration documents for verification.`,
      },
    });

    return NextResponse.json({
      message: "Verification request submitted successfully. Our team will review it.",
      ngo: updatedNgo,
    });
  } catch (error: any) {
    console.error("NGO verify error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
