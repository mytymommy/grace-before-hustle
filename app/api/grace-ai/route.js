import OpenAI from "openai";

export const runtime = "nodejs";

const requestWindow = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;

function getClientIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "local";
}

function isRateLimited(ip) {
  const now = Date.now();
  const current = requestWindow.get(ip) || [];
  const recent = current.filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    requestWindow.set(ip, recent);
    return true;
  }
  recent.push(now);
  requestWindow.set(ip, recent);
  return false;
}

function cleanMessages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((message) => ["user", "assistant"].includes(message?.role))
    .map((message) => ({
      role: message.role,
      content: String(message.content || "").trim().slice(0, 4000),
    }))
    .filter((message) => message.content)
    .slice(-14);
}

export async function GET() {
  return Response.json({
    connected: Boolean(process.env.OPENAI_API_KEY),
    provider: "openai",
    model: process.env.OPENAI_MODEL || "gpt-5.5",
  });
}

export async function POST(request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({
        code: "OPENAI_NOT_CONFIGURED",
        error: "Grace AI is not connected yet.",
      }, { status: 503 });
    }

    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return Response.json({
        code: "RATE_LIMITED",
        error: "Grace AI needs a short pause. Please try again in a minute.",
      }, { status: 429 });
    }

    const body = await request.json();
    const messages = cleanMessages(body?.messages);
    const totalCharacters = messages.reduce((sum, message) => sum + message.content.length, 0);

    if (!messages.length) {
      return Response.json({ code: "EMPTY_PROMPT", error: "Add a message for Grace AI." }, { status: 400 });
    }
    if (totalCharacters > 16_000) {
      return Response.json({ code: "PROMPT_TOO_LONG", error: "That conversation is too long. Start a fresh chat and try again." }, { status: 413 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: `You are Grace AI, the warm, practical, faith-first assistant inside Grace Before Hustle.
Help Christian women organize routines, motherhood, homemaking, homeschool, meal planning, wellness, content strategy, travel, and personal finance habits.
You may help review trading journals and checklists for discipline, but never promise profitable trades, predict markets with certainty, or present educational information as personalized financial advice.
Never claim divine revelation or speak for God. Keep faith language grounded, encouraging, and respectful.
Give clear, specific, usable answers. Prefer short sections, intentional priorities, and practical next actions.`,
      input: messages,
    });

    const reply = response.output_text?.trim();
    if (!reply) {
      return Response.json({ code: "EMPTY_RESPONSE", error: "Grace AI did not return a response. Please try again." }, { status: 502 });
    }

    return Response.json({ reply, provider: "openai", responseId: response.id });
  } catch (error) {
    const status = Number(error?.status) || 500;
    const safeMessage = status === 401
      ? "The OpenAI connection needs attention. Check the server API key."
      : status === 429
        ? "Grace AI is receiving a lot of requests. Please try again shortly."
        : "Grace AI could not complete that request. Please try again.";

    console.error("Grace AI route error", {
      name: error?.name,
      status,
      message: error?.message,
    });

    return Response.json({ code: "OPENAI_REQUEST_FAILED", error: safeMessage }, { status });
  }
}
