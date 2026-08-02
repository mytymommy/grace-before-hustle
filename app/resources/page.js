import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "resources",
  shortName: "resources",
  eyebrow: "Resources",
  title: "Keep wisdom close.",
  scriptTitle: "Find it when needed.",
  description: "Create one reliable place for guides, links, documents, notes, checklists, and references that support the life you are building.",
  icon: "folder",
  intentionPlaceholder: "What resource would be most useful to organize today?",
  notesTitle: "Resource notes",
  notesPrompt: "Record what the resource is for, where it lives, and the next time you may need it.",
  notesPlaceholder: "Resource name, link or location, and how I plan to use it...",
  defaultSteps: ["Choose one resource to organize", "Add a clear name or note", "Place it where it will be easy to find"],
  fullModuleTitle: "The complete Resource Library",
  fullModuleDescription: "This foundation will grow into uploads, links, folders, tags, favorites, document search, and connections to every Grace Before Hustle module.",
  roadmap: ["File and photo uploads", "Links, folders, and tags", "Favorites and recent resources", "Search across connected modules"],
};

export const metadata = { title: "Resources" };
export default function ResourcesPage() { return <FocusHubFoundation config={config} />; }
