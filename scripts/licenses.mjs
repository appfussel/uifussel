// Writes src/licenses.json for an app's Info page: the npm and Cargo packages it ships, with their licenses.
// Run it from the app's folder: `node node_modules/uifussel/scripts/licenses.mjs`.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

/** Only what the app runs with: no dev dependencies. */
function npmPackages() {
  const byLicense = JSON.parse(run("pnpm", ["licenses", "list", "--prod", "--json"]));
  return Object.values(byLicense)
    .flat()
    .flatMap((p) =>
      p.versions.map((version) => ({ name: p.name, version, license: p.license || "Unknown", url: p.homepage || null, source: "npm" })),
    );
}

/** The crates the workspace builds into the app, for every platform: normal dependencies only, no dev or build ones. */
function cargoPackages() {
  const meta = JSON.parse(run("cargo", ["metadata", "--format-version", "1", "--locked"]));
  const nodes = new Map(meta.resolve.nodes.map((n) => [n.id, n]));
  const members = new Set(meta.workspace_members);
  const shipped = new Set();
  const todo = [...members];
  while (todo.length) {
    const node = nodes.get(todo.pop());
    for (const dep of node?.deps ?? []) {
      if (!dep.dep_kinds.some((k) => k.kind === null) || shipped.has(dep.pkg)) continue;
      shipped.add(dep.pkg);
      todo.push(dep.pkg);
    }
  }
  return meta.packages
    .filter((p) => shipped.has(p.id) && !members.has(p.id))
    .map((p) => ({ name: p.name, version: p.version, license: p.license || "Unknown", url: p.repository || p.homepage || null, source: "cargo" }));
}

const packages = [...npmPackages(), ...cargoPackages()].sort(
  (a, b) => a.source.localeCompare(b.source) || a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
);
writeFileSync("src/licenses.json", JSON.stringify(packages, null, 1) + "\n");
console.log(`src/licenses.json: ${packages.length} packages`);
