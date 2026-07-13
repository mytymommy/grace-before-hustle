"use client";
import { useEffect, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";

export default function RoutinesPage() {
  const [template,setTemplate] = useState(defaultTemplate);
  useEffect(()=>setTemplate(readJSON("gbh-template",defaultTemplate)),[]);
  useEffect(()=>writeJSON("gbh-template",template),[template]);

  const addTask=(sid)=>{
    const text=prompt("New recurring task");
    if(!text?.trim()) return;
    setTemplate({...template,sections:template.sections.map(s=>s.id===sid?{...s,tasks:[...s.tasks,text.trim()]}:s)});
  };
  const editTask=(sid,index)=>{
    const section=template.sections.find(s=>s.id===sid);
    const value=prompt("Edit task",section.tasks[index]);
    if(value===null) return;
    setTemplate({...template,sections:template.sections.map(s=>s.id===sid?{...s,tasks:s.tasks.map((t,i)=>i===index?value.trim():t).filter(Boolean)}:s)});
  };
  const addSection=()=>{
    const title=prompt("Section name");
    if(!title?.trim()) return;
    setTemplate({...template,sections:[...template.sections,{id:`s-${Date.now()}`,title:title.trim(),tasks:[]}]});
  };

  return <main className="appPageShell"><BrandHeader/><div className="pageWrap">
    <section className="pageHeading"><p className="eyebrow">Routine Builder</p><h1>Make the system fit your real life.</h1><p>Edit, add, or remove recurring tasks anytime.</p></section>
    <section className="settingsCard"><label><span>Template name</span><input value={template.name} onChange={(e)=>setTemplate({...template,name:e.target.value})}/></label></section>
    <div className="routineEditor">{template.sections.map(section=><section className="editorSection" key={section.id}>
      <div className="taskSectionHeader"><h2>{section.title}</h2><button onClick={()=>addTask(section.id)}>+ Task</button></div>
      {section.tasks.map((task,index)=><button className="editableRow" onClick={()=>editTask(section.id,index)} key={index}><span>♡</span><strong>{task}</strong><small>Edit</small></button>)}
    </section>)}</div>
    <button className="button gold wide" onClick={addSection}>+ Add New Section</button>
    <p className="saveNote">Changes save automatically and apply to the next new day.</p>
  </div><AppNav/></main>;
}
