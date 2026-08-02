import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "meals",
  shortName: "meal planning",
  eyebrow: "Meal Planner",
  title: "Plan nourishing meals.",
  scriptTitle: "Serve with intention.",
  description: "Keep meals, groceries, allergy-aware swaps, and preparation steps visible without carrying the whole plan in your head.",
  icon: "utensils",
  intentionPlaceholder: "What would make feeding my household easier today?",
  notesTitle: "Meal planning notes",
  notesPrompt: "Capture ingredients to use, dietary needs, leftovers, a store run, or the meal that would best support your family today.",
  notesPlaceholder: "Tonight’s meal, needed groceries, and prep notes...",
  defaultSteps: ["Choose today’s meals", "Check ingredients and grocery needs", "Complete one preparation step"],
  fullModuleTitle: "The complete Meal Planner",
  fullModuleDescription: "This foundation will expand into weekly menus, recipes, allergy-safe substitutions, grocery lists, store preferences, and Grace AI meal planning.",
  roadmap: ["Weekly breakfast, lunch, dinner, and snack plans", "Smart grocery list by store", "Allergy-aware child meal swaps", "Recipes, favorites, and leftover planning"],
};

export const metadata = { title: "Meal Planner" };
export default function MealsPage() { return <FocusHubFoundation config={config} />; }
