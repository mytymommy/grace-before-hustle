import Link from "next/link";
import Brand from "./components/Brand";

export default function HomePage() {
  return (
    <main className="publicSite">
      <header className="publicHeader">
        <Brand />
        <nav>
          <a href="#system">Life System</a>
          <a href="#planner">Planner</a>
          <Link className="button dark" href="/dashboard">Open Dashboard</Link>
        </nav>
      </header>

      <section className="publicHero">
        <div>
          <p className="eyebrow">Faith-led • Grace-filled • Intentional living</p>
          <h1>Build a peaceful life with <em>God at the center.</em></h1>
          <p className="lead">
            A complete life operating system for Christian women—faith, family,
            wellness, home, finances, content, and purpose in one peaceful place.
          </p>
          <div className="heroButtons">
            <Link className="button gold" href="/dashboard">Begin Today</Link>
            <a className="button outline" href="#system">Explore the System</a>
          </div>
        </div>
        <div className="heroPreview">
          <p className="eyebrow">Today’s Grace Score</p>
          <div className="previewScore"><strong>72%</strong><span>6 of 8 anchors</span></div>
          <div className="previewRows">
            <div><span>Faith Time</span><b>+25 XP</b></div>
            <div><span>Movement</span><b>+20 XP</b></div>
            <div><span>Protected Peace</span><b>+15 XP</b></div>
          </div>
        </div>
      </section>

      <section className="publicStatement">
        <p>Grace before pressure.</p>
        <h2>Presence before perfection.<br/>Purpose before busywork.</h2>
      </section>

      <section id="system" className="publicSection">
        <p className="eyebrow">The Complete Life System</p>
        <h2>One peaceful home for every part of your life.</h2>
        <div className="systemGrid">
          {[
            ["Faith", "Prayer, Scripture, Bible study, gratitude, and answered prayers."],
            ["Routine", "Daily anchors, time blocks, weekly resets, and reflection."],
            ["Wellness", "Movement, nourishment, hydration, and gentle consistency."],
            ["Content", "Ideas, posting, UGC, affiliate work, and brand partnerships."],
            ["Stewardship", "Budgeting, income, trading, investing, and real estate."],
            ["Legacy", "Marriage, motherhood, homeschool, family goals, and vision."],
          ].map(([title, text]) => (
            <article key={title}><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section id="planner" className="plannerSection">
        <div className="plannerCover">
          <Brand />
          <h3>THE COMPLETE<br/>LIFE SYSTEM</h3>
        </div>
        <div>
          <p className="eyebrow">Planner + App</p>
          <h2>Plan your life without losing your peace.</h2>
          <p>Use the printable planner for reflection and the dashboard for daily action.</p>
          <Link className="button gold" href="/dashboard">Preview Dashboard</Link>
        </div>
      </section>
    </main>
  );
}
