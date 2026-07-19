import Link from "next/link";

export default function ModuleCard({ icon, title, description, href, action = "Open" }) {
  return (
    <article className="module-card">
      <span className="module-icon" aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {href ? <Link href={href}>{action} →</Link> : null}
    </article>
  );
}
