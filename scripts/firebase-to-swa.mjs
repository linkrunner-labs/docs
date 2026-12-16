// Writes <dist>/staticwebapp.config.json from firebase.json (LIN-5357, D273 M1), so Azure Static
// Web Apps answers like the Firebase Hosting site lr-docs-v2 while both are deployed. firebase.json
// stays the one place hosting rules are edited. Fails on any rule it does not translate, so a new
// rule there stops the Azure deploy instead of drifting silently.
//
//   node scripts/firebase-to-swa.mjs .vitepress/dist-relay
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const dist = process.argv[2];
assert.ok(dist && existsSync(dist), "Usage: node scripts/firebase-to-swa.mjs <dist dir>");

const hosting = JSON.parse(readFileSync("firebase.json", "utf8")).hosting;
for (const key of Object.keys(hosting)) {
  assert.ok(["site", "public", "cleanUrls", "trailingSlash", "ignore", "headers"].includes(key), `Untranslated hosting key: ${key}`);
}
assert.equal(hosting.public, ".vitepress/dist-relay");
// Firebase cleanUrls + trailingSlash false: /page serves page.html, /page.html and /page/ redirect
// to /page. SWA trailingSlash "never" does the same.
assert.equal(hosting.cleanUrls, true);
assert.equal(hosting.trailingSlash, false);
assert.deepEqual(hosting.ignore, ["firebase.json", "**/node_modules/**"], "ignore list changed");
// SWA has no ignore list: the build must hold nothing Firebase would skip.
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(path.join(dir, n)).isDirectory() ? walk(path.join(dir, n)) : [path.join(dir, n)]));
const skipped = walk(dist).filter((f) => {
  const parts = path.relative(dist, f).split(path.sep);
  return parts.includes("node_modules") || parts.join("/") === "firebase.json";
});
assert.deepEqual(skipped, [], "Build holds files that Firebase skips");
// Firebase prefers glob/regex over source and ignores unknown fields; allow only what is translated.
for (const h of hosting.headers) {
  assert.deepEqual(Object.keys(h).sort(), ["headers", "source"], `Header rule may only use source and headers: ${JSON.stringify(h)}`);
  for (const kv of h.headers) assert.deepEqual(Object.keys(kv).sort(), ["key", "value"], `Header entry may only use key and value: ${JSON.stringify(kv)}`);
}
assert.deepEqual(hosting.headers.map((h) => h.source), ["**", "/assets/**"], "Header rules changed");
const rule = (src) => Object.fromEntries(hosting.headers.find((h) => h.source === src).headers.map((h) => [h.key, h.value]));
const assetsRule = rule("/assets/**");
assert.deepEqual(Object.keys(assetsRule), ["Cache-Control"], "/assets/** may only set Cache-Control");
assert.ok(existsSync(`${dist}/404.html`), `${dist}/404.html is missing`);

// Firebase Hosting sends these itself, with no rule in firebase.json; SWA sends its own HSTS
// (longer, with includeSubDomains and preload) and no charset. State Firebase's values, so the
// move changes no header a browser or crawler sees.
const FIREBASE_HSTS = "max-age=31556926";
// Firebase's default when no header rule sets Cache-Control; the ** rule overrides it today.
const FIREBASE_CACHE_CONTROL = "max-age=3600";
const FIREBASE_MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  // SWA serves .md as application/octet-stream, so browsers download it.
  ".md": "text/markdown; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
};

const config = {
  $schema: "https://json.schemastore.org/staticwebapp.config.json",
  trailingSlash: "never",
  // Firebase applies every matching header rule; SWA merges a route's headers over globalHeaders,
  // so /assets/* keeps the global headers with its own Cache-Control.
  routes: [{ route: "/assets/*", headers: assetsRule }],
  responseOverrides: { 404: { rewrite: "/404.html", statusCode: 404 } },
  globalHeaders: { "Strict-Transport-Security": FIREBASE_HSTS, "Cache-Control": FIREBASE_CACHE_CONTROL, ...rule("**") },
  mimeTypes: FIREBASE_MIME_TYPES,
};
writeFileSync(`${dist}/staticwebapp.config.json`, `${JSON.stringify(config, null, 2)}\n`);
console.log(`Wrote ${dist}/staticwebapp.config.json`);
