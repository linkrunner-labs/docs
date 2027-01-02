/**
 * Splits a page's Markdown into the texts a reader sees and everything around them, so a translated
 * page is the English page with those texts swapped. Code, tags, link targets and image paths never
 * leave the English source.
 *
 * A text is one block: a paragraph, a heading, a list entry, a table row, a component's title. In it,
 * link and image targets are numbered ("See [Track payments](1)"), so a moved page or a renamed image
 * does not ask for a new translation. That numbered text is the key in i18n/<code>/<page>.json.
 */
import { parseDocument, visit } from "yaml";

export type Segment = {
  /** The English text with numbered link targets: the catalog key. */
  text: string;
  /** Link and image targets, in the order of their numbers. */
  targets: string[];
  /** What it is on the page, for the translator: "heading", "table row", "Step title". */
  role: string;
};
/** A string is markup around the texts; `raw` is code, which nothing may touch. */
type Part = string | { raw: string } | (Segment & { /** Sits in an HTML attribute. */ attribute?: boolean });

/** Frontmatter keys whose values are shown on the page. */
const FRONTMATTER = new Set(["title", "description", "text", "detail", "tag", "label", "eyebrow", "lead"]);
/** Component and image attributes that are shown or read out. */
const ATTRIBUTES = new Set(["title", "description", "caption", "alt", "text", "link-text", "label", "aria-label"]);

const TAG = String.raw`<\/?[A-Za-z][\w-]*(?:\s+[:@\w.-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*\s*\/?>`;
const ONLY_TAGS = new RegExp(`^(?:${TAG}\\s*)+$`);
const LEADING_TAGS = new RegExp(`^(?:${TAG}\\s*)+`);
const TRAILING_TAGS = /(?:\s*<\/[A-Za-z][\w-]*>)+$/;
const TARGET = /(\]\()([^)\s]+(?:\s+"[^"]*")?)(\))/g;

/** Words a reader would miss: letters outside code, tags and link targets. */
const hasWords = (text: string) =>
  /\p{L}{2}/u.test(
    text
      .replace(/`[^`]*`/g, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\]\([^)]*\)/g, " ")
      .replace(/\{\{.*?\}\}/g, " ")
      .replace(/https?:\/\/\S+/g, " "),
  );

const segment = (raw: string, role: string): Part => {
  if (!hasWords(raw)) return raw;
  const targets: string[] = [];
  const text = raw.replace(TARGET, (_, open: string, target: string, close: string) => {
    targets.push(target);
    return `${open}${targets.length}${close}`;
  });
  return { text, targets, role };
};

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A tag, or several on one line, with its readable attributes cut out. */
function tagParts(line: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const tag of line.matchAll(new RegExp(TAG, "g"))) {
    const name = tag[0].match(/^<\/?([\w-]+)/)![1];
    for (const attribute of tag[0].matchAll(/\s([\w-]+)="([^"]*)"/g)) {
      if (!ATTRIBUTES.has(attribute[1]) || !hasWords(attribute[2])) continue;
      const start = tag.index + attribute.index + attribute[0].length - attribute[2].length - 1;
      parts.push(line.slice(last, start), {
        text: unescape(attribute[2]),
        targets: [],
        role: `${name} ${attribute[1]}`,
        attribute: true,
      });
      last = start + attribute[2].length;
    }
  }
  parts.push(line.slice(last));
  return parts;
}

/** One line that starts with a tag: tags around a sentence, or a row of links. */
function htmlParts(line: string): Part[] {
  if (ONLY_TAGS.test(line)) return tagParts(line);
  const lead = line.match(LEADING_TAGS)?.[0] ?? "";
  const rest = line.slice(lead.length);
  const tail = rest.match(TRAILING_TAGS)?.[0] ?? "";
  const inner = rest.slice(0, rest.length - tail.length);
  // The SDK checklist: a label and a list of links, each on its own.
  if (lead.includes("lr-checklist"))
    return line
      .split(new RegExp(`(${TAG})`, "g"))
      .flatMap((piece) => (piece.startsWith("<") ? tagParts(piece) : [segment(piece, "checklist link")]));
  return [...tagParts(lead), segment(inner, "text"), tail];
}

const FENCE = /^\s*(`{3,}|~{3,})/;
const HEADING = /^(#{1,6}\s+)(.*?)(\s*\{[#.][^}]*\})?\s*$/;
const LIST_ITEM = /^(\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?)(.*)$/;
const TABLE_RULE = /^\s*\|?[\s:|-]+\|?\s*$/;
const QUOTE = /^(\s*(?:>\s?)+)(.*)$/;
/** `---`, `* * *` or `___` on its own. */
const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
/** The line under a heading written over two lines. */
const UNDERLINE = /^\s*(?:=+|-+)\s*$/;
/** What ends a line that has to break there: two spaces or a backslash. */
const BREAK = /(?: {2,}|\\)$/;
const IMAGE = /^(\s*!\[)([^\]]*)(\]\([^)]+\)\s*)$/;

