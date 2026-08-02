import Link from "next/link";
import BrandHeader from "../components/BrandHeader";

export default function HomePage() {
  return (
    <main>
      <BrandHeader />
      <section className="hero">
        <div className="heroCopy">
          <p className="eyebrow">Faith-led • Grace-filled • Intentional living</p>
          <h1>Build a peaceful life with <em>God at the center.</em></h1>
          <p className="lead">
            Grace Before Hustle brings faith, family, home, content, wellness,
            routines, finances, and purpose into one flexible system.
          </p>
          <div className="heroActions">
            <Link className="button gold" href="/dashboard">Open My Dashboard</Link>
            <Link className="button outline" href="/routines">Build My Routine</Link>
          </div>
        </div>
        <aside className="heroPromise" aria-label="Grace Before Hustle promise">
          <span className="heroHeart" aria-hidden="true">♥</span>
          <p>Faith • Family • Purpose</p>
          <strong>A graceful place to organize the life God entrusted to you.</strong>
        </aside>
      </section>
      <section className="blackStatement">
        <p>Grace before pressure.</p>
        <h2>Presence before perfection.<br/>Purpose before busywork.</h2>
      </section>
    </main>
  );
}
