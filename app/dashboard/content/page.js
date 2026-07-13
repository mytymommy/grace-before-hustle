"use client";
import { useEffect, useState } from "react";
import { loadJSON, saveJSON } from "../../lib/storage";

export default function ContentPage() {
  const [title, setTitle] = useState("");
  const [posts, setPosts] = useState([]);
  useEffect(() => setPosts(loadJSON("gbh-v3-content", [])), []);
  useEffect(() => saveJSON("gbh-v3-content", posts), [posts]);

  return (
    <>
      <div className="pillTabs"><button className="selected">Log</button><button>Pillars</button><button>Goals</button><button>Social</button></div>
      <section className="formCard">
        <h2>LOG CONTENT</h2>
        <label>Platform<select><option>TikTok</option><option>Instagram</option><option>YouTube</option><option>Pinterest</option></select></label>
        <label>Content Pillar<select><option>Faith-Centered Motherhood</option><option>Home</option><option>Beauty</option><option>Financial Freedom</option></select></label>
        <label>Topic / Title<input value={title} onChange={e => setTitle(e.target.value)} placeholder="What is this piece about?"/></label>
        <button className="wideButton" onClick={() => {
          if (!title.trim()) return;
          setPosts([...posts, {id: Date.now(), title, platform: "TikTok"}]);
          setTitle("");
        }}>+ LOG POST</button>
      </section>
      <div className="savedList">
        {posts.length === 0 ? <em>No content logged yet.</em> : posts.map(post => <div key={post.id}><strong>{post.title}</strong><span>{post.platform}</span></div>)}
      </div>
    </>
  );
}
