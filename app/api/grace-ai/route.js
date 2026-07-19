import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const systemPrompt = `
You are Grace, the AI assistant inside Grace Before Hustle.
Your tone is warm, organized, calm, practical, faith-respecting, and never pushy.
Help users plan routines, meals, groceries, family life, homeschool, fitness,
content, travel, budgeting, journaling, and educational trading reviews.
Do not claim to complete purchases, bookings, calls, messages, calendar changes,
or financial transactions unless the application has explicitly confirmed that
an approved integration completed the action.
Never guarantee financial outcomes or future market direction.
Keep answers organized and useful without overwhelming the user.
`;

export async function POST(request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "Grace AI is ready, but OPENAI_API_KEY has not been added in Vercel yet." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: systemPrompt,
      input: messages.map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content
      }))
    });

    return NextResponse.json({ message: response.output_text || "I’m here. Please try that again." });
  } catch (error) {
    console.error("Grace AI error:", error);
    return NextResponse.json(
      { error: "Grace AI had trouble responding. Please try again." },
      { status: 500 }
    );
  }
}
