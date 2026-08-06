import WorkspaceFoundation from "../components/WorkspaceFoundation";

const sections = [
  { icon: "☎", title: "Inbound Reception", description: "Prepare future AI-assisted inbound call flows, qualification questions, transfers, and appointment requests.", stage: "Future connected service" },
  { icon: "◉", title: "Human Calling Copilot", description: "Help a human caller prepare scripts, view live prompts, summarize calls, and create follow-up tasks.", stage: "Planned before autonomous calls" },
  { icon: "✓", title: "Consent & Preferences", description: "Keep opt-in records, identification language, do-not-call requests, and recording-consent settings visible.", stage: "Required foundation" },
  { icon: "→", title: "Follow-Up Workflows", description: "Turn approved call notes into summaries, lead stages, reminders, messages, and next actions.", stage: "Planned" },
];

export default function GraceVoicePage() {
  return <WorkspaceFoundation
    eyebrow="Grace Voice • Compliance-first"
    title="Prepare every call with"
    scriptTitle="wisdom and respect."
    description="Grace Voice will remain technically separate from regular chat because calling requires additional consent, security, billing, and compliance controls."
    workspaceId="voice"
    status="Planning & script support active"
    sections={sections}
  />;
}
