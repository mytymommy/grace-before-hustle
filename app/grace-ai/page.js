"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import useLifeModules from "../components/useLifeModules";
import { defaultTemplate } from "../lib/defaults";
import { getDailyVerse } from "../lib/faith";
import {
  AI_ACTIVE_CONVERSATION_KEY,
  AI_CONVERSATIONS_KEY,
  AI_INCLUDE_CONTEXT_KEY,
  AI_MEMORIES_KEY,
  AI_SAVED_RESPONSES_KEY,
  AI_WORKSPACES,
  createConversation,
  makeId,
  normalizeConversations,
  normalizeMemories,
  normalizeSavedResponses,
  titleFromPrompt,
  welcomeForWorkspace,
  workspaceById,
} from "../lib/grace-ai";
import { visibleLifestyleModules } from "../lib/modules";
import {
  defaultProfile,
  findActiveBlock,
  formatTime,
  migrateRoutineCompletions,
  normalizeTemplate,
  PROFILE_STORAGE_KEY,
  routineCompletionKey,
  taskCompletionId,
  taskText,
  TEMPLATE_STORAGE_KEY,
} from "../lib/routines";
import { readJSON, writeJSON } from "../lib/storage";

const OLD_MESSAGES_KEY = "gbh-grace-ai-messages";
const FOCUS_STORAGE_KEY = "gbh-todays-focus-v1";

function formatConversationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return new Intl.DateTimeFormat(undefined, sameDay
    ? { hour: "numeric", minute: "2-digit" }
    : { month: "short", day: "numeric" }).format(date);
}

function contextSummary(lifeModules) {
  const now = new Date();
  const profile = { ...defaultProfile, ...readJSON(PROFILE_STORAGE_KEY, defaultProfile) };
  const template = normalizeTemplate(readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate));
  const activeRoutine = findActiveBlock(template.blocks, now);
  const completions = migrateRoutineCompletions(template, readJSON(routineCompletionKey(now), {}));
  const tasks = activeRoutine?.tasks || [];
  const completedTasks = tasks.filter((task, index) => completions[taskCompletionId(activeRoutine.id, task, index)]).map(taskText);
  const remainingTasks = tasks.filter((task, index) => !completions[taskCompletionId(activeRoutine.id, task, index)]).map(taskText);
  const verse = getDailyVerse(now);

  return {
    date: new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(now),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local timezone",
    profile: {
      preferredName: profile.preferredName || "Friend",
      dailyMessage: profile.dailyMessage || "",
    },
    todayFocus: readJSON(FOCUS_STORAGE_KEY, "Faith"),
    dailyScripture: {
      reference: verse.reference,
      theme: verse.theme,
    },
    activeRoutine: activeRoutine ? {
      title: activeRoutine.title,
      time: `${formatTime(activeRoutine.startTime)}–${formatTime(activeRoutine.endTime)}`,
      completedTasks,
      remainingTasks,
    } : null,
    enabledModules: visibleLifestyleModules(lifeModules).map((module) => module.label).slice(0, 20),
  };
}

function contextLabels(context) {
  if (!context) return [];
  const labels = [];
  if (context.profile?.preferredName) labels.push(`Name: ${context.profile.preferredName}`);
  if (context.todayFocus) labels.push(`Focus: ${context.todayFocus}`);
  if (context.activeRoutine?.title) labels.push(`Routine: ${context.activeRoutine.title}`);
  if (context.dailyScripture?.reference) labels.push(`Verse: ${context.dailyScripture.reference}`);
  if (context.enabledModules?.length) labels.push(`${context.enabledModules.length} active modules`);
  return labels;
}

