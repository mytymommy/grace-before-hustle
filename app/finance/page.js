import FocusHubFoundation from "../components/FocusHubFoundation";

const config = {
  slug: "finance",
  shortName: "finance",
  eyebrow: "Finance HQ",
  title: "Steward wisely.",
  scriptTitle: "Build freedom.",
  description: "Bring peace and intention to your money with clear priorities, simple next steps, and financial goals connected to your values.",
  icon: "dollar",
  intentionPlaceholder: "What money decision deserves my attention today?",
  notesTitle: "Money reflection",
  notesPrompt: "Capture a bill, savings goal, purchase decision, or financial question you want to handle calmly and clearly.",
  notesPlaceholder: "Today’s financial priority is...",
  defaultSteps: ["Review today’s spending or balances", "Complete one financial action", "Name the next step toward freedom"],
  fullModuleTitle: "The complete Finance HQ",
  fullModuleDescription: "This foundation will grow into budgeting, debt and savings goals, bill reminders, sinking funds, and financial progress dashboards.",
  roadmap: ["Monthly budget and cash flow", "Bills and reminder calendar", "Savings and debt goals", "Financial freedom dashboard"],
};

export const metadata = { title: "Finance HQ" };
export default function FinancePage() { return <FocusHubFoundation config={config} />; }
