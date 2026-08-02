"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppNav from "./AppNav";
import BrandHeader from "./BrandHeader";
import Icon from "./Icon";
import { readJSON, writeJSON } from "../lib/storage";

function buildDefaultState(config) {
  return {
    intention: "",
    notes: "",
    steps: config.defaultSteps.map((label, index) => ({ id: `${config.slug}-${index + 1}`, label, complete: false })),
  };
}

function normalizeState(config, value) {
  const fallback = buildDefaultState(config);
  if (!value || typeof value !== "object") return fallback;
  const steps = Array.isArray(value.steps)
    ? value.steps.filter(Boolean).map((step, index) => ({
        id: String(step?.id || `${config.slug}-saved-${index + 1}`),
        label: typeof step?.label === "string" && step.label.trim() ? step.label : "Focus step",
        complete: Boolean(step?.complete),
      }))
    : fallback.steps;
  return {
    intention: typeof value.intention === "string" ? value.intention : "",
    notes: typeof value.notes === "string" ? value.notes : "",
    steps,
  };
}

export default function FocusHubPage({ config }) {
  const storageKey = `gbh-${config.slug}-hub-v2`;
  const previousStorageKey = `gbh-${config.slug}-foundation-v1`;
  const [state, setState] = useState(() => buildDefaultState(config));
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = readJSON(storageKey, readJSON(previousStorageKey, null));
    setState(normalizeState(config, stored));
    setReady(true);
  }, [config, previousStorageKey, storageKey]);

  useEffect(() => {
    if (!ready) return undefined;
    writeJSON(storageKey, state);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1100);
    return () => window.clearTimeout(timer);
  }, [state, ready, storageKey]);

  const completed = useMemo(() => state.steps.filter((step) => step.complete).length, [state.steps]);

  function updateStep(index, changes) {
    setState((current) => ({
      ...current,
      steps: current.steps.map((step, stepIndex) => stepIndex === index ? { ...step, ...changes } : step),
    }));
  }

  function addStep() {
    setState((current) => ({
      ...current,
      steps: [...current.steps, { id: `${config.slug}-${Date.now()}`, label: "New focus step", complete: false }],
    }));
  }

  function removeStep(index) {
    const step = state.steps[index];
    if (!step || !window.confirm(`Delete “${step.label}”?`)) return;
    setState((current) => ({ ...current, steps: current.steps.filter((_, stepIndex) => stepIndex !== index) }));
  }

  function resetToday() {
    setState((current) => ({ ...current, steps: current.steps.map((step) => ({ ...step, complete: false })) }));
  }

  return (
    <main className={`appPageShell focusHubPage focusHub-${config.slug}`}>
      <BrandHeader />
      <div className="pageWrap focusHubWrap">
        <section className="pageHeading moduleHeading focusHubHeading">
          <div>
            <p className="eyebrow">{config.eyebrow}</p>
            <h1>{config.title} <span className="scriptAccent">{config.scriptTitle}</span></h1>
            <p>{config.description}</p>
          </div>
          <div className="focusHubStatus"><Icon name={config.icon} size={19} />{saved ? "Saved" : "Ready"}</div>
        </section>

        <section className="focusHubHeroCard">
          <div className="focusHubHeroIcon"><Icon name={config.icon} size={42} /></div>
          <div>
            <p className="eyebrow">Today’s {config.shortName} intention</p>
            <label className="focusHubIntention">
              <span className="srOnly">Today’s intention</span>
              <input
                value={state.intention}
                onChange={(event) => setState({ ...state, intention: event.target.value })}
                placeholder={config.intentionPlaceholder}
                maxLength={140}
              />
            </label>
          </div>
          <div className="focusHubProgress"><strong>{completed}/{state.steps.length}</strong><span>steps complete</span></div>
        </section>

        <div className="focusHubGrid">
          <section className="moduleCard focusHubStepsCard">
            <div className="moduleCardHeader">
              <div><p className="eyebrow">Start here</p><h2>Your intentional next steps</h2></div>
              <button type="button" className="button" onClick={resetToday}><Icon name="reset" size={17} />Reset today</button>
            </div>

            <div className="focusHubSteps">
              {state.steps.map((step, index) => (
                <div className={`focusHubStep ${step.complete ? "complete" : ""}`} key={step.id}>
                  <button
                    type="button"
                    className="focusHubCheck"
                    aria-label={step.complete ? `Mark ${step.label} incomplete` : `Complete ${step.label}`}
                    onClick={() => updateStep(index, { complete: !step.complete })}
                  >
                    {step.complete && <Icon name="check" size={17} />}
                  </button>
                  <input
                    value={step.label}
                    maxLength={90}
                    onChange={(event) => updateStep(index, { label: event.target.value })}
                    onBlur={(event) => { if (!event.target.value.trim()) updateStep(index, { label: "Focus step" }); }}
                  />
                  <button type="button" className="focusHubDelete" onClick={() => removeStep(index)} aria-label={`Delete ${step.label}`}><Icon name="trash" size={17} /></button>
                </div>
              ))}
            </div>
            <button type="button" className="focusHubAdd" onClick={addStep}><Icon name="plus" size={17} />Add another step</button>
          </section>

          <aside className="moduleCard focusHubNotesCard">
            <p className="eyebrow">Reflection</p>
            <h2>{config.notesTitle}</h2>
            <p>{config.notesPrompt}</p>
            <textarea
              value={state.notes}
              onChange={(event) => setState({ ...state, notes: event.target.value })}
              placeholder={config.notesPlaceholder}
            />
          </aside>
        </div>

        <section className="focusHubRoadmap">
          <div>
            <p className="eyebrow">What is coming next</p>
            <h2>{config.fullModuleTitle}</h2>
            <p>{config.fullModuleDescription}</p>
          </div>
          <div className="focusHubRoadmapItems">
            {config.roadmap.map((item) => <span key={item}><Icon name="check" size={15} />{item}</span>)}
          </div>
          <Link className="button gold" href="/dashboard">Return to dashboard</Link>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
