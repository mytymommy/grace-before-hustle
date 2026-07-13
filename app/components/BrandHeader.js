import Image from "next/image";
import Link from "next/link";

export default function BrandHeader() {
  return (
    <header className="brandHeader">
      <Link href="/" className="brandIdentity">
        <Image src="/grace-before-hustle-logo.jpg" width={180} height={120}
          alt="Grace Before Hustle" className="brandLogo" priority />
      </Link>
      <nav className="topNav">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/routines">Routines</Link>
        <Link href="/content">Content</Link>
        <Link href="/trading">Trading</Link>
        <Link href="/grace-ai">Grace AI</Link>
        <Link href="/settings">Settings</Link>
      </nav>
    </header>
  );
}
