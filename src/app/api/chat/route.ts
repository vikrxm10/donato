import { NextResponse } from "next/server";
import { AIService } from "@/lib/ai-service";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Missing query message" }, { status: 400 });
    }

    const reply = AIService.generateChatbotResponse(message);

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
