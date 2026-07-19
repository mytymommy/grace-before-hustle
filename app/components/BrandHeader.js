import Image from "next/image";
import Link from "next/link";

export default function BrandHeader() {
  return (
    <header className="brandHeader">
      <Link href="/" className="brandIdentity" aria-label="Grace Before Hustle home">
        <Image
          src="/grace-mark.png"
          width={72}
          height={72}
          alt=""
          className="brandMark"
          priority
        />
        <div className="brandWords">
          <span>Grace Before</span>
          <strong>Hustle</strong>
          <small>Faith • Family • Purpose</small>
        </div>
      </Link>

      <nav className="topNav" aria-label="Primary navigation">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/routines">Routines</Link>
        <Link href="/content">Content</Link>
        <Link href="/trading">Trading</Link>
        <Link href="/grace-ai">Grace AI</Link>
        <Link href="/settings">My Life Builder</Link>
      </nav>
    </header>
  );
}
