import Link from "next/link";

const items = [
  ["/dashboard", "Home", "⌂"],
  ["/routines", "Routine", "◷"],
  ["/content", "Content", "▣"],
  ["/trading", "Trading", "↗"],
  ["/grace-ai", "Grace AI", "✦"],
  ["/settings", "Builder", "⚙"],
];

export default function AppNav() {
  return (
    <nav className="appNav" aria-label="App navigation">
      {items.map(([href, label, icon]) => (
        <Link href={href} key={href}>
          <span aria-hidden="true">{icon}</span>
          <small>{label}</small>
        </Link>
      ))}
    </nav>
  );
}
