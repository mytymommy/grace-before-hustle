import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found page-width">
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1>Let&apos;s return to grace.</h1>
      <Link className="button button-primary" href="/dashboard">Open dashboard</Link>
    </section>
  );
}
