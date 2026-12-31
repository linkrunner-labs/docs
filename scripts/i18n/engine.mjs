// The translator every Linkrunner surface shares (LIN-6693): the gateway calls, the language rules
// and the translate, retry and second-reader passes. It knows nothing about where texts come from;
// translate.mjs (dashboard) and the scripts in the docs and website repositories bring those.
//
// This file and glossary.json are the source. Other repositories hold a copy and a check that it was
// not edited there, so change them here. No imports, no secrets and no internal addresses: one of
// those repositories is public.

/** Said in the prompt, not as a response_format, which not every model route keeps. */
const ANSWER = 'Answer with JSON only, no other words: {"items":[{"id":0,"text":"…"}]}';

const LINKS = /https?:\/\/\S+|[\w.+-]+@[\w-]+\.\w+/g;

/** The first link or brand name of `source` that `translated` lost, as a reason, or null. */
export const lostName = (source, translated, neverTranslate = []) => {
  for (const link of source.match(LINKS) ?? [])
    if (!translated.includes(link.replace(/[.,]$/, ""))) return `${link} is gone`;
  for (const name of neverTranslate) {
    const word = new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])`);
    if (word.test(source) && !translated.includes(name)) return `"${name}" must stay as it is`;
  }
  return null;
};

/**
 * Why the translation uses a word that says something else, or null: "Neuinstallation" is a new install,
 * so it can't stand for a reinstall. `wrong` is the language's list in glossary.json.
 */
export const wrongWord = (source, translated, wrong = []) => {
  for (const { english, unless, never, say } of wrong) {
    if (!new RegExp(english, "i").test(source) || (unless && new RegExp(unless, "i").test(source))) continue;
    const found = new RegExp(`[\\p{L}-]*(?:${never})[\\p{L}-]*`, "iu").exec(translated)?.[0];
    if (found) return `"${found}" is the wrong word here, write "${say}"`;
  }
  return null;
};

/**
 * The model gateway with a spending limit. Dollars are the gateway's own figure per call. Calls that
 * are on their way when the limit is reached still finish.
 * @param apiKey gives the key when the first call needs it
 */
export const createGateway = ({ url, apiKey, maxUsd }) => {
  if (!Number.isFinite(maxUsd)) throw new Error("Give a spending limit in dollars.");
  const spent = { usd: 0, input: 0, output: 0 };

  /** One model call that answers `{items: [{id, text}]}`, as a map of id to text. */
  const ask = async (model, system, payload, attempt = 1) => {
    if (spent.usd >= maxUsd)
      throw new Error(`Stopped at the $${maxUsd} limit. What is done is saved; run again to continue.`);
    const response = await fetch(`${url}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey()}` },
      signal: AbortSignal.timeout(300_000),
      body: JSON.stringify({
        model,
        max_tokens: 16_000,
        fallbacks: [], // Another model in its place would hide what wrote the text.
        messages: [
          { role: "system", content: `${system}\n\n${ANSWER}` },
          { role: "user", content: JSON.stringify(payload) }
        ]
      })
    }).catch((error) => ({ ok: false, status: 0, text: async () => error.message }));
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      const retry = response.status === 0 || response.status === 429 || response.status >= 500;
      if (!retry || attempt >= 4) throw new Error(`${model} answered ${response.status}: ${detail}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * 2 ** attempt));
      return ask(model, system, payload, attempt + 1);
    }
    const body = await response.json();
    const usd = body.usage?.cost ?? response.headers.get("x-litellm-response-cost");
    // The limit is only a limit when every call says what it cost.
    if (usd === null || usd === undefined) throw new Error(`${model} (answered by ${body.model}) gave no cost.`);
    spent.usd += Number(usd);
    spent.input += body.usage?.prompt_tokens ?? 0;
    spent.output += body.usage?.completion_tokens ?? 0;
    const content = body.choices?.[0]?.message?.content ?? "";
    try {
      const { items } = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
      return new Map(items.map((item) => [Number(item.id), item.text]));
    } catch {
      if (attempt >= 3) throw new Error(`${model} did not answer in the asked format: ${content.slice(0, 200)}`);
      return ask(model, system, payload, attempt + 1);
    }
  };

  return { ask, spent };
};

/**
 * The system prompt's rules for one language.
 * @param about what the texts are, one sentence that ends before "The texts go from English into…"
 * @param format how the texts are written (placeholders, Markdown) and how long they may be
 */
