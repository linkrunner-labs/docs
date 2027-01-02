/** Types for engine.mjs, which is a copy (sync.mjs) and has none of its own. */
type Item = { en: string; where: string };
type Gateway = {
  spent: { usd: number; input: number; output: number };
  ask(model: string, system: string, payload: unknown): Promise<Map<number, string>>;
};

export type WrongWord = { what: string; english: string; unless?: string; never: string; say: string };
export function wrongWord(source: string, translated: string, wrong?: WrongWord[]): string | null;
export function lostName(source: string, translated: string, neverTranslate?: string[]): string | null;
export function createGateway(options: { url: string | undefined; apiKey: () => string; maxUsd: number }): Gateway;
export function rulesFor(options: {
  locale: { code: string; englishName: string };
  glossary: unknown;
  about: string;
  format: string[];
}): string;
export function translateItems(options: {
  gateway: Gateway;
  items: Item[];
  rules: string;
  check: (english: string, translated: unknown) => string | null;
  settled?: (batch: Item[]) => string[];
  translator: string | undefined;
  reviewer?: string;
  reader: string;
  lookFor?: string;
  batch?: number;
  batchChars?: number;
  parallel?: number;
  save: (finished: [string, string][]) => void;
}): Promise<{ done: number; corrected: number; left: string[]; stopped: Error | null }>;
