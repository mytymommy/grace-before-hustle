"use client";

import { useEffect, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";

export default function RoutinesPage() {
  const [template, setTemplate] = useState(defaultTemplate);

  useEffect(() => {
    const saved = readJSON("gbh-template", defaultTemplate);
    setTemplate(saved.blocks ? saved : defaultTemplate);
  }, []);

  useEffect(() => {
    writeJSON("gbh-template", template);
  }, [template]);

  function updateBlock(blockId, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId ? { ...block, ...changes } : block
      ),
    }));
  }

  function addTask(blockId) {
    const text = window.prompt("New recurring task");
    if (!text?.trim()) return;
    const block = template.blocks.find((item) => item.id === blockId);
    updateBlock(blockId, { tasks: [...block.tasks, text.trim()] });
  }

  function editTask(blockId, taskIndex) {
    const block = template.blocks.find((item) => item.id === blockId);
    const value = window.prompt("Edit task", block.tasks[taskIndex]);
    if (value === null) return;

    updateBlock(blockId, {
      tasks: block.tasks
        .map((task, index) => (index === taskIndex ? value.trim() : task))
        .filter(Boolean),
    });
  }

  function addBlock() {
    const title = window.prompt("Schedule block name");
    if (!title?.trim()) return;

    setTemplate((current) => ({
      ...current,
      blocks: [
        ...current.blocks,
        {
          id: `block-${Date.now()}`,
          title: title.trim(),
          startTime: "09:00",
          endTime: "10:00",
          icon: "♡",
          showIcon: false,
          tasks: [],
        },
      ],
    }));
  }

  function removeBlock(blockId) {
    if (!window.confirm("Remove this schedule block?")) return;
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.filter((block) => block.id !== blockId),
    }));
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading">
          <p className="eyebrow">Routine Builder</p>
          <h1>Build a rhythm that fits <span className="scriptAccent">your life.</span></h1>
          <p>Times, titles, icons, and tasks are all editable. Icons are optional.</p>
        </section>

        <section className="settingsCard compactSettings">
          <label>
            <span>Schedule name</span>
            <input
              value={template.name}
              onChange={(event) => setTemplate({ ...template, name: event.target.value })}
            />
          </label>
        </section>

        <div className="routineEditor">
          {template.blocks.map((block) => (
            <section className="editorSection" key={block.id}>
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
                  <span>Block name</span>
                  <input
                    value={block.title}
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
                    onChange={(event) => updateBlock(block.id, { icon: event.target.value })}
                    aria-label="Optional icon"
                  />
                </div>
              </div>

              <div className="editableTasks">
                {block.tasks.map((task, index) => (
                  <button
                    className="editableRow"
                    onClick={() => editTask(block.id, index)}
                    key={`${block.id}-${index}`}
                  >
                    <span>♡</span>
                    <strong>{task}</strong>
                    <small>Edit</small>
                  </button>
                ))}
              </div>

              <div className="editorActions">
                <button onClick={() => addTask(block.id)}>＋ Add task</button>
                <button className="dangerText" onClick={() => removeBlock(block.id)}>Remove block</button>
              </div>
            </section>
          ))}
        </div>

        <button className="button gold wide" onClick={addBlock}>＋ Add Schedule Block</button>
        <p className="saveNote">Changes save automatically and begin with the next fresh daily list.</p>
      </div>
      <AppNav />
    </main>
  );
}
