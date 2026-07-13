"use client";
import { useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";

const quick=[
  "Give me 5 content ideas across my pillars.",
  "Turn one family vlog into posts for every platform.",
  "Build tomorrow’s Grace List around homeschool, content, dinner, and family time.",
  "Write a caption for a Spend the Evening With Us vlog.",
  "Review my MNQ A+ checklist and tell me what condition is missing.",
];

export default function GraceAIPage(){
  const [messages,setMessages]=useState([{role:"assistant",content:"Hi, I’m Grace AI. What do you need help organizing, creating, or reviewing today?"}]);
  const [input,setInput]=useState(""); const [loading,setLoading]=useState(false);
  const send=async(text=input)=>{
    if(!text.trim()||loading)return;
    const next=[...messages,{role:"user",content:text.trim()}];setMessages(next);setInput("");setLoading(true);
    try{
      const r=await fetch("/api/grace-ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next})});
      const d=await r.json();
      setMessages([...next,{role:"assistant",content:d.reply||d.error||"Grace AI is not configured yet."}]);
    }catch{setMessages([...next,{role:"assistant",content:"I could not connect. Check your Vercel environment variable."}]);}
    setLoading(false);
  };
  return <main className="appPageShell"><BrandHeader/><div className="pageWrap">
    <section className="pageHeading"><p className="eyebrow">Grace AI</p><h1>Your faith-first planning, content, and trading assistant.</h1></section>
    <div className="quickPrompts">{quick.map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div>
    <section className="chatWindow">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}>{m.content}</div>)}{loading&&<div className="message assistant">Thinking…</div>}</section>
    <div className="chatComposer"><textarea value={input} onChange={(e)=>setInput(e.target.value)} placeholder="Ask Grace AI…"/><button className="button gold" onClick={()=>send()}>Send</button></div>
  </div><AppNav/></main>;
}
