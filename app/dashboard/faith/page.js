"use client";
import { useEffect, useState } from "react";
import { loadJSON, saveJSON } from "../../lib/storage";

export default function FaithPage() {
  const [prayers, setPrayers] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => setPrayers(loadJSON("gbh-v3-prayers", [])), []);
  useEffect(() => saveJSON("gbh-v3-prayers", prayers), [prayers]);

  return (
    <>
      <section className="hubHero"><div>✝</div><h1>FAITH HUB</h1><p>Prayer, Scripture, gratitude, and spiritual growth.</p></section>
      <div className="pillTabs"><button className="selected">Prayers</button><button>Believing For</button><button>Bible Study</button></div>
      <section className="formCard">
        <h2>PRAYER LIST</h2>
        <div className="inlineForm">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a prayer request"/>
          <button onClick={() => {
            if (!text.trim()) return;
            setPrayers([...prayers, {id: Date.now(), text, answered: false}]);
            setText("");
          }}>+ ADD</button>
        </div>
      </section>
      <div className="savedList">
        {prayers.length === 0 ? <em>Your prayer list is empty.</em> : prayers.map(prayer => (
          <label key={prayer.id}>
            <input type="checkbox" checked={prayer.answered}
              onChange={() => setPrayers(prayers.map(p => p.id === prayer.id ? {...p, answered: !p.answered} : p))}/>
            <strong>{prayer.text}</strong><span>{prayer.answered ? "Answered" : "Active"}</span>
          </label>
        ))}
      </div>
    </>
  );
}
