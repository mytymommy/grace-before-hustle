"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import Icon from "../components/Icon";
import { defaultTemplate, graceStages } from "../lib/defaults";
import { localDateLabel } from "../lib/date";
import { readJSON, writeJSON } from "../lib/storage";
import {
  createRoutineTask,
  formatTime,
  migrateRoutineCompletions,
  normalizeTemplate,
  routineCompletionKey,
  taskCompletionId,
  taskIconName,
  taskText,
  TEMPLATE_STORAGE_KEY,
} from "../lib/routines";

function getStage(score) {
  return [...graceStages].reverse().find((stage) => score >= stage.min) || graceStages[0];
}

export default function DailyGraceListPage() {
  const [template, setTemplate] = useState(() => normalizeTemplate(defaultTemplate));
  const [completions, setCompletions] = useState({});
  const [later, setLater] = useState([]);
  const [focus, setFocus] = useState("");
  const [scripture, setScripture] = useState("Commit your work to the Lord, and your plans will be established. — Proverbs 16:3");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const normalized = normalizeTemplate(readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate));
    setTemplate(normalized);
    setCompletions(migrateRoutineCompletions(normalized, readJSON(routineCompletionKey(), {})));
    setLater(readJSON("gbh-later", []));
    const savedDay = readJSON("gbh-grace-list-today-v2", {});
    setFocus(typeof savedDay?.focus === "string" ? savedDay.focus : "");
    setScripture(typeof savedDay?.scripture === "string" && savedDay.scripture.trim() ? savedDay.scripture : "Commit your work to the Lord, and your plans will be established. — Proverbs 16:3");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJSON(TEMPLATE_STORAGE_KEY, template);
  }, [template, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(routineCompletionKey(), completions);
  }, [completions, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-grace-list-today-v2", { focus, scripture });
  }, [focus, scripture, ready]);

  const visibleBlocks = useMemo(() => template.blocks.filter((block) => block.showOnDashboard !== false), [template.blocks]);
  const allTasks = useMemo(() => visibleBlocks.flatMap((block) => block.tasks.map((task, index) => ({ block, task, index, id: taskCompletionId(block.id, task, index) }))), [visibleBlocks]);
  const completed = allTasks.filter((entry) => completions[entry.id]).length;
  const score = allTasks.length ? Math.round((completed / allTasks.length) * 100) : 0;
  const stage = getStage(score);

  function toggleTask(block, task, index) {
    const id = taskCompletionId(block.id, task, index);
    setCompletions((current) => ({ ...current, [id]: !current[id] }));
  }

  function addTask(blockId) {
    const text = window.prompt("Add a task");
    if (!text?.trim()) return;
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => block.id === blockId ? { ...block, tasks: [...block.tasks, createRoutineTask(text.trim())] } : block),
    }));
  }

  function clearLater() {
    if (!window.confirm("Clear every item from the Later List?")) return;
    writeJSON("gbh-later", []);
    setLater([]);
  }

  if (!ready) return <div className="loading">Preparing your Grace List…</div>;

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap dashboardWrap">
        <section className="welcomePanel">
          <div>
            <p className="eyebrow">{localDateLabel()}</p>
            <h1>Today’s <span className="scriptAccent">Grace List</span></h1>
            <p className="welcomeLine">Move through today with peace, purpose, and room for grace.</p>
          </div>

          <div className="graceScoreCard">
            <div className="progressRing" style={{ "--progress": `${score * 3.6}deg` }} aria-label={`${score}% daily completion`}>
              <div><strong>{score}%</strong><span>{completed}/{allTasks.length} complete</span></div>
            </div>
            <div className="journeyCopy"><small>Your Grace Journey</small><strong>{stage.name}</strong><p>{stage.note}</p></div>
          </div>
        </section>

        <section className="focusCard">
          <label><span>One thing that matters most today</span><input value={focus} onChange={(event) => setFocus(event.target.value)} placeholder="Write your intentional priority…" /></label>
        </section>

        <section className="scheduleHeading">
          <div><p className="eyebrow">Today’s Schedule</p><h2>Your day, one intentional block at a time.</h2></div>
          <Link href="/routines" className="textLink">Edit schedule</Link>
        </section>

        <div className="scheduleList">
          {visibleBlocks.map((block) => {
            const blockCompleted = block.tasks.filter((task, index) => completions[taskCompletionId(block.id, task, index)]).length;
            return (
              <section className="scheduleBlock" key={block.id}>
                <div className="scheduleBlockTop">
                  {block.showIcon && <span className="optionalIcon">{block.icon}</span>}
                  <div className="scheduleTitle"><time>{formatTime(block.startTime)}–{formatTime(block.endTime)}</time><h3>{block.title}</h3></div>
                  <span className="blockCount">{blockCompleted}/{block.tasks.length}</span>
                  <button type="button" onClick={() => addTask(block.id)} aria-label={`Add task to ${block.title}`}>＋</button>
                </div>
                <div className="blockTasks">
                  {block.tasks.map((task, index) => {
                    const id = taskCompletionId(block.id, task, index);
                    const done = Boolean(completions[id]);
                    return (
                      <label className={`graceTask ${done ? "done" : ""}`} key={task.id}>
                        <input type="checkbox" checked={done} onChange={() => toggleTask(block, task, index)} />
                        <span className="heartCheck">{done ? "♥" : "♡"}</span>
                        {block.showTaskIcons !== false && <Icon name={taskIconName(task)} size={20} />}
                        <strong>{taskText(task)}{task.favorite && <small className="taskFavoriteText">Favorite</small>}</strong>
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <section className="scriptureCard"><span className="scriptAccent">Today’s Scripture</span><textarea value={scripture} onChange={(event) => setScripture(event.target.value)} /></section>

        {later.length > 0 && (
          <section className="laterCard">
            <div className="cardHeader"><div><p className="eyebrow">Intentional Rollover</p><h2>Later List</h2></div><button type="button" onClick={clearLater}>Clear</button></div>
            {later.slice(0, 12).map((task, index) => <div className="laterRow" key={`${task.id || task.text}-${index}`}><span>♡</span><strong>{task.text}</strong><small>{task.blockTitle}</small></div>)}
          </section>
        )}
      </div>
      <AppNav />
    </main>
  );
}
