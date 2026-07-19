import Link from "next/link";
import LogoMark from "./LogoMark";

const links = [
  ["/dashboard", "Dashboard"],
  ["/routines", "Routines"],
  ["/content", "Content"],
  ["/trading", "Trading"],
  ["/grace-ai", "Grace AI"],
  ["/settings", "My Life Builder"]
];

export default function BrandHeader() {
  return (
    <header className="brand-header">
      <div className="brand-header-inner">
        <Link href="/" className="brand-lockup" aria-label="Grace Before Hustle home">
          <LogoMark className="brand-mark" />
          <span className="brand-copy">
            <span className="brand-name">GRACE BEFORE</span>
            <span className="brand-script">Hustle</span>
            <span className="brand-tagline">FAITH • FAMILY • PURPOSE</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map(([href, label]) => (
            <Link href={href} key={href}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