export const rulesFor = ({ locale, glossary, about, format }) => {
  const language = glossary.languages[locale.code] ?? {};
  return [
    `${about} go from English into ${locale.englishName} (${locale.code}).`,
    language.style ??
      `Use the polite form business software uses in ${locale.englishName}. Write natural product copy, not word for word.`,
    `Keep exactly as written, in Latin letters: ${glossary.neverTranslate.join(", ")}. Also keep in English: ${glossary.keepInEnglish.join("; ")}.`,
    language.terms
      ? `Approved terms (inflect them as grammar needs): ${Object.entries(language.terms)
          .map(([en, own]) => `${en} = ${own}`)
          .join("; ")}.`
      : "Pick one term for each of install, click, attribution, campaign, ad set, creative, spend, revenue, event and use it everywhere.",
    ...(language.wrong ?? []).map(
      ({ what, say, never }) =>
        `For ${what} write "${say}", not a word with ${never.replace(/[-?]/g, "").replaceAll("|", " or ")}, which means something else.`
    ),
    ...format
  ].join("\n\n");
};

/** Batches of at most `size` items, and of at most `chars` characters of English. */
const chunk = (list, size, chars) => {
  const out = [];
  let room = 0;
  for (const item of list) {
    if (!out.length || out.at(-1).length >= size || item.en.length > room) {
      out.push([]);
      room = chars;
    }
    out.at(-1).push(item);
    room -= item.en.length;
  }
  return out;
};

const inParallel = async (jobs, limit) => {
  const queue = [...jobs];
  const failures = [];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length && !failures.length)
        await queue
          .shift()()
          .catch((error) => failures.push(error));
    })
  );
  if (failures.length) throw failures[0];
};

/**
 * Translate `items` ({en, where, …}) in batches: one model translates, what `check` refuses is asked
 * for once more, and a second model reads the rest. Neighbours go in the same batch, so hand them
 * over in reading order.
 *
 * @param settled words already translated elsewhere that turn up in a batch, as "English = own"
 * @param check why a translation can't be used, or null: (english, translated) => string | null
 * @param reader who the second reader is, for the prompt
 * @param batch,batchChars how much goes in one call. Every call repeats the rules, so long texts want
 *   many per call; an answer has room for about 16,000 characters of English.
 * @param save called after each batch with the finished [english, translated] pairs
 * @returns how many were done and corrected, what was left in English and why, and the error that stopped it
 */
export const translateItems = async ({
  gateway,
  items,
  rules: base,
  check,
  settled = () => [],
  translator,
  reviewer,
  reader,
  lookFor = "wrong meaning, a term that breaks the list above, wrong grammar or form of address, clumsy word-for-word phrasing, or a label far longer than it needs to be",
  batch: size = 50,
  batchChars = Infinity,
  parallel = 4,
  save
}) => {
  const left = [];
  const spentBefore = gateway.spent.usd;
  let done = 0;
  let corrected = 0;

  const run = async (batch) => {
    const known = settled(batch);
    const rules = known.length
      ? `${base}\n\nAlready on screen elsewhere, use the same words: ${known.join("; ")}.`
      : base;
    const asked = batch.map(({ en, where }, id) => ({ id, en, where }));
    const first = await gateway.ask(
      translator,
      `${rules}\n\nTranslate every item. Answer with one entry per id.`,
      asked
    );
    const bad = asked
      .map((item) => ({ ...item, tried: first.get(item.id), problem: check(item.en, first.get(item.id)) }))
      .filter((item) => item.problem);
    if (bad.length) {
      const second = await gateway.ask(
        translator,
        `${rules}\n\nThese translations were refused for the "problem" given. Translate them again and fix it. Answer with one entry per id.`,
        bad
      );
      for (const item of bad) {
        const problem = check(item.en, second.get(item.id));
        if (problem) {
          first.delete(item.id);
          left.push(`${item.en}: ${problem}`);
        } else first.set(item.id, second.get(item.id));
      }
    }
    const draft = asked
      .filter((item) => first.has(item.id))
      .map((item) => ({ ...item, translation: first.get(item.id) }));
    const fixes =
      draft.length && reviewer
        ? await gateway.ask(
            reviewer,
            `${rules}\n\nYou are the second reader, ${reader}. Check each "translation" against "en": ${lookFor}. Answer ONLY with the ids you would change and the better text. Leave good ones out. An empty list is a fine answer.`,
            draft
          )
        : new Map();
    const finished = draft.map((item) => {
      const fix = fixes.get(item.id);
      const better = fix && fix !== item.translation && !check(item.en, fix);
      if (better) corrected += 1;
      return [item.en, better ? fix : item.translation];
    });
    done += batch.length;
    save(finished);
    console.log(`  ${done}/${items.length}, $${(gateway.spent.usd - spentBefore).toFixed(2)}`);
  };

  let stopped = null;
  await inParallel(
    chunk(items, size, batchChars).map((batch) => () => run(batch)),
    parallel
  ).catch((error) => (stopped = error));
  return { done, corrected, left, stopped };
};
