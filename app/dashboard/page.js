"use client";

import { useEffect, useMemo, useState } from "react";
import { loadJSON, saveJSON } from "../lib/storage";

const starterAnchors = [
  ["✝", "Faith Time", 25],
  ["💧", "Hydration", 5],
  ["🍗", "Protein Goal", 10],
  ["💪", "Movement", 20],
  ["🌅", "Morning Tidy Reset", 10],
  ["🌙", "Evening Tidy Reset", 10],
  ["⭐", "One Purpose Task", 15],
  ["🕊", "Protected Peace", 15],
].map(([icon, label, xp], index) => ({ id: index + 1, icon, label, xp, done: false }));

const futureSelf = [
  "Calm, feminine, and boldly led by Christ",
  "Emotionally disciplined and grounded in peace",
  "Financially free with stable income streams",
  "Physically strong with healthy energy",
  "Spiritually mature and bold for Christ",
  "A present wife and joyful mother",
  "Purpose-led work that glorifies God",
  "A lifestyle that inspires women toward Christ",
];

export default function DashboardHome() {
  const [anchors, setAnchors] = useState(starterAnchors);
  const [futureOpen, setFutureOpen] = useState(true);
  const [notes, setNotes] = useState({ wins: "", challenges: "", adjustments: "" });

  useEffect(() => {
    setAnchors(loadJSON("gbh-v3-anchors", starterAnchors));
    setNotes(loadJSON("gbh-v3-notes", notes));
  }, []);

  useEffect(() => saveJSON("gbh-v3-anchors", anchors), [anchors]);
  useEffect(() => saveJSON("gbh-v3-notes", notes), [notes]);

  const totalXP = anchors.reduce((sum, item) => sum + (item.done ? item.xp : 0), 0);
  const maxXP = anchors.reduce((sum, item) => sum + item.xp, 0);
  const score = Math.round((totalXP / maxXP) * 100);
  const completed = anchors.filter((item) => item.done).length;

  return (
    <>
      <section className="scoreBlock">
        <div className="scoreCircle" style={{ "--score": `${score * 3.6}deg` }}>
          <div><strong>{score}%</strong><span>DAILY SCORE</span></div>
        </div>
        <p>{completed}/{anchors.length} anchors · {totalXP} XP</p>
      </section>

      <section className="identityBanner">
        <p>D-RANK · THE FAITH-ANCHORED WOMAN</p>
        <em>Structure Keeper protocols active. Household systems improving. Confidence growing.</em>
      </section>

      <section className="card">
        <button className="cardHeading" onClick={() => setFutureOpen(!futureOpen)}>
          <span>👁 FUTURE VERSION OF ME</span><b>{futureOpen ? "▲" : "▼"}</b>
        </button>
        {futureOpen && <ul className="futureList">{futureSelf.map(item => <li key={item}>{item}</li>)}</ul>}
      </section>

      <h2 className="sectionLabel">DAILY ANCHORS</h2>
      <div className="anchorList">
        {anchors.map((anchor) => (
          <label className="anchor" key={anchor.id}>
            <input
              type="checkbox"
              checked={anchor.done}
              onChange={() => setAnchors(current =>
                current.map(item => item.id === anchor.id ? {...item, done: !item.done} : item)
              )}
            />
            <span>{anchor.icon}</span>
            <strong>{anchor.label}</strong>
            <small>+{anchor.xp}</small>
          </label>
        ))}
      </div>

      <h2 className="sectionLabel">GRACE REFLECTION</h2>
      <div className="reflection">
        {[
          ["wins", "Wins", "What went well today?"],
          ["challenges", "Challenges", "What felt difficult?"],
          ["adjustments", "Adjustments", "What will you change tomorrow?"],
        ].map(([key, label, placeholder]) => (
          <label key={key}>
            <span>{label}</span>
            <textarea value={notes[key]} placeholder={placeholder}
              onChange={e => setNotes({...notes, [key]: e.target.value})}/>
          </label>
        ))}
      </div>
    </>
  );
}
