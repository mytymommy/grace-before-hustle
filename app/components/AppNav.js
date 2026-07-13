import Link from "next/link";
export default function AppNav() {
  return (
    <nav className="appNav">
      <Link href="/dashboard"><span>🏠</span><small>Home</small></Link>
      <Link href="/routines"><span>📅</span><small>Routine</small></Link>
      <Link href="/content"><span>🎥</span><small>Content</small></Link>
      <Link href="/trading"><span>📈</span><small>Trading</small></Link>
      <Link href="/grace-ai"><span>✨</span><small>Grace AI</small></Link>
      <Link href="/settings"><span>⚙️</span><small>Settings</small></Link>
    </nav>
  );
}
