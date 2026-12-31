/** Every word of the site itself that i18n/<code>/_ui.json translates, with where it is used. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import beforeYouStart from "../relay-before-you-start.json";
import { BUILD_LABELS, RELAY_LABELS } from "../relay-labels";
import { relayNav, relaySidebars } from "../relay-nav";
import { plainText } from "../theme-relay/page-path";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(path).isDirectory() ? files(path) : /\.(?:vue|ts)$/.test(name) ? [path] : [];
  });

export function uiTexts(): Map<string, string> {
  const texts = new Map<string, string>();
  const add = (text: string | undefined, where: string) => text && /\p{L}/u.test(text) && !texts.has(text) && texts.set(text, where);
  const deep = (value: unknown, where: string) =>
    typeof value === "string" ? add(value, where) : Object.values(value as object).forEach((inner) => deep(inner, where));

  for (const item of relayNav) add("text" in item ? item.text : undefined, "top navigation tab");
  const walk = (items: { text?: string; docFooterText?: string; items?: unknown[] }[], where: string) => {
    for (const it of items) {
      add(plainText(it.text ?? ""), where);
      add(it.docFooterText, "page title in the previous and next links");
      if (it.items) walk(it.items as typeof items, "sidebar link, keep it short");
    }
  };
  relaySidebars.forEach((tab) => walk(tab, "sidebar group, keep it short"));
  for (const entry of Object.values(beforeYouStart)) {
    add(entry.for, "who the guide is for");
    add(entry.time, "how long the guide takes");
    entry.needs.forEach((need) => add(need, "what the reader needs before starting"));
  }
  deep(RELAY_LABELS, "site label");
  deep(BUILD_LABELS, "label for screen readers");
  for (const file of [...files(".vitepress/theme-relay"), ".vitepress/theme/components/Tabs.vue", ".vitepress/agent-markdown.ts"]) {
    const source = readFileSync(file, "utf8");
    for (const [, , text] of source.matchAll(/\bt\(\s*(["'])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) add(text, `${file.split("/").pop()!.replace(/\..*/, "")} label`);
  }
  // Lists whose entries go through t() one by one.
  const panel = readFileSync(".vitepress/theme-relay/components/AskAiPanel.vue", "utf8");
  for (const [, list] of panel.matchAll(/SUGGESTIONS = \[([\s\S]*?)\];/g))
    for (const [, text] of list.matchAll(/"([^"]+)"/g)) add(text, "suggested question for the docs assistant");
  for (const label of ["Note", "Info", "Tip", "Warning"]) add(label, "callout label");
  return texts;
}
