import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const expectedVersion = "7.5.0";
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
if (!dashboard.includes('data-gbh-version="7.5.0"')) failures.push("Dashboard release marker is missing");
if (!dashboard.includes("mobileBrand")) failures.push("Dashboard compact mobile brand is missing");

const appNav = read("app/components/AppNav.js");
const mobileItems = [...appNav.matchAll(/href:\s*"\//g)].length;
if (mobileItems !== 5) failures.push(`Mobile navigation contains ${mobileItems} items; expected 5`);

const settings = read("app/settings/page.js");
if (!settings.includes("Version {APP_VERSION}")) failures.push("My Life Builder version stamp is missing");

const routinePage = read("app/routines/page.js");
for (const required of ["taskCompleteButton", "taskFavoriteButton", "taskIconPicker", "taskDragHandle", "routineTaskName", "removeTask"]) {
  if (!routinePage.includes(required)) failures.push(`Routine Builder control missing: ${required}`);
}

if (failures.length) {
  console.error("Release verification failed:\n");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Release verification passed for Grace Before Hustle ${expectedVersion}.`);
