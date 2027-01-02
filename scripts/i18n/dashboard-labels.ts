/**
 * The dashboard's own words for the buttons and pages these docs name in bold, so a guide says what
 * the reader sees on screen. Run it when the dashboard's catalogs change:
 *
 *   bun run scripts/i18n/dashboard-labels.ts <linkrunner-dashboard checkout>
 *
 * Writes scripts/i18n/dashboard-labels.json: only labels the docs use, per language. Then puts names that
 * are new or changed since the last run into the translations.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES } from "../../.vitepress/i18n/locales";
import { catalogFile, englishPage, englishPages, type Catalog } from "../../.vitepress/i18n/pages";
import { namesIn, relabel, type Labels } from "../../.vitepress/i18n/mismatch";
import { textsOf } from "../../.vitepress/i18n/segments";

const dashboard = process.argv[2];
if (!dashboard) {
  console.error("Usage: bun run scripts/i18n/dashboard-labels.ts <linkrunner-dashboard checkout>");
  process.exit(2);
}
/** Words these docs set in bold for stress, or use for another product, that the dashboard uses for something else. "Health" is a tab without a German name yet. */
const NOT_LABELS = new Set(["You", "Click", "Primary", "Required", "Optional", "Note", "Before", "Example", "Show", "Add", "Signup", "App Open", "Health", "Network", "Destination", "Record name"]);
const names = new Set<string>();
for (const [path, source] of englishPages())
  for (const { text } of textsOf(englishPage(path, source)))
    for (const name of namesIn(text))
      // "Settings → Integrations" is a path of labels.
      [name, ...name.split(/\s*(?:→|>|\/)\s*/)].forEach((part) => names.add(part.trim()));

const previous = JSON.parse(readFileSync("scripts/i18n/dashboard-labels.json", "utf8")) as Record<string, Labels>;
const out: Record<string, Labels> = {};
for (const { code } of LOCALES) {
  const catalog = JSON.parse(readFileSync(join(dashboard, `src/locales/${code}.json`), "utf8")) as Record<string, string>;
  // A key can carry a note for the translator: "On||is it switched on". The one without a note is the usual one.
  const own = new Map([...Object.entries(catalog).map(([english, translated]) => [english.split("||")[0], translated] as const), ...Object.entries(catalog)]);
  out[code] = Object.fromEntries([...names]
      // "Need help?" closes every page and is no label there, nor is "1 day".
      .filter((name) => own.has(name) && !NOT_LABELS.has(name) && !/[{<?]|^\d/.test(name)).sort().map((name) => [name, own.get(name)!]));
  let changed = 0;
  for (const path of englishPages().keys()) {
    const file = catalogFile(code, path);
    if (!existsSync(file)) continue;
    const texts = JSON.parse(readFileSync(file, "utf8")) as Catalog;
    const next = Object.fromEntries(Object.entries(texts).map(([english, translated]) => [english, relabel(english, translated, out[code], previous[code] ?? {}, path)]));
    const count = Object.keys(texts).filter((english) => texts[english] !== next[english]).length;
    if (count) writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
    changed += count;
  }
  console.log(`${code}: ${Object.keys(out[code]).length} labels, ${changed} translations changed.`);
}
writeFileSync("scripts/i18n/dashboard-labels.json", `${JSON.stringify(out, null, 2)}\n`);
