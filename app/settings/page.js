"use client";

import { useEffect, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { readJSON, writeJSON } from "../lib/storage";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    rollover: "later",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    peacefulCelebrations: true,
    reducedMotion: false,
  });

  useEffect(() => {
    setSettings(readJSON("gbh-settings", settings));
  }, []);

  useEffect(() => {
    writeJSON("gbh-settings", settings);
  }, [settings]);

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading">
          <p className="eyebrow">My Life Builder</p>
          <h1>Shape the system around <span className="scriptAccent">your season.</span></h1>
          <p>These settings control how Grace Before Hustle supports your real life.</p>
        </section>

        <section className="settingsCard">
          <label>
            <span>At the start of a new day, unfinished tasks should</span>
            <select
              value={settings.rollover}
              onChange={(event) => setSettings({ ...settings, rollover: event.target.value })}
            >
              <option value="later">Move gently to my Later List</option>
              <option value="history">Remain only in yesterday’s history</option>
            </select>
          </label>

          <label>
            <span>Detected timezone</span>
            <input value={settings.timezone} readOnly />
          </label>

          <label className="settingToggle">
            <input
              type="checkbox"
              checked={settings.peacefulCelebrations}
              onChange={(event) => setSettings({
                ...settings,
                peacefulCelebrations: event.target.checked,
              })}
            />
            <span>Show peaceful completion celebrations</span>
          </label>

          <label className="settingToggle">
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(event) => setSettings({
                ...settings,
                reducedMotion: event.target.checked,
              })}
            />
            <span>Reduce motion and animation</span>
          </label>
        </section>

        <section className="settingsCard">
          <p className="eyebrow">Grace Journey</p>
          <h2>A peaceful progress system</h2>
          <p>
            Rooted → Steady → Blooming → Flourishing → Grace-Filled.
            These stages celebrate consistency without pressure, competition, or gaming ranks.
          </p>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
