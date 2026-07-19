"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const defaultItems = [
  { id: 1, text: "Bible time", done: false },
  { id: 2, text: "Homeschool lesson", done: false },
  { id: 3, text: "Grocery pickup", done: false }
];

const storageKey = "gbh-v6-dashboard";

export default function DashboardPage() {
  const [items, setItems] = useState(defaultItems);
  const [priority, setPriority] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, loaded]);

  const completed = items.filter((item) => item.done).length;
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0;
  const date = useMemo(() => new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  }).format(new Date()), []);

  function addItem(event) {
    event.preventDefault();
    const text = priority.trim();
    if (!text) return;
    setItems((current) => [...current, { id: Date.now(), text, done: false }]);
    setPriority("");
  }

  function toggleItem(id) {
    setItems((current) => current.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    ));
  }

  return (
    <div className="dashboard page-width">
      <section className="dashboard-intro">
        <div>
          <p className="eyebrow">{date}</p>
          <h1>Today&apos;s <span>Grace</span><br />List</h1>
          <p>Move through today with peace, purpose, and room for grace.</p>
        </div>

        <article className="journey-card">
          <div className="progress-ring" style={{ "--progress": `${percent * 3.6}deg` }}>
            <div><strong>{percent}%</strong><span>{completed}/{items.length} complete</span></div>
          </div>
          <div>
            <p className="card-label">YOUR GRACE JOURNEY</p>
            <h2>Rooted</h2>
            <p>Building peaceful foundations.</p>
          </div>
        </article>
      </section>

      <form className="priority-form" onSubmit={addItem}>
        <span className="priority-leaf">❧</span>
        <label>
          <span>ONE THING THAT MATTERS MOST TODAY</span>
          <input value={priority} onChange={(e) => setPriority(e.target.value)} placeholder="Write your peaceful priority..." />
        </label>
        <button type="submit">Add to List</button>
      </form>

      <section className="dashboard-grid">
        <article className="dashboard-card">
          <h3>◎ TODAY&apos;S PRIORITIES</h3>
          <div className="checklist">
            {items.slice(0, 5).map((item) => (
              <label key={item.id} className={item.done ? "done" : ""}>
                <input type="checkbox" checked={item.done} onChange={() => toggleItem(item.id)} />
                <span>{item.text}</span>
              </label>
            ))}
          </div>
          <button className="text-button" onClick={() => document.querySelector(".priority-form input")?.focus()}>＋ Add priority</button>
        </article>

        <article className="dashboard-card">
          <h3>▤ TODAY&apos;S SCHEDULE</h3>
          <div className="schedule-list">
            <p><strong>8:00 AM</strong><span>Bible & prayer</span></p>
            <p><strong>9:30 AM</strong><span>Homeschool</span></p>
            <p><strong>12:30 PM</strong><span>Lunch & reset</span></p>
            <p><strong>2:00 PM</strong><span>Content time</span></p>
            <p><strong>6:00 PM</strong><span>Family dinner</span></p>
          </div>
          <Link href="/routines">Edit routine →</Link>
        </article>

        <article className="dashboard-card">
          <h3>♡ SCRIPTURE FOR TODAY</h3>
          <blockquote>“Commit your way to the LORD; trust in Him and He will act.”</blockquote>
          <p>Psalm 37:5</p>
          <Link href="/grace-ai">Reflect with Grace →</Link>
        </article>

        <article className="dashboard-card">
          <h3>✧ DAILY PRAYER</h3>
          <p>Lord, thank You for this day. Help me lead my home with grace, love, wisdom, and a peaceful heart. Guide my steps and align my plans with Your will. Amen.</p>
          <Link href="/grace-ai">Open prayer journal →</Link>
        </article>
      </section>

      <section className="ai-strip">
        <h3>✦ GRACE AI SUGGESTIONS</h3>
        <div>
          {["Plan my week", "Build a grocery list", "Workout for today", "Prayer for my family", "Homeschool help"].map((label) => (
            <Link href={`/grace-ai?prompt=${encodeURIComponent(label)}`} key={label}>{label}</Link>
          ))}
          <Link href="/grace-ai" className="ask-ai">Ask Grace AI</Link>
        </div>
      </section>
    </div>
  );
}
