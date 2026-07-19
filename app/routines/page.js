"use client";

import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";

const defaults = {
  Morning: [
    { id: 1, time: "7:00 AM", text: "Bible and prayer" },
    { id: 2, time: "8:00 AM", text: "Breakfast and family reset" }
  ],
  Afternoon: [
    { id: 3, time: "12:30 PM", text: "Lunch and quiet reset" },
    { id: 4, time: "2:00 PM", text: "Content or business focus" }
  ],
  Evening: [
    { id: 5, time: "6:00 PM", text: "Family dinner" },
    { id: 6, time: "8:30 PM", text: "Evening Bible and prepare for tomorrow" }
  ]
};

export default function RoutinesPage() {
  const [sections, setSections] = useState(defaults);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gbh-v6-routines");
      if (saved) setSections(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("gbh-v6-routines", JSON.stringify(sections));
  }, [sections, loaded]);

  function addTask(section) {
    setSections((current) => ({
      ...current,
      [section]: [...current[section], { id: Date.now(), time: "", text: "New routine item" }]
    }));
  }

  function updateTask(section, id, field, value) {
    setSections((current) => ({
      ...current,
      [section]: current[section].map((task) => task.id === id ? { ...task, [field]: value } : task)
    }));
  }

  function removeTask(section, id) {
    setSections((current) => ({
      ...current,
      [section]: current[section].filter((task) => task.id !== id)
    }));
  }

  return (
    <div className="standard-page page-width">
      <PageHeader eyebrow="YOUR PEACEFUL RHYTHM" title="Routine Builder" description="Edit your day around what matters most. Your changes save automatically on this device." />
      <div className="routine-columns">
        {Object.entries(sections).map(([section, tasks]) => (
          <section className="routine-section" key={section}>
            <div className="routine-section-title">
              <h2>{section}</h2>
              <button onClick={() => addTask(section)}>＋ Add</button>
            </div>
            <div className="routine-items">
              {tasks.map((task) => (
                <article className="routine-item" key={task.id}>
                  <input className="routine-time" value={task.time} onChange={(e) => updateTask(section, task.id, "time", e.target.value)} aria-label={`${section} time`} />
                  <input value={task.text} onChange={(e) => updateTask(section, task.id, "text", e.target.value)} aria-label={`${section} task`} />
                  <button onClick={() => removeTask(section, task.id)} aria-label="Remove task">×</button>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
