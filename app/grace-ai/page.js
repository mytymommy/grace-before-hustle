"use client";

import { useEffect, useRef, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { readJSON, writeJSON } from "../lib/storage";

const quickPrompts = [
  "Plan a peaceful day around faith, family, fitness, and work.",
  "Give me 5 content ideas across my pillars.",
  "Build tomorrow’s routine around homeschool, dinner, and family time.",
  "Create a simple grocery list for quick family dinners.",
  "Review my MNQ checklist and point out any missing discipline step.",
];

const welcomeMessage = {
  role: "assistant",
  content: "Hi, I’m Grace AI. What would you like help organizing, creating, or reviewing today?",
};

export default function GraceAIPage() {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const savedMessages = readJSON("gbh-grace-ai-messages", [welcomeMessage]);
    const dashboardPrompt = window.localStorage.getItem("gbh-grace-ai-prompt") || "";
    setMessages(Array.isArray(savedMessages) && savedMessages.length ? savedMessages.slice(-30) : [welcomeMessage]);
    if (dashboardPrompt) {
      setInput(dashboardPrompt);
      window.localStorage.removeItem("gbh-grace-ai-prompt");
    }

    fetch("/api/grace-ai")
      .then((response) => response.json())
      .then((data) => setConnected(Boolean(data.connected)))
      .catch(() => setConnected(false))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-grace-ai-messages", messages.slice(-30));
  }, [messages, ready]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function send(text = input) {
    const clean = String(text || "").trim();
    if (!clean || loading) return;

    setError("");
    const nextMessages = [...messages, { role: "user", content: clean }].slice(-20);
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/grace-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();

      if (data.code === "OPENAI_NOT_CONFIGURED") {
        setConnected(false);
        setError("Grace AI is ready in the app, but the OpenAI connection has not been added to the server yet.");
        return;
      }

      if (!response.ok) {
        setError(data.error || "Grace AI could not complete that request.");
        return;
      }

      setConnected(true);
      setMessages((current) => [...current, { role: "assistant", content: data.reply }].slice(-30));
    } catch {
      setError("Grace AI could not connect. Check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function clearConversation() {
    setMessages([welcomeMessage]);
    setError("");
  }

  function handleComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap graceAiPage">
        <section className="pageHeading moduleHeading graceAiHeading">
          <div>
            <p className="eyebrow">Grace AI • Powered by OpenAI</p>
            <h1>Your faith-first planning and <span className="scriptAccent">creative assistant.</span></h1>
            <p>Organize your day, create content, plan meals, review routines, and turn ideas into peaceful next steps.</p>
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
              <p>Add <code>OPENAI_API_KEY</code> to your local <code>.env.local</code> file and to Vercel Environment Variables. The key stays on the server and is never placed in the browser.</p>
            </div>
            <div className="setupSteps">
              <span>1</span><p>Create <strong>.env.local</strong> in the project folder.</p>
              <span>2</span><p>Add <strong>OPENAI_API_KEY=your_key_here</strong>.</p>
              <span>3</span><p>Restart <strong>npm.cmd run dev</strong>.</p>
            </div>
          </section>
        )}

        <section className="graceAiWorkspace">
          <aside className="aiPromptRail">
            <div className="moduleCardHeader">
              <div><p className="eyebrow">Try asking</p><h2>Quick Prompts</h2></div>
            </div>
            <div className="quickPrompts">
              {quickPrompts.map((prompt) => (
                <button key={prompt} type="button" onClick={() => send(prompt)} disabled={loading}>
                  <span>✦</span>{prompt}
                </button>
              ))}
            </div>
            <button className="secondaryButton clearChatButton" type="button" onClick={clearConversation}>Start a fresh conversation</button>
          </aside>

          <section className="chatCard" aria-label="Grace AI conversation">
            <div className="chatWindow" aria-live="polite">
              {messages.map((message, index) => (
                <article className={`message ${message.role}`} key={`${message.role}-${index}`}>
                  <span className="messageRole">{message.role === "assistant" ? "Grace AI" : "You"}</span>
                  <p>{message.content}</p>
                </article>
              ))}
              {loading && <article className="message assistant thinking"><span className="messageRole">Grace AI</span><p>Thinking through your request…</p></article>}
              <div ref={chatEndRef} />
            </div>

            {error && <div className="chatError" role="alert">{error}</div>}

            <div className="chatComposer">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Ask Grace AI…"
                maxLength={4000}
                aria-label="Message Grace AI"
              />
              <div>
                <small>Press Enter to send • Shift + Enter for a new line</small>
                <button className="button gold" type="button" onClick={() => send()} disabled={loading || !input.trim()}>{loading ? "Thinking…" : "Send"}</button>
              </div>
            </div>
          </section>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
