"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const initialAnchors = [
  { id: 1, icon: "✝", label: "Faith Time", xp: 25, done: false },
  { id: 2, icon: "💧", label: "Hydration", xp: 5, done: false },
  { id: 3, icon: "🍗", label: "Protein Goal", xp: 10, done: false },
  { id: 4, icon: "💪", label: "Movement", xp: 20, done: false },
  { id: 5, icon: "🌅", label: "Morning Tidy Reset", xp: 10, done: false },
  { id: 6, icon: "🌙", label: "Evening Tidy Reset", xp: 10, done: false },
  { id: 7, icon: "⭐", label: "One Purpose Task", xp: 15, done: false },
  { id: 8, icon: "🕊", label: "Protected Peace", xp: 15, done: false },
];

const schedule = [
  ["🌅", "6:30–7:30 AM", "Morning Routine"],
  ["✝", "7:00–8:00 AM", "Faith Block"],
  ["💄", "8:00–8:30 AM", "Get Ready + Reset"],
  ["📈", "8:00–9:30 AM", "Trading Block"],
  ["💪", "10:00–11:00 AM", "Fitness + Movement"],
  ["📚", "11:00 AM–1:30 PM", "Homeschool + Family"],
  ["☕", "1:30–2:00 PM", "Afternoon Reset"],
  ["🎬", "2:00–4:00 PM", "Content + Business"],
  ["🏠", "4:00–5:00 PM", "Home Project / Organization"],
  ["🍽", "5:00–7:00 PM", "Dinner + Family Time"],
  ["🌙", "7:00–8:30 PM", "Evening Reset"],
  ["🌃", "8:30–10:00 PM", "Light Work / Planning"],
];

const futureSelf = [
  "Calm, feminine, and boldly led by Christ",
  "Emotionally disciplined and grounded in peace",
  "Financially free with stable income streams",
  "Physically strong with healthy energy",
  "Spiritually mature and bold for Christ",
  "Mentally focused with a peaceful home and mind",
  "A present wife and joyful mother",
  "Purpose-led work that glorifies God",
];

