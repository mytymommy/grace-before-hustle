import OpenAI from "openai";

export const runtime = "nodejs";
export const maxDuration = 120;

const requestWindow = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const encoder = new TextEncoder();

const workspaceInstructions = {
  life: `You are working inside Grace Life OS. Help the user coordinate faith, family, routines, meals, wellness, finances, travel, homeschool, trading journals, and purpose. Prefer realistic priorities and practical next actions over overloaded plans.`,
  creator: `You are working inside Creator Studio. Help with clip review plans, story structure, hooks, scripts, shot lists, captions, repurposing, editing decisions, and approval workflows. Never claim that content was uploaded, edited, scheduled, or published unless a connected tool actually completed that action. Keep final editorial and publishing approval with the user.`,
  property: `You are working inside Property & Business HQ. Help with Airbnb and Vrbo operations, guest communication, turnovers, maintenance, listing drafts, property notes, and real-estate workflows. Do not make legal claims, guarantee rental income, or invent property facts.`,
  voice: `You are working inside Grace Voice. Help prepare inbound call flows, opt-in follow-up scripts, human-assisted call notes, summaries, and respectful objection handling. Do not help evade consent rules, do-not-call requests, caller-identification duties, recording-consent laws, or platform policies. Never state that a call was placed unless a connected calling tool confirms it.`,
};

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

function cleanText(value, max = 4000) {
  return String(value || "").trim().slice(0, max);
}

function cleanWorkspace(value) {
  return ["life", "creator", "property", "voice"].includes(value) ? value : "life";
}

function cleanHistory(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((message) => ["user", "assistant"].includes(message?.role))
    .map((message) => ({
      role: message.role,
      content: cleanText(message.content, 6000),
    }))
    .filter((message) => message.content)
    .slice(-14);
}

function cleanMemories(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item?.text || item, 300))
    .filter(Boolean)
    .slice(0, 30);
}

function cleanContext(value) {
  if (!value || typeof value !== "object") return null;
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length > 10_000) return { summary: serialized.slice(0, 10_000) };
    return value;
  } catch {
    return null;
  }
}

function buildInstructions(workspace, context, memories) {
  const contextText = context
    ? `\n\nAPP CONTEXT SHARED BY THE USER FOR THIS REQUEST:\n${JSON.stringify(context, null, 2)}`
    : "\n\nThe user did not share app context for this request. Do not assume private details.";
  const memoryText = memories.length
    ? `\n\nUSER-APPROVED GRACE MEMORY:\n${memories.map((memory, index) => `${index + 1}. ${memory}`).join("\n")}`
    : "\n\nNo user-approved Grace Memory was supplied.";

  return `You are Grace AI, the warm, practical, faith-first assistant inside Grace Before Hustle.

${workspaceInstructions[workspace]}

CORE BEHAVIOR:
- Give clear, specific, usable answers with calm structure and intentional next steps.
- Respect the user's Christian faith. Never claim divine revelation, speak for God, or replace Scripture, prayer, pastoral care, licensed professionals, or personal discernment.
- For Bible study, distinguish Scripture text, historical/reference information, personal reflection, and AI-generated study help.
- You may help review trading plans and journals for process and discipline, but never guarantee outcomes, predict markets with certainty, or present educational information as personalized financial advice.
- Do not claim to have completed actions, contacted people, edited files, posted content, booked travel, or changed app data unless a connected tool explicitly confirms it.
- Protect privacy. Use only the context and memory provided in this request.
- When a request has meaningful safety, legal, financial, medical, or consent implications, state the limitation plainly and offer a safer practical path.
- Prefer concise sections. Use bullets only when they improve clarity.${contextText}${memoryText}`;
}

function responseInput(history, message) {
  const cleaned = history.length ? history : [{ role: "user", content: message }];
  const last = cleaned[cleaned.length - 1];
  if (last?.role !== "user" || last.content !== message) {
    return [...cleaned, { role: "user", content: message }];
  }
  return cleaned;
}

function jsonLine(payload) {
  return encoder.encode(`${JSON.stringify(payload)}\n`);
}

function safeStatus(error) {
  const status = Number(error?.status) || 500;
  return Number.isFinite(status) ? status : 500;
}

