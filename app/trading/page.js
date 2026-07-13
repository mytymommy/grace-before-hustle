"use client";
import { useEffect,useMemo,useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { tradingChecklist } from "../lib/defaults";
import { readJSON,writeJSON } from "../lib/storage";

export default function TradingPage(){
  const [checks,setChecks]=useState(tradingChecklist.map((label,i)=>({id:i,label,done:false})));
  const [journal,setJournal]=useState([]);
  const [form,setForm]=useState({direction:"Long",entry:"",stop:"",target:"",result:"Win",notes:""});
  useEffect(()=>{setJournal(readJSON("gbh-trades",[]));setChecks(readJSON("gbh-trading-checks",checks));},[]);
  useEffect(()=>writeJSON("gbh-trades",journal),[journal]);
  useEffect(()=>writeJSON("gbh-trading-checks",checks),[checks]);

  const score=Math.round(checks.filter(c=>c.done).length/checks.length*100);
  const ready=score>=90;
  const risk=Number(form.entry)&&Number(form.stop)?Math.abs(Number(form.entry)-Number(form.stop)):0;
  const reward=Number(form.entry)&&Number(form.target)?Math.abs(Number(form.target)-Number(form.entry)):0;
  const rr=risk?reward/risk:0;
  const save=()=>{if(!form.entry)return;setJournal([{id:Date.now(),market:"MNQ",...form,score,rr:rr.toFixed(2)},...journal]);setForm({...form,entry:"",stop:"",target:"",notes:""});};

  return <main className="appPageShell"><BrandHeader/><div className="pageWrap">
    <section className="pageHeading"><p className="eyebrow">Trading HQ</p><h1>MNQ A+ Setup Filter</h1><p>This tool evaluates your rules. It does not guarantee a profitable trade or provide live market data.</p></section>
    <section className={`tradeStatus ${ready?"ready":"wait"}`}>
      <div><span>A+ Score</span><strong>{score}%</strong></div>
      <p>{ready?"Your checklist is nearly complete. Confirm price action and risk before entering.":"Wait. Your A+ conditions are not fully aligned yet."}</p>
    </section>
    <section className="tradeChecklist">
      {checks.map(check=><label key={check.id}><input type="checkbox" checked={check.done} onChange={()=>setChecks(checks.map(c=>c.id===check.id?{...c,done:!c.done}:c))}/><span>{check.done?"♥":"♡"}</span><strong>{check.label}</strong></label>)}
    </section>
    <section className="contentForm">
      <label>Direction<select value={form.direction} onChange={(e)=>setForm({...form,direction:e.target.value})}><option>Long</option><option>Short</option></select></label>
      <label>Entry<input type="number" step="0.25" value={form.entry} onChange={(e)=>setForm({...form,entry:e.target.value})}/></label>
      <label>Stop<input type="number" step="0.25" value={form.stop} onChange={(e)=>setForm({...form,stop:e.target.value})}/></label>
      <label>Target<input type="number" step="0.25" value={form.target} onChange={(e)=>setForm({...form,target:e.target.value})}/></label>
      <label>Result<select value={form.result} onChange={(e)=>setForm({...form,result:e.target.value})}><option>Win</option><option>Loss</option><option>Break-even</option></select></label>
      <label className="full">Notes<textarea value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})}/></label>
      <div className="rrBox">Risk-to-reward: <strong>{rr?rr.toFixed(2):"0.00"}R</strong></div>
      <button className="button gold" onClick={save}>Log Trade</button>
    </section>
    <section className="calendarList"><div className="taskSectionHeader"><h2>Trade Journal</h2><span>{journal.length} trades</span></div>
      {journal.length===0?<p className="emptyState">No trades logged yet.</p>:journal.map(t=><article className="postCard" key={t.id}><div><strong>MNQ {t.direction}</strong><span>{t.result} • A+ score {t.score}% • {t.rr}R</span></div><time>{t.entry} → {t.target}</time><button onClick={()=>setJournal(journal.filter(x=>x.id!==t.id))}>Delete</button></article>)}
    </section>
  </div><AppNav/></main>;
}
