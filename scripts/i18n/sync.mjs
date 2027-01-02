#!/usr/bin/env node
// Keeps engine.mjs and glossary.json the same as in the dashboard repository, where they are edited.
//
//   node scripts/i18n/sync.mjs <dashboard checkout>   copy them from there
//   node scripts/i18n/sync.mjs --check                fail if someone edited the copies here
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FILES = ["engine.mjs", "glossary.json"];
const PROVENANCE = path.join(here, "provenance.json");
const hash = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const [target] = process.argv.slice(2);

if (target === "--check") {
  const { files } = JSON.parse(readFileSync(PROVENANCE, "utf8"));
  const edited = FILES.filter((name) => hash(path.join(here, name)) !== files[name]);
  if (edited.length) {
    console.error(
      `${edited.join(", ")}: edited here. Change scripts/i18n in linkrunner-dashboard, then run sync.mjs with its checkout.`,
    );
    process.exit(1);
  }
  console.log("i18n: the shared files match the dashboard copy they came from.");
} else if (target) {
  const from = path.join(target, "scripts/i18n");
  for (const name of FILES) writeFileSync(path.join(here, name), readFileSync(path.join(from, name)));
  const revision = execFileSync("git", ["-C", target, "log", "-1", "--format=%H", "--", ...FILES.map((name) => `scripts/i18n/${name}`)], {
    encoding: "utf8",
  }).trim();
  const files = Object.fromEntries(FILES.map((name) => [name, hash(path.join(here, name))]));
  writeFileSync(
    PROVENANCE,
    `${JSON.stringify({ repository: "https://github.com/linkrunner-labs/linkrunner-dashboard", revision, files }, null, 2)}\n`,
  );
  console.log(`i18n: copied ${FILES.join(" and ")} from ${revision.slice(0, 9)}.`);
} else {
  console.error("Usage: sync.mjs <dashboard checkout> | --check");
  process.exit(2);
}
