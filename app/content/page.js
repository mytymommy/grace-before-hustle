import PageHeader from "../components/PageHeader";
import ModuleCard from "../components/ModuleCard";

export default function ContentPage() {
  return (
    <div className="standard-page page-width">
      <PageHeader eyebrow="CREATE WITH PURPOSE" title="Content Studio" description="Turn one idea into clear, on-brand content across your platforms." />
      <section className="module-grid">
        <ModuleCard icon="✎" title="Idea Vault" description="Capture video ideas, hooks, stories, and brand themes." href="/grace-ai?prompt=Give me content ideas for my brand" action="Generate ideas" />
        <ModuleCard icon="▣" title="Content Calendar" description="Organize what to create, edit, and publish each week." />
        <ModuleCard icon="✦" title="Repurpose with Grace" description="Transform one piece of content into captions, posts, pins, and emails." href="/grace-ai?prompt=Help me repurpose one piece of content" action="Ask Grace AI" />
      </section>
      <section className="coming-panel">
        <p className="eyebrow">V6 FOUNDATION</p>
        <h2>Your Content Studio foundation is ready.</h2>
        <p>Scheduling, uploads, platform connections, analytics, and saved content projects will be added in later sprints.</p>
      </section>
    </div>
  );
}
