import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "purpose",
  shortName: "purpose",
  eyebrow: "Purpose HQ",
  title: "Live with intention.",
  scriptTitle: "Move with purpose.",
  description: "Keep your calling, goals, creativity, and next right steps visible without allowing ambition to outrun peace.",
  icon: "leaf",
  intentionPlaceholder: "What matters most in this season?",
  notesTitle: "Purpose reflection",
  notesPrompt: "Write what you feel called to build, nurture, release, or take one intentional step toward today.",
  notesPlaceholder: "The next faithful step is...",
  defaultSteps: ["Name today’s most meaningful priority", "Take one focused action", "Release what does not belong today"],
  fullModuleTitle: "The complete Purpose HQ",
  fullModuleDescription: "This foundation will expand into vision planning, goals, projects, milestones, and a peaceful weekly review.",
  roadmap: ["Vision and values board", "Goals and milestone planning", "Project and idea capture", "Weekly purpose review"],
};

export const metadata = { title: "Purpose HQ" };
export default function PurposePage() { return <FocusHubFoundation config={config} />; }
