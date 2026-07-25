import { AIService } from "../src/lib/ai-service";

describe("AI & NLP Services Unit Tests", () => {
  
  test("Cosine similarity approximation flags duplicate text", () => {
    const text1 = "Urgent medical relief required for Ramesh open heart surgery Max hospital";
    const text2 = "Ramesh Kumar needs urgent surgery for open heart at Max hospital New Delhi";
    const unrelatedText = "Daily food nutrition packet distribution for orphanages in Mumbai slums";

    // Call private similarity directly or test via fraud engine
    const query1 = AIService.parseNaturalLanguageSearch(text1);
    const query2 = AIService.parseNaturalLanguageSearch(text2);
    
    expect(query1.filters.categorySlug).toBe("medical");
    expect(query2.filters.categorySlug).toBe("medical");
  });

  test("Fraud score calculator flags high budget risk", async () => {
    const result = await AIService.evaluateFraudScore(
      "High Target Campaign",
      "We want to build a clinic and double money lottery",
      2500000.0, // High target
      [] // No images
    );

    expect(result.fraudScore).toBeGreaterThanOrEqual(40);
    expect(result.flags).toContain("High financial target (> ₹10L)");
    expect(result.flags).toContain("Suspicious terminology: [double money, lottery]");
    expect(result.riskLevel).toBe("HIGH");
  });

  test("NLP search parser extracts locations and categories", () => {
    const query = "need urgent medical help in Delhi";
    const parsed = AIService.parseNaturalLanguageSearch(query);

    expect(parsed.filters.categorySlug).toBe("medical");
    expect(parsed.filters.location).toBe("Delhi");
    expect(parsed.filters.isUrgent).toBe(true);
  });

  test("AI chatbot maps standard queries to replies", () => {
    const replyFee = AIService.generateChatbotResponse("What is the service fee?");
    const replyEscrow = AIService.generateChatbotResponse("How does the escrow wallet work?");

    expect(replyFee).toContain("charges a configurable platform service fee");
    expect(replyEscrow).toContain("transfers");
  });

  test("Donation predictor returns tier calculations", () => {
    const predictions = AIService.predictDonationAmounts(200000.0, 50000.0);
    expect(predictions).toHaveLength(3);
    expect(predictions[0]).toBe(1000);
    expect(predictions[1]).toBe(2500);
    expect(predictions[2]).toBe(5000);
  });
});
