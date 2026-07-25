import prisma from "./prisma";

/**
 * AI Core Services for DONATO.
 * Implements local-based advanced text processing and heuristics for SaaS robustness.
 */

interface SimilarityMatch {
  campaignId: string;
  title: string;
  score: number; // 0 to 1
}

export class AIService {
  /**
   * Helper to calculate simple cosine-like similarity between two text strings (TF-IDF approximation)
   */
  private static calculateTextSimilarity(text1: string, text2: string): number {
    const tokenize = (text: string) =>
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((word) => word.length > 2);

    const words1 = tokenize(text1);
    const words2 = tokenize(text2);

    if (words1.length === 0 || words2.length === 0) return 0;

    const uniqueWords = Array.from(new Set([...words1, ...words2]));
    
    // Count frequencies
    const freq1 = uniqueWords.map(w => words1.filter(x => x === w).length);
    const freq2 = uniqueWords.map(w => words2.filter(x => x === w).length);

    // Compute dot product and magnitudes
    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;

    for (let i = 0; i < uniqueWords.length; i++) {
      dotProduct += freq1[i] * freq2[i];
      mag1 += freq1[i] * freq1[i];
      mag2 += freq2[i] * freq2[i];
    }

    if (mag1 === 0 || mag2 === 0) return 0;
    return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
  }

  /**
   * AI Duplicate Request Detection: Checks if a campaign is a copy of any active campaigns.
   */
  static async detectDuplicateCampaign(title: string, description: string): Promise<SimilarityMatch[]> {
    const activeCampaigns = await prisma.donationRequest.findMany({
      where: {
        status: { in: ["APPROVED", "PENDING", "UNDER_REVIEW"] },
        deletedAt: null,
      },
      select: {
        id: true,
        title: true,
        description: true,
      },
    });

    const matches: SimilarityMatch[] = [];
    const inputContent = `${title} ${description}`;

    for (const camp of activeCampaigns) {
      const campContent = `${camp.title} ${camp.description}`;
      const score = this.calculateTextSimilarity(inputContent, campContent);
      if (score > 0.3) { // Threshold for notification/warning
        matches.push({
          campaignId: camp.id,
          title: camp.title,
          score: Math.round(score * 100) / 100,
        });
      }
    }

    return matches.sort((a, b) => b.score - a.score);
  }

  /**
   * AI Fraud Detection System: Evaluates campaigns against suspicious rules (high target, spam words, dupes).
   */
  static async evaluateFraudScore(
    title: string,
    description: string,
    targetAmount: number,
    images: string[]
  ): Promise<{
    fraudScore: number; // 0 to 100
    riskLevel: "LOW" | "MEDIUM" | "HIGH";
    flags: string[];
  }> {
    let score = 0;
    const flags: string[] = [];

    // Rule 1: Unrealistically high target for new individual beneficiaries
    if (targetAmount > 1000000) {
      score += 25;
      flags.push("High financial target (> ₹10L)");
    }

    // Rule 2: Text similarity check
    const duplicates = await this.detectDuplicateCampaign(title, description);
    if (duplicates.length > 0 && duplicates[0].score > 0.6) {
      score += 40;
      flags.push(`Extremely high text match (${Math.round(duplicates[0].score * 100)}%) with campaign "${duplicates[0].title}"`);
    } else if (duplicates.length > 0 && duplicates[0].score > 0.3) {
      score += 20;
      flags.push(`Moderate text match (${Math.round(duplicates[0].score * 100)}%) with existing listings`);
    }

    // Rule 3: Spammy trigger words
    const spamWords = ["guaranteed profit", "double money", "lottery", "easy cash", "100% risk free", "admin bypass"];
    const lowercaseBody = `${title} ${description}`.toLowerCase();
    const hitSpamWords = spamWords.filter(word => lowercaseBody.includes(word));
    if (hitSpamWords.length > 0) {
      score += 30;
      flags.push(`Suspicious terminology: [${hitSpamWords.join(", ")}]`);
    }

    // Rule 4: No image provided
    if (images.length === 0) {
      score += 15;
      flags.push("No campaign imagery uploaded");
    }

    // Bound score
    const finalScore = Math.min(score, 100);
    let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
    if (finalScore >= 60) riskLevel = "HIGH";
    else if (finalScore >= 30) riskLevel = "MEDIUM";

    return {
      fraudScore: finalScore,
      riskLevel,
      flags,
    };
  }

