import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const expectedVersion = "8.0.0";
const failures = [];

function read(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) {
    failures.push(`Missing ${relative}`);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

const packageJson = JSON.parse(read("package.json") || "{}");
if (packageJson.version !== expectedVersion) failures.push(`package.json version is ${packageJson.version || "missing"}, expected ${expectedVersion}`);

const versionText = read("GBH-VERSION.txt");
if (!versionText.includes(`Version: ${expectedVersion}`)) failures.push("GBH-VERSION.txt does not identify this release");

const dashboard = read("app/components/DashboardHome.js");
if (!dashboard.includes('data-gbh-version="8.0.0"')) failures.push("Dashboard V8 release marker is missing");
if (!dashboard.includes("routineTabsHasRight")) failures.push("Routine tab scroll affordance from V7.5.2 is missing");
if (!dashboard.includes("celebratingRoutineId")) failures.push("Routine completion celebration from V7.5.2 is missing");
if (!dashboard.includes('href: "/workspaces"')) failures.push("Dashboard Workspaces link is missing");

const gracePage = read("app/grace-ai/page.js");
for (const required of [
  "AI_CONVERSATIONS_KEY",
  "AI_MEMORIES_KEY",
  "AI_SAVED_RESPONSES_KEY",
  "aiWorkspaceSwitcher",
  "previousResponseId",
  "Use my app context",
  "Grace Memory",
  "Saved Responses",
]) {
  if (!gracePage.includes(required)) failures.push(`Grace AI core is missing: ${required}`);
}

const graceRoute = read("app/api/grace-ai/route.js");
for (const required of ["client.responses.create", "stream: true", "previous_response_id", "response.output_text.delta", "OPENAI_API_KEY"]) {
  if (!graceRoute.includes(required)) failures.push(`OpenAI route is missing: ${required}`);
}
if (/anthropic/i.test(graceRoute + gracePage)) failures.push("Anthropic reference found in Grace AI source");

for (const route of ["app/workspaces/page.js", "app/creator-studio/page.js", "app/property-business/page.js", "app/grace-voice/page.js"]) {
  read(route);
}

const css = read("app/globals.css");
if (!css.includes("Grace Before Hustle V8 — Grace AI Core & Workspace Foundation")) failures.push("V8 Grace AI/workspace CSS is missing");
if (!css.includes("graceAiV8Grid")) failures.push("V8 Grace AI responsive grid is missing");

const appNav = read("app/components/AppNav.js");
const mobileItems = [...appNav.matchAll(/href:\s*"\//g)].length;
if (mobileItems !== 5) failures.push(`Mobile navigation contains ${mobileItems} items; expected 5`);

const settings = read("app/settings/page.js");
if (!settings.includes("Version {APP_VERSION}")) failures.push("My Life Builder version stamp is missing");

if (failures.length) {
  console.error("Release verification failed:\n");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Release verification passed for Grace Before Hustle ${expectedVersion}.`);
