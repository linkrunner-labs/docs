/**
 * Checks the pages in other languages.
 *
 *   bun run i18n:check           the translations: each keeps the code, links, tags and numbers of its
 *                                English text. Also fails on a shared file edited here (sync.mjs).
 *   bun run i18n:check --built   the built pages, next to their English ones: same sections, code,
 *                                images, tabs and accordions; links stay in the language and reach a
 *                                page and an anchor that exist; no two words run together.
 *
 * Texts without a translation are counted, not refused: they show in English, so an English change
 * never waits for a translation.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { LOCALES } from "../../.vitepress/i18n/locales";
import { mismatch, type Labels } from "../../.vitepress/i18n/mismatch";
import type { WrongWord } from "./engine.mjs";
import { catalogFile, coverageOf, shareOf, englishPage, englishPages, readCatalog, type Coverage } from "../../.vitepress/i18n/pages";
import { textsOf } from "../../.vitepress/i18n/segments";
import { uiTexts } from "../../.vitepress/i18n/ui-texts";

const DIST = join(process.cwd(), ".vitepress/dist-relay");
const pages = englishPages();
const { languages } = JSON.parse(readFileSync("scripts/i18n/glossary.json", "utf8")) as { languages: Record<string, { wrong?: WrongWord[] }> };
const labels = JSON.parse(readFileSync("scripts/i18n/dashboard-labels.json", "utf8")) as Record<string, Labels>;
const problems: string[] = [];

const files = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((name) => {
        const path = `${dir}/${name}`;
        return statSync(path).isDirectory() ? files(path) : [path];
      })
    : [];

function checkSources() {
  execFileSync("node", ["scripts/i18n/sync.mjs", "--check"], { stdio: "inherit" });
  for (const { code, name } of LOCALES) {
    const known = new Set(["_ui.md", ...pages.keys()].map((path) => catalogFile(code, path)));
    // Only said, so that removing an English page never waits for this.
    for (const file of files(`i18n/${code}`)) if (!known.has(file)) console.log(`${file} is not used any more: its English page is gone.`);
    const count: Record<Coverage, number> = { full: 0, partial: 0, none: 0 };
    let waiting = 0;
    for (const [path, source] of pages) {
      const page = englishPage(path, source);
      const catalog = readCatalog(code, path);
      count[coverageOf(shareOf(page, catalog))]++;
      waiting += textsOf(page).filter(({ text }) => !catalog[text]).length;
      for (const [english, translated] of Object.entries(catalog)) {
        const problem = mismatch(english, translated, { labels: labels[code], wrong: languages[code]?.wrong, settled: true });
        if (problem) problems.push(`${catalogFile(code, path)}: "${english.slice(0, 80)}": ${problem}.`);
      }
    }
    const ui = readCatalog(code, "_ui.md");
    const words = [...uiTexts().keys()].filter((text) => !ui[text]);
    for (const [english, translated] of Object.entries(ui)) {
      const problem = mismatch(english, translated);
      if (problem) problems.push(`${catalogFile(code, "_ui.md")}: "${english.slice(0, 80)}": ${problem}.`);
    }
    console.log(
      `${name}: ${count.full} pages translated, ${count.partial} with a few English parts, ${count.none} in English. ${waiting} texts and ${words.length} site words wait for a translation.`,
    );
  }
}

const decode = (html: string) =>
  html.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const uri = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};
const built = new Map<string, string | undefined>();
/** The built HTML of a route, or undefined. */
function html(route: string): string | undefined {
  if (!built.has(route)) {
    const clean = route.replace(/\/$/, "");
    const file = [`${clean}.html`, `${clean}/index.html`].map((name) => join(DIST, name)).find(existsSync);
    built.set(route, file && readFileSync(file, "utf8"));
  }
  return built.get(route);
}
const article = (page: string) => page.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "";
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => decode(match[1]));
const ids = (page: string) => new Set(all(page, /\sid="([^"]*)"/g));

