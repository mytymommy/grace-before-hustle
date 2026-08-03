"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import LifeModuleBuilder from "../components/LifeModuleBuilder";
import { readJSON, writeJSON } from "../lib/storage";
import { graceStages } from "../lib/defaults";
import { APP_VERSION, RELEASE_NAME } from "../lib/version";
import { useTheme } from "../components/ThemeProvider";

const colorFields = [
  ["background", "Page background"],
  ["backgroundSoft", "Soft background"],
  ["card", "Cards"],
  ["text", "Body text"],
  ["heading", "Headings"],
  ["accent", "Accent / gold"],
  ["olive", "Success / olive"],
  ["sidebar", "Sidebar"],
  ["sidebarText", "Sidebar text"],
];

const headingFonts = [
  ["Georgia, 'Times New Roman', serif", "Editorial Serif"],
  ["Palatino Linotype, Book Antiqua, Palatino, serif", "Soft Classic Serif"],
  ["Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", "Modern Sans"],
];

const bodyFonts = [
  ["Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", "Clean Modern"],
  ["Aptos, Calibri, 'Segoe UI', sans-serif", "Soft Humanist"],
  ["Georgia, 'Times New Roman', serif", "Classic Serif"],
];

const scriptFonts = [
  ["'Allura', 'Segoe Script', 'Brush Script MT', cursive", "Allura"],
  ["'Parisienne', 'Allura', cursive", "Parisienne"],
  ["'Great Vibes', 'Allura', cursive", "Great Vibes"],
];

