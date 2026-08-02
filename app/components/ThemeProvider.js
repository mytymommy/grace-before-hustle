"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export const THEME_STORAGE_KEY = "gbh-theme-v1";

export const themePresets = {
  signature: {
    id: "signature",
    name: "Grace Signature",
    description: "Cream, black, gold, and olive.",
    mode: "light",
    background: "#fffdf9",
    backgroundSoft: "#faf6ef",
    card: "#ffffff",
    text: "#181916",
    heading: "#181916",
    muted: "#716f68",
    accent: "#c7a453",
    accentDeep: "#987530",
    olive: "#657253",
    sidebar: "#11120f",
    sidebarText: "#f8f1e6",
    headingFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    scriptFont: "'Allura', 'Segoe Script', 'Brush Script MT', cursive",
  },
  feminine: {
    id: "feminine",
    name: "Soft Feminine",
    description: "Blush, ivory, cocoa, and rose gold.",
    mode: "light",
    background: "#fff9f7",
    backgroundSoft: "#f8eeeb",
    card: "#fffdfc",
    text: "#4a3633",
    heading: "#382725",
    muted: "#806d69",
    accent: "#c58f82",
    accentDeep: "#93655b",
    olive: "#8a786e",
    sidebar: "#3b2b2a",
    sidebarText: "#fff7f3",
    headingFont: "Palatino Linotype, Book Antiqua, Palatino, serif",
    bodyFont: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    scriptFont: "'Parisienne', 'Allura', cursive",
  },
  minimal: {
    id: "minimal",
    name: "Modern Minimal",
    description: "White, charcoal, stone, and warm brass.",
    mode: "light",
    background: "#f7f7f5",
    backgroundSoft: "#eeeeeb",
    card: "#ffffff",
    text: "#262724",
    heading: "#111210",
    muted: "#6e706a",
    accent: "#a8864b",
    accentDeep: "#765d31",
    olive: "#71786d",
    sidebar: "#20211f",
    sidebarText: "#f5f5f1",
    headingFont: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    bodyFont: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    scriptFont: "'Allura', cursive",
  },
  darkLuxury: {
    id: "darkLuxury",
    name: "Dark Luxury",
    description: "Midnight black, deep olive, ivory, and gold.",
    mode: "dark",
    background: "#11120f",
    backgroundSoft: "#181a16",
    card: "#20221d",
    text: "#f3eee4",
    heading: "#fffaf0",
    muted: "#b7b0a4",
    accent: "#d6ad58",
    accentDeep: "#e3c77e",
    olive: "#9aa680",
    sidebar: "#090a08",
    sidebarText: "#f8f1e6",
    headingFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    scriptFont: "'Great Vibes', 'Allura', cursive",
  },
};

export const defaultTheme = themePresets.signature;

const ThemeContext = createContext(null);

const variableMap = {
  background: "--theme-background",
  backgroundSoft: "--theme-background-soft",
  card: "--theme-card",
  text: "--theme-text",
  heading: "--theme-heading",
  muted: "--theme-muted",
  accent: "--theme-accent",
  accentDeep: "--theme-accent-deep",
  olive: "--theme-olive",
  sidebar: "--theme-sidebar",
  sidebarText: "--theme-sidebar-text",
  headingFont: "--theme-heading-font",
  bodyFont: "--theme-body-font",
  scriptFont: "--theme-script-font",
};

function normalizeTheme(theme) {
  return { ...defaultTheme, ...(theme || {}) };
}

function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const safeTheme = normalizeTheme(theme);
  const root = document.documentElement;

  Object.entries(variableMap).forEach(([key, variable]) => {
    root.style.setProperty(variable, safeTheme[key]);
  });

  root.dataset.gbhTheme = safeTheme.id || "custom";
  root.dataset.gbhMode = safeTheme.mode || "light";
  root.style.colorScheme = safeTheme.mode === "dark" ? "dark" : "light";
}

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(defaultTheme);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let savedTheme = defaultTheme;
    try {
      const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) savedTheme = normalizeTheme(JSON.parse(raw));
    } catch {
      savedTheme = defaultTheme;
    }

    setThemeState(savedTheme);
    applyTheme(savedTheme);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // Theme changes still apply for the current session when storage is unavailable.
    }
  }, [theme, ready]);

  function setTheme(nextTheme) {
    setThemeState((current) => normalizeTheme(
      typeof nextTheme === "function" ? nextTheme(current) : nextTheme
    ));
  }

  function updateTheme(patch) {
    setTheme((current) => ({ ...current, ...patch, id: "custom", name: "Custom" }));
  }

  function applyPreset(presetId) {
    const preset = themePresets[presetId] || defaultTheme;
    setTheme({ ...preset });
  }

  function resetTheme() {
    setTheme({ ...defaultTheme });
  }

  const value = useMemo(() => ({
    theme,
    ready,
    setTheme,
    updateTheme,
    applyPreset,
    resetTheme,
    presets: themePresets,
  }), [theme, ready]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
