"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";
import { normalizeTemplate, TEMPLATE_STORAGE_KEY } from "../lib/routines";

const periodLabels = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  custom: "Custom",
};

export default function RoutinesPage() {
  const [template, setTemplate] = useState(() => normalizeTemplate(defaultTemplate));
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate);
    setTemplate(normalizeTemplate(stored));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    writeJSON(TEMPLATE_STORAGE_KEY, template);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1200);
    return () => window.clearTimeout(timer);
  }, [template, ready]);

  const dashboardCount = useMemo(
    () => template.blocks.filter((block) => block.showOnDashboard !== false).length,
    [template.blocks]
  );

  function updateBlock(blockId, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId ? { ...block, ...changes } : block
      ),
    }));
  }

  function updateTask(blockId, taskIndex, value) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => {
        if (block.id !== blockId) return block;
        return {
          ...block,
          tasks: block.tasks.map((task, index) => (index === taskIndex ? value : task)),
        };
      }),
    }));
  }

  function addTask(blockId) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId
          ? { ...block, tasks: [...block.tasks, "New routine task"] }
          : block
      ),
    }));
  }

  function removeTask(blockId, taskIndex) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId
          ? { ...block, tasks: block.tasks.filter((_, index) => index !== taskIndex) }
          : block
      ),
    }));
  }

  function moveTask(blockId, taskIndex, direction) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => {
        if (block.id !== blockId) return block;
        const nextIndex = taskIndex + direction;
        if (nextIndex < 0 || nextIndex >= block.tasks.length) return block;
        const tasks = [...block.tasks];
        [tasks[taskIndex], tasks[nextIndex]] = [tasks[nextIndex], tasks[taskIndex]];
        return { ...block, tasks };
      }),
    }));
  }

  function addBlock() {
    const id = `routine-${Date.now()}`;
    setTemplate((current) => ({
      ...current,
      blocks: [
        ...current.blocks,
        {
          id,
          title: "New Routine",
          period: "custom",
          startTime: "09:00",
          endTime: "10:00",
          icon: "♡",
          showIcon: false,
          showOnDashboard: true,
          tasks: ["New routine task"],
        },
      ],
    }));
  }

  function duplicateBlock(blockId) {
    setTemplate((current) => {
      const source = current.blocks.find((block) => block.id === blockId);
      if (!source) return current;
      return {
        ...current,
        blocks: [
          ...current.blocks,
          {
            ...source,
            id: `routine-${Date.now()}`,
            title: `${source.title} Copy`,
            period: "custom",
          },
        ],
      };
    });
  }

  function removeBlock(blockId) {
    const block = template.blocks.find((item) => item.id === blockId);
    if (!block || !window.confirm(`Remove “${block.title}”?`)) return;
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.filter((item) => item.id !== blockId),
    }));
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading routinePageHeading">
          <div>
            <p className="eyebrow">Daily Flow</p>
            <h1>Create peaceful structure for <span className="scriptAccent">every part of your day.</span></h1>
            <p>Morning, afternoon, evening, and custom routines all use the same editable system.</p>
          </div>
          <div className="saveStatus" aria-live="polite">{saved ? "Saved" : `${dashboardCount} shown on dashboard`}</div>
        </section>

        <section className="settingsCard compactSettings">
          <label>
            <span>Schedule name</span>
            <input
              value={template.name}
              maxLength={60}
              onChange={(event) => setTemplate({ ...template, name: event.target.value })}
            />
          </label>
        </section>

        <div className="routineEditor">
          {template.blocks.map((block) => (
            <section className="editorSection" key={block.id}>
              <div className="routinePeriodBar">
                <span>{periodLabels[block.period] || "Custom"}</span>
                <label className="dashboardToggle">
                  <input
                    type="checkbox"
                    checked={block.showOnDashboard !== false}
                    onChange={(event) => updateBlock(block.id, { showOnDashboard: event.target.checked })}
                  />
                  Show on dashboard
                </label>
              </div>

              <div className="editorBlockHeader">
                <div className="timeFields">
                  <label>
                    <span>Start</span>
                    <input
                      type="time"
                      value={block.startTime}
                      onChange={(event) => updateBlock(block.id, { startTime: event.target.value })}
                    />
                  </label>
                  <label>
                    <span>End</span>
                    <input
                      type="time"
                      value={block.endTime}
                      onChange={(event) => updateBlock(block.id, { endTime: event.target.value })}
                    />
                  </label>
                </div>

                <label className="titleField">
                  <span>Routine name</span>
                  <input
                    value={block.title}
                    maxLength={60}
                    onChange={(event) => updateBlock(block.id, { title: event.target.value })}
                  />
                </label>

                <div className="iconControls">
                  <label className="toggleLabel">
                    <input
                      type="checkbox"
                      checked={block.showIcon}
                      onChange={(event) => updateBlock(block.id, { showIcon: event.target.checked })}
                    />
                    <span>Show icon</span>
                  </label>
                  <input
                    className="iconInput"
                    value={block.icon}
                    disabled={!block.showIcon}
                    maxLength={4}
                    onChange={(event) => updateBlock(block.id, { icon: event.target.value })}
                    aria-label="Optional icon"
                  />
                </div>
              </div>

              <div className="inlineTaskEditor">
                {block.tasks.length === 0 && <p className="emptyState">No tasks yet. Add an intentional first step.</p>}
                {block.tasks.map((task, index) => (
                  <div className="inlineTaskRow" key={`${block.id}-${index}`}>
                    <span className="taskHeart" aria-hidden="true">♡</span>
                    <input
                      value={task}
                      maxLength={80}
                      aria-label={`Task ${index + 1} in ${block.title}`}
                      onChange={(event) => updateTask(block.id, index, event.target.value)}
                      onBlur={(event) => {
                        if (!event.target.value.trim()) updateTask(block.id, index, "Routine task");
                      }}
                    />
                    <div className="inlineTaskActions">
                      <button type="button" onClick={() => moveTask(block.id, index, -1)} disabled={index === 0} aria-label="Move task up">↑</button>
                      <button type="button" onClick={() => moveTask(block.id, index, 1)} disabled={index === block.tasks.length - 1} aria-label="Move task down">↓</button>
                      <button type="button" className="dangerIconButton" onClick={() => removeTask(block.id, index)} aria-label="Delete task">×</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="editorActions">
                <button type="button" onClick={() => addTask(block.id)}>＋ Add task</button>
                <div>
                  <button type="button" onClick={() => duplicateBlock(block.id)}>Duplicate</button>
                  <button type="button" className="dangerText" onClick={() => removeBlock(block.id)}>Remove routine</button>
                </div>
              </div>
            </section>
          ))}
        </div>

        <button className="button gold wide" type="button" onClick={addBlock}>＋ Add Another Routine</button>
        <p className="saveNote">Changes save automatically on this device and update the dashboard.</p>
      </div>
      <AppNav />
    </main>
  );
}
