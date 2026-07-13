"use client";
import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultTemplate } from "../lib/defaults";
import { localDateKey, localDateLabel } from "../lib/date";
import { readJSON, writeJSON } from "../lib/storage";

function createDay(template, dateKey) {
  return {
    dateKey,
    focus: "",
    scripture: "Commit your work to the Lord, and your plans will be established. — Proverbs 16:3",
    sections: template.sections.map((section) => ({
      id: section.id,
      title: section.title,
      tasks: section.tasks.map((text, index) => ({
        id: `${section.id}-${index}-${Date.now()}`,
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
    const unfinished = previous.sections.flatMap((section) =>
      section.tasks.filter((task) => !task.done).map((task) => ({
        ...task, sectionTitle: section.title
      }))
    );
    if (unfinished.length) {
      writeJSON("gbh-later", [...unfinished, ...readJSON("gbh-later", [])]);
    }
  }
}

export default function DashboardPage() {
  const [day, setDay] = useState(null);
  const [later, setLater] = useState([]);
  useEffect(() => {
    const template = readJSON("gbh-template", defaultTemplate);
    const settings = readJSON("gbh-settings", { rollover: "later" });
    const today = localDateKey();
    const saved = readJSON("gbh-current-day", null);
    if (!saved || saved.dateKey !== today) {
      archivePrevious(saved, settings.rollover);
      const fresh = createDay(template, today);
      setDay(fresh);
      writeJSON("gbh-current-day", fresh);
    } else {
      setDay(saved);
    }
    setLater(readJSON("gbh-later", []));
  }, []);
  useEffect(() => { if (day) writeJSON("gbh-current-day", day); }, [day]);

  const all = useMemo(() => day?.sections.flatMap((s) => s.tasks) || [], [day]);
  const done = all.filter((t) => t.done).length;
  const progress = all.length ? Math.round(done / all.length * 100) : 0;

  if (!day) return <div className="loading">Loading your Grace List…</div>;

  const toggle = (sid, tid) => setDay({
    ...day,
    sections: day.sections.map((s) => s.id === sid ? {
      ...s, tasks: s.tasks.map((t) => t.id === tid ? {...t, done: !t.done} : t)
    } : s)
  });

  const addTask = (sid) => {
    const text = prompt("Add a task");
    if (!text?.trim()) return;
    setDay({
      ...day,
      sections: day.sections.map((s) => s.id === sid ? {
        ...s, tasks: [...s.tasks, {id:`${sid}-${Date.now()}`, text:text.trim(), done:false}]
      } : s)
    });
  };

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="dashboardIntro">
          <div><p className="eyebrow">{localDateLabel()}</p><h1>Today’s Grace List</h1><p>By His grace, we get it all done. ♡</p></div>
          <div className="progressRing" style={{"--progress": `${progress*3.6}deg`}}><div><strong>{progress}%</strong><span>{done}/{all.length}</span></div></div>
        </section>
        <section className="focusCard">
          <label><span>Today’s focus</span><input value={day.focus} onChange={(e)=>setDay({...day,focus:e.target.value})} placeholder="What matters most today?" /></label>
        </section>
        <div className="sectionGrid">
          {day.sections.map((section)=>(
            <section className="taskSection" key={section.id}>
              <div className="taskSectionHeader"><h2>{section.title}</h2><button onClick={()=>addTask(section.id)}>+ Add</button></div>
              {section.tasks.map((task)=>(
                <label className={`graceTask ${task.done?"done":""}`} key={task.id}>
                  <input type="checkbox" checked={task.done} onChange={()=>toggle(section.id,task.id)} />
                  <span className="heartCheck">{task.done?"♥":"♡"}</span><strong>{task.text}</strong>
                </label>
              ))}
            </section>
          ))}
        </div>
        <section className="scriptureCard">
          <span>Today’s Scripture</span>
          <textarea value={day.scripture} onChange={(e)=>setDay({...day,scripture:e.target.value})}/>
        </section>
        {later.length>0&&<section className="laterCard">
          <div className="taskSectionHeader"><h2>Later List</h2><button onClick={()=>{writeJSON("gbh-later",[]);setLater([])}}>Clear</button></div>
          {later.slice(0,12).map((task,i)=><div className="laterRow" key={`${task.id}-${i}`}><span>♡</span><strong>{task.text}</strong><small>{task.sectionTitle}</small></div>)}
        </section>}
      </div>
      <AppNav />
    </main>
  );
}
