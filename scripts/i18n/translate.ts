/**
 * Translates new and changed texts of the docs into i18n/<code>/:
 *
 *   bun run i18n:translate --locale de sdk help/
 *
 * Environment: I18N_GATEWAY_URL, I18N_GATEWAY_KEY or I18N_GATEWAY_KEY_FILE, I18N_TRANSLATE_MODEL,
 * I18N_REVIEW_MODEL (the second reader; without it nobody reads the result) and I18N_LOG (a file that
 * gets a line per run with its cost). This repository is public, so none of them has a default here.
 *
 *   [paths]           pages by the start of their path ("sdk", "help.md"), or _ui for the site's words.
 *                     All of them without it.
 *   --locale <code>   one language from .vitepress/i18n/locales.ts. All of them without it.
 *   --redo <pattern>  translate matching English texts again (a regular expression).
 *   --max-usd <n>     stop before spending more than this. Default 3.
 *   --dry             only say how much there is to do.
 *
 * Only texts without a translation are sent, so one changed paragraph costs one paragraph. A text that
 * is already translated on another page is copied. Translations in the files are never touched, so
 * corrections by hand stay. The model calls and passes are the dashboard's (engine.mjs, see sync.mjs).
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { LOCALES, type DocsLocale } from "../../.vitepress/i18n/locales";
import { labelFor, mismatch, namesIn, type Labels } from "../../.vitepress/i18n/mismatch";
import { catalogFile, englishPage, englishPages, type Catalog } from "../../.vitepress/i18n/pages";
import { textsOf } from "../../.vitepress/i18n/segments";
import { uiTexts } from "../../.vitepress/i18n/ui-texts";
import { createGateway, rulesFor, translateItems } from "./engine.mjs";

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    locale: { type: "string" },
    redo: { type: "string" },
    "max-usd": { type: "string", default: "3" },
    dry: { type: "boolean", default: false },
  },
});
const { I18N_GATEWAY_URL: url, I18N_TRANSLATE_MODEL: translator, I18N_REVIEW_MODEL: reviewer, I18N_LOG: log } = process.env;
const UI = "_ui.md";

const glossary = JSON.parse(readFileSync("scripts/i18n/glossary.json", "utf8"));
const allLabels = JSON.parse(readFileSync("scripts/i18n/dashboard-labels.json", "utf8")) as Record<string, Labels>;
const apiKey = () => {
  const key =
    process.env.I18N_GATEWAY_KEY ||
    (process.env.I18N_GATEWAY_KEY_FILE && readFileSync(process.env.I18N_GATEWAY_KEY_FILE, "utf8"));
  if (!key) throw new Error("Set I18N_GATEWAY_KEY or I18N_GATEWAY_KEY_FILE.");
  return key.trim();
};
if (!args.dry && (!url || !translator)) {
  console.error("Set I18N_GATEWAY_URL and I18N_TRANSLATE_MODEL.");
  process.exit(2);
}
const gateway = createGateway({ url, apiKey, maxUsd: Number(args["max-usd"]) });

const FORMAT = [
  "This is technical documentation. A developer or marketer follows it step by step, so be exact: same instruction, same order, same conditions (\"must\", \"optional\", \"only if\"). Write short, plain sentences a native writer would write, not a word-for-word copy. Instructions use the polite imperative (\"Öffnen Sie …\"), headings are noun phrases or infinitives.",
  "The texts are Markdown and follow each other on the page. Keep `code` exactly as it is, spelled and counted the same: it is what the reader types. [label](1) is a link: translate the label, keep the number. Keep tags such as <br>, every **bold** pair and every | of a table row. Start a text the way the English starts: never with a number and a full stop, #, - or > unless the English does.",
  "Keep every number and version. Write amounts and dates in the language's own format.",
  "Names of API fields, parameters, SDK methods, events, files, types (string, boolean) and products stay in English, also outside code. Example values stay.",
  "Bold words are often a button, tab or page. For the Linkrunner dashboard write its own label in bold and the English one in brackets behind it: **Einstellungen → Integrationen** (Settings → Integrations). A link such as [Settings → Integrations](1) gets the same: [Einstellungen → Integrationen](1) (Settings → Integrations). The labels are listed below when a text has any. Buttons and menus of other products (Meta, Google, Shopify, Xcode, Play Console) and Linkrunner labels that are not listed stay in English, in bold. Bold words that only stress something are translated.",
  '"where" says what the text is: a table row, a Step title, an image description. No em dashes, no added words, no exclamation marks.',
];

const readJson = (file: string): Catalog => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const pages = englishPages();
const wants = (path: string) => !positionals.length || positionals.some((start) => path.startsWith(start));

/** Texts of a page with what they are, in reading order. */
const textsFor = (path: string): Map<string, string> =>
  path === UI ? uiTexts() : new Map(textsOf(englishPage(path, pages.get(path)!)).map(({ text, role }) => [text, role]));

