"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PageHeader from "../components/PageHeader";

function GraceAIChat() {
  const params = useSearchParams();
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi, I’m Grace. Tell me what you need help organizing today." }
  ]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const prompt = params.get("prompt");
    if (prompt) setInput(prompt);
  }, [params]);

  async function sendMessage(event) {
    event.preventDefault();
    const content = input.trim();
    if (!content || status === "Thinking…") return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setStatus("Thinking…");

    try {
      const response = await fetch("/api/grace-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Grace AI could not respond.");
      setMessages((current) => [...current, { role: "assistant", content: data.message }]);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <div className="ai-layout">
      <section className="chat-panel">
        <div className="chat-messages" aria-live="polite">
          {messages.map((message, index) => (
            <article className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
              <span>{message.role === "assistant" ? "Grace" : "You"}</span>
              <p>{message.content}</p>
            </article>
          ))}
        </div>

        <form className="chat-form" onSubmit={sendMessage}>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Grace to plan, organize, write, or simplify..." rows="4" />
          <div>
            <small>{status}</small>
            <button type="submit">Send to Grace</button>
          </div>
        </form>
      </section>

      <aside className="ai-sidebar">
        <p className="card-label">TRY ASKING</p>
        {[
          "Plan a peaceful week for my family",
          "Create a quick allergy-aware meal plan",
          "Build a 30-minute home workout",
          "Give me five content ideas",
          "Help me review my trading checklist"
        ].map((prompt) => (
          <button key={prompt} onClick={() => setInput(prompt)}>{prompt}</button>
        ))}
        <p className="ai-note">Important actions such as purchases, bookings, messages, and calendar changes should always require your approval.</p>
      </aside>
    </div>
  );
}

export default function GraceAIPage() {
  return (
    <div className="standard-page page-width">
      <PageHeader eyebrow="YOUR AI LIFE ASSISTANT" title="Grace AI" description="One peaceful place to plan, organize, create, and think through your next step." />
      <Suspense fallback={<p>Loading Grace AI…</p>}>
        <GraceAIChat />
      </Suspense>
    </div>
  );
}
