/**
 * Why a translation can't stand in for its English text, or null when it fits. A docs text carries
 * instructions, so everything a reader copies or follows has to be there: code, links, numbers and
 * the names of buttons.
 */
import { lostName, wrongWord, type WrongWord } from "../../scripts/i18n/engine.mjs";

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

/**
 * Texts that may be about another product, and pages full of another product's buttons: "Ad accounts" is a name in
 * Meta too. There only a path into our settings is surely ours. The MCP pages name AI apps, so only one word is open.
 */
const OTHER_PRODUCT =
  /Meta|Facebook|Google|Snap|TikTok|Reddit|LinkedIn|ShareChat|ChatGPT|OpenAI|Apple|Shopify|Amplitude|Mixpanel|PostHog|Braze|CleverTap|MoEngage|Netcore|WebEngage|RevenueCat|Everflow|Okta|Entra|Xcode|Android Studio|Play|TestFlight|Slack|Claude|AWS|BigQuery|Cloudflare|Lovable|Appbrew|Ads Manager|Events manager|X Pixel|[Bb]rowser|\bad\b/;
const OTHER_PRODUCT_PAGE =
  /^(?:ad-networks|analytics-integrations|ecommerce-manager|integrations|sdk)\/|shopify|lovable|appbrew|single-sign-on|meta-|google-|bigquery|s3-export|postgresql|remarketing-audience|subdomain-setup/;
const maybeOurs = (name: string, english: string, path: string) =>
  !OTHER_PRODUCT.test(english) &&
  (OTHER_PRODUCT_PAGE.test(path) ? /^Settings\s*→/.test(name) : /\s/.test(name) || !path.includes("mcp"));

/**
 * A translation with the dashboard's names of today: a button it renamed, and one it had no name for before
 * (`previous`). An English name that had a German one all along stays: someone meant another product's button.
 * So does a new name in a text or on a page (`path`) that may be about another product: "Website URL" is also a
 * field in Meta.
 */
export function relabel(english: string, translated: string, labels: Labels, previous: Labels, path = ""): string {
  let text = translated;
  for (const name of namesIn(english)) {
    const own = labelFor(name, labels);
    if (!own) continue;
    const written = `(\\*\\*|\\[(?:\\*\\*)?)`;
    const end = `(\\*\\*(?!\\])|(?:\\*\\*)?\\]\\(\\d+\\))`;
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // "**Alle / Attributed** (All / Attributed)": each part gets the name it has today.
    text = text.replace(new RegExp(`${written}([^*\\[\\]]+)${end} \\(${escaped}\\)`, "g"), (whole, before, german, after) => {
      const [now, parts] = [german.split(SEPARATOR) as string[], name.split(SEPARATOR)];
      if (now.length !== parts.length) return whole;
      return `${before}${now.map((part, i) => labels[parts[i]] ?? part).join("")}${after} (${name})`;
    });
    const old = labelFor(name, previous);
    if (!old && maybeOurs(name, english, path)) text = text.replace(new RegExp(`${written}${escaped}${end}(?! \\()`, "g"), (_, a, b) => `${a}${own}${b} (${name})`);
  }
  return text;
}

export function mismatch(
  english: string,
  translated: unknown,
  { neverTranslate = [], labels = {}, wrong = [], settled = false }: { neverTranslate?: string[]; labels?: Labels; wrong?: WrongWord[]; settled?: boolean } = {},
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
    // `settled`: the German name alone will do, the text may be older than the button's German name.
    if (own && !shown.includes(name) && !(settled && [...namesIn(translated)].some((shownName) => shownName.toLowerCase().includes(own.toLowerCase())))) return `the button name "${name}" is gone: write ${own} (${name})`;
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
  return lostName(english.replace(CODE, " "), translated, neverTranslate) ?? wrongWord(withoutCode(english), withoutCode(translated), wrong);
}
