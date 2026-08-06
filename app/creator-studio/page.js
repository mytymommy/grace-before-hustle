import WorkspaceFoundation from "../components/WorkspaceFoundation";

const sections = [
  { icon: "▣", title: "Clip Library", description: "Upload and organize raw phone clips, longer videos, voiceovers, B-roll, and brand assets.", stage: "Next build" },
  { icon: "✂", title: "AI Edit Plan", description: "Transcribe footage, find strong moments, remove filler, arrange the story, and prepare multiple lengths.", stage: "Next build" },
  { icon: "CC", title: "Captions & Brand", description: "Add readable captions, hooks, logos, fonts, colors, calls to action, and reusable templates.", stage: "Planned" },
  { icon: "↗", title: "Repurpose & Approve", description: "Create versions for TikTok, Instagram, YouTube Shorts, Pinterest, and Facebook before publishing.", stage: "Planned" },
];

export default function CreatorStudioPage() {
  return <WorkspaceFoundation
    eyebrow="Creator Studio • Workspace 2"
    title="Create once."
    scriptTitle="Share intentionally."
    description="Creator Studio will turn your clips and ideas into polished, on-brand content while keeping every final edit and post under your approval."
    workspaceId="creator"
    status="Next major build"
    sections={sections}
    primaryLink="/content"
    primaryLabel="Open current content calendar"
  />;
}
