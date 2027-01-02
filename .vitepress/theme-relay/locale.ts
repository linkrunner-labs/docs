/**
 * The navigation, sidebars and VitePress labels of another language, made from the English ones when
 * its words have loaded. They are set on the running site, not in config.ts, because VitePress copies
 * the config into every page.
 */
import type { DefaultTheme } from "vitepress";
import { translatorFor, type Translate } from "../i18n/ui";
import { relayNav } from "../relay-nav";
import { RELAY_LABELS } from "../relay-labels";
import { buildRelaySidebar } from "./sidebar";

const eachText = <T>(value: T, t: Translate): T =>
  (typeof value === "string"
    ? t(value)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, eachText(inner, t)]))
      : value) as T;

/** Every page has a twin in every language, so a page's link only needs the prefix. */
const inLocale = (link: string, code: string) => (link.startsWith("/") ? `/${code}${link}` : link);

/** The label of a sidebar entry is its icon's HTML and then the text. */
const label = (html: string, t: Translate) => html.replace(/[^>]+$/, (text) => t(text));

export function localeTheme(code: string): DefaultTheme.Config {
  const t = translatorFor(code);
  const items = (list: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] =>
    list.map((it) => ({
      ...it,
      ...(it.text && { text: label(it.text, t) }),
      ...(it.docFooterText && { docFooterText: t(it.docFooterText) }),
      ...(it.link && { link: inLocale(it.link, code) }),
      ...(it.items && { items: items(it.items) }),
    }));
  const tabs = new Map<unknown, DefaultTheme.SidebarItem[]>();
  const sidebar = Object.fromEntries(
    Object.entries(buildRelaySidebar()).map(([key, tab]) => {
      if (!tabs.has(tab)) tabs.set(tab, items(tab as DefaultTheme.SidebarItem[]));
      return [`/${code}${key}`, tabs.get(tab)!];
    }),
  );
  const { outline, lastUpdated, search, ...labels } = eachText(RELAY_LABELS, t);
  return {
    ...labels,
    // `activeMatch` stays on the English path (see page-path.ts englishPath).
    nav: relayNav.map((it) => ("link" in it ? { ...it, text: t(it.text!), link: inLocale(it.link as string, code) } : it)),
    sidebar,
    outline: { level: [2, 3], label: outline },
    lastUpdated: { text: lastUpdated },
    search: { provider: "local", options: { translations: search } },
  };
}
