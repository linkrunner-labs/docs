/**
 * Builds the pages of the other languages from the English ones: <code>/<page>.md in the repository
 * root, git-ignored and written before every build and dev start (config.ts). The English page is the
 * only source, so a page, step or paragraph added in English is there at once, in English, until its
 * translation is in i18n/<code>/<page>.json. A paragraph that changed in English loses its old
 * translation the same way, so no reader follows an old step.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { PAGE_TITLES, RELAY_PAGES, RELAY_REMOVED } from "../relay-content";
import { rewrite, routeOf } from "../relay-markdown";
import { LOCALES } from "./locales";
import { parsePage, renderPage, textsOf, type Page } from "./segments";

/** English text (link targets numbered) to its translation. */
export type Catalog = Record<string, string>;

// Folders that hold no English pages.
const SKIP = new Set(["node_modules", "public", "scripts", "skills", "i18n", "relay-pages", ...LOCALES.map((l) => l.code)]);
const SKIP_FILES = new Set(["README.md", "AGENTS.md", "CLAUDE.md"]);

/** Every page docs.linkrunner.io serves: its path as served and its source file. */
export function englishPages(root = process.cwd()): Map<string, string> {
  const pages = new Map<string, string>();
  const replaced = new Set([...RELAY_PAGES, ...RELAY_REMOVED]);
  const walk = (dir: string) => {
    for (const name of readdirSync(join(root, dir)).sort()) {
      const path = dir ? `${dir}/${name}` : name;
      if (name.startsWith(".") || (!dir && SKIP.has(name))) continue;
      if (statSync(join(root, path)).isDirectory()) walk(path);
      else if (name.endsWith(".md") && !SKIP_FILES.has(name) && !replaced.has(path)) pages.set(path, path);
    }
  };
  walk("");
  for (const path of RELAY_PAGES) pages.set(path, `relay-pages/${path}`);
  return new Map([...pages].sort(([a], [b]) => (a < b ? -1 : 1)));
}

const parsed = new Map<string, Page>();

/** The English page as readers see it: with its plainer title, boxes and checklist (relay-markdown.ts). */
export function englishPage(path: string, source: string, root = process.cwd()): Page {
  const file = join(root, source);
  const key = `${file}:${statSync(file).mtimeMs}`;
  let page = parsed.get(key);
  if (!page) {
    page = parsePage(rewrite(readFileSync(file, "utf8"), path));
    const title = PAGE_TITLES[routeOf(path)]?.title;
    if (title) page.frontmatter.set("title", title);
    parsed.set(key, page);
  }
  return page;
}

export const catalogFile = (locale: string, path: string) => `i18n/${locale}/${path.replace(/\.md$/, ".json")}`;

export function readCatalog(locale: string, path: string, root = process.cwd()): Catalog {
  const file = join(root, catalogFile(locale, path));
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Catalog) : {};
}

/** The share of a page that is translated, from 0 to 1. */
export function shareOf(page: Page, catalog: Catalog): number {
  const texts = textsOf(page);
  return texts.length ? texts.filter(({ text }) => catalog[text]).length / texts.length : 1;
}

/** What the note on the page says about it. A few stray sentences don't make a page translated. */
export type Coverage = "full" | "partial" | "none";
export const coverageOf = (share: number): Coverage => (share === 1 ? "full" : share >= 0.1 ? "partial" : "none");

/** `/sdk/flutter#init` -> `/de/sdk/flutter#init` when that page exists. Files, old URLs and other sites stay. */
export function localizeLink(target: string, locale: string, routes: Set<string>): string {
  if (!target.startsWith("/") || target.startsWith("//")) return target;
  const [route] = target.split(/[?#]/);
  const clean = route.length > 1 ? route.replace(/\/$/, "") : route;
  if (!routes.has(clean)) return target;
  return `/${locale}${clean === "/" ? "/" : clean}${target.slice(route.length)}`;
}

/** The line every translated page carries, right under its introduction. */
const withNote = (markdown: string, note: string): string => {
  const lead =
    markdown.match(/^<OverviewHero \/>$/m) ??
    markdown.match(/^<p class="vp-lead">.*<\/p>$/m) ??
    markdown.match(/^# .+$/m);
  if (lead?.index === undefined) return `${markdown}\n${note}\n`;
  const at = lead.index + lead[0].length;
  return `${markdown.slice(0, at)}\n\n${note}\n${markdown.slice(at)}`;
};

/** Writes the pages of every language. Returns the share of each that is translated. */
export function writeLocalePages(root = process.cwd()): Map<string, number> {
  const pages = englishPages(root);
  const routes = new Set([...pages.keys()].map((path) => routeOf(path) || "/"));
  const shares = new Map<string, number>();
  for (const { code } of LOCALES) {
    const written = new Set<string>();
    for (const [path, source] of pages) {
      const page = englishPage(path, source, root);
      const catalog = readCatalog(code, path, root);
      const share = shareOf(page, catalog);
      shares.set(`${code}/${path}`, share);
      const markdown = withNote(
        renderPage(page, (text) => catalog[text], (target) => localizeLink(target, code, routes)),
        `<TranslationNote state="${coverageOf(share)}" />`,
      );
      const file = join(root, code, path);
      written.add(file);
      // Unchanged files keep their time, so a dev server does not rebuild everything.
      if (existsSync(file) && readFileSync(file, "utf8") === markdown) continue;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, markdown);
    }
    const drop = (dir: string) => {
      if (!existsSync(dir)) return;
      for (const name of readdirSync(dir)) {
        const file = join(dir, name);
        if (statSync(file).isDirectory()) drop(file);
        else if (!written.has(file)) rmSync(file);
      }
    };
    drop(join(root, code));
  }
  return shares;
}
