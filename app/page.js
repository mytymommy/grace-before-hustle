import Link from "next/link";
import ModuleCard from "./components/ModuleCard";

export default function HomePage() {
  return (
    <>
      <section className="home-hero page-width">
        <div>
          <p className="eyebrow">FAITH-LED • GRACE-FILLED • INTENTIONAL LIVING</p>
          <h1>Build a peaceful life with God <em>at the center.</em></h1>
          <p className="hero-description">
            Grace Before Hustle brings faith, family, home, content, wellness,
            routines, finances, and purpose into one flexible system.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/dashboard">Open My Dashboard</Link>
            <Link className="button button-secondary" href="/routines">Build My Routine</Link>
          </div>
        </div>

        <aside className="principles-card">
          <span>Grace before pressure.</span>
          <strong>Presence before perfection.</strong>
          <strong>Purpose before busywork.</strong>
        </aside>
      </section>

      <section className="home-modules page-width">
        <ModuleCard icon="✦" title="Grace AI" description="Plan your day, meals, routines, content, workouts, and family priorities." href="/grace-ai" action="Ask Grace" />
        <ModuleCard icon="☑" title="Daily Grace List" description="Keep today focused, peaceful, and realistic." href="/dashboard" />
        <ModuleCard icon="◷" title="Routine Builder" description="Create flexible morning, afternoon, and evening rhythms." href="/routines" />
      </section>
    </>
  );
}