/** What has to be the same in both languages, in the same order. */
const SAME: [string, RegExp][] = [
  ["headings", /<h[1-6]\b[^>]*\sid="([^"]*)"/g],
  ["code blocks", /<pre\b[^>]*>([\s\S]*?)<\/pre>/g],
  ["images", /<img\b[^>]*\ssrc="([^"]*)"/g],
  ["tables", /<(table)\b/g],
  ["tabs and accordions", /<(?:details|span) id="([^"]*)"[^>]*class="lr-(?:accordion|tabs__anchor|accordion__anchor)"/g],
  ["steps", /class="(lr-step)"/g],
  ["callouts", /class="lr-callout (lr-callout-\w+)"/g],
];

/** Spans the theme draws as a block of their own, and links that stand apart: no space needed. */
const APART =
  /class="(?:title|VPLink[^"]*|lr-(?:link-grid__detail|accordion__description|checklist__items|flow__detail|flow__count|guide-card__title|guide-card__text))"|^<\/a><a href="#[^>]*>$/;
/** Words that run together across a tag, in English too: "Ask AI<span>about this page". */
const glued = (page: string) =>
  [
    ...page
      .slice(page.indexOf("<body"))
      .replace(/<!--[\s\S]*?-->|<(script|style|pre|svg)\b[\s\S]*?<\/\1>/g, "")
      .matchAll(/([\p{L}\p{N}]+)((?:<\/?(?:span|strong|em|b|i|a|code)\b[^>]*>)+)(?=([\p{L}\p{N}]+))/gu),
  ].flatMap(([, before, tags, after]) => (APART.test(tags) ? [] : [`${before}|${after}`]));

function checkBuilt() {
  for (const { code, name } of LOCALES) {
    let links = 0;
    for (const path of pages.keys()) {
      const route = `/${path.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "")}`;
      const english = html(route);
      const own = html(`/${code}${route}`);
      const fail = (what: string) => problems.push(`/${code}${route}: ${what}`);
      if (!english || !own) {
        fail("the page is not in the build");
        continue;
      }
      if (!own.includes(`<html lang="${code}"`)) fail(`<html lang> is not ${code}`);
      if (!own.includes("lr-translation-note")) fail("it does not say that it is a translation");
      for (const [what, pattern] of SAME) {
        // Without the tags: the same code can be coloured differently in two builds of a block.
        const values = (page: string) => all(article(page), pattern).map((value) => value.replace(/<[^>]*>/g, ""));
        const [a, b] = [values(english), values(own)];
        const at = a.findIndex((value, i) => value !== b[i]);
        if (a.length !== b.length) fail(`${b.length} ${what}, the English page has ${a.length}`);
        else if (at >= 0) fail(`${what} differ from the English page: ${b[at].slice(0, 80)} instead of ${a[at].slice(0, 80)}`);
      }
      for (const [what, page] of [["", own], [" on the English page", english]])
        if (glued(page).length) fail(`words run together${what}: ${[...new Set(glued(page))].slice(0, 3).join(", ")}`);
      const note = own.match(/<p class="lr-translation-note"[\s\S]*?<\/p>/)?.[0] ?? "";
      for (const href of all(article(own).replace(note, ""), /<a\b[^>]*?\shref="([^"]*)"/g)) {
        if (!/^[/#]/.test(href) || href.startsWith("//")) continue;
        links++;
        const [target, hash = ""] = href.split("#");
        const to = uri(target.split("?")[0]) || `/${code}${route}`;
        const page = html(to);
        if (!page) {
          if (!existsSync(join(DIST, to)) || !/\.[a-z\d]+$/i.test(to)) fail(`links to ${href}, which is not there`);
          continue;
        }
        if (!to.startsWith(`/${code}/`) && to !== `/${code}` && html(`/${code}${to}`)) fail(`links to the English ${href}`);
        // A section the English page can't find either is checked by check-legacy-urls.ts.
        if (hash && !ids(page).has(uri(hash)) && !article(english).includes(`${target.slice(code.length + 1)}#${hash}`))
          fail(`links to ${href}, a section that is not there`);
      }
    }
    console.log(`${name}, built: ${pages.size} pages, ${links} links.`);
  }
}

if (process.argv.includes("--built")) checkBuilt();
else checkSources();
if (problems.length) {
  console.error(`i18n: ${problems.length} problem(s)\n${problems.slice(0, 60).map((problem) => `  ${problem}`).join("\n")}`);
  process.exit(1);
}
