import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hashPassword, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, name, role, registrationNumber, type } = await req.json();

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    
    // Create user and role profile inside a transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          role,
          status: role === "DONOR" ? "VERIFIED" : "PENDING", // NGO/Beneficiaries need admin check
        },
      });

      // Create base wallet
      await tx.wallet.create({
        data: {
          ownerId: newUser.id,
          ownerType: role,
          balance: 0.0,
        },
      });

      // Role specific tables
      if (role === "NGO") {
        await tx.ngo.create({
          data: {
            userId: newUser.id,
            registrationNumber: registrationNumber || `NGO-TEMP-${Date.now()}`,
            trustScore: 70.0,
            status: "PENDING",
          },
        });
      } else if (role === "BENEFICIARY") {
        await tx.beneficiary.create({
          data: {
            userId: newUser.id,
            type: type || "INDIVIDUAL",
            status: "PENDING",
            trustScore: 70.0,
          },
        });
      }

      return newUser;
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      message: "Registration successful",
      user: { id: user.id, email: user.email, role: user.role, name: user.name, status: user.status },
    });

    // Set cookie
    response.headers.set(
      "Set-Cookie",
      `donato-session-token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
    );

    return response;
  } catch (error: any) {
    console.error("Register error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