export default function GraceAIPage() {
  const [conversations, setConversations] = useState(() => [createConversation("life")]);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [memories, setMemories] = useState([]);
  const [savedResponses, setSavedResponses] = useState([]);
  const [includeContext, setIncludeContext] = useState(true);
  const [input, setInput] = useState("");
  const [newMemory, setNewMemory] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const chatEndRef = useRef(null);
  const abortRef = useRef(null);
  const { modules: lifeModules } = useLifeModules();

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) || conversations[0],
    [conversations, activeConversationId]
  );
  const activeWorkspace = workspaceById(activeConversation?.workspace);
  const sharedContext = useMemo(() => includeContext ? contextSummary(lifeModules) : null, [includeContext, lifeModules, activeConversationId]);
  const sharedContextLabels = useMemo(() => contextLabels(sharedContext), [sharedContext]);
  const sortedConversations = useMemo(
    () => [...conversations].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [conversations]
  );

  useEffect(() => {
    let stored = readJSON(AI_CONVERSATIONS_KEY, null);
    if (!Array.isArray(stored) || !stored.length) {
      const oldMessages = readJSON(OLD_MESSAGES_KEY, []);
      if (Array.isArray(oldMessages) && oldMessages.length) {
        const migrated = createConversation("life");
        migrated.title = "Previous Grace AI conversation";
        migrated.messages = oldMessages
          .filter((message) => ["user", "assistant"].includes(message?.role) && String(message?.content || "").trim())
          .map((message) => ({
            id: makeId("message"),
            role: message.role,
            content: String(message.content).trim(),
            createdAt: new Date().toISOString(),
          }));
        stored = [migrated];
      }
    }

    const normalized = normalizeConversations(stored);
    const queryWorkspace = new URLSearchParams(window.location.search).get("workspace");
    const requestedWorkspace = AI_WORKSPACES.some((workspace) => workspace.id === queryWorkspace) ? queryWorkspace : "";
    let activeId = readJSON(AI_ACTIVE_CONVERSATION_KEY, "");
    if (!normalized.some((conversation) => conversation.id === activeId)) activeId = normalized[0].id;

    if (requestedWorkspace) {
      const matching = normalized.find((conversation) => conversation.workspace === requestedWorkspace);
      if (matching) activeId = matching.id;
      else {
        const newConversation = createConversation(requestedWorkspace);
        normalized.unshift(newConversation);
        activeId = newConversation.id;
      }
    }

    const dashboardPrompt = window.localStorage.getItem("gbh-grace-ai-prompt") || "";
    if (dashboardPrompt) {
      setInput(dashboardPrompt);
      window.localStorage.removeItem("gbh-grace-ai-prompt");
    }

    setConversations(normalized);
    setActiveConversationId(activeId);
    setMemories(normalizeMemories(readJSON(AI_MEMORIES_KEY, [])));
    setSavedResponses(normalizeSavedResponses(readJSON(AI_SAVED_RESPONSES_KEY, [])));
    setIncludeContext(readJSON(AI_INCLUDE_CONTEXT_KEY, true) !== false);

    fetch("/api/grace-ai")
      .then((response) => response.json())
      .then((data) => setConnected(Boolean(data.connected)))
      .catch(() => setConnected(false))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => writeJSON(AI_CONVERSATIONS_KEY, conversations.slice(0, 24)), 250);
    return () => window.clearTimeout(timer);
  }, [conversations, ready]);

  useEffect(() => {
    if (!ready || !activeConversationId) return;
    writeJSON(AI_ACTIVE_CONVERSATION_KEY, activeConversationId);
  }, [activeConversationId, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(AI_MEMORIES_KEY, memories);
  }, [memories, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(AI_SAVED_RESPONSES_KEY, savedResponses);
  }, [savedResponses, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(AI_INCLUDE_CONTEXT_KEY, includeContext);
  }, [includeContext, ready]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeConversation?.messages, loading]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function patchConversation(id, updater, touch = true) {
    setConversations((current) => current.map((conversation) => {
      if (conversation.id !== id) return conversation;
      const next = typeof updater === "function" ? updater(conversation) : { ...conversation, ...updater };
      return touch ? { ...next, updatedAt: new Date().toISOString() } : next;
    }));
  }

  function startConversation(workspaceId = activeWorkspace.id) {
    if (loading) stopResponse();
    const next = createConversation(workspaceId);
    setConversations((current) => [next, ...current].slice(0, 24));
    setActiveConversationId(next.id);
    setError("");
    setInput("");
    setHistoryOpen(false);
  }

  function switchWorkspace(workspaceId) {
    if (workspaceId === activeWorkspace.id) return;
    const userMessages = activeConversation?.messages?.filter((message) => message.role === "user") || [];
    if (!userMessages.length) {
      patchConversation(activeConversation.id, (conversation) => ({
        ...conversation,
        workspace: workspaceId,
        messages: [welcomeForWorkspace(workspaceId)],
        previousResponseId: "",
      }));
      return;
    }
    startConversation(workspaceId);
  }

  function deleteConversation(id) {
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation) return;
    if (!window.confirm(`Delete “${conversation.title}”? This removes the local conversation from this device.`)) return;
    const remaining = conversations.filter((item) => item.id !== id);
    if (!remaining.length) {
      const replacement = createConversation("life");
      setConversations([replacement]);
      setActiveConversationId(replacement.id);
      return;
    }
    setConversations(remaining);
    if (activeConversationId === id) setActiveConversationId(remaining[0].id);
  }

  function renameConversation() {
    const nextTitle = window.prompt("Rename this conversation", activeConversation.title);
    if (!nextTitle?.trim()) return;
    patchConversation(activeConversation.id, { title: nextTitle.trim().slice(0, 72) });
  }

  function clearAllConversations() {
    if (!window.confirm("Delete every local Grace AI conversation on this device? Saved responses and Grace Memory will remain.")) return;
    const replacement = createConversation("life");
    setConversations([replacement]);
    setActiveConversationId(replacement.id);
    setHistoryOpen(false);
  }

  function addMemory() {
    const text = newMemory.trim();
    if (!text) return;
    setMemories((current) => [{ id: makeId("memory"), text: text.slice(0, 300), createdAt: new Date().toISOString() }, ...current].slice(0, 30));
    setNewMemory("");
    setNotice("Saved to Grace Memory");
  }

  function removeMemory(id) {
    setMemories((current) => current.filter((memory) => memory.id !== id));
  }

  function saveResponse(message) {
    const content = String(message?.content || "").trim();
    if (!content) return;
    const title = content.split("\n").find(Boolean)?.slice(0, 70) || "Saved Grace AI response";
    setSavedResponses((current) => [{
      id: makeId("saved"),
      title,
      content,
      workspace: activeWorkspace.id,
      createdAt: new Date().toISOString(),
    }, ...current].slice(0, 60));
    setNotice("Response saved");
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied");
    } catch {
      setNotice("Copy was not available");
    }
  }

  function stopResponse() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setNotice("Response stopped");
  }

  async function send(text = input) {
    const clean = String(text || "").trim();
    if (!clean || loading || !activeConversation) return;

    const conversationId = activeConversation.id;
    const userMessage = { id: makeId("message"), role: "user", content: clean.slice(0, 5000), createdAt: new Date().toISOString() };
    const assistantId = makeId("message");
    const assistantMessage = { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString() };
    const history = [...activeConversation.messages, userMessage].slice(-20);
    const nextTitle = activeConversation.title === "New conversation" ? titleFromPrompt(clean) : activeConversation.title;

    setError("");
    setInput("");
    setLoading(true);
    patchConversation(conversationId, (conversation) => ({
      ...conversation,
      title: nextTitle,
      messages: [...conversation.messages, userMessage, assistantMessage].slice(-60),
    }));

    const controller = new AbortController();
    abortRef.current = controller;
    let streamedText = "";
    let responseId = "";

    try {
      const response = await fetch("/api/grace-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          history,
          previousResponseId: activeConversation.previousResponseId || "",
          workspace: activeWorkspace.id,
          context: sharedContext,
          memories,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("application/json")) {
        const data = await response.json().catch(() => ({}));
        if (data.code === "OPENAI_NOT_CONFIGURED") setConnected(false);
        throw new Error(data.error || "Grace AI could not complete that request.");
      }

      setConnected(true);
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Grace AI did not return a readable response.");
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "meta" && event.responseId) responseId = event.responseId;
          if (event.type === "delta" && event.delta) {
            streamedText += event.delta;
            patchConversation(conversationId, (conversation) => ({
              ...conversation,
              messages: conversation.messages.map((message) => message.id === assistantId
                ? { ...message, content: streamedText }
                : message),
            }), false);
          }
          if (event.type === "done" && event.responseId) responseId = event.responseId;
          if (event.type === "error") throw new Error(event.error || "Grace AI could not complete that response.");
        }
      }

      if (!streamedText.trim()) throw new Error("Grace AI did not return a response. Please try again.");
      patchConversation(conversationId, { previousResponseId: responseId || activeConversation.previousResponseId || "" });
    } catch (requestError) {
      if (requestError?.name === "AbortError") {
        patchConversation(conversationId, (conversation) => ({
          ...conversation,
          messages: conversation.messages.map((message) => message.id === assistantId
            ? { ...message, content: streamedText.trim() || "Response stopped." }
            : message),
        }));
      } else {
        setError(requestError?.message || "Grace AI could not connect. Check your internet connection and try again.");
        patchConversation(conversationId, (conversation) => ({
          ...conversation,
          messages: conversation.messages.filter((message) => message.id !== assistantId || message.content.trim()),
        }));
      }
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <main className="appPageShell graceAiV8Shell">
      <BrandHeader />
      <div className="pageWrap graceAiPage graceAiV8Page">
        <section className="pageHeading moduleHeading graceAiHeading graceAiV8Heading">
          <div>
            <p className="eyebrow">Grace AI Core • Powered by OpenAI</p>
            <h1>One trusted assistant across your <span className="scriptAccent">whole life.</span></h1>
            <p>Choose a workspace, share only the context you approve, and keep separate conversations for planning, creating, property operations, and voice workflows.</p>
          </div>
          <div className={`connectionPill ${connected ? "connected" : connected === false ? "notConnected" : "checking"}`}>
            <span />
            {connected ? "OpenAI connected" : connected === false ? "Setup needed" : "Checking connection"}
          </div>
        </section>

        {connected === false && (
          <section className="aiSetupCard">
            <div>
              <p className="eyebrow">One-time setup</p>
              <h2>Connect Grace AI to OpenAI</h2>
              <p>Add <code>OPENAI_API_KEY</code> to your local <code>.env.local</code> file and to Vercel Environment Variables. The key stays server-side and is never sent to the browser.</p>
            </div>
            <div className="setupSteps">
              <span>1</span><p>Create <strong>.env.local</strong> in the project folder.</p>
              <span>2</span><p>Add <strong>OPENAI_API_KEY=your_key_here</strong>.</p>
              <span>3</span><p>Restart the local server or redeploy Vercel.</p>
            </div>
          </section>
        )}

        <section className="aiWorkspaceSwitcher" aria-label="Grace AI workspaces">
          {AI_WORKSPACES.map((workspace) => (
            <button
              type="button"
              key={workspace.id}
              className={activeWorkspace.id === workspace.id ? "active" : ""}
              onClick={() => switchWorkspace(workspace.id)}
              aria-pressed={activeWorkspace.id === workspace.id}
            >
              <span>{workspace.icon}</span>
              <strong>{workspace.shortLabel}</strong>
              <small>{workspace.description}</small>
            </button>
          ))}
        </section>

        <div className="graceAiV8Toolbar">
          <button type="button" onClick={() => setHistoryOpen((current) => !current)} aria-expanded={historyOpen}>☰ Conversations</button>
          <button type="button" onClick={() => startConversation(activeWorkspace.id)}>＋ New chat</button>
          <button type="button" onClick={() => setMemoryOpen((current) => !current)} aria-expanded={memoryOpen}>♡ Memory & context</button>
          <Link href="/workspaces">Open workspace hub →</Link>
        </div>

        {notice && <div className="aiToast" role="status">{notice}</div>}

        <section className={`graceAiV8Grid ${historyOpen ? "historyOpen" : ""} ${memoryOpen ? "memoryOpen" : ""}`}>
          <aside className="aiConversationRail" aria-label="Conversation history">
            <div className="moduleCardHeader">
              <div><p className="eyebrow">Local history</p><h2>Conversations</h2></div>
              <button className="aiIconButton" type="button" onClick={() => startConversation(activeWorkspace.id)} aria-label="Start new conversation">＋</button>
            </div>
            <div className="aiConversationList">
              {sortedConversations.map((conversation) => {
                const workspace = workspaceById(conversation.workspace);
                return (
                  <article className={conversation.id === activeConversation.id ? "active" : ""} key={conversation.id}>
                    <button type="button" className="aiConversationOpen" onClick={() => { setActiveConversationId(conversation.id); setHistoryOpen(false); }}>
                      <span>{workspace.icon}</span>
                      <div><strong>{conversation.title}</strong><small>{workspace.shortLabel} • {formatConversationDate(conversation.updatedAt)}</small></div>
                    </button>
                    <button type="button" className="aiConversationDelete" onClick={() => deleteConversation(conversation.id)} aria-label={`Delete ${conversation.title}`}>×</button>
                  </article>
                );
              })}
            </div>
            <button type="button" className="secondaryButton aiClearHistory" onClick={clearAllConversations}>Clear conversation history</button>
            <p className="aiLocalOnlyNote">History is stored on this device until accounts and cloud sync are added.</p>
          </aside>

          <section className="chatCard aiV8ChatCard" aria-label="Grace AI conversation">
            <header className="aiChatHeader">
              <div>
                <span>{activeWorkspace.icon}</span>
                <div><p>{activeWorkspace.label}</p><input aria-label="Conversation title" value={activeConversation.title} onChange={(event) => patchConversation(activeConversation.id, { title: event.target.value.slice(0, 72) })} onBlur={() => { if (!activeConversation.title.trim()) patchConversation(activeConversation.id, { title: "New conversation" }); }} /></div>
              </div>
              <button type="button" onClick={renameConversation}>Rename</button>
            </header>

            <div className="chatWindow aiV8ChatWindow" aria-live="polite">
              {activeConversation.messages.map((message) => (
                <article className={`message ${message.role}`} key={message.id}>
                  <span className="messageRole">{message.role === "assistant" ? "Grace AI" : "You"}</span>
                  <p>{message.content || (loading ? "Thinking through your request…" : "")}</p>
                  {message.role === "assistant" && message.content && (
                    <div className="messageActions">
                      <button type="button" onClick={() => copyText(message.content)}>Copy</button>
                      <button type="button" onClick={() => saveResponse(message)}>Save</button>
                    </div>
                  )}
                </article>
              ))}
              <div ref={chatEndRef} />
            </div>

            {error && <div className="chatError" role="alert">{error}</div>}

            <div className="aiPromptChips" aria-label="Suggested prompts">
              {activeWorkspace.prompts.map((prompt) => <button type="button" key={prompt} onClick={() => send(prompt)} disabled={loading}>{prompt}</button>)}
            </div>

            <div className="chatComposer aiV8Composer">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder={`Ask Grace AI in ${activeWorkspace.shortLabel}…`}
                maxLength={5000}
                aria-label="Message Grace AI"
              />
              <div>
                <small>Enter to send • Shift + Enter for a new line • Only approved context is shared</small>
                {loading
                  ? <button className="button secondaryButton" type="button" onClick={stopResponse}>Stop</button>
                  : <button className="button gold" type="button" onClick={() => send()} disabled={!input.trim()}>Send</button>}
              </div>
            </div>
          </section>

          <aside className="aiMemoryRail" aria-label="Grace Memory and shared context">
            <section>
              <div className="moduleCardHeader"><div><p className="eyebrow">Privacy control</p><h2>Shared Context</h2></div></div>
              <label className="aiContextToggle">
                <input type="checkbox" checked={includeContext} onChange={(event) => setIncludeContext(event.target.checked)} />
                <span><strong>Use my app context</strong><small>Share a limited summary for more relevant answers.</small></span>
              </label>
              <div className="aiContextChips">
                {includeContext ? sharedContextLabels.map((label) => <span key={label}>{label}</span>) : <p>Context is off for this conversation.</p>}
              </div>
              <p className="aiPrivacyNote">Grace AI does not automatically send full journals, uploaded files, passwords, payment details, or private documents.</p>
            </section>

            <section>
              <div className="moduleCardHeader"><div><p className="eyebrow">You choose</p><h2>Grace Memory</h2></div><span className="countPill">{memories.length}</span></div>
              <div className="aiMemoryComposer">
                <textarea value={newMemory} onChange={(event) => setNewMemory(event.target.value)} maxLength={300} placeholder="Example: Keep meal plans dairy-free for my youngest child." />
                <button type="button" className="button gold" onClick={addMemory} disabled={!newMemory.trim()}>Remember this</button>
              </div>
              <div className="aiMemoryList">
                {memories.length ? memories.map((memory) => (
                  <article key={memory.id}><p>{memory.text}</p><button type="button" onClick={() => removeMemory(memory.id)} aria-label="Delete memory">×</button></article>
                )) : <p className="aiEmptyCopy">Nothing is remembered until you add it here.</p>}
              </div>
            </section>

            <section>
              <div className="moduleCardHeader"><div><p className="eyebrow">Keep useful work</p><h2>Saved Responses</h2></div><span className="countPill">{savedResponses.length}</span></div>
              <div className="aiSavedList">
                {savedResponses.slice(0, 5).map((item) => (
                  <article key={item.id}><strong>{item.title}</strong><small>{workspaceById(item.workspace).shortLabel} • {formatConversationDate(item.createdAt)}</small><div><button type="button" onClick={() => copyText(item.content)}>Copy</button><button type="button" onClick={() => setSavedResponses((current) => current.filter((saved) => saved.id !== item.id))}>Delete</button></div></article>
                ))}
                {!savedResponses.length && <p className="aiEmptyCopy">Use Save beneath any Grace AI response.</p>}
              </div>
            </section>
          </aside>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
