import WorkspaceFoundation from "../components/WorkspaceFoundation";

const sections = [
  { icon: "⌂", title: "Host Operations", description: "Manage Airbnb and Vrbo guest communication, check-in, house rules, reviews, and issue documentation.", stage: "Planned foundation" },
  { icon: "✓", title: "Turnovers & Maintenance", description: "Coordinate cleaners, restocking, maintenance, inspections, and property-specific checklists.", stage: "Planned foundation" },
  { icon: "$", title: "Property Performance", description: "Track income, expenses, occupancy notes, repairs, and listing improvement ideas.", stage: "Planned" },
  { icon: "◎", title: "Real-Estate Leads", description: "Organize properties, contacts, seller notes, follow-ups, appointments, and offer preparation.", stage: "Planned" },
];

export default function PropertyBusinessPage() {
  return <WorkspaceFoundation
    eyebrow="Property & Business HQ"
    title="Manage properties with"
    scriptTitle="clarity and care."
    description="A dedicated workspace for short-term rental operations, Vrbo growth, property notes, and real-estate lead workflows."
    workspaceId="property"
    status="Workspace outline ready"
    sections={sections}
  />;
}
