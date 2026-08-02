"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MODULES_STORAGE_KEY, normalizeModules } from "../lib/modules";
import { readJSON, writeJSON } from "../lib/storage";

const MODULE_EVENT = "gbh-life-modules-updated";

export default function useLifeModules() {
  const source = useRef(`modules-${Math.random().toString(36).slice(2)}`);
  const [modules, setModuleState] = useState(() => normalizeModules([]));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setModuleState(normalizeModules(readJSON(MODULES_STORAGE_KEY, [])));
    setReady(true);
    const sync = (event) => {
      if (event.detail?.source === source.current) return;
      setModuleState(normalizeModules(event.detail?.modules));
    };
    window.addEventListener(MODULE_EVENT, sync);
    return () => window.removeEventListener(MODULE_EVENT, sync);
  }, []);

  const setModules = useCallback((value) => {
    setModuleState((current) => {
      const next = normalizeModules(typeof value === "function" ? value(current) : value);
      queueMicrotask(() => {
        writeJSON(MODULES_STORAGE_KEY, next);
        window.dispatchEvent(new CustomEvent(MODULE_EVENT, { detail: { source: source.current, modules: next } }));
      });
      return next;
    });
  }, []);

  return { modules, setModules, ready };
}
