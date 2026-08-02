"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultTemplate, graceStages } from "../lib/defaults";
import { localDateKey, localDateLabel } from "../lib/date";
import { readJSON, writeJSON } from "../lib/storage";
import { normalizeTemplate, TEMPLATE_STORAGE_KEY } from "../lib/routines";

function createDay(template, dateKey) {
  return {
    dateKey,
    focus: "",
    scripture: "Commit your work to the Lord, and your plans will be established. — Proverbs 16:3",
    blocks: template.blocks.map((block) => ({
      ...block,
      tasks: block.tasks.map((text, index) => ({
        id: `${block.id}-${index}-${dateKey}`,
        text,
        done: false,
      })),
    })),
  };
}

function archivePrevious(previous, rollover) {
  if (!previous) return;
  const history = readJSON("gbh-history", []);
  writeJSON("gbh-history", [previous, ...history].slice(0, 180));

  if (rollover === "later") {
    const unfinished = previous.blocks.flatMap((block) =>
      block.tasks
        .filter((task) => !task.done)
        .map((task) => ({ ...task, blockTitle: block.title }))
    );
    if (unfinished.length) {
      writeJSON("gbh-later", [...unfinished, ...readJSON("gbh-later", [])]);
    }
  }
}

function formatTime(value) {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hours, minutes));
}

function getStage(score) {
  return [...graceStages].reverse().find((stage) => score >= stage.min) || graceStages[0];
}

export default function DashboardPage() {
  const [day, setDay] = useState(null);
  const [later, setLater] = useState([]);

  useEffect(() => {
    const template = normalizeTemplate(readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate));
    const settings = readJSON("gbh-settings", { rollover: "later" });
    const today = localDateKey();
    const saved = readJSON("gbh-current-day", null);

    if (!saved || saved.dateKey !== today || !saved.blocks) {
      archivePrevious(saved?.blocks ? saved : null, settings.rollover);
      const fresh = createDay(template, today);
      setDay(fresh);
      writeJSON("gbh-current-day", fresh);
    } else {
      setDay(saved);
    }

    setLater(readJSON("gbh-later", []));
  }, []);

  useEffect(() => {
    if (day) writeJSON("gbh-current-day", day);
  }, [day]);

  const allTasks = useMemo(
    () => day?.blocks.flatMap((block) => block.tasks) || [],
    [day]
  );
  const completed = allTasks.filter((task) => task.done).length;
  const score = allTasks.length ? Math.round((completed / allTasks.length) * 100) : 0;
  const stage = getStage(score);

  function toggleTask(blockId, taskId) {
    setDay((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId
          ? {
              ...block,
              tasks: block.tasks.map((task) =>
                task.id === taskId ? { ...task, done: !task.done } : task
              ),
            }
          : block
      ),
    }));
  }

  function addTask(blockId) {
    const text = window.prompt("Add a task");
    if (!text?.trim()) return;

    setDay((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId
          ? {
              ...block,
              tasks: [
                ...block.tasks,
                { id: `${blockId}-${Date.now()}`, text: text.trim(), done: false },
              ],
            }
          : block
      ),
    }));
  }

  if (!day) return <div className="loading">Preparing your Grace List…</div>;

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
            <div
              className="progressRing"
              style={{ "--progress": `${score * 3.6}deg` }}
              aria-label={`${score}% daily completion`}
            >
              <div>
                <strong>{score}%</strong>
                <span>{completed}/{allTasks.length} complete</span>
              </div>
            </div>
            <div className="journeyCopy">
              <small>Your Grace Journey</small>
              <strong>{stage.name}</strong>
              <p>{stage.note}</p>
            </div>
          </div>
        </section>

        <section className="focusCard">
          <label>
            <span>One thing that matters most today</span>
            <input
              value={day.focus}
              onChange={(event) => setDay({ ...day, focus: event.target.value })}
              placeholder="Write your intentional priority…"
            />
          </label>
        </section>

        <section className="scheduleHeading">
          <div>
            <p className="eyebrow">Today’s Schedule</p>
            <h2>Your day, one graceful block at a time.</h2>
          </div>
          <a href="/routines" className="textLink">Edit schedule</a>
        </section>

        <div className="scheduleList">
          {day.blocks.map((block) => {
            const blockCompleted = block.tasks.filter((task) => task.done).length;
            return (
              <section className="scheduleBlock" key={block.id}>
                <div className="scheduleBlockTop">
                  {block.showIcon && <span className="optionalIcon">{block.icon}</span>}
                  <div className="scheduleTitle">
                    <time>{formatTime(block.startTime)}–{formatTime(block.endTime)}</time>
                    <h3>{block.title}</h3>
                  </div>
                  <span className="blockCount">{blockCompleted}/{block.tasks.length}</span>
                  <button onClick={() => addTask(block.id)} aria-label={`Add task to ${block.title}`}>＋</button>
                </div>

                <div className="blockTasks">
                  {block.tasks.map((task) => (
                    <label className={`graceTask ${task.done ? "done" : ""}`} key={task.id}>
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(block.id, task.id)}
                      />
                      <span className="heartCheck">{task.done ? "♥" : "♡"}</span>
                      <strong>{task.text}</strong>
                    </label>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <section className="scriptureCard">
          <span className="scriptAccent">Today’s Scripture</span>
          <textarea
            value={day.scripture}
            onChange={(event) => setDay({ ...day, scripture: event.target.value })}
          />
        </section>

        {later.length > 0 && (
          <section className="laterCard">
            <div className="cardHeader">
              <div>
                <p className="eyebrow">Intentional Rollover</p>
                <h2>Later List</h2>
              </div>
              <button onClick={() => {
                writeJSON("gbh-later", []);
                setLater([]);
              }}>Clear</button>
            </div>
            {later.slice(0, 12).map((task, index) => (
              <div className="laterRow" key={`${task.id}-${index}`}>
                <span>♡</span>
                <strong>{task.text}</strong>
                <small>{task.blockTitle}</small>
              </div>
            ))}
          </section>
        )}
      </div>

      <AppNav />
    </main>
  );
}
