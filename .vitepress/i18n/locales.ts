/**
 * Languages of docs.linkrunner.io (LIN-6693). English pages stay at their URLs; every page also exists
 * under /<code>/, built from the English source and i18n/<code>/ (see docs in AGENTS.md, Languages).
 */
export type DocsLocale = {
  /** BCP 47 code: the URL prefix, `<html lang>`, hreflang and the folder in i18n/. */
  code: string;
  /** The language's own name, for the menu. */
  name: string;
  /** Its English name, for the translation prompt. */
  englishName: string;
  /**
   * Readers and search engines can find it: the language menu, hreflang and the sitemap. False while
   * most pages are still waiting for their translation; the pages then open only by their address.
   */
  listed: boolean;
};

export const LOCALES: readonly DocsLocale[] = [
  { code: "de", name: "Deutsch", englishName: "German", listed: false },
];

export const findLocale = (code: string | undefined) => LOCALES.find((l) => l.code === code);

/** "de/sdk/flutter.md" or "/de/sdk/flutter" -> the locale and the English path; undefined for English. */
export function splitLocale(path: string): { locale: DocsLocale; path: string } | undefined {
  const slash = path.startsWith("/") ? "/" : "";
  const [first, ...rest] = path.slice(slash.length).split("/");
  const locale = findLocale(first);
  return locale && { locale, path: slash + rest.join("/") };
}
