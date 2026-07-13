import Link from "next/link";

function Logo() {
  return (
    <div className="logoLockup">
      <div className="logoMark">♡</div>
      <div>
        <div className="logoGrace">GRACE</div>
        <div className="logoBefore">BEFORE</div>
        <div className="logoHustle">Hustle</div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="marketingPage">
      <header className="marketingHeader">
        <Logo />
        <nav>
          <a href="#system">Life System</a>
          <a href="#planner">Planner</a>
          <a href="#waitlist">Waitlist</a>
          <Link className="pillButton dark" href="/dashboard">Open Dashboard</Link>
        </nav>
      </header>

      <section className="marketingHero">
        <div className="heroCopy">
          <p className="eyebrow">Faith-led. Grace-filled. Intentional living.</p>
          <h1>Build a peaceful life with <em>God at the center.</em></h1>
          <p>
            Grace Before Hustle is a complete life operating system for Christian women—
            combining faith, family, health, home, money, content, and purpose in one place.
          </p>
          <div className="heroActions">
            <Link className="pillButton gold" href="/dashboard">Begin Today</Link>
            <a className="pillButton outline" href="#system">Explore the System</a>
          </div>
        </div>

        <div className="heroCard">
          <p className="eyebrow">Today’s Grace Score</p>
          <div className="scoreRing"><strong>72%</strong><span>6 of 8 anchors</span></div>
          <div className="miniRows">
            <div><span>Faith Time</span><b>+25 XP</b></div>
            <div><span>Movement</span><b>+20 XP</b></div>
            <div><span>Protected Peace</span><b>+15 XP</b></div>
          </div>
        </div>
      </section>

      <section className="blackStatement">
        <p>Grace before pressure.</p>
        <h2>Presence before perfection.<br/>Purpose before busywork.</h2>
      </section>

      <section id="system" className="marketingSection">
        <p className="eyebrow">The Complete Life System</p>
        <h2>One peaceful home for every part of your life.</h2>
        <div className="featureGrid">
          {[
            ["Faith", "Prayer, Scripture, Bible study, gratitude, and answered prayers."],
            ["Routine", "Daily anchors, flexible time blocks, weekly resets, and reflection."],
            ["Wellness", "Movement, nutrition, hydration, sleep, and gentle consistency."],
            ["Creator", "Content ideas, post logs, UGC, brand deals, and affiliate planning."],
            ["Stewardship", "Budgeting, income, trading, real estate, and dream assets."],
            ["Legacy", "Marriage, motherhood, homeschool, family goals, and vision."],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="planner" className="plannerPromo">
        <div className="plannerBook">
          <Logo />
          <h3>THE COMPLETE<br/>LIFE SYSTEM</h3>
          <p>Faith • Family • Fitness • Financial Freedom • Femininity • Peace • Purpose</p>
        </div>
        <div>
          <p className="eyebrow">Planner + App</p>
          <h2>Plan your life without losing your peace.</h2>
          <p>
            Use the printable planner for reflection and the interactive dashboard for
            daily action, progress, and personalized support.
          </p>
          <Link className="pillButton gold" href="/dashboard">Preview the Dashboard</Link>
        </div>
      </section>

      <section id="waitlist" className="waitlist">
        <div>
          <p className="eyebrow">Founding Waitlist</p>
          <h2>Be first to experience the full system.</h2>
        </div>
        <form>
          <input type="email" placeholder="Your email address" />
          <button className="pillButton dark" type="button">Join Waitlist</button>
        </form>
      </section>
    </main>
  );
}