export async function GET() {
  return Response.json({
    connected: Boolean(process.env.OPENAI_API_KEY),
    provider: "openai",
    model: process.env.OPENAI_MODEL || "gpt-5.5",
    features: {
      streaming: true,
      conversationState: true,
      workspaces: ["life", "creator", "property", "voice"],
      serverSideKey: true,
    },
  });
}

export async function POST(request) {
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

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ code: "INVALID_JSON", error: "That request could not be read." }, { status: 400 });
  }

  const message = cleanText(body?.message, 5000);
  const history = cleanHistory(body?.history);
  const memories = cleanMemories(body?.memories);
  const context = cleanContext(body?.context);
  const workspace = cleanWorkspace(body?.workspace);
  const previousResponseId = cleanText(body?.previousResponseId, 160);

  if (!message) {
    return Response.json({ code: "EMPTY_PROMPT", error: "Add a message for Grace AI." }, { status: 400 });
  }

  const totalCharacters = history.reduce((sum, item) => sum + item.content.length, 0)
    + message.length
    + memories.reduce((sum, item) => sum + item.length, 0)
    + (context ? JSON.stringify(context).length : 0);
  if (totalCharacters > 32_000) {
    return Response.json({ code: "PROMPT_TOO_LONG", error: "That conversation is too long. Start a fresh chat and try again." }, { status: 413 });
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    maxRetries: 1,
    timeout: 110_000,
  });
  const instructions = buildInstructions(workspace, context, memories);
  const model = process.env.OPENAI_MODEL || "gpt-5.5";

  async function createStream(usePreviousResponse) {
    const params = {
      model,
      instructions,
      input: usePreviousResponse
        ? [{ role: "user", content: message }]
        : responseInput(history, message),
      stream: true,
    };
    if (usePreviousResponse) params.previous_response_id = previousResponseId;
    return client.responses.create(params);
  }

  let openAIStream;
  try {
    openAIStream = await createStream(Boolean(previousResponseId));
  } catch (error) {
    const status = safeStatus(error);
    if (previousResponseId && [400, 404, 409].includes(status)) {
      try {
        openAIStream = await createStream(false);
      } catch (retryError) {
        return openAIErrorResponse(retryError);
      }
    } else {
      return openAIErrorResponse(error);
    }
  }

  const stream = new ReadableStream({
    async start(controller) {
      let responseId = "";
      try {
        for await (const event of openAIStream) {
          if (event.type === "response.created" && event.response?.id) {
            responseId = event.response.id;
            controller.enqueue(jsonLine({ type: "meta", responseId, model }));
          }
          if (event.type === "response.output_text.delta" && event.delta) {
            controller.enqueue(jsonLine({ type: "delta", delta: event.delta }));
          }
          if (event.type === "response.completed") {
            responseId = event.response?.id || responseId;
            controller.enqueue(jsonLine({
              type: "done",
              responseId,
              usage: event.response?.usage || null,
            }));
          }
          if (event.type === "response.failed") {
            controller.enqueue(jsonLine({
              type: "error",
              code: "OPENAI_RESPONSE_FAILED",
              error: "Grace AI could not complete that response. Please try again.",
            }));
          }
        }
      } catch (error) {
        console.error("Grace AI stream error", {
          name: error?.name,
          status: error?.status,
          message: error?.message,
        });
        controller.enqueue(jsonLine({
          type: "error",
          code: "OPENAI_STREAM_FAILED",
          error: "Grace AI lost the connection while responding. Please try again.",
        }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function openAIErrorResponse(error) {
  const status = safeStatus(error);
  const safeMessage = status === 401
    ? "The OpenAI connection needs attention. Check the server API key."
    : status === 429
      ? "Grace AI is receiving a lot of requests. Please try again shortly."
      : status === 408 || status === 504
        ? "Grace AI took too long to respond. Please try again."
        : "Grace AI could not complete that request. Please try again.";

  console.error("Grace AI route error", {
    name: error?.name,
    status,
    message: error?.message,
  });

  return Response.json({ code: "OPENAI_REQUEST_FAILED", error: safeMessage }, { status });
}
