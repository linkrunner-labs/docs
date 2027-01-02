/// <reference types="vite/client" />
/**
 * The site's own words (navigation, buttons, Ask AI, search) in other languages. The English text is
 * the key, as on the pages. Each language is a file of its own that loads with its first page, so
 * English readers download none of them.
 */
import { useData } from "vitepress";
import { shallowReactive } from "vue";
import { splitLocale } from "./locales";

type Values = Record<string, string | number>;
export type Translate = (text: string, values?: Values) => string;

const files = import.meta.glob<Record<string, string>>("../../i18n/*/_ui.json", { import: "default" });
const loaded = shallowReactive(new Map<string, Record<string, string>>());

/** Loads a language once. True when its words were not there before. */
export async function loadLanguage(code: string): Promise<boolean> {
  const file = files[`../../i18n/${code}/_ui.json`];
  if (!file || loaded.has(code)) return false;
  loaded.set(code, await file());
  return true;
}

export const translatorFor =
  (code: string | undefined): Translate =>
  (text, values) => {
    const found = (code && loaded.get(code)?.[text]) || text;
    return values ? found.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole)) : found;
  };

/** In a component: `const t = useT()`, then `t("Copy page")` in the script or the template. */
export function useT(): Translate {
  const { page } = useData();
  return (text, values) => translatorFor(splitLocale(page.value.relativePath)?.locale.code)(text, values);
}