async function translateLocale(locale: DocsLocale) {
  const labels = allLabels[locale.code] ?? {};
  const wrong = glossary.languages[locale.code]?.wrong;
  const check = (english: string, translated: unknown) => mismatch(english, translated, { neverTranslate: glossary.neverTranslate, labels, wrong });
  const everywhere = new Map<string, string>();
  const catalogs = new Map<string, Catalog>();
  for (const path of [UI, ...pages.keys()]) {
    const catalog = readJson(catalogFile(locale.code, path));
    catalogs.set(path, catalog);
    for (const [english, translated] of Object.entries(catalog)) if (!everywhere.has(english)) everywhere.set(english, translated);
  }
  const redo = args.redo ? new RegExp(args.redo) : null;

  const save = (path: string, texts: Map<string, string>) => {
    const catalog = catalogs.get(path)!;
    const ordered = Object.fromEntries([...texts.keys()].filter((text) => catalog[text]).map((text) => [text, catalog[text]]));
    const file = catalogFile(locale.code, path);
    if (!Object.keys(ordered).length) return rmSync(file, { force: true });
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(ordered, null, 2)}\n`);
  };

  // Texts in page order. The same text on two pages is asked for once.
  const chosen = [UI, ...pages.keys()].filter(wants);
  const texts = new Map(chosen.map((path) => [path, textsFor(path)]));
  const items: { en: string; where: string }[] = [];
  const asked = new Set<string>();
  for (const [path, own] of texts) {
    const catalog = catalogs.get(path)!;
    for (const [english, role] of own) {
      // A product name a person changed on purpose stays; what the check refuses does not.
      const refused = catalog[english] && mismatch(english, catalog[english], { labels, wrong, settled: true });
      if (catalog[english] && !refused && !redo?.test(english)) continue;
      const known = everywhere.get(english);
      if (known && !redo?.test(english) && !check(english, known)) catalog[english] = known;
      else {
        // Refused by the check: better the English text than one that blocks every build, should no new one fit.
        if (refused) delete catalog[english];
        if (asked.has(english)) continue;
        asked.add(english);
        items.push({ en: english, where: path === UI ? role : `${role}, ${path.replace(/\.md$/, "")}` });
      }
    }
  }
  const size = items.reduce((n, { en }) => n + en.length, 0);
  console.log(`${locale.name}: ${chosen.length} pages, ${items.length} texts to translate (${Math.round(size / 1000)}k characters).`);
  if (args.dry) return;

  const share = (finished: [string, string][]) => {
    const fresh = new Map(finished);
    for (const [path, own] of texts) {
      let changed = false;
      for (const [english, translated] of fresh)
        if (own.has(english)) {
          catalogs.get(path)![english] = translated;
          changed = true;
        }
      if (changed) save(path, own);
    }
  };
  for (const [path, own] of texts) save(path, own); // copied ones
  const before = { ...gateway.spent };
  const { done, corrected, left, stopped } = await translateItems({
    gateway,
    items,
    rules: rulesFor({
      locale,
      glossary,
      about:
        "Linkrunner is a mobile measurement partner (MMP): apps add its SDK to see which campaigns bring installs, sign-ups and revenue. The texts below are its public documentation and",
      format: FORMAT,
    }),
    check,
    settled: (batch: { en: string }[]) => {
      const names = new Set(batch.flatMap(({ en }) => [...namesIn(en)]));
      return [...names].flatMap((name) => {
        const own = labelFor(name, labels);
        return own ? [`${name} = ${own} (${name})`] : [];
      });
    },
    translator,
    reviewer,
    reader: `a native ${locale.englishName} speaker who writes developer documentation`,
    lookFor:
      "an instruction, condition or order that changed, a term that breaks the list above, wrong grammar or form of address, or a sentence that reads translated",
    batch: 150,
    batchChars: 12_000,
    save: share,
  });
  const usd = gateway.spent.usd - before.usd;
  if (done && log)
    appendFileSync(
      log,
      `${JSON.stringify({ at: new Date().toISOString(), locale: locale.code, pages: chosen.length, texts: done, corrected, left: left.length, translator, reviewer, inputTokens: gateway.spent.input - before.input, outputTokens: gateway.spent.output - before.output, usd: Number(usd.toFixed(4)) })}\n`,
    );
  console.log(`  $${usd.toFixed(2)}. Second pass changed ${corrected}. ${left.length} left in English:`);
  left.forEach((line: string) => console.log(`    ${line.slice(0, 260)}`));
  if (stopped) throw stopped;
}

try {
  for (const locale of LOCALES) if (!args.locale || locale.code === args.locale) await translateLocale(locale);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
