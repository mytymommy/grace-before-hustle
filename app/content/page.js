"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { defaultContentPillars, platforms } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";

const emptyForm = {
  title: "",
  platform: "Instagram",
  pillar: defaultContentPillars[0],
  date: "",
  time: "",
  caption: "",
};

export default function ContentPage() {
  const [posts, setPosts] = useState([]);
  const [pillars, setPillars] = useState(defaultContentPillars);
  const [form, setForm] = useState(emptyForm);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const storedPosts = readJSON("gbh-content-posts", []);
    const storedPillars = readJSON("gbh-content-pillars", defaultContentPillars);
    setPosts(Array.isArray(storedPosts) ? storedPosts : []);
    setPillars(Array.isArray(storedPillars) && storedPillars.length ? storedPillars : defaultContentPillars);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-content-posts", posts);
  }, [posts, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON("gbh-content-pillars", pillars);
  }, [pillars, ready]);

  const upcoming = useMemo(() => {
    return [...posts].sort((a, b) => `${a.date || "9999"} ${a.time || ""}`.localeCompare(`${b.date || "9999"} ${b.time || ""}`));
  }, [posts]);

  function savePost() {
    if (!form.title.trim()) {
      setNotice("Add a title before saving.");
      return;
    }
    const post = { ...form, title: form.title.trim(), id: Date.now() };
    setPosts((current) => [post, ...current]);
    setForm({ ...emptyForm, platform: form.platform, pillar: form.pillar });
    setNotice("Content idea saved.");
  }

  function addPillar() {
    const value = window.prompt("Add a content pillar");
    if (!value?.trim()) return;
    const clean = value.trim();
    if (pillars.some((pillar) => pillar.toLowerCase() === clean.toLowerCase())) {
      setNotice("That pillar already exists.");
      return;
    }
    setPillars((current) => [...current, clean]);
    setForm((current) => ({ ...current, pillar: clean }));
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading moduleHeading">
          <p className="eyebrow">Creator HQ</p>
          <h1>Plan once. <span className="scriptAccent">Repurpose everywhere.</span></h1>
          <p>Capture your idea, choose a pillar, and schedule the next piece of content without losing the peaceful flow of your day.</p>
        </section>

        {notice && <div className="inlineNotice" role="status">{notice}</div>}

        <section className="moduleCard contentPlannerCard">
          <div className="moduleCardHeader">
            <div>
              <p className="eyebrow">New content item</p>
              <h2>Add to your content calendar</h2>
            </div>
            <a className="button outline" href="/grace-ai">Create with Grace AI</a>
          </div>

          <div className="contentForm">
            <label>
              <span>Title</span>
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Spend the evening with us" />
            </label>
            <label>
              <span>Platform</span>
              <select value={form.platform} onChange={(event) => setForm({ ...form, platform: event.target.value })}>
                {platforms.map((platform) => <option key={platform}>{platform}</option>)}
              </select>
            </label>
            <label>
              <span>Pillar</span>
              <select value={form.pillar} onChange={(event) => setForm({ ...form, pillar: event.target.value })}>
                {pillars.map((pillar) => <option key={pillar}>{pillar}</option>)}
              </select>
            </label>
            <label>
              <span>Date</span>
              <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            </label>
            <label>
              <span>Time</span>
              <input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} />
            </label>
            <label className="full">
              <span>Caption or notes</span>
              <textarea value={form.caption} onChange={(event) => setForm({ ...form, caption: event.target.value })} placeholder="Write it yourself or use Grace AI." />
            </label>
            <button className="button gold" type="button" onClick={savePost}>Save to Calendar</button>
          </div>
        </section>

        <section className="moduleCard contentTools">
          <div className="moduleCardHeader">
            <div><p className="eyebrow">Brand foundation</p><h2>Your Content Pillars</h2></div>
            <button className="secondaryButton" type="button" onClick={addPillar}>＋ Add Pillar</button>
          </div>
          <div className="chips">{pillars.map((pillar) => <span key={pillar}>{pillar}</span>)}</div>
        </section>

        <section className="moduleCard calendarList">
          <div className="moduleCardHeader">
            <div><p className="eyebrow">Upcoming</p><h2>Scheduled Content</h2></div>
            <span className="countPill">{posts.length} {posts.length === 1 ? "item" : "items"}</span>
          </div>
          {upcoming.length === 0 ? (
            <div className="emptyModuleState"><strong>Your calendar is open.</strong><p>Add your first content idea above.</p></div>
          ) : upcoming.map((post) => (
            <article className="postCard" key={post.id}>
              <div>
                <strong>{post.title}</strong>
                <span>{post.platform} • {post.pillar}</span>
                {post.caption && <p>{post.caption}</p>}
              </div>
              <time>{post.date || "No date"}{post.time ? ` • ${post.time}` : ""}</time>
              <button type="button" onClick={() => setPosts((current) => current.filter((item) => item.id !== post.id))}>Delete</button>
            </article>
          ))}
        </section>
      </div>
      <AppNav />
    </main>
  );
}
