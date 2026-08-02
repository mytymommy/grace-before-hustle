"use client";

import { useMemo, useState } from "react";
import Icon from "./Icon";
import useLifeModules from "./useLifeModules";
import { createCustomModule, customModuleIcons, defaultLifestyleModules, normalizeModules } from "../lib/modules";

const emptyCustom = { label: "", description: "", icon: "heart" };

export default function LifeModuleBuilder() {
  const { modules, setModules, ready } = useLifeModules();
  const [custom, setCustom] = useState(emptyCustom);
  const [notice, setNotice] = useState("");
  const enabledCount = useMemo(() => modules.filter((module) => module.enabled !== false).length, [modules]);

  function updateModule(id, changes) {
    setModules((current) => current.map((module) => module.id === id ? { ...module, ...changes } : module));
  }

  function moveModule(index, direction) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= modules.length) return;
    setModules((current) => {
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  function addCustom(event) {
    event.preventDefault();
    if (!custom.label.trim()) {
      setNotice("Add a name for your custom module.");
      return;
    }
    const next = createCustomModule(custom);
    setModules((current) => [...current, next]);
    setCustom(emptyCustom);
    setNotice(`${next.label} was added to your life system.`);
  }

  function removeCustom(module) {
    if (!module.custom) return;
    if (!window.confirm(`Delete ${module.label} from your life system? Its saved page notes will remain on this device unless you clear browser data.`)) return;
    setModules((current) => current.filter((item) => item.id !== module.id));
    setNotice(`${module.label} was removed.`);
  }

  function resetModules() {
    if (!window.confirm("Restore the original Grace Before Hustle module names, order, and visibility? Custom modules will be removed.")) return;
    setModules(normalizeModules(defaultLifestyleModules));
    setNotice("Default modules restored.");
  }

  return (
    <section className="settingsCard moduleBuilderCard">
      <div className="moduleBuilderHeader">
        <div>
          <p className="eyebrow">Personalized lifestyle</p>
          <h2>Choose what belongs in your Life HQ</h2>
          <p>Turn modules on or off, rename them, change their order, or add a custom area for your current season of life.</p>
        </div>
        <span className="countPill">{ready ? enabledCount : 0} shown</span>
      </div>

      <div className="coreModuleNote">
        <Icon name="lock" size={20} />
        <p><strong>Your foundation stays available:</strong> Dashboard, Faith HQ, Routines, Grace AI, and My Life Builder. Everything below can be personalized.</p>
      </div>

      <div className="moduleBuilderList">
        {modules.map((module, index) => (
          <article className={`moduleBuilderRow ${module.enabled === false ? "disabled" : ""}`} key={module.id}>
            <span className="moduleBuilderIcon"><Icon name={module.icon} size={23} /></span>
            <div className="moduleBuilderFields">
              <label><span>Tab name</span><input value={module.label} maxLength={36} onChange={(event) => updateModule(module.id, { label: event.target.value })} onBlur={(event) => { if (!event.target.value.trim()) updateModule(module.id, { label: "My Module" }); }} /></label>
              <label><span>Description</span><input value={module.description} maxLength={105} onChange={(event) => updateModule(module.id, { description: event.target.value })} /></label>
            </div>
            <div className="moduleBuilderControls">
              <label className="moduleVisibilityToggle"><input type="checkbox" checked={module.enabled !== false} onChange={(event) => updateModule(module.id, { enabled: event.target.checked })} /><span>{module.enabled === false ? "Hidden" : "Shown"}</span></label>
              <div className="moduleOrderButtons">
                <button type="button" onClick={() => moveModule(index, -1)} disabled={index === 0} aria-label={`Move ${module.label} up`}><Icon name="up" size={17} /></button>
                <button type="button" onClick={() => moveModule(index, 1)} disabled={index === modules.length - 1} aria-label={`Move ${module.label} down`}><Icon name="down" size={17} /></button>
                {module.custom && <button type="button" className="moduleDeleteButton" onClick={() => removeCustom(module)} aria-label={`Delete ${module.label}`}><Icon name="trash" size={17} /></button>}
              </div>
            </div>
          </article>
        ))}
      </div>

      <form className="customModuleForm" onSubmit={addCustom}>
        <div><p className="eyebrow">Add your own</p><h3>Create a custom lifestyle tab</h3><p>Examples: Marriage, Pregnancy, Reading, Real Estate, Gardening, Work, or Self-Care.</p></div>
        <label><span>Module name</span><input value={custom.label} maxLength={36} onChange={(event) => setCustom({ ...custom, label: event.target.value })} placeholder="Example: Marriage" /></label>
        <label><span>Description</span><input value={custom.description} maxLength={105} onChange={(event) => setCustom({ ...custom, description: event.target.value })} placeholder="What do you want to organize here?" /></label>
        <label><span>Icon</span><select value={custom.icon} onChange={(event) => setCustom({ ...custom, icon: event.target.value })}>{customModuleIcons.map((icon) => <option value={icon} key={icon}>{icon.replace(/(^|-)(\w)/g, (_, space, letter) => `${space ? " " : ""}${letter.toUpperCase()}`)}</option>)}</select></label>
        <button type="submit" className="button gold"><Icon name="plus" size={17} />Add custom module</button>
      </form>

      <div className="moduleBuilderFooter">
        <span>{notice || "Changes save automatically on this device."}</span>
        <button type="button" className="dangerButton" onClick={resetModules}>Restore default modules</button>
      </div>
    </section>
  );
}
