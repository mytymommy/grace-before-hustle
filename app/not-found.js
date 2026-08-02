import Link from "next/link";

export default function NotFound() {
  return (
    <main className="notFoundPage">
      <section className="notFoundCard">
        <p className="eyebrow">Page not found</p>
        <h1>Let’s guide you back.</h1>
        <p>The page you opened does not exist yet or may have moved.</p>
        <div className="errorActions"><Link className="button gold" href="/dashboard">Open Dashboard</Link></div>
      </section>
    </main>
  );
}
