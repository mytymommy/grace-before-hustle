import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "fitness",
  shortName: "fitness",
  eyebrow: "Fitness HQ",
  title: "Build strength",
  scriptTitle: "with grace.",
  description: "Support your body with realistic movement, progressive strength, recovery, and routines that fit the season you are in.",
  icon: "dumbbell",
  intentionPlaceholder: "How do I want to care for my body today?",
  notesTitle: "Body check-in",
  notesPrompt: "Note your energy, soreness, recovery needs, or what would make movement feel supportive today.",
  notesPlaceholder: "My body feels... Today I need...",
  defaultSteps: ["Choose today’s movement", "Drink water and fuel well", "Schedule recovery or stretching"],
  fullModuleTitle: "The complete Fitness HQ",
  fullModuleDescription: "This foundation will expand into AI-generated workouts, programs, progress tracking, recovery, and equipment-based plans.",
  roadmap: ["Personalized workout generator", "Strength and progress tracking", "Mobility and recovery plans", "Weekly training calendar"],
};

export const metadata = { title: "Fitness HQ" };
export default function FitnessPage() { return <FocusHubFoundation config={config} />; }
