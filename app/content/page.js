"use client";
import { useEffect,useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultContentPillars, platforms } from "../lib/defaults";
import { readJSON,writeJSON } from "../lib/storage";

export default function ContentPage(){
  const [posts,setPosts]=useState([]);
  const [pillars,setPillars]=useState(defaultContentPillars);
  const [form,setForm]=useState({title:"",platform:"Instagram",pillar:defaultContentPillars[0],date:"",time:"",caption:""});
  useEffect(()=>{setPosts(readJSON("gbh-content-posts",[]));setPillars(readJSON("gbh-content-pillars",defaultContentPillars));},[]);
  useEffect(()=>writeJSON("gbh-content-posts",posts),[posts]);
  useEffect(()=>writeJSON("gbh-content-pillars",pillars),[pillars]);

  const savePost=()=>{if(!form.title.trim())return;setPosts([{...form,id:Date.now()},...posts]);setForm({...form,title:"",caption:"",date:"",time:""});};
  const addPillar=()=>{const v=prompt("Add a content pillar");if(v?.trim())setPillars([...pillars,v.trim()]);};

  return <main className="appPageShell"><BrandHeader/><div className="pageWrap">
    <section className="pageHeading"><p className="eyebrow">Content Command Center</p><h1>Plan once. Repurpose everywhere.</h1></section>
    <section className="contentForm">
      <label>Title<input value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})}/></label>
      <label>Platform<select value={form.platform} onChange={(e)=>setForm({...form,platform:e.target.value})}>{platforms.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Pillar<select value={form.pillar} onChange={(e)=>setForm({...form,pillar:e.target.value})}>{pillars.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Date<input type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})}/></label>
      <label>Time<input type="time" value={form.time} onChange={(e)=>setForm({...form,time:e.target.value})}/></label>
      <label className="full">Caption<textarea value={form.caption} onChange={(e)=>setForm({...form,caption:e.target.value})} placeholder="Write it yourself or use Grace AI."/></label>
      <button className="button gold" onClick={savePost}>Save to Calendar</button>
      <a className="button outline" href="/grace-ai">Generate with Grace AI</a>
    </section>
    <section className="contentTools"><h2>Your Pillars</h2><div className="chips">{pillars.map(p=><span key={p}>{p}</span>)}</div><button onClick={addPillar}>+ Add Pillar</button></section>
    <section className="calendarList"><div className="taskSectionHeader"><h2>Scheduled Content</h2><span>{posts.length} items</span></div>
      {posts.length===0?<p className="emptyState">Nothing scheduled yet.</p>:posts.map(post=><article className="postCard" key={post.id}>
        <div><strong>{post.title}</strong><span>{post.platform} • {post.pillar}</span></div><time>{post.date} {post.time}</time>
        <button onClick={()=>setPosts(posts.filter(p=>p.id!==post.id))}>Delete</button>
      </article>)}
    </section>
  </div><AppNav/></main>;
}
