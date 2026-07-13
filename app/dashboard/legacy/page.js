"use client";
import { useEffect, useMemo, useState } from "react";
import { loadJSON, saveJSON } from "../../lib/storage";

const assets = [
  ["🏠","Starter / Investment Home","$150K–$350K"],
  ["🏡","Luxury Primary Home","$500K–$1.5M"],
  ["🏰","Family Compound / Estate","$1M–$5M"],
  ["🌳","Acreage / Land","$50K–$500K"],
  ["🏢","Business Property","$200K–$2M"],
];

export default function LegacyPage() {
  const [income, setIncome] = useState([]);
  const [amount, setAmount] = useState("");
  useEffect(() => setIncome(loadJSON("gbh-v3-income", [])), []);
  useEffect(() => saveJSON("gbh-v3-income", income), [income]);
  const total = useMemo(() => income.reduce((sum, item) => sum + item.amount, 0), [income]);

  return (
    <>
      <div className="pillTabs"><button className="selected">Legacy</button><button>$1M Goal</button><button>Vision</button><button>Estate</button></div>
      <section className="mission">
        <p>$1,000,000 MISSION</p><h1>${total.toLocaleString()}</h1><span>Logged toward the family legacy goal</span>
        <div><article><small>REMAINING</small><strong>${Math.max(0,1000000-total).toLocaleString()}</strong></article><article><small>DAILY TARGET</small><strong>$3,000</strong></article><article><small>MONTHLY TARGET</small><strong>$95,000</strong></article></div>
      </section>
      <section className="formCard">
        <h2>LOG INCOME</h2>
        <label>Amount ($)<input type="number" value={amount} onChange={e => setAmount(e.target.value)}/></label>
        <button className="wideButton" onClick={() => {
          const value = Number(amount); if (!value) return;
          setIncome([...income, {id: Date.now(), amount: value}]); setAmount("");
        }}>+ LOG INCOME</button>
      </section>
      <section className="assets"><h2>DREAM ASSETS</h2>
        {assets.map(([icon,name,range]) => <div key={name}><span>{icon}</span><section><strong>{name}</strong><small>{range}</small></section><b>LOCKED</b></div>)}
      </section>
    </>
  );
}
