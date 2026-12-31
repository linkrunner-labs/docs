/** What the Relay build does for pages in other languages (config.ts). */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import type { HeadConfig, MarkdownRenderer, TransformContext } from "vitepress";
import type { PageAnchors } from "../legacy-anchors";
import { BUILD_LABELS } from "../relay-labels";
import { SITE_URL } from "../site";
import { pagePath } from "../theme-relay/page-path";
import { LOCALES, splitLocale } from "./locales";
import type { Coverage } from "./pages";

const words = new Map<string, Record<string, string>>();
/** A word of the site itself (i18n/<code>/_ui.json) while building. */
export function uiWord(code: string, word: string): string {
  let own = words.get(code);
  if (!own) {
    const file = `i18n/${code}/_ui.json`;
    own = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, string>) : {};
    words.set(code, own);
  }
  return own[word] ?? word;
}

type Parse = MarkdownRenderer["parse"];

/**
 * `md.parse` for every language: a page in another language gets the anchors of its English page, and
 * the words the Markdown renderer adds in its own language.
 */
export function localeAnchors(md: MarkdownRenderer, parse: Parse, english: Parse, sources: Map<string, string>): Parse {
  const fence = md.renderer.rules.fence!;
  md.renderer.rules.fence = (tokens, i, options, env, self) => {
    const html = fence(tokens, i, options, env, self);
    const code = env?.relativePath && splitLocale(env.relativePath)?.locale.code;
    return code ? html.replace(`title="${BUILD_LABELS.copyCode}"`, `title="${uiWord(code, BUILD_LABELS.copyCode)}"`) : html;
  };
  return (src, env) => {
    const twin = env?.relativePath && splitLocale(env.relativePath);
    if (!twin) return english(src, env);
    const anchors: PageAnchors = { headings: [], bySource: new Map(), components: [] };
    const source = readFileSync(sources.get(twin.path)!, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
    english(source, { ...env, relativePath: twin.path, collectAnchors: anchors });
    env.sourceAnchors = anchors;
    const tokens = parse(src, env);
    delete env.sourceAnchors;
    const word = uiWord(twin.locale.code, BUILD_LABELS.permalink);
    for (const token of tokens)
      for (const child of token.children ?? [])
        if (child.type === "link_open" && child.attrGet("class") === "header-anchor")
          child.attrSet("aria-label", (child.attrGet("aria-label") ?? "").replace(BUILD_LABELS.permalink, word));
    return tokens;
  };
}

/** Pages search engines should list: in a language that is on offer, and mostly translated. */
const isListed = (relativePath: string, coverage: Map<string, Coverage>) => {
  const twin = splitLocale(relativePath);
  return !!twin?.locale.listed && coverage.get(relativePath) !== "none";
};
const url = (path: string) => SITE_URL + (path === "/" ? "/" : path);

/**
 * hreflang for an English page and its twins. A page that is still mostly English names the English
 * one as its address and stays out of search.
 */
export function localeHead({ pageData }: TransformContext, coverage: Map<string, Coverage>): HeadConfig[] {
  if (pageData.isNotFound || pageData.relativePath === "404.md") return [];
  const twin = splitLocale(pageData.relativePath);
  const english = twin?.path ?? pageData.relativePath;
  const versions = LOCALES.map(({ code }) => ({ code, file: `${code}/${english}` })).filter(({ file }) => isListed(file, coverage));
  const listed = !twin || isListed(pageData.relativePath, coverage);
  return [
    ...(twin
      ? ([["link", { rel: "canonical", href: url(pagePath(listed ? pageData.relativePath : english)) }]] as HeadConfig[])
      : []),
    ...(listed ? [] : ([["meta", { name: "robots", content: "noindex, follow" }]] as HeadConfig[])),
    ...(listed && versions.length
      ? ([
          ["link", { rel: "alternate", hreflang: "en", href: url(pagePath(english)) }],
          ...versions.map(({ code, file }) => ["link", { rel: "alternate", hreflang: code, href: url(pagePath(file)) }]),
          ["link", { rel: "alternate", hreflang: "x-default", href: url(pagePath(english)) }],
        ] as HeadConfig[])
      : []),
  ];
}

type SitemapItem = { url: string; links?: { lang: string; url: string }[] };
const fileOf = (address: string) => `${address.replace(/\/$/, "/index").replace(/^$/, "index")}.md`;

/** The sitemap without the pages search engines should not list. */
export function localeSitemap<T extends SitemapItem>(items: T[], coverage: Map<string, Coverage>): T[] {
  const open = (address: string) => !splitLocale(fileOf(address)) || isListed(fileOf(address), coverage);
  return items
    .filter((item) => open(item.url))
    .map((item) => {
      const links = item.links
        ?.filter((link) => open(link.url))
        .map((link) => ({ ...link, lang: splitLocale(fileOf(link.url))?.locale.code ?? "en" }));
      const { links: _, ...rest } = item;
      return (links && links.length > 1 ? { ...rest, links } : rest) as T;
    });
}

/** When a page in another language last changed: its English source or its translation. */
export function sourceTime(source: string, code: string, path: string): number | undefined {
  try {
    const seconds = execFileSync(
      "git",
      ["log", "-1", "--format=%ct", "--", source, `i18n/${code}/${path.replace(/\.md$/, ".json")}`],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return seconds ? Number(seconds) * 1000 : undefined;
  } catch {
    return undefined;
  }
}

