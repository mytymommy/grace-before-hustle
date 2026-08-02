import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "homeschool",
  shortName: "homeschool",
  eyebrow: "Homeschool HQ",
  title: "Teach with clarity.",
  scriptTitle: "Learn with purpose.",
  description: "Organize lessons, assignments, schedules, resources, and learning goals in one calm place that can grow with each child.",
  icon: "book",
  intentionPlaceholder: "What learning goal matters most today?",
  notesTitle: "Learning reflection",
  notesPrompt: "Note what your child understood, where support is needed, or what you want to revisit in the next lesson.",
  notesPlaceholder: "Today we learned... Next time we will...",
  defaultSteps: ["Choose today’s learning priority", "Prepare the needed lesson or resource", "Record progress and the next teaching step"],
  fullModuleTitle: "The complete Homeschool HQ",
  fullModuleDescription: "This foundation will grow into student profiles, lesson plans, assignments, printable practice, progress records, and Grace AI learning support.",
  roadmap: ["Student profiles and grade levels", "Daily and weekly lesson planner", "Assignments and progress records", "Printable practice and answer keys"],
};

export const metadata = { title: "Homeschool HQ" };
export default function HomeschoolPage() { return <FocusHubFoundation config={config} />; }