const defaultSettings = {
  rollover: "later",
  timezone: typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "America/Chicago",
  peacefulCelebrations: true,
  reducedMotion: false,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [settingsReady, setSettingsReady] = useState(false);
  const { theme, presets, updateTheme, applyPreset, resetTheme } = useTheme();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSettings({ ...defaultSettings, ...readJSON("gbh-settings", defaultSettings) });
    setSettingsReady(true);
  }, []);

  useEffect(() => {
    if (!settingsReady) return;
    writeJSON("gbh-settings", settings);
    document.documentElement.dataset.reducedMotion = settings.reducedMotion ? "true" : "false";
  }, [settings, settingsReady]);

  function setColor(key, value) {
    updateTheme({ [key]: value });
  }

  function setMode(mode) {
    if (mode === "dark") {
      updateTheme({
        mode: "dark",
        background: "#11120f",
        backgroundSoft: "#181a16",
        card: "#20221d",
        text: "#f3eee4",
        heading: "#fffaf0",
        muted: "#b7b0a4",
        sidebar: "#090a08",
        sidebarText: "#f8f1e6",
      });
    } else {
      updateTheme({
        mode: "light",
        background: "#fffdf9",
        backgroundSoft: "#faf6ef",
        card: "#ffffff",
        text: "#181916",
        heading: "#181916",
        muted: "#716f68",
        sidebar: "#11120f",
        sidebarText: "#f8f1e6",
      });
    }
  }

  async function copyTheme() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(theme, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap">
        <section className="pageHeading">
          <p className="eyebrow">My Life Builder</p>
          <h1>Make the app feel like <span className="scriptAccent">your space.</span></h1>
          <p>Choose a ready-made look or personalize the colors and fonts. Changes appear instantly and save on this device.</p>
        </section>

        <LifeModuleBuilder />

        <section className="settingsCard themeStudio">
          <div className="themeStudioHeader">
            <div>
              <p className="eyebrow">Appearance</p>
              <h2>Theme Customizer</h2>
              <p>Grace Signature remains the default. Your custom theme can always be reset.</p>
            </div>
            <div className="themeModeSwitch" aria-label="Color mode">
              <button type="button" className={theme.mode === "light" ? "active" : ""} onClick={() => setMode("light")}>Light</button>
              <button type="button" className={theme.mode === "dark" ? "active" : ""} onClick={() => setMode("dark")}>Dark</button>
            </div>
          </div>

          <div className="themePresetGrid">
            {Object.values(presets).map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`themePresetCard ${theme.id === preset.id ? "selected" : ""}`}
                onClick={() => applyPreset(preset.id)}
              >
                <span className="presetSwatches" aria-hidden="true">
                  <i style={{ background: preset.background }} />
                  <i style={{ background: preset.card }} />
                  <i style={{ background: preset.accent }} />
                  <i style={{ background: preset.sidebar }} />
                </span>
                <strong>{preset.name}</strong>
                <small>{preset.description}</small>
              </button>
            ))}
          </div>

          <div className="themePreview" style={{
            "--preview-bg": theme.background,
            "--preview-card": theme.card,
            "--preview-text": theme.text,
            "--preview-heading": theme.heading,
            "--preview-accent": theme.accent,
            "--preview-sidebar": theme.sidebar,
            "--preview-sidebar-text": theme.sidebarText,
            "--preview-heading-font": theme.headingFont,
            "--preview-body-font": theme.bodyFont,
            "--preview-script-font": theme.scriptFont,
          }}>
            <aside>
              <span>Grace Before</span>
              <em>Hustle</em>
              <small>Faith • Family • Purpose</small>
            </aside>
            <div>
              <span className="previewScript">Good Morning,</span>
              <h3>Nemiyah</h3>
              <p>Your personalized theme preview updates as you make changes.</p>
              <Link className="themePreviewButton" href="/dashboard">Continue with Grace</Link>
            </div>
          </div>

          <div className="customizerGrid">
            <div className="colorEditor">
              <div className="customizerSectionHeading">
                <h3>Colors</h3>
                <p>Use the color picker or type a hex value.</p>
              </div>
              <div className="colorFieldGrid">
                {colorFields.map(([key, label]) => (
                  <label className="colorField" key={key}>
                    <span>{label}</span>
                    <div>
                      <input
                        type="color"
                        value={/^#[0-9a-f]{6}$/i.test(theme[key]) ? theme[key] : "#000000"}
                        onChange={(event) => setColor(key, event.target.value)}
                        aria-label={`${label} color`}
                      />
                      <input
                        type="text"
                        value={theme[key]}
                        onChange={(event) => setColor(key, event.target.value)}
                        maxLength={7}
                        spellCheck="false"
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="fontEditor">
              <div className="customizerSectionHeading">
                <h3>Fonts</h3>
                <p>Choose the typography style that fits your brand.</p>
              </div>
              <label>
                <span>Heading font</span>
                <select value={theme.headingFont} onChange={(event) => updateTheme({ headingFont: event.target.value })}>
                  {headingFonts.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
                </select>
              </label>
              <label>
                <span>Body font</span>
                <select value={theme.bodyFont} onChange={(event) => updateTheme({ bodyFont: event.target.value })}>
                  {bodyFonts.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
                </select>
              </label>
              <label>
                <span>Script font</span>
                <select value={theme.scriptFont} onChange={(event) => updateTheme({ scriptFont: event.target.value })}>
                  {scriptFonts.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
                </select>
              </label>
              <div className="themeActionRow">
                <button type="button" className="secondaryButton" onClick={copyTheme}>{copied ? "Copied" : "Copy theme"}</button>
                <button type="button" className="dangerButton" onClick={resetTheme}>Reset to Grace Signature</button>
              </div>
            </div>
          </div>
        </section>

        <section className="settingsCard">
          <p className="eyebrow">Daily flow</p>
          <label>
            <span>At the start of a new day, unfinished tasks should</span>
            <select
              value={settings.rollover}
              onChange={(event) => setSettings({ ...settings, rollover: event.target.value })}
            >
              <option value="later">Move intentionally to my Later List</option>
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

        <section className="settingsCard journeySettingsCard">
          <p className="eyebrow">Grace Journey</p>
          <h2>A grace-filled growth journey</h2>
          <p className="journeyPath">
            Rooted → Steady → Blooming → Flourishing → Grace-Filled
          </p>
          <p className="journeyStatement">
            Celebrate faithfulness, consistency, and intentional growth—without pressure,
            comparison, or performance.
          </p>

          <div className="journeyStageGrid" aria-label="Grace Journey stages">
            {graceStages.map((stage) => (
              <article className="journeyStageCard" key={stage.name}>
                <span className="journeyStageIcon" aria-hidden="true">{stage.icon}</span>
                <div>
                  <h3>{stage.name}</h3>
                  <strong>{stage.meaning}</strong>
                  <p>{stage.note}</p>
                </div>
              </article>
            ))}
          </div>

          <p className="journeyFooterNote">
            Grace Journey reflects the consistency of the intentional steps you choose.
            It is a personal growth guide—not a competition.
          </p>
        </section>

        <footer className="releaseStamp" data-gbh-version={APP_VERSION}>
          <span>Grace Before Hustle</span>
          <strong>Version {APP_VERSION}</strong>
          <small>{RELEASE_NAME}</small>
        </footer>
      </div>
      <AppNav />
    </main>
  );
}
