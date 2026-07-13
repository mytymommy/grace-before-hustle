"use client";
import { useEffect,useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { readJSON,writeJSON } from "../lib/storage";

export default function SettingsPage(){
  const [settings,setSettings]=useState({rollover:"later",timezone:Intl.DateTimeFormat().resolvedOptions().timeZone});
  useEffect(()=>setSettings(readJSON("gbh-settings",settings)),[]);
  useEffect(()=>writeJSON("gbh-settings",settings),[settings]);
  return <main className="appPageShell"><BrandHeader/><div className="pageWrap">
    <section className="pageHeading"><p className="eyebrow">Settings</p><h1>Choose how your system behaves.</h1></section>
    <section className="settingsCard"><label><span>At the start of a new day, unfinished tasks should:</span><select value={settings.rollover} onChange={(e)=>setSettings({...settings,rollover:e.target.value})}><option value="later">Move to Later List</option><option value="history">Stay only in yesterday’s history</option></select></label><label><span>Detected timezone</span><input value={settings.timezone} readOnly/></label></section>
    <section className="settingsCard"><h2>Daily reset behavior</h2><p>The app creates a fresh local-calendar Grace List every day. Yesterday’s completed checks never remain checked today.</p></section>
  </div><AppNav/></main>;
}
