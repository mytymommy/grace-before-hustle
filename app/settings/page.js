"use client";

import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";

const defaults = {
  firstName: "Miyah",
  focus: "Faith, family, peace, and purpose",
  dailyReset: "12:00 AM",
  emojis: true,
  faith: true,
  family: true,
  meals: true,
  fitness: true,
  content: true,
  trading: true,
  travel: true
};

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaults);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    try {
      const value = localStorage.getItem("gbh-v6-settings");
      if (value) setSettings(JSON.parse(value));
    } catch {}
  }, []);

  function update(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function save() {
    localStorage.setItem("gbh-v6-settings", JSON.stringify(settings));
    setSaved("Saved on this device.");
    setTimeout(() => setSaved(""), 2500);
  }

  const modules = ["faith", "family", "meals", "fitness", "content", "trading", "travel"];

  return (
    <div className="standard-page page-width">
      <PageHeader eyebrow="MAKE IT YOURS" title="My Life Builder" description="Personalize the system around your real life. These starter settings save on this device." />

      <section className="settings-panel">
        <div className="field-grid">
          <label>First name<input value={settings.firstName} onChange={(e) => update("firstName", e.target.value)} /></label>
          <label>Current focus<input value={settings.focus} onChange={(e) => update("focus", e.target.value)} /></label>
          <label>Daily reset time<input value={settings.dailyReset} onChange={(e) => update("dailyReset", e.target.value)} /></label>
        </div>

        <div className="settings-section">
          <h2>Visible modules</h2>
          <div className="toggle-grid">
            {modules.map((module) => (
              <label key={module}>
                <input type="checkbox" checked={settings[module]} onChange={(e) => update(module, e.target.checked)} />
                <span>{module.charAt(0).toUpperCase() + module.slice(1)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="settings-actions">
          <span>{saved}</span>
          <button onClick={save}>Save My Settings</button>
        </div>
      </section>
    </div>
  );
}
