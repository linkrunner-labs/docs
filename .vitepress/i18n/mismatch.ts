/**
 * Why a translation can't stand in for its English text, or null when it fits. A docs text carries
 * instructions, so everything a reader copies or follows has to be there: code, links, numbers and
 * the names of buttons.
 */
import { lostName } from "../../scripts/i18n/engine.mjs";

const sorted = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).sort().join(" ");
const CODE = /(`+)(?:(?!\1)[\s\S])+?\1/g;
const withoutCode = (text: string) => text.replace(CODE, " ");
/** The numbers of a text. "2026-09-11" counts as its year and day, which is what a written date keeps. */
const numbersIn = (text: string) =>
  withoutCode(text)
    .replace(/\b(\d{4})-\d\d-(\d\d)\b/g, (_, year: string, day: string) => `${year} ${Number(day)}`)
    .replace(/\]\(\d+\)/g, " ")
    .replace(/<[^>]*>/g, " ")
    // S2S, W2A: a word.
    .replace(/[A-Za-z]\d[A-Za-z]/g, " ")
    .match(/\d+(?:[.,]\d+)*/g) ?? [];
/** How an English number may be written: "25,000" and "1000" as 25.000 and 1.000, "1.5" as 1,5. A version stays. */
const spellings = (number: string) => {
  if (/\..*\./.test(number)) return [number];
  const swapped = number.replace(/[.,]/g, (mark) => (mark === "," ? "." : ","));
  const digits = number.replaceAll(",", "");
  // A year has no separator.
  const grouped = /^(?:19|20)\d\d$/.test(number) || digits.includes(".") ? number : digits.replace(/\B(?=(?:\d{3})+$)/g, ".");
  return [number, swapped, digits, grouped];
};
/** The first number that is not in both texts, or null. */
function lostNumber(english: string, translated: string): string | null {
  const left = numbersIn(translated);
  for (const number of numbersIn(english)) {
    const at = left.findIndex((own) => spellings(number).includes(own));
    if (at < 0) return `the number ${number} is gone or changed`;
    left.splice(at, 1);
  }
  return left.length ? `the number ${left[0]} is not in the English text` : null;
}
/** What Markdown would read as the start of a list, heading, table or quote. */
const BLOCK = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>|\||`{3}|<)/;
/** Names a reader looks for on screen: bold words, and paths such as [Settings → Integrations](1). */
export const namesIn = (text: string) =>
  new Set([...withoutCode(text).matchAll(/\*\*([^*]+)\*\*|\[([^\]]*→[^\]]*)\]\(/g)].map((m) => (m[1] ?? m[2]).replace(/\*\*/g, "").trim()));

/** Dashboard labels by their English name (scripts/i18n/dashboard-labels.json). */
export type Labels = Record<string, string>;

const SEPARATOR = /(\s*(?:→|>|\/)\s*)/;

/** The dashboard's words for "Settings" or "Settings → Integrations", when it has all of them and they differ. */
export function labelFor(name: string, labels: Labels): string | undefined {
  const parts = name.split(SEPARATOR);
  if (!parts.every((part, i) => i % 2 || labels[part])) return undefined;
  const own = parts.map((part, i) => (i % 2 ? part : labels[part])).join("");
  return own === name ? undefined : own;
}

export function mismatch(
  english: string,
  translated: unknown,
  { neverTranslate = [], labels = {} }: { neverTranslate?: string[]; labels?: Labels } = {},
): string | null {
  if (typeof translated !== "string" || !translated.trim()) return "it is empty";
  if (translated !== translated.trim()) return "it has spaces around it";
  if (translated.includes("\n")) return "it has a line break";
  if (/\u2014/.test(translated)) return "it has an em dash";
  const checks: [string, RegExp][] = [
    ["code", CODE],
    ["links", /\]\(\d+\)/g],
    ["tags", /<\/?[A-Za-z][^>]*>/g],
    ["values", /(?<!\{)\{\w+\}/g],
  ];
  for (const [what, pattern] of checks)
    if (sorted(english, pattern) !== sorted(translated, pattern))
      return `the ${what} are ${sorted(translated, pattern) || "gone"}, expected ${sorted(english, pattern) || "none"}`;
  const number = lostNumber(english, translated);
  if (number) return number;
  if (/\]\((?!\d+\))/.test(withoutCode(translated)) && !/\]\((?!\d+\))/.test(withoutCode(english))) return "it has a link of its own";
  const count = (text: string, mark: string) => withoutCode(text).split(mark).length;
  if (count(english, "**") !== count(translated, "**")) return "the bold marks changed";
  if (count(english.replace(/\\\|/g, ""), "|") !== count(translated.replace(/\\\|/g, ""), "|")) return "the table cells changed";
  if (/\{\{/.test(withoutCode(translated)) && !/\{\{/.test(withoutCode(english))) return "it has {{";
  const start = (text: string) => text.match(BLOCK)?.[0].replace(/\d+/, "0") ?? "";
  if (start(english) !== start(translated)) return `it starts like ${JSON.stringify(start(translated) || "a paragraph")}`;
  // The label the reader looks for: in German with the English behind it, or still in English.
  const shown = withoutCode(translated);
  for (const name of namesIn(english)) {
    const own = labelFor(name, labels);
    if (own && !shown.includes(name)) return `the button name "${name}" is gone: write ${own} (${name})`;
    // The dashboard renamed it since. In a path, a part without a label of its own stays as it is.
    const parts = name.split(SEPARATOR);
    if (!parts.some((part) => labels[part])) continue;
    for (const before of shown.split(` (${name})`).slice(0, -1)) {
      const match = /(?:\*\*([^*]+)\*\*|\[([^\]]+)\]\(\d+\))$/.exec(before);
      const written = (match?.[1] ?? match?.[2])?.replace(/\*\*/g, "").trim().split(SEPARATOR);
      if (written?.length !== parts.length) continue;
      for (const [i, part] of parts.entries())
        if (labels[part] && written[i] !== labels[part]) return `the button "${part}" is called ${labels[part]}, not ${written[i]}`;
    }
  }
  return lostName(english.replace(CODE, " "), translated, neverTranslate);
}
