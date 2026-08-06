import Link from "next/link";
import BrandHeader from "./BrandHeader";
import AppNav from "./AppNav";

export default function WorkspaceFoundation({
  eyebrow,
  title,
  scriptTitle,
  description,
  workspaceId,
  status = "Foundation active",
  sections = [],
  primaryLink,
  primaryLabel,
}) {
  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap workspaceFoundationPage">
        <section className="pageHeading moduleHeading workspaceFoundationHeading">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title} <span className="scriptAccent">{scriptTitle}</span></h1>
            <p>{description}</p>
          </div>
          <span className="workspaceStatusPill"><i />{status}</span>
        </section>

        <section className="workspaceHeroCard">
          <div>
            <p className="eyebrow">Shared intelligence</p>
            <h2>Use the same Grace AI without mixing every part of your life into one screen.</h2>
            <p>This workspace keeps its own purpose and prompts while sharing your approved profile, theme, tasks, and future cloud account.</p>
          </div>
          <div className="workspaceHeroActions">
            <Link className="button gold" href={`/grace-ai?workspace=${workspaceId}`}>Open Grace AI here</Link>
            {primaryLink && <Link className="secondaryButton" href={primaryLink}>{primaryLabel}</Link>}
          </div>
        </section>

        <section className="workspaceFeatureGrid">
          {sections.map((section) => (
            <article className="workspaceFeatureCard" key={section.title}>
              <span aria-hidden="true">{section.icon}</span>
              <div><h2>{section.title}</h2><p>{section.description}</p></div>
              <small>{section.stage || "Planned for this workspace"}</small>
            </article>
          ))}
        </section>

        <section className="workspacePrincipleCard">
          <p className="eyebrow">Grace Before Hustle principle</p>
          <h2>One platform. Separate workspaces. Only the tools that fit your life.</h2>
          <p>Users can hide workspaces they do not need and return to them later without losing the core faith-first experience.</p>
          <Link href="/workspaces">View every workspace →</Link>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
