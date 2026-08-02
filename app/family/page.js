import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "family",
  shortName: "family",
  eyebrow: "Family Hub",
  title: "Love well.",
  scriptTitle: "Lead with peace.",
  description: "Create a calmer home, strengthen connection, and keep the people God entrusted to you at the center of your plans.",
  icon: "users",
  intentionPlaceholder: "How do I want my family to feel today?",
  notesTitle: "Family reflection",
  notesPrompt: "Capture what your family needs, a conversation to have, or one memory you want to make today.",
  notesPlaceholder: "Today I want to be present by...",
  defaultSteps: ["Choose one meaningful family priority", "Create one moment of connection", "Prepare the home for a peaceful evening"],
  fullModuleTitle: "The complete Family Hub",
  fullModuleDescription: "This foundation will grow into shared schedules, family goals, household systems, celebrations, and age-appropriate responsibilities.",
  roadmap: ["Shared family calendar", "Household and child routines", "Family goals and memories", "Important family documents"],
};

export const metadata = { title: "Family Hub" };
export default function FamilyPage() { return <FocusHubFoundation config={config} />; }
