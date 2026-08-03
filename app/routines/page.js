"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import Icon from "../components/Icon";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";
import {
  createRoutineTask,
  migrateRoutineCompletions,
  normalizeTemplate,
  routineCompletionKey,
  taskCompletionId,
  taskIconName,
  taskIconOptions,
  taskText,
  TEMPLATE_STORAGE_KEY,
} from "../lib/routines";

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
  const [completions, setCompletions] = useState({});
  const [dragging, setDragging] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const stored = readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate);
    const normalized = normalizeTemplate(stored);
    setTemplate(normalized);
    setCompletions(migrateRoutineCompletions(normalized, readJSON(routineCompletionKey(), {})));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    writeJSON(TEMPLATE_STORAGE_KEY, template);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1100);
    return () => window.clearTimeout(timer);
  }, [template, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(routineCompletionKey(), completions);
  }, [completions, ready]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function syncCompletions(event) {
      if (event.key !== routineCompletionKey()) return;
      setCompletions(readJSON(routineCompletionKey(), {}));
    }
    window.addEventListener("storage", syncCompletions);
    return () => window.removeEventListener("storage", syncCompletions);
  }, []);

  const dashboardCount = useMemo(
    () => template.blocks.filter((block) => block.showOnDashboard !== false).length,
    [template.blocks]
  );

  function updateBlock(blockId, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => block.id === blockId ? { ...block, ...changes } : block),
    }));
  }

  function updateTask(blockId, taskIndex, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => {
        if (block.id !== blockId) return block;
        return {
          ...block,
          tasks: block.tasks.map((task, index) => index === taskIndex ? { ...task, ...changes } : task),
        };
      }),
    }));
  }

  function toggleTask(block, task, taskIndex) {
    const id = taskCompletionId(block.id, task, taskIndex);
    setCompletions((current) => ({ ...current, [id]: !current[id] }));
  }

  function resetRoutineForToday(block) {
    setCompletions((current) => {
      const next = { ...current };
      block.tasks.forEach((task, index) => delete next[taskCompletionId(block.id, task, index)]);
      return next;
    });
    setToast(`${block.title} was reset for today.`);
  }

  function addTask(blockId) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => block.id === blockId
        ? { ...block, tasks: [...block.tasks, createRoutineTask()] }
        : block),
    }));
  }

  function removeTask(blockId, taskIndex) {
    const block = template.blocks.find((item) => item.id === blockId);
    const task = block?.tasks[taskIndex];
    if (!block || !task || !window.confirm(`Delete “${taskText(task)}”?`)) return;
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((item) => item.id === blockId
        ? { ...item, tasks: item.tasks.filter((_, index) => index !== taskIndex) }
        : item),
    }));
    setCompletions((current) => {
      const next = { ...current };
      delete next[taskCompletionId(blockId, task, taskIndex)];
      return next;
    });
    setToast("Task deleted.");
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

  function moveTaskTo(blockId, fromIndex, toIndex) {
    if (fromIndex === toIndex) return;
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => {
        if (block.id !== blockId) return block;
        const tasks = [...block.tasks];
        const [moved] = tasks.splice(fromIndex, 1);
        tasks.splice(toIndex, 0, moved);
        return { ...block, tasks };
      }),
    }));
  }

  function addBlock() {
    const id = `routine-${Date.now()}`;
    setTemplate((current) => ({
      ...current,
      blocks: [...current.blocks, {
        id,
        title: "New Routine",
        period: "custom",
        startTime: "09:00",
        endTime: "10:00",
        icon: "♡",
        showIcon: false,
        showTaskIcons: true,
        showOnDashboard: true,
        tasks: [createRoutineTask()],
      }],
    }));
  }

  function duplicateBlock(blockId) {
    setTemplate((current) => {
      const source = current.blocks.find((block) => block.id === blockId);
      if (!source) return current;
      return {
        ...current,
        blocks: [...current.blocks, {
          ...source,
          id: `routine-${Date.now()}`,
          title: `${source.title} Copy`,
          period: "custom",
          tasks: source.tasks.map((task) => createRoutineTask(taskText(task), { icon: task.icon, favorite: task.favorite })),
        }],
      };
    });
    setToast("Routine duplicated.");
  }

  function removeBlock(blockId) {
    const block = template.blocks.find((item) => item.id === blockId);
    if (!block || !window.confirm(`Remove “${block.title}” and all of its tasks?`)) return;
    setTemplate((current) => ({ ...current, blocks: current.blocks.filter((item) => item.id !== blockId) }));
    setToast("Routine removed.");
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
            <input value={template.name} maxLength={60} onChange={(event) => setTemplate({ ...template, name: event.target.value })} />
          </label>
        </section>

        <div className="routineEditor">
          {template.blocks.map((block) => (
            <section className="editorSection" key={block.id}>
              <div className="routinePeriodBar">
                <div className="routinePeriodMeta">
                  <span>{periodLabels[block.period] || "Custom"}</span>
                  <strong>{block.tasks.filter((task, index) => completions[taskCompletionId(block.id, task, index)]).length} of {block.tasks.length} completed today</strong>
                </div>
                <div className="routineVisibilityControls">
                  <label className="dashboardToggle">
                    <input type="checkbox" checked={block.showOnDashboard !== false} onChange={(event) => updateBlock(block.id, { showOnDashboard: event.target.checked })} />
                    Show on dashboard
                  </label>
                  <label className="dashboardToggle">
                    <input type="checkbox" checked={block.showTaskIcons !== false} onChange={(event) => updateBlock(block.id, { showTaskIcons: event.target.checked })} />
                    Task icons
                  </label>
                </div>
              </div>

              <div className="editorBlockHeader">
                <div className="timeFields">
                  <label><span>Start</span><input type="time" value={block.startTime} onChange={(event) => updateBlock(block.id, { startTime: event.target.value })} /></label>
                  <label><span>End</span><input type="time" value={block.endTime} onChange={(event) => updateBlock(block.id, { endTime: event.target.value })} /></label>
                </div>

                <label className="titleField"><span>Routine name</span><input value={block.title} maxLength={60} onChange={(event) => updateBlock(block.id, { title: event.target.value })} /></label>

                <div className="iconControls">
                  <label className="toggleLabel">
                    <input type="checkbox" checked={block.showIcon} onChange={(event) => updateBlock(block.id, { showIcon: event.target.checked })} />
                    <span>Routine icon</span>
                  </label>
                  <input className="iconInput" value={block.icon} disabled={!block.showIcon} maxLength={4} onChange={(event) => updateBlock(block.id, { icon: event.target.value })} aria-label="Optional routine icon" />
                </div>
              </div>

              <div className="inlineTaskEditor">
                {block.tasks.length === 0 && <p className="emptyState">No tasks yet. Add an intentional first step.</p>}
                {block.tasks.map((task, index) => {
                  const completionId = taskCompletionId(block.id, task, index);
                  const isComplete = Boolean(completions[completionId]);
                  return (
                    <div
                      className={`routineTaskEditorRow ${isComplete ? "taskComplete" : ""} ${dragging?.blockId === block.id && dragging?.index === index ? "dragging" : ""}`}
                      key={task.id}
                      data-routine-drop={`${block.id}:${index}`}
                      draggable
                      onDragStart={(event) => {
                        setDragging({ blockId: block.id, index });
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", `${block.id}:${index}`);
                      }}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (dragging?.blockId === block.id) moveTaskTo(block.id, dragging.index, index);
                        setDragging(null);
                      }}
                      onDragEnd={() => setDragging(null)}
                    >
                      <button
                        type="button"
                        className="taskDragHandle"
                        aria-label={`Drag ${taskText(task)} to reorder`}
                        title="Drag to reorder"
                        onClick={() => setToast("Drag this handle to reorder. The arrow buttons are also available.")}
                        onPointerDown={(event) => {
                          if (event.pointerType === "mouse") return;
                          event.preventDefault();
                          event.currentTarget.setPointerCapture(event.pointerId);
                          setDragging({ blockId: block.id, index, pointerId: event.pointerId });
                        }}
                        onPointerMove={(event) => {
                          if (dragging?.pointerId !== event.pointerId || dragging?.blockId !== block.id) return;
                          const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.("[data-routine-drop]");
                          const value = target?.getAttribute("data-routine-drop") || "";
                          const [targetBlockId, targetIndexValue] = value.split(":");
                          const targetIndex = Number(targetIndexValue);
                          if (targetBlockId !== block.id || !Number.isInteger(targetIndex) || targetIndex === dragging.index) return;
                          moveTaskTo(block.id, dragging.index, targetIndex);
                          setDragging({ blockId: block.id, index: targetIndex, pointerId: event.pointerId });
                        }}
                        onPointerUp={(event) => {
                          if (dragging?.pointerId === event.pointerId) {
                            try { event.currentTarget.releasePointerCapture(event.pointerId); } catch {}
                            setDragging(null);
                            setToast("Task order saved.");
                          }
                        }}
                        onPointerCancel={() => setDragging(null)}
                      ><span>⋮⋮</span></button>
                      <button type="button" className={`taskCompleteButton ${isComplete ? "complete" : ""}`} onClick={() => toggleTask(block, task, index)} aria-pressed={isComplete} aria-label={isComplete ? `Mark ${taskText(task)} incomplete` : `Complete ${taskText(task)}`}>
                        {isComplete ? <Icon name="check" size={16} /> : null}
                      </button>
                      <button type="button" className={`taskFavoriteButton ${task.favorite ? "favorite" : ""}`} onClick={() => updateTask(block.id, index, { favorite: !task.favorite })} aria-pressed={Boolean(task.favorite)} aria-label={task.favorite ? `Remove ${taskText(task)} from favorites` : `Favorite ${taskText(task)}`}>
                        <Icon name="heart" size={19} />
                      </button>
                      {block.showTaskIcons !== false && (
                        <label className="taskIconPicker">
                          <span className="taskIconPreview"><Icon name={taskIconName(task)} size={19} /></span>
                          <select value={taskIconName(task)} onChange={(event) => updateTask(block.id, index, { icon: event.target.value })} aria-label={`Choose icon for ${taskText(task)}`}>
                            {taskIconOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                          </select>
                        </label>
                      )}
                      <input className="routineTaskName" value={taskText(task)} maxLength={80} aria-label={`Task ${index + 1} in ${block.title}`} onChange={(event) => updateTask(block.id, index, { text: event.target.value })} onBlur={(event) => { if (!event.target.value.trim()) updateTask(block.id, index, { text: "Routine task" }); }} />
                      <div className="routineTaskActions">
                        <button type="button" onClick={() => moveTask(block.id, index, -1)} disabled={index === 0} aria-label="Move task up"><Icon name="up" size={16} /></button>
                        <button type="button" onClick={() => moveTask(block.id, index, 1)} disabled={index === block.tasks.length - 1} aria-label="Move task down"><Icon name="down" size={16} /></button>
                        <button type="button" className="dangerIconButton" onClick={() => removeTask(block.id, index)} aria-label="Delete task"><Icon name="trash" size={16} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="editorActions">
                <div>
                  <button type="button" onClick={() => addTask(block.id)}>＋ Add task</button>
                  <button type="button" onClick={() => resetRoutineForToday(block)}>Reset today</button>
                </div>
                <div>
                  <button type="button" onClick={() => duplicateBlock(block.id)}>Duplicate</button>
                  <button type="button" className="dangerText" onClick={() => removeBlock(block.id)}>Remove routine</button>
                </div>
              </div>
            </section>
          ))}
        </div>

        <button className="button gold wide" type="button" onClick={addBlock}>＋ Add Another Routine</button>
        <p className="saveNote">Every completion, favorite, icon, edit, reorder, and deletion saves automatically on this device.</p>
      </div>
      <AppNav />
      {toast && <div className="globalToast" role="status">{toast}</div>}
    </main>
  );
}
