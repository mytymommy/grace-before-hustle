"use client";

import { useEffect, useMemo, useState } from "react";

const starterTasks = [
  "Time with God",
  "Kids’ activities",
  "Grocery run",
  "Cook dinner",
  "Family time",
  "Evening reset",
];

function makeStarterTasks() {
  return starterTasks.map((text, index) => ({ id: index + 1, text, done: false }));
}

function BrandMark({ compact = false }) {
  return (
    <div className={`brand-mark ${compact ? "compact" : ""}`} aria-label="Grace Before Hustle">
      <svg viewBox="0 0 120 110" role="img" aria-hidden="true">
        <path className="heart-outline" d="M60 98C42 82 12 61 12 35C12 17 34 9 48 25C53 31 57 36 60 41C63 36 67 31 72 25C86 9 108 17 108 35C108 61 78 82 60 98Z" />
        <path className="branch-stem" d="M39 71C53 64 67 53 79 35" />
        <path className="leaf" d="M47 64C40 60 36 54 37 48C44 49 49 54 50 61Z" />
        <path className="leaf" d="M57 57C51 52 50 45 52 40C59 42 63 48 62 54Z" />
        <path className="leaf" d="M67 49C63 43 64 37 68 32C74 36 76 42 73 48Z" />
        <path className="leaf" d="M55 67C62 64 68 65 72 69C67 75 60 76 54 72Z" />
        <path className="leaf" d="M65 59C72 56 78 58 81 63C75 68 68 68 63 64Z" />
      </svg>
      <div>
        <strong>Grace Before Hustle</strong>
        <span>Faith • Family • Purpose</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [tasks, setTasks] = useState(makeStarterTasks);
  const [newTask, setNewTask] = useState("");
  const [focus, setFocus] = useState("Choose peace over perfection");
  const [scripture, setScripture] = useState(
    "Commit your work to the Lord, and your plans will be established. — Proverbs 16:3"
  );
  const [waitlistMessage, setWaitlistMessage] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("gbh-tasks-v1");
      const savedFocus = localStorage.getItem("gbh-focus-v1");
      const savedScripture = localStorage.getItem("gbh-scripture-v1");
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      if (savedFocus) setFocus(savedFocus);
      if (savedScripture) setScripture(savedScripture);
    } catch {
      setTasks(makeStarterTasks());
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("gbh-tasks-v1", JSON.stringify(tasks));
  }, [tasks, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("gbh-focus-v1", focus);
  }, [focus, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("gbh-scripture-v1", scripture);
  }, [scripture, ready]);

  const completeCount = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const percentage = tasks.length ? Math.round((completeCount / tasks.length) * 100) : 0;

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  }

  function addTask(event) {
    event.preventDefault();
    const value = newTask.trim();
    if (!value) return;
    setTasks((current) => [...current, { id: Date.now(), text: value, done: false }]);
    setNewTask("");
  }

  function removeTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function submitWaitlist(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    setWaitlistMessage(`Thank you! ${email} is on the founding waitlist.`);
    form.reset();
  }

  return (
    <main>
      <header className="topbar">
        <BrandMark compact />
        <nav aria-label="Main navigation">
          <a href="#system">Life System</a>
          <a href="#grace-list">Grace List</a>
          <a href="#waitlist">Waitlist</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A faith-first life management system</p>
          <h1>
            Build a peaceful life with <em>God at the center.</em>
          </h1>
          <p className="lead">
            Grace Before Hustle helps Christian women organize faith, family, home,
            wellness, finances, and purpose—without sacrificing peace.
          </p>
          <div className="actions">
            <a className="button dark" href="#grace-list">Start My Grace List</a>
            <a className="button light" href="#system">Explore the System</a>
          </div>
          <div className="proof-row">
            <span>Faith-led planning</span>
            <span>Family-centered systems</span>
            <span>Gentle structure</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="glow" />
          <article className="preview-card">
            <BrandMark />
            <p className="card-label">Spend the Evening With Us</p>
            <h2>Today’s Grace List</h2>
            <ul>
              {starterTasks.map((task, index) => (
                <li key={task}><span>{index === 0 ? "♥" : "♡"}</span>{task}</li>
              ))}
            </ul>
            <blockquote>
              “Commit your work to the Lord, and your plans will be established.”
            </blockquote>
            <small>Proverbs 16:3</small>
          </article>
        </div>
      </section>

      <section className="manifesto">
        <p>
          We choose <strong>grace before pressure, presence before perfection,
          and purpose before busywork.</strong>
        </p>
      </section>

      <section id="system" className="section">
        <div className="section-intro">
          <p className="eyebrow">The Complete Life System</p>
          <h2>Everything important, finally working together.</h2>
          <p>Six connected pillars designed to support the whole woman—not only her to-do list.</p>
        </div>

        <div className="pillars">
          {[
            ["01", "Faith", "Scripture, prayer, gratitude, and spiritual growth."],
            ["02", "Family", "Marriage, motherhood, homeschool, and meaningful connection."],
            ["03", "Home", "Meals, cleaning rhythms, organization, and peaceful homemaking."],
            ["04", "Wellness", "Movement, nourishment, rest, and sustainable self-care."],
            ["05", "Stewardship", "Budgeting, saving, giving, income, and investing."],
            ["06", "Purpose", "Content, business, digital products, and God-led ambition."],
          ].map(([number, title, body]) => (
            <article key={title} className="pillar">
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="grace-list" className="section app-section">
        <div className="section-intro left">
          <p className="eyebrow">Interactive Preview</p>
          <h2>Your day, held with grace.</h2>
          <p>Add today’s priorities and fill each signature heart as you complete them. The list saves automatically on this device.</p>
        </div>

        <div className="grace-app">
          <div className="app-header">
            <div>
              <p className="eyebrow">Grace Before Hustle</p>
              <h2>Today’s Grace List</h2>
            </div>
            <button className="reset" onClick={() => setTasks(makeStarterTasks())}>Reset</button>
          </div>

          <label className="field">
            <span>Today’s focus</span>
            <input value={focus} onChange={(event) => setFocus(event.target.value)} maxLength={90} />
          </label>

          <div className="task-list" aria-live="polite">
            {tasks.map((task) => (
              <div className={`task ${task.done ? "done" : ""}`} key={task.id}>
                <button className="heart-button" onClick={() => toggleTask(task.id)} aria-label={task.done ? "Mark incomplete" : "Mark complete"}>
                  {task.done ? "♥" : "♡"}
                </button>
                <span>{task.text}</span>
                <button className="delete-button" onClick={() => removeTask(task.id)} aria-label={`Delete ${task.text}`}>×</button>
              </div>
            ))}
          </div>

          <form className="add-form" onSubmit={addTask}>
            <input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a Grace List item…" maxLength={70} />
            <button className="button dark" type="submit">Add item</button>
          </form>

          <div className="progress-copy">
            <span>Grace List progress</span>
            <strong>{completeCount} of {tasks.length} complete</strong>
          </div>
          <div className="progress-track" aria-label={`${percentage}% complete`}>
            <div className="progress-bar" style={{ width: `${percentage}%` }} />
          </div>

          <label className="field scripture-field">
            <span>Daily Scripture</span>
            <textarea rows="3" value={scripture} onChange={(event) => setScripture(event.target.value)} maxLength={260} />
          </label>
        </div>
      </section>

      <section className="coming-soon">
        <div className="section-intro">
          <p className="eyebrow">Coming Next</p>
          <h2>One system. Every season of life.</h2>
        </div>
        <div className="modules">
          {[
            ["Grace Meals", "Meal plans, grocery lists, allergy-aware swaps"],
            ["Grace Home", "Cleaning, organization, projects, maintenance"],
            ["Grace Faith", "Prayer journal, Bible study, answered prayers"],
            ["Grace Family", "Homeschool, routines, family goals, memories"],
            ["Grace Money", "Budgeting, savings, income, stewardship"],
            ["Grace Purpose", "Content, business, products, launches"],
          ].map(([title, body]) => (
            <div key={title}><strong>{title}</strong><span>{body}</span></div>
          ))}
        </div>
      </section>

      <section id="waitlist" className="waitlist">
        <div>
          <p className="eyebrow">Founding Waitlist</p>
          <h2>Be first to experience the full Life System.</h2>
          <p>Join for early previews, printable Grace Lists, and founding-member updates.</p>
        </div>
        <form onSubmit={submitWaitlist}>
          <input name="email" type="email" placeholder="Your email address" required />
          <button className="button dark" type="submit">Join the waitlist</button>
          <p className="form-message" role="status">{waitlistMessage}</p>
        </form>
      </section>

      <footer>
        <BrandMark compact />
        <p>Faith first. Family always. Purpose daily.</p>
      </footer>
    </main>
  );
}
