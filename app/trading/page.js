"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { tradingChecklist } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";

const createChecklist = () => tradingChecklist.map((label, index) => ({ id: index, label, done: false }));
const emptyTrade = { direction: "Long", entry: "", stop: "", target: "", result: "Win", notes: "" };

export default function TradingPage() {
  const [checks, setChecks] = useState(createChecklist);
  const [journal, setJournal] = useState([]);
  const [form, setForm] = useState(emptyTrade);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const storedJournal = readJSON("gbh-trades", []);
    const storedChecks = readJSON("gbh-trading-checks", createChecklist());
    setJournal(Array.isArray(storedJournal) ? storedJournal : []);
    setChecks(Array.isArray(storedChecks) && storedChecks.length ? storedChecks : createChecklist());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-trades", journal);
  }, [journal, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-trading-checks", checks);
  }, [checks, ready]);

  const score = checks.length ? Math.round((checks.filter((check) => check.done).length / checks.length) * 100) : 0;
  const readyToReview = score >= 90;
  const risk = Number(form.entry) && Number(form.stop) ? Math.abs(Number(form.entry) - Number(form.stop)) : 0;
  const reward = Number(form.entry) && Number(form.target) ? Math.abs(Number(form.target) - Number(form.entry)) : 0;
  const rr = risk ? reward / risk : 0;
  const completedCount = checks.filter((check) => check.done).length;

  const summary = useMemo(() => ({ completedCount, remaining: checks.length - completedCount }), [completedCount, checks.length]);

  function saveTrade() {
    if (!form.entry) {
      setNotice("Add an entry price before logging the trade.");
      return;
    }
    setJournal((current) => [{ id: Date.now(), market: "MNQ", ...form, score, rr: rr.toFixed(2), createdAt: new Date().toISOString() }, ...current]);
    setForm({ ...emptyTrade, direction: form.direction, result: form.result });
    setNotice("Trade added to your journal.");
  }

  function resetChecklist() {
    setChecks(createChecklist());
    setNotice("A+ checklist reset for a fresh review.");
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading moduleHeading">
          <p className="eyebrow">Trading HQ</p>
          <h1>Trade with a plan, not <span className="scriptAccent">pressure.</span></h1>
          <p>This educational checklist supports discipline and risk planning. It does not provide live market data or guarantee profitable trades.</p>
        </section>

        {notice && <div className="inlineNotice" role="status">{notice}</div>}

        <section className={`tradeStatus ${readyToReview ? "ready" : "wait"}`}>
          <div>
            <span>A+ Checklist Score</span>
            <strong>{score}%</strong>
          </div>
          <div>
            <p>{readyToReview ? "Your checklist is nearly complete. Confirm current price action and risk before entering." : "Wait. Your A+ conditions are not fully aligned yet."}</p>
            <small>{summary.completedCount} complete • {summary.remaining} remaining</small>
          </div>
          <button type="button" onClick={resetChecklist}>Reset</button>
        </section>

        <section className="moduleCard">
          <div className="moduleCardHeader">
            <div><p className="eyebrow">Pre-trade review</p><h2>MNQ A+ Setup Filter</h2></div>
            <span className="countPill">Educational tool</span>
          </div>
          <div className="tradeChecklist">
            {checks.map((check) => (
              <label key={check.id} className={check.done ? "done" : ""}>
                <input
                  type="checkbox"
                  checked={check.done}
                  onChange={() => setChecks((current) => current.map((item) => item.id === check.id ? { ...item, done: !item.done } : item))}
                />
                <span>{check.done ? "♥" : "♡"}</span>
                <strong>{check.label}</strong>
              </label>
            ))}
          </div>
        </section>

        <section className="moduleCard">
          <div className="moduleCardHeader">
            <div><p className="eyebrow">Journal entry</p><h2>Log Your Trade Plan</h2></div>
            <div className="rrBox">Risk-to-reward: <strong>{rr ? rr.toFixed(2) : "0.00"}R</strong></div>
          </div>
          <div className="contentForm tradeForm">
            <label><span>Direction</span><select value={form.direction} onChange={(event) => setForm({ ...form, direction: event.target.value })}><option>Long</option><option>Short</option></select></label>
            <label><span>Entry</span><input type="number" step="0.25" value={form.entry} onChange={(event) => setForm({ ...form, entry: event.target.value })} /></label>
            <label><span>Stop</span><input type="number" step="0.25" value={form.stop} onChange={(event) => setForm({ ...form, stop: event.target.value })} /></label>
            <label><span>Target</span><input type="number" step="0.25" value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} /></label>
            <label><span>Result</span><select value={form.result} onChange={(event) => setForm({ ...form, result: event.target.value })}><option>Win</option><option>Loss</option><option>Break-even</option><option>Open</option></select></label>
            <label className="full"><span>Notes</span><textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="What did you see, feel, and follow?" /></label>
            <button className="button gold" type="button" onClick={saveTrade}>Log Trade</button>
          </div>
        </section>

        <section className="moduleCard calendarList">
          <div className="moduleCardHeader">
            <div><p className="eyebrow">Reflection</p><h2>Trade Journal</h2></div>
            <span className="countPill">{journal.length} {journal.length === 1 ? "trade" : "trades"}</span>
          </div>
          {journal.length === 0 ? (
            <div className="emptyModuleState"><strong>No trades logged yet.</strong><p>Your journal will appear here.</p></div>
          ) : journal.map((trade) => (
            <article className="postCard" key={trade.id}>
              <div>
                <strong>{trade.market || "MNQ"} {trade.direction}</strong>
                <span>{trade.result} • A+ score {trade.score}% • {trade.rr}R</span>
                {trade.notes && <p>{trade.notes}</p>}
              </div>
              <time>{trade.entry} → {trade.target || "—"}</time>
              <button type="button" onClick={() => setJournal((current) => current.filter((item) => item.id !== trade.id))}>Delete</button>
            </article>
          ))}
        </section>
      </div>
      <AppNav />
    </main>
  );
}
