export const AI_CONVERSATIONS_KEY = "gbh-grace-ai-conversations-v2";
export const AI_ACTIVE_CONVERSATION_KEY = "gbh-grace-ai-active-conversation-v2";
export const AI_MEMORIES_KEY = "gbh-grace-ai-memory-v1";
export const AI_SAVED_RESPONSES_KEY = "gbh-grace-ai-saved-responses-v1";
export const AI_INCLUDE_CONTEXT_KEY = "gbh-grace-ai-include-context-v1";

export const AI_WORKSPACES = [
  {
    id: "life",
    label: "Grace Life OS",
    shortLabel: "Life OS",
    icon: "✦",
    description: "Plan your day across faith, family, wellness, meals, money, and purpose.",
    href: "/dashboard",
    prompts: [
      "Build an intentional plan for today using my current routine and priorities.",
      "Help me decide the three most important things to complete today.",
      "Create a peaceful weekly plan for faith, family, fitness, meals, and work.",
      "Review my current routine and suggest one realistic improvement.",
    ],
  },
  {
    id: "creator",
    label: "Creator Studio",
    shortLabel: "Creator",
    icon: "◉",
    description: "Turn clips and ideas into stories, scripts, edits, captions, and content plans.",
    href: "/creator-studio",
    prompts: [
      "Turn these video clips into a clear 30-second story with a hook, clip order, captions, and CTA.",
      "Give me five content ideas for faith, family, home, beauty, and financial freedom.",
      "Repurpose one lifestyle vlog into TikTok, Instagram, YouTube Shorts, Pinterest, and Facebook posts.",
      "Create an editing plan that removes filler and keeps the strongest moments.",
    ],
  },
  {
    id: "property",
    label: "Property & Business HQ",
    shortLabel: "Property",
    icon: "⌂",
    description: "Support hosting, property operations, guest communication, and real-estate workflows.",
    href: "/property-business",
    prompts: [
      "Write a professional guest message that is warm, clear, and protects our house rules.",
      "Create a turnover checklist for my short-term rental.",
      "Help me improve an Airbnb or Vrbo listing description without making unsupported claims.",
      "Organize a property lead follow-up plan with next actions and reminders.",
    ],
  },
  {
    id: "voice",
    label: "Grace Voice",
    shortLabel: "Voice",
    icon: "◌",
    description: "Prepare compliant scripts, inbound call flows, call notes, and human-assisted follow-up.",
    href: "/grace-voice",
    prompts: [
      "Create a warm inbound call script for a potential real-estate seller.",
      "Prepare a human-led call outline with discovery questions and respectful objection responses.",
      "Turn these call notes into a summary, lead status, and follow-up checklist.",
      "Create an opt-in follow-up script that clearly identifies the business and honors do-not-call requests.",
    ],
  },
];

export function workspaceById(id) {
  return AI_WORKSPACES.find((workspace) => workspace.id === id) || AI_WORKSPACES[0];
}

export function makeId(prefix = "item") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function welcomeForWorkspace(workspaceId = "life") {
  const workspace = workspaceById(workspaceId);
  const detail = {
    life: "I can help you organize your day, routines, faith, family, meals, wellness, money, and purpose.",
    creator: "I can help you shape clips, plan edits, write hooks, build scripts, and repurpose content while keeping final approval with you.",
    property: "I can help you manage hosting, guest communication, property operations, and real-estate workflows.",
    voice: "I can prepare compliant inbound and opt-in call flows, human-led scripts, summaries, and follow-up plans. I will not help bypass consent or do-not-call requirements.",
  }[workspace.id];
  return {
    id: makeId("message"),
    role: "assistant",
    content: `Hi, I’m Grace AI in ${workspace.label}. ${detail}`,
    createdAt: new Date().toISOString(),
  };
}

export function createConversation(workspaceId = "life") {
  const now = new Date().toISOString();
  return {
    id: makeId("conversation"),
    title: "New conversation",
    workspace: workspaceById(workspaceId).id,
    messages: [welcomeForWorkspace(workspaceId)],
    previousResponseId: "",
    createdAt: now,
    updatedAt: now,
  };
}

function cleanMessage(message) {
  if (!message || !["user", "assistant"].includes(message.role)) return null;
  const content = String(message.content || "").trim().slice(0, 12000);
  if (!content) return null;
  return {
    id: String(message.id || makeId("message")),
    role: message.role,
    content,
    createdAt: String(message.createdAt || new Date().toISOString()),
  };
}

export function normalizeConversation(value) {
  const workspace = workspaceById(value?.workspace).id;
  const messages = Array.isArray(value?.messages)
    ? value.messages.map(cleanMessage).filter(Boolean).slice(-60)
    : [];
  return {
    id: String(value?.id || makeId("conversation")),
    title: String(value?.title || "New conversation").trim().slice(0, 72) || "New conversation",
    workspace,
    messages: messages.length ? messages : [welcomeForWorkspace(workspace)],
    previousResponseId: String(value?.previousResponseId || "").slice(0, 160),
    createdAt: String(value?.createdAt || new Date().toISOString()),
    updatedAt: String(value?.updatedAt || new Date().toISOString()),
  };
}

export function normalizeConversations(value) {
  if (!Array.isArray(value) || !value.length) return [createConversation("life")];
  return value.map(normalizeConversation).slice(0, 24);
}

export function titleFromPrompt(prompt) {
  const clean = String(prompt || "").replace(/\s+/g, " ").trim();
  if (!clean) return "New conversation";
  return clean.length > 48 ? `${clean.slice(0, 47).trim()}…` : clean;
}

export function normalizeMemories(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(Boolean)
    .map((item) => ({
      id: String(item?.id || makeId("memory")),
      text: String(item?.text || item || "").trim().slice(0, 300),
      createdAt: String(item?.createdAt || new Date().toISOString()),
    }))
    .filter((item) => item.text)
    .slice(0, 30);
}

export function normalizeSavedResponses(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(Boolean)
    .map((item) => ({
      id: String(item?.id || makeId("saved")),
      title: String(item?.title || "Saved Grace AI response").trim().slice(0, 80),
      content: String(item?.content || "").trim().slice(0, 16000),
      workspace: workspaceById(item?.workspace).id,
      createdAt: String(item?.createdAt || new Date().toISOString()),
    }))
    .filter((item) => item.content)
    .slice(0, 60);
}
