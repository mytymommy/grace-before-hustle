import Link from "next/link";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import { AI_WORKSPACES } from "../lib/grace-ai";

const workspaceDetails = {
  life: { status: "Core active", href: "/dashboard", action: "Open Life OS" },
  creator: { status: "Next major build", href: "/creator-studio", action: "Open Creator Studio" },
  property: { status: "Workspace outline ready", href: "/property-business", action: "Open Property HQ" },
  voice: { status: "Compliance-first foundation", href: "/grace-voice", action: "Open Grace Voice" },
};

export default function WorkspacesPage() {
  return (
    <main className="appPageShell">
      <BrandHeader />
      <div className="pageWrap workspacesHubPage">
        <section className="pageHeading">
          <p className="eyebrow">My Grace Workspaces</p>
          <h1>One peaceful platform for every <span className="scriptAccent">season of life.</span></h1>
          <p>Keep Grace Before Hustle simple by activating only the workspaces that fit your lifestyle. Each workspace uses the same Grace AI foundation with its own tools, context, and safeguards.</p>
        </section>

        <section className="workspacesHubGrid">
          {AI_WORKSPACES.map((workspace) => {
            const detail = workspaceDetails[workspace.id];
            return (
              <article key={workspace.id}>
                <span className="workspaceLargeIcon">{workspace.icon}</span>
                <p className="eyebrow">{detail.status}</p>
                <h2>{workspace.label}</h2>
                <p>{workspace.description}</p>
                <div>
                  <Link className="button gold" href={detail.href}>{detail.action}</Link>
                  <Link className="secondaryButton" href={`/grace-ai?workspace=${workspace.id}`}>Ask Grace AI</Link>
                </div>
              </article>
            );
          })}
        </section>

        <section className="workspacePrincipleCard">
          <p className="eyebrow">Designed to stay personal</p>
          <h2>You do not have to be a creator, homeschool parent, property host, trader, or business owner.</h2>
          <p>My Life Builder will continue controlling which lifestyle modules appear. Workspaces provide deeper professional tools without crowding the everyday dashboard.</p>
          <Link href="/settings">Customize My Life Builder →</Link>
        </section>
      </div>
      <AppNav />
    </main>
  );
}
