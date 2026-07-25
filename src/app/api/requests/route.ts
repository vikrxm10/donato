import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { AIService } from "@/lib/ai-service";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const categorySlug = searchParams.get("category") || "";
    const location = searchParams.get("location") || "";
    const status = searchParams.get("status") || "APPROVED";
    const recommendedFor = searchParams.get("recommendedFor") || "";

    // 1. Smart Cause Recommendations (Zustand/Query trigger)
    if (recommendedFor) {
      const recommendations = await AIService.getSmartRecommendations(recommendedFor);
      return NextResponse.json(recommendations);
    }

    // 2. Parse natural language searches if present (e.g. "urgent medical Delhi")
    let searchString = search;
    let nlpCategory = categorySlug;
    let nlpLocation = location;
    let nlpUrgent = false;

    if (search.length > 3) {
      const nlp = AIService.parseNaturalLanguageSearch(search);
      searchString = nlp.searchString;
      if (nlp.filters.categorySlug) nlpCategory = nlp.filters.categorySlug;
      if (nlp.filters.location) nlpLocation = nlp.filters.location;
      if (nlp.filters.isUrgent) nlpUrgent = nlp.filters.isUrgent;
    }

    // 3. Build Prisma Query
    const queryConditions: any = {
      deletedAt: null,
      status: status,
    };

    if (nlpCategory) {
      queryConditions.category = { slug: nlpCategory };
    }
    if (nlpLocation) {
      queryConditions.location = { contains: nlpLocation, mode: "insensitive" };
    }
    if (searchString) {
      queryConditions.OR = [
        { title: { contains: searchString, mode: "insensitive" } },
        { description: { contains: searchString, mode: "insensitive" } },
      ];
    }

    const campaigns = await prisma.donationRequest.findMany({
      where: queryConditions,
      include: {
        category: true,
        beneficiary: { include: { user: true } },
        ngo: { include: { user: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(campaigns);
  } catch (error: any) {
    console.error("GET campaigns error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || (user.role !== "BENEFICIARY" && user.role !== "NGO" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized role access" }, { status: 403 });
    }

    const { title, description, categoryId, targetAmount, location, images, proofDocuments } = await req.json();

    if (!title || !description || !categoryId || !targetAmount) {
      return NextResponse.json({ error: "Missing required details" }, { status: 400 });
    }

    // Get role profiles
    let beneficiaryId = "";
    let ngoId: string | null = null;

    if (user.role === "BENEFICIARY") {
      const ben = await prisma.beneficiary.findUnique({ where: { userId: user.userId } });
      if (!ben) return NextResponse.json({ error: "Beneficiary profile not found" }, { status: 400 });
      beneficiaryId = ben.id;
    } else if (user.role === "NGO") {
      const ngo = await prisma.ngo.findUnique({ where: { userId: user.userId } });
      if (!ngo) return NextResponse.json({ error: "NGO profile not found" }, { status: 400 });
      ngoId = ngo.id;
      // For NGOs, they act as beneficiary too in terms of relationship
      // Find or create beneficiary mapping for the NGO user
      let ben = await prisma.beneficiary.findUnique({ where: { userId: user.userId } });
      if (!ben) {
        ben = await prisma.beneficiary.create({
          data: {
            userId: user.userId,
            type: "INSTITUTION",
            status: "VERIFIED",
          },
        });
      }
      beneficiaryId = ben.id;
    } else if (user.role === "ADMIN") {
      // Find any default beneficiary
      const ben = await prisma.beneficiary.findFirst();
      if (!ben) return NextResponse.json({ error: "No beneficiaries found to assign" }, { status: 400 });
      beneficiaryId = ben.id;
    }

    // 4. Run AI Fraud Detection
    const fraudEvaluation = await AIService.evaluateFraudScore(
      title,
      description,
      targetAmount,
      images || []
    );

    // Dynamic campaign approval status based on AI flags
    // If Risk is HIGH, status = UNDER_REVIEW (requires manual review)
    // If Risk is LOW/MEDIUM, status = APPROVED (auto-approved to reduce friction)
    const initialStatus = fraudEvaluation.riskLevel === "HIGH" ? "UNDER_REVIEW" : "APPROVED";

    const campaign = await prisma.donationRequest.create({
      data: {
        title,
        description,
        categoryId,
        beneficiaryId,
        ngoId,
        targetAmount: parseFloat(targetAmount),
        location,
        images: images || [],
        proofDocuments: proofDocuments || [],
        status: initialStatus,
      },
    });

    // Create Audit Log of fraud evaluation
    await prisma.auditLog.create({
      data: {
        userId: user.userId,
        action: "AI_FRAUD_CHECK",
        details: `Campaign "${title}" evaluated. Fraud Score: ${fraudEvaluation.fraudScore}%, Risk: ${fraudEvaluation.riskLevel}. Flags: ${fraudEvaluation.flags.join("; ")}`,
      },
    });

    return NextResponse.json({
      message: "Campaign created successfully",
      campaign,
      aiEvaluation: fraudEvaluation,
    });
  } catch (error: any) {
    console.error("Create campaign error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