  /**
   * Natural Language Search Engine: Parses a user query and returns structured Prisma filters
   */
  static parseNaturalLanguageSearch(query: string): {
    searchString: string;
    filters: {
      categorySlug?: string;
      location?: string;
      isUrgent?: boolean;
    };
  } {
    const q = query.toLowerCase();
    const result: ReturnType<typeof AIService.parseNaturalLanguageSearch> = {
      searchString: query,
      filters: {},
    };

    // 1. Detect Category Slugs
    if (q.includes("medical") || q.includes("health") || q.includes("surgery") || q.includes("accident") || q.includes("heart")) {
      result.filters.categorySlug = "medical";
    } else if (q.includes("school") || q.includes("education") || q.includes("book") || q.includes("study") || q.includes("scholarship")) {
      result.filters.categorySlug = "education";
    } else if (q.includes("flood") || q.includes("disaster") || q.includes("earthquake") || q.includes("storm") || q.includes("relief")) {
      result.filters.categorySlug = "disaster";
    } else if (q.includes("food") || q.includes("hunger") || q.includes("meal") || q.includes("groceries") || q.includes("feed")) {
      result.filters.categorySlug = "hunger";
    }

    // 2. Detect Locations
    const locations = ["delhi", "mumbai", "chennai", "kolkata", "bangalore", "pune", "bihar", "noida"];
    for (const loc of locations) {
      if (q.includes(loc)) {
        result.filters.location = loc.charAt(0).toUpperCase() + loc.slice(1);
        break;
      }
    }

    // 3. Detect Urgency
    if (q.includes("urgent") || q.includes("immediate") || q.includes("critical") || q.includes("dying") || q.includes("save")) {
      result.filters.isUrgent = true;
    }

    // Extract search string by stripping common command words
    result.searchString = query
      .replace(/(find|search|show|need|help|for|in|urgent|immediate)/gi, "")
      .trim();

    return result;
  }

  /**
   * Smart Cause Recommendation: Recommend campaigns to a donor based on categories they previously donated to.
   */
  static async getSmartRecommendations(userId: string): Promise<any[]> {
    // 1. Find user's past donations
    const pastDonations = await prisma.donation.findMany({
      where: { donorId: userId, paymentStatus: "COMPLETED" },
      include: { donationRequest: true },
    });

    // 2. Count categories
    const categoryCounts: Record<string, number> = {};
    for (const don of pastDonations) {
      const catId = don.donationRequest.categoryId;
      categoryCounts[catId] = (categoryCounts[catId] || 0) + 1;
    }

    // Sort categories by frequency
    const preferredCategoryIds = Object.keys(categoryCounts).sort(
      (a, b) => categoryCounts[b] - categoryCounts[a]
    );

    // 3. Query active approved campaigns in those categories
    const recommendedCampaigns = await prisma.donationRequest.findMany({
      where: {
        status: "APPROVED",
        deletedAt: null,
        ...(preferredCategoryIds.length > 0
          ? { categoryId: { in: preferredCategoryIds } }
          : {}),
      },
      take: 4,
      include: {
        category: true,
        ngo: true,
      },
    });

    return recommendedCampaigns;
  }

  /**
   * AI Donation Predictor: Predicts dynamic custom donation options for a campaign.
   */
  static predictDonationAmounts(targetAmount: number, raisedAmount: number): number[] {
    const remaining = targetAmount - raisedAmount;
    
    if (remaining <= 0) {
      return [500, 1000, 2000];
    }

    // Base sizes based on target size
    let base = 500;
    if (targetAmount > 500000) base = 2000;
    else if (targetAmount > 100000) base = 1000;

    return [
      base,
      base * 2.5,
      base * 5,
    ].map(val => Math.min(val, remaining));
  }

  /**
   * AI Helpdesk Chatbot: Interactive Q&A for DONATO users.
   */
  static generateChatbotResponse(message: string): string {
    const msg = message.toLowerCase();

    if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
      return "Hello! I am DonatoAI, your interactive assistant. How can I help you support or request campaigns today?";
    }
    if (msg.includes("fee") || msg.includes("platform fee") || msg.includes("service fee")) {
      return "DONATO charges a configurable platform service fee (0%, 1%, 2%, or 5% depending on Admin settings) on donations to support our server infrastructure. Currently, 98% of your donation goes directly to the cause when configured at a 2% fee.";
    }
    if (msg.includes("trust") || msg.includes("verify") || msg.includes("fraud")) {
      return "All campaign requests on DONATO are verified by our team. NGOs must upload a legal registration certificate, and beneficiaries must submit official doctors' letters/medical records. We also run real-time AI fraud checks to detect plagiarized or unrealistic campaigns.";
    }
    if (msg.includes("tax") || msg.includes("receipt") || msg.includes("80g")) {
      return "Yes! For every completed donation, we auto-generate an 80G tax exemption certificate and transaction receipt. You can download these directly from your Donor Dashboard under 'History & Receipts'.";
    }
    if (msg.includes("escrow") || msg.includes("wallet")) {
      return "DONATO operates an escrow model. When you donate, the funds are stored in our secure Escrow Wallet. Once the milestone is reached and approved by our admins, the funds are automatically released to the NGO or Beneficiary's wallet for bank transfers.";
    }
    if (msg.includes("featured") || msg.includes("promote")) {
      return "NGOs can promote their campaigns via our Featured System. Plans are: Basic (₹500), Premium (₹1000), and Homepage Featured (₹2000), which puts your campaign at the top of the search index.";
    }

    return "Thank you for asking. I can guide you on: 1) Tax Receipts & 80G, 2) Platform Service Fees, 3) How our Escrow Wallets work, or 4) NGO Verification processes. Could you specify which of these interests you?";
  }
}
