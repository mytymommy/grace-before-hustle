"use client";

import { useParams } from "next/navigation";
import FocusHubFoundation from "../../components/FocusHubFoundation";
import useLifeModules from "../../components/useLifeModules";
import { moduleById } from "../../lib/modules";

export default function CustomLifestyleModulePage() {
  const params = useParams();
  const { modules, ready } = useLifeModules();
  const slug = String(params?.slug || "custom-module");
  const module = moduleById(modules, slug);

  if (!ready) {
    return <main className="appPageShell"><div className="pageWrap"><div className="loadingCard">Opening your custom module…</div></div></main>;
  }

  const label = module?.label || "Custom Module";
  const description = module?.description || "A personalized area of your Grace Before Hustle life system.";
  const config = {
    slug,
    shortName: label.toLowerCase(),
    eyebrow: label,
    title: `Build your ${label.toLowerCase()}.`,
    scriptTitle: "Make it yours.",
    description,
    icon: module?.icon || "heart",
    intentionPlaceholder: `What matters most in ${label.toLowerCase()} today?`,
    notesTitle: `${label} reflection`,
    notesPrompt: "Capture what needs attention, what you learned, and the next intentional action you want to take.",
    notesPlaceholder: "Notes, ideas, reminders, and reflections...",
    defaultSteps: ["Name today’s priority", "Take one intentional action", "Record the next step"],
    fullModuleTitle: `Your personalized ${label}`,
    fullModuleDescription: "This custom space is ready for your intentions, steps, and notes now. Additional fields and tools can be added as your needs become clearer.",
    roadmap: ["Personalized daily intention", "Editable action steps", "Reflection and notes", "Future Grace AI connection"],
  };

  return <FocusHubFoundation config={config} />;
}
