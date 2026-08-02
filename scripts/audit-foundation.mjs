import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appRoot = path.join(root, "app");
const forbidden = [
  /D-RANK/i,
  /C-Rank/i,
  /\bXP\b/,
  /FOUNDATION300/i,
  /Foundation ready/i,
  /TODAY\s*[·•]\s*TAP TO PLAN/i,
  /\bHUD\b/,
  /Faith[^\n]{0,4}Legacy/i,
];

function filesIn(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(full) : [full];
  });
}

const sourceFiles = filesIn(appRoot).filter((file) => /\.(js|css)$/.test(file));
const failures = [];

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const pattern of forbidden) {
    if (pattern.test(text)) failures.push(`${path.relative(root, file)} contains forbidden legacy copy: ${pattern}`);
  }

  if (file.endsWith(".js")) {
    const buttons = [...text.matchAll(/<button\b([\s\S]*?)>/g)];
    for (const match of buttons) {
      const attrs = match[1];
      const functional = /onClick\s*=|type\s*=\s*["']submit["']|disabled\s*=|aria-disabled\s*=/.test(attrs);
      if (!functional) failures.push(`${path.relative(root, file)} has a button without an action near: ${match[0].slice(0, 100)}`);
    }
  }
}

const routePages = filesIn(appRoot)
  .filter((file) => file.endsWith(`${path.sep}page.js`))
  .map((file) => {
    const relative = path.relative(appRoot, path.dirname(file)).split(path.sep).join("/");
    return relative === "" ? "/" : `/${relative}`;
  });

for (const file of sourceFiles.filter((item) => item.endsWith(".js"))) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/(?:href\s*=\s*|href:\s*|redirect\s*\(\s*)["'](\/[^"']+)["']/g)) {
    const destination = match[1].split("?")[0];
    const exists = routePages.includes(destination) || routePages.some((route) => route.includes("[") && destination.startsWith(route.split("/[")[0]));
    if (!exists) failures.push(`${path.relative(root, file)} links to missing route ${destination}`);
  }
}

if (failures.length) {
  console.error("Foundation audit failed:\n");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Foundation audit passed: ${sourceFiles.length} source files, ${routePages.length} routes, no legacy copy, no silent buttons, and no missing static routes.`);
