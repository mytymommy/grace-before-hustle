"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";

const tabs = [
  ["/dashboard", "🏠", "HUD"],
  ["/dashboard/routine", "📅", "Routine"],
  ["/dashboard/wellness", "💪", "Wellness"],
  ["/dashboard/content", "📣", "Content"],
  ["/dashboard/faith", "✝", "Faith"],
  ["/dashboard/legacy", "♛", "Legacy"],
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  return (
    <main className="appShell">
      <header className="appTopbar">
        <Link href="/" className="backHome">‹</Link>
        <Brand compact />
        <div className="streak">🔥<small>1 DAY</small></div>
      </header>

      <div className="rankBar">
        <span>D-RANK · FOUNDATION</span>
        <span>300 XP to C-Rank</span>
        <div><i style={{ width: "18%" }} /></div>
      </div>

      <div className="appPage">{children}</div>

      <button className="graceAiButton" aria-label="Open Grace AI">♡</button>

      <nav className="mobileNav">
        {tabs.map(([href, icon, label]) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link className={active ? "active" : ""} href={href} key={href}>
              <span>{icon}</span><small>{label}</small>
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