/** A line that can't be the next line of the paragraph above it. */
const startsBlock = (line: string) =>
  !line.trim() ||
  FENCE.test(line) ||
  RULE.test(line) ||
  UNDERLINE.test(line) ||
  /^\s*(?:#{1,6}\s|\||<|>|!\[)/.test(line) ||
  LIST_ITEM.test(line);

function bodyParts(body: string): Part[] {
  const lines = body.split("\n");
  const parts: Part[] = [];
  const end = (i: number) => (i < lines.length - 1 ? "\n" : "");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(FENCE);
    if (fence) {
      const close = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      let j = i + 1;
      while (j < lines.length && !close.test(lines[j])) j++;
      parts.push({ raw: lines.slice(i, j + 1).join("\n") + end(j) });
      i = j;
      continue;
    }
    if (/^\s*<(?:script|style)\b/.test(line)) {
      let j = i;
      while (j < lines.length && !/<\/(?:script|style)>/.test(lines[j])) j++;
      parts.push({ raw: lines.slice(i, j + 1).join("\n") + end(j) });
      i = j;
      continue;
    }
    if (!line.trim() || RULE.test(line)) {
      parts.push(line + end(i));
      continue;
    }
    if (i + 1 < lines.length && !startsBlock(line) && UNDERLINE.test(lines[i + 1])) {
      parts.push(segment(line.trim(), "heading"), `\n${lines[i + 1]}${end(i + 1)}`);
      i++;
      continue;
    }
    // A component tag spread over several lines (<HelpBox\n  title="…"\n/>).
    if (/^\s*<[A-Za-z][\w-]*(?:\s[^>]*)?$/.test(line)) {
      let j = i;
      while (j < lines.length - 1 && !/>\s*$/.test(lines[j])) j++;
      const tag = lines.slice(i, j + 1).join("\n");
      if (ONLY_TAGS.test(tag.trim())) {
        parts.push(...tagParts(tag), end(j));
        i = j;
        continue;
      }
    }
    const heading = line.match(HEADING);
    if (heading && /^#/.test(line)) {
      parts.push(heading[1], segment(heading[2], "heading"), (heading[3] ?? "") + end(i));
      continue;
    }
    const image = line.match(IMAGE);
    if (image) {
      parts.push(image[1], segment(image[2], "image description"), image[3] + end(i));
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const indent = line.match(/^\s*/)![0];
      parts.push(indent, TABLE_RULE.test(line) ? line.trim() : segment(line.trim(), "table row"), end(i));
      continue;
    }
    if (/^\s*</.test(line) && new RegExp(`^\\s*${TAG}`).test(line)) {
      const indent = line.match(/^\s*/)![0];
      parts.push(indent, ...htmlParts(line.slice(indent.length)), end(i));
      continue;
    }
    // A paragraph, a list entry or a quote, with the lines that continue it.
    const lead = line.match(LIST_ITEM) ?? line.match(QUOTE);
    const role = line.match(LIST_ITEM) ? "list entry" : "text";
    const text = [lead ? lead[2] : line.trimStart()];
    const indent = lead ? lead[1] : line.match(/^\s*/)![0];
    let j = i;
    while (!BREAK.test(lines[j]) && j + 1 < lines.length && !startsBlock(lines[j + 1])) text.push(lines[++j].trim());
    const joined = text.join(" ");
    const hardBreak = joined.match(BREAK)?.[0] ?? "";
    parts.push(indent, segment(joined.slice(0, joined.length - hardBreak.length).trimEnd(), role), hardBreak + end(j));
    i = j;
  }
  return parts;
}

export type Page = { frontmatter: ReturnType<typeof parseDocument>; parts: Part[] };

export function parsePage(source: string): Page {
  const head = source.match(/^---\n([\s\S]*?)\n---\n/);
  return {
    frontmatter: parseDocument(head?.[1] ?? ""),
    parts: bodyParts(head ? source.slice(head[0].length) : source),
  };
}

const frontmatterTexts = (page: Page, each: (value: string, set: (next: string) => void) => void) =>
  visit(page.frontmatter, {
    Pair(_, pair) {
      const key = String((pair.key as { value?: unknown })?.value ?? pair.key);
      const node = pair.value as { value?: unknown } | null;
      if (FRONTMATTER.has(key) && typeof node?.value === "string" && hasWords(node.value))
        each(node.value, (next) => (node.value = next));
    },
  });

/** Every text of a page, once, in reading order. */
export function textsOf(page: Page): Segment[] {
  const seen = new Map<string, Segment>();
  frontmatterTexts(page, (text) => seen.has(text) || seen.set(text, { text, targets: [], role: "page title or summary" }));
  for (const part of page.parts) if (typeof part === "object" && "text" in part && !seen.has(part.text)) seen.set(part.text, part);
  return [...seen.values()];
}

/**
 * The page with each text replaced by `translate(text)`; undefined keeps the English.
 * `link` rewrites the targets of links and images, and `href` attributes.
 */
export function renderPage(
  page: Page,
  translate: (text: string) => string | undefined,
  link: (target: string) => string,
): string {
  const frontmatter = page.frontmatter.clone() as Page["frontmatter"];
  frontmatterTexts({ ...page, frontmatter }, (text, set) => set(translate(text) ?? text));
  visit(frontmatter, {
    Pair(_, pair) {
      const node = pair.value as { value?: unknown } | null;
      if (String((pair.key as { value?: unknown })?.value) === "link" && typeof node?.value === "string")
        node.value = link(node.value);
    },
  });
  const body = page.parts
    .map((part) => {
      if (typeof part === "string")
        return linkAttributes(part.replace(TARGET, (_, open: string, target: string, close: string) => open + link(target) + close), link);
      if ("raw" in part) return part.raw;
      const text = translate(part.text) ?? part.text;
      if (part.attribute) return escape(text);
      const linked = text.replace(TARGET, (whole, open: string, n: string, close: string) => {
        const target = part.targets[Number(n) - 1];
        return target === undefined ? whole : open + link(target) + close;
      });
      return linkAttributes(linked, link);
    })
    .join("");
  return `---\n${frontmatter.toString({ lineWidth: 0 })}---\n${body}`;
}

const linkAttributes = (html: string, link: (target: string) => string) =>
  html.replace(/(\s(?:href|link)=")([^"]*)(")/g, (_, open: string, target: string, close: string) => open + link(target) + close);
