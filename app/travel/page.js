import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "travel",
  shortName: "travel",
  eyebrow: "Travel Planner",
  title: "Prepare with confidence.",
  scriptTitle: "Travel with peace.",
  description: "Keep trips, cruises, documents, deadlines, budgets, packing, and itineraries organized from the first idea through the return home.",
  icon: "plane",
  intentionPlaceholder: "What travel detail needs attention today?",
  notesTitle: "Trip notes",
  notesPrompt: "Capture a deadline, reservation, question, budget item, document need, or itinerary idea before it is forgotten.",
  notesPlaceholder: "Trip, reservation, passport, packing, or itinerary notes...",
  defaultSteps: ["Confirm the next travel deadline", "Complete one booking or document task", "Update the packing list or itinerary"],
  fullModuleTitle: "The complete Travel Planner",
  fullModuleDescription: "This foundation will expand into trip dashboards, cruise planning, passport tracking, packing lists, budgets, itineraries, and reminder timelines.",
  roadmap: ["Trip and cruise dashboards", "Passport and family document tracker", "Packing lists by traveler", "Budget, itinerary, and deadline reminders"],
};

export const metadata = { title: "Travel Planner" };
export default function TravelPage() { return <FocusHubFoundation config={config} />; }