function loadState(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function Dashboard() {
  const [active, setActive] = useState("home");
  const [anchors, setAnchors] = useState(initialAnchors);
  const [futureOpen, setFutureOpen] = useState(true);
  const [wins, setWins] = useState("");
  const [challenges, setChallenges] = useState("");
  const [adjustments, setAdjustments] = useState("");
  const [prayers, setPrayers] = useState([]);
  const [prayerText, setPrayerText] = useState("");
  const [contentTitle, setContentTitle] = useState("");
  const [contentLog, setContentLog] = useState([]);
  const [income, setIncome] = useState([]);
  const [incomeAmount, setIncomeAmount] = useState("");

  useEffect(() => {
    setAnchors(loadState("gbh-anchors", initialAnchors));
    setWins(loadState("gbh-wins", ""));
    setChallenges(loadState("gbh-challenges", ""));
    setAdjustments(loadState("gbh-adjustments", ""));
    setPrayers(loadState("gbh-prayers", []));
    setContentLog(loadState("gbh-content", []));
    setIncome(loadState("gbh-income", []));
  }, []);

  useEffect(() => localStorage.setItem("gbh-anchors", JSON.stringify(anchors)), [anchors]);
  useEffect(() => localStorage.setItem("gbh-wins", JSON.stringify(wins)), [wins]);
  useEffect(() => localStorage.setItem("gbh-challenges", JSON.stringify(challenges)), [challenges]);
  useEffect(() => localStorage.setItem("gbh-adjustments", JSON.stringify(adjustments)), [adjustments]);
  useEffect(() => localStorage.setItem("gbh-prayers", JSON.stringify(prayers)), [prayers]);
  useEffect(() => localStorage.setItem("gbh-content", JSON.stringify(contentLog)), [contentLog]);
  useEffect(() => localStorage.setItem("gbh-income", JSON.stringify(income)), [income]);

  const totalXP = anchors.reduce((sum, item) => sum + (item.done ? item.xp : 0), 0);
  const maxXP = anchors.reduce((sum, item) => sum + item.xp, 0);
  const score = Math.round((totalXP / maxXP) * 100);
  const completed = anchors.filter((item) => item.done).length;
  const incomeTotal = income.reduce((sum, item) => sum + item.amount, 0);

  function Header() {
    return (
      <header className="appHeader">
        <Link href="/" className="backLink">‹</Link>
        <div className="appBrand">
          <div className="smallHeart">♡</div>
          <div>
            <strong>GRACE BEFORE HUSTLE</strong>
            <span>Faith-led • Grace-filled • Intentional living</span>
          </div>
        </div>
        <div className="streak">🔥<small>1 DAY</small></div>
      </header>
    );
  }

  function BottomNav() {
    const tabs = [
      ["home", "🏠", "HUD"],
      ["routine", "📅", "Routine"],
      ["wellness", "💪", "Wellness"],
      ["content", "📣", "Content"],
      ["faith", "✝", "Faith"],
      ["legacy", "♛", "Legacy"],
    ];
    return (
      <nav className="bottomNav">
        {tabs.map(([id, icon, label]) => (
          <button className={active === id ? "active" : ""} key={id} onClick={() => setActive(id)}>
            <span>{icon}</span><small>{label}</small>
          </button>
        ))}
      </nav>
    );
  }

  return (
    <main className="dashboardShell">
      <Header />

      <section className="rankStrip">
        <span>D-RANK · {totalXP} XP</span>
        <span>{Math.max(0, 300 - totalXP)} XP to C-Rank</span>
        <div><i style={{ width: `${Math.min(100, (totalXP / 300) * 100)}%` }} /></div>
      </section>

      {active === "home" && (
        <div className="appContent">
          <div className="scoreWrap">
            <div className="scoreCircle" style={{ "--score": `${score * 3.6}deg` }}>
              <div><strong>{score}%</strong><span>DAILY SCORE</span></div>
            </div>
            <p>{completed}/{anchors.length} anchors</p>
          </div>

          <section className="identityCard">
            <p>D-RANK · THE FAITH-ANCHORED WOMAN</p>
            <em>Structure Keeper protocols active. Household systems improving. Confidence growing.</em>
          </section>

          <section className="panel">
            <button className="panelTitle" onClick={() => setFutureOpen(!futureOpen)}>
              <span>👁 FUTURE VERSION OF ME</span><span>{futureOpen ? "▲" : "▼"}</span>
            </button>
            {futureOpen && (
              <ul className="futureList">
                {futureSelf.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </section>

          <h2 className="sectionLabel">DAILY ANCHORS</h2>
          <div className="anchorList">
            {anchors.map((item) => (
              <label className="anchorRow" key={item.id}>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setAnchors((current) =>
                      current.map((anchor) =>
                        anchor.id === item.id ? { ...anchor, done: !anchor.done } : anchor
                      )
                    )
                  }
                />
                <span className="anchorIcon">{item.icon}</span>
                <strong>{item.label}</strong>
                <small>+{item.xp}</small>
              </label>
            ))}
          </div>

          <h2 className="sectionLabel">DAILY REFLECTION</h2>
          <div className="reflectionGrid">
            <label>Wins<textarea value={wins} onChange={(e) => setWins(e.target.value)} placeholder="What went well?" /></label>
            <label>Challenges<textarea value={challenges} onChange={(e) => setChallenges(e.target.value)} placeholder="What felt difficult?" /></label>
            <label>Adjustments<textarea value={adjustments} onChange={(e) => setAdjustments(e.target.value)} placeholder="What will you change tomorrow?" /></label>
          </div>
        </div>
      )}

      {active === "routine" && (
        <div className="appContent">
          <section className="dayCard">
            <p>TODAY · TAP TO PLAN</p>
            <h1>MONDAY</h1>
            <span>Faith • Family • Fitness • Financial Freedom • Femininity • Peace • Purpose</span>
          </section>
          <div className="summaryTiles">
            <div><span>ANCHORS</span><strong>{completed}/{anchors.length}</strong></div>
            <div><span>SCHEDULE</span><strong>0/{schedule.length}</strong></div>
            <div><span>WEEKLY</span><strong>0/4</strong></div>
          </div>
          <h2 className="sectionLabel">DAILY SCHEDULE</h2>
          <div className="scheduleList">
            {schedule.map(([icon, time, title]) => (
              <details key={`${time}-${title}`}>
                <summary><span>{icon}</span><div><small>{time}</small><strong>{title}</strong></div><b>0/5</b></summary>
                <div className="detailBody">Add checklist items for this time block in the next version.</div>
              </details>
            ))}
          </div>
        </div>
      )}

      {active === "wellness" && (
        <div className="appContent">
          <div className="tabPills">
            <button className="selected">Workout</button><button>Nutrition</button><button>Groceries</button><button>Progress</button>
          </div>
          <section className="workoutCard">
            <h2>💪 LOWER BODY STRENGTH</h2>
            <p>Glute + Hip Focus</p>
            {["Squats × 12", "RDLs × 10", "Hip Thrusts × 15", "Glute Bridges × 15", "Bulgarian Split Squats × 10/leg", "Walking Lunges × 10/leg", "Core / posture work × 10 min"].map((move, index) => (
              <div className="workoutRow" key={move}><span>{index + 1}</span><strong>{move}</strong></div>
            ))}
          </section>
        </div>
      )}

      {active === "content" && (
        <div className="appContent">
          <div className="tabPills">
            <button className="selected">Log</button><button>Pillars</button><button>Goals</button><button>Social</button>
          </div>
          <section className="formCard">
            <h2>LOG CONTENT</h2>
            <label>Platform<select><option>TikTok</option><option>Instagram</option><option>YouTube</option><option>Pinterest</option><option>Facebook</option></select></label>
            <label>Content Pillar<select><option>Faith-Centered Motherhood</option><option>Home</option><option>Beauty</option><option>Financial Freedom</option></select></label>
            <label>Topic / Title<input value={contentTitle} onChange={(e) => setContentTitle(e.target.value)} placeholder="What is this piece about?" /></label>
            <button className="wideButton" onClick={() => {
              if (!contentTitle.trim()) return;
              setContentLog((current) => [...current, { id: Date.now(), title: contentTitle, platform: "TikTok" }]);
              setContentTitle("");
            }}>+ LOG POST</button>
          </section>
          <div className="simpleList">
            {contentLog.length === 0 ? <em>No content logged yet.</em> : contentLog.map((item) => <div key={item.id}><strong>{item.title}</strong><span>{item.platform}</span></div>)}
          </div>
        </div>
      )}

      {active === "faith" && (
        <div className="appContent">
          <section className="faithHero">
            <div>✝</div><h1>FAITH HUB</h1><p>Grace-led prayer, Scripture, and spiritual growth.</p>
          </section>
          <div className="tabPills">
            <button className="selected">Prayers</button><button>Believing For</button><button>Bible Study</button>
          </div>
          <section className="formCard">
            <h2>PRAYER LIST</h2>
            <div className="inlineForm">
              <input value={prayerText} onChange={(e) => setPrayerText(e.target.value)} placeholder="Add a prayer request" />
              <button onClick={() => {
                if (!prayerText.trim()) return;
                setPrayers((current) => [...current, { id: Date.now(), text: prayerText, answered: false }]);
                setPrayerText("");
              }}>+ ADD</button>
            </div>
          </section>
          <div className="simpleList">
            {prayers.length === 0 ? <em>Your prayer list is empty.</em> : prayers.map((prayer) => (
              <label key={prayer.id}><input type="checkbox" checked={prayer.answered} onChange={() => setPrayers((current) => current.map((item) => item.id === prayer.id ? {...item, answered: !item.answered} : item))}/><strong>{prayer.text}</strong><span>{prayer.answered ? "Answered" : "Active"}</span></label>
            ))}
          </div>
        </div>
      )}

      {active === "legacy" && (
        <div className="appContent">
          <div className="tabPills">
            <button className="selected">Legacy</button><button>$1M Goal</button><button>Vision</button><button>Estate</button>
          </div>
          <section className="missionCard">
            <p>$1,000,000 MISSION</p>
            <h1>${incomeTotal.toLocaleString()}</h1>
            <span>Logged toward the family legacy goal</span>
            <div className="missionStats">
              <div><small>REMAINING</small><strong>${Math.max(0, 1000000 - incomeTotal).toLocaleString()}</strong></div>
              <div><small>DAILY TARGET</small><strong>$3,000</strong></div>
              <div><small>MONTHLY TARGET</small><strong>$95,000</strong></div>
            </div>
          </section>
          <section className="formCard">
            <h2>LOG INCOME</h2>
            <label>Amount ($)<input type="number" value={incomeAmount} onChange={(e) => setIncomeAmount(e.target.value)} /></label>
            <button className="wideButton" onClick={() => {
              const amount = Number(incomeAmount);
              if (!amount) return;
              setIncome((current) => [...current, { id: Date.now(), amount }]);
              setIncomeAmount("");
            }}>+ LOG INCOME</button>
          </section>
          <section className="dreamAssets">
            <h2>DREAM ASSETS</h2>
            {[
              ["Starter / Investment Home", "$150K–$350K"],
              ["Luxury Primary Home", "$500K–$1.5M"],
              ["Family Compound / Estate", "$1M–$5M"],
              ["Acreage / Land", "$50K–$500K"],
              ["Business Property", "$200K–$2M"],
            ].map(([name, range], index) => (
              <div key={name}><span>{["🏠","🏡","🏰","🌳","🏢"][index]}</span><div><strong>{name}</strong><small>{range}</small></div><b>LOCKED</b></div>
            ))}
          </section>
        </div>
      )}

      <button className="graceAI" title="Grace AI">♡</button>
      <BottomNav />
    </main>
  );
}
