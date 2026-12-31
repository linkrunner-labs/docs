/**
 * The dashboard's own words for the buttons and pages these docs name in bold, so a guide says what
 * the reader sees on screen. Run it when the dashboard's catalogs change:
 *
 *   bun run scripts/i18n/dashboard-labels.ts <linkrunner-dashboard checkout>
 *
 * Writes scripts/i18n/dashboard-labels.json: only labels the docs use, per language.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES } from "../../.vitepress/i18n/locales";
import { englishPage, englishPages } from "../../.vitepress/i18n/pages";
import { namesIn } from "../../.vitepress/i18n/mismatch";
import { textsOf } from "../../.vitepress/i18n/segments";

const dashboard = process.argv[2];
if (!dashboard) {
  console.error("Usage: bun run scripts/i18n/dashboard-labels.ts <linkrunner-dashboard checkout>");
  process.exit(2);
}
/** Words these docs set in bold for stress, or use for another product, that the dashboard uses for something else. */
const NOT_LABELS = new Set(["You", "Click", "Primary", "Required", "Optional", "Note", "Before"]);
const names = new Set<string>();
for (const [path, source] of englishPages())
  for (const { text } of textsOf(englishPage(path, source)))
    for (const name of namesIn(text))
      // "Settings → Integrations" is a path of labels.
      [name, ...name.split(/\s*(?:→|>|\/)\s*/)].forEach((part) => names.add(part.trim()));

const out: Record<string, Record<string, string>> = {};
for (const { code } of LOCALES) {
  const catalog = JSON.parse(readFileSync(join(dashboard, `src/locales/${code}.json`), "utf8")) as Record<string, string>;
  // A key can carry a note for the translator: "On||is it switched on". The one without a note is the usual one.
  const own = new Map([...Object.entries(catalog).map(([english, translated]) => [english.split("||")[0], translated] as const), ...Object.entries(catalog)]);
  out[code] = Object.fromEntries([...names]
      // "Need help?" closes every page and is no label there.
      .filter((name) => own.has(name) && !NOT_LABELS.has(name) && !/[{<?]/.test(name)).sort().map((name) => [name, own.get(name)!]));
  console.log(`${code}: ${Object.keys(out[code]).length} labels.`);
}
writeFileSync("scripts/i18n/dashboard-labels.json", `${JSON.stringify(out, null, 2)}\n`);
