import Link from "next/link";

const items = [
  ["/dashboard", "⌂", "Home"],
  ["/routines", "◷", "Routine"],
  ["/content", "▣", "Content"],
  ["/trading", "↗", "Trading"],
  ["/grace-ai", "✦", "Grace AI"],
  ["/settings", "⚙", "Builder"]
];

export default function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {items.map(([href, icon, label]) => (
        <Link href={href} key={href}>
          <span className="mobile-nav-icon" aria-hidden="true">{icon}</span>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
