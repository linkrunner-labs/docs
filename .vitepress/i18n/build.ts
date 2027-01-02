/** What the Relay build does for pages in other languages (config.ts). */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import type { HeadConfig, MarkdownRenderer, TransformContext } from "vitepress";
import type { PageAnchors } from "../legacy-anchors";
import { BUILD_LABELS } from "../relay-labels";
import { SITE_URL } from "../site";
import { pagePath } from "../theme-relay/page-path";
import { LOCALES, splitLocale } from "./locales";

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

/** Pages search engines should list: in a language that is on offer, and at least 80% translated. */
const isListed = (relativePath: string, shares: Map<string, number>) => {
  const twin = splitLocale(relativePath);
  return !!twin?.locale.listed && (shares.get(relativePath) ?? 0) >= 0.8;
};
const url = (path: string) => SITE_URL + (path === "/" ? "/" : path);

/** hreflang for an English page and its twins. A page that is not listed only says so. */
export function localeHead({ pageData }: TransformContext, shares: Map<string, number>): HeadConfig[] {
  if (pageData.isNotFound || pageData.relativePath === "404.md") return [];
  const twin = splitLocale(pageData.relativePath);
  const english = twin?.path ?? pageData.relativePath;
  const versions = LOCALES.map(({ code }) => ({ code, file: `${code}/${english}` })).filter(({ file }) => isListed(file, shares));
  const listed = !twin || isListed(pageData.relativePath, shares);
  return [
    ...(twin && listed ? ([["link", { rel: "canonical", href: url(pagePath(pageData.relativePath)) }]] as HeadConfig[]) : []),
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

type SitemapItem = { url: string; lastmod?: string | number | Date; links?: { lang: string; url: string }[] };
const fileOf = (address: string) => `${address.replace(/\/$/, "/index").replace(/^$/, "index")}.md`;

/** "de/" redirects to "de", the address in the canonical tag. */
const address = (url: string) => (/^[^/]+\/$/.test(url) && splitLocale(url) ? url.slice(0, -1) : url);

/** The sitemap without the pages search engines should not list. `changed` dates a page in another language. */
export function localeSitemap<T extends SitemapItem>(
  items: T[],
  shares: Map<string, number>,
  changed: (file: string) => number | undefined = () => undefined,
): T[] {
  const open = (address: string) => !splitLocale(fileOf(address)) || isListed(fileOf(address), shares);
  return items
    .filter((item) => open(item.url))
    .map((item) => {
      const links = item.links
        ?.filter((link) => open(link.url))
        .map((link) => ({ ...link, url: address(link.url), lang: splitLocale(fileOf(link.url))?.locale.code ?? "en" }));
      const { links: _, ...own } = item;
      const time = splitLocale(fileOf(item.url)) && changed(fileOf(item.url));
      const rest = { ...own, url: address(item.url), ...(time && { lastmod: new Date(time).toISOString() }) };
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

