import { describe, expect, test } from "bun:test";
import { splitLocale } from "../../.vitepress/i18n/locales";
import { labelFor, mismatch, relabel } from "../../.vitepress/i18n/mismatch";
import { coverageOf, localizeLink, shareOf } from "../../.vitepress/i18n/pages";
import { parsePage, renderPage, textsOf } from "../../.vitepress/i18n/segments";

const PAGE = `---
title: Send events
description: Track what users do.
next:
  text: Payments
  link: /sdk/pay
---

# Send events

Call \`trackEvent\` after [init](/sdk/flutter#init),
or read the [guide](https://example.com/a).

<Note>

- First **Save** it
- Then test

</Note>

\`\`\`js
// Call it once
track("Sign up", "[label](/not/a/link)");
\`\`\`

| Field | What it is |
| --- | --- |
| \`id\` | The user |

<Step title="Open &quot;Settings&quot;">

![The page](/images/a.png)

</Step>
`;
const page = parsePage(PAGE);
const german: Record<string, string> = {
  "Send events": "Events senden",
  Payments: "Zahlungen",
  "Call `trackEvent` after [init](1), or read the [guide](2).": "Lesen Sie den [Leitfaden](2) oder rufen Sie `trackEvent` nach [init](1) auf.",
  "| Field | What it is |": "| Feld | Bedeutung |",
  'Open "Settings"': "„Einstellungen“ öffnen",
};
const routes = new Set(["/sdk/flutter", "/sdk/pay"]);
const render = (catalog: Record<string, string>) =>
  renderPage(page, (text) => catalog[text], (target) => localizeLink(target, "de", routes));

describe("a page", () => {
  test("without translations is the English page with its links in the language", () => {
    const body = (text: string) => text.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/\s+/g, " ");
    expect(body(render({})).replaceAll("/de/", "/")).toBe(body(PAGE));
  });

  test("swaps its texts and nothing else", () => {
    const out = render(german);
    expect(out).toContain("title: Events senden");
    expect(out).toContain("# Events senden");
    expect(out).toContain("text: Zahlungen\n  link: /de/sdk/pay");
    expect(out).toContain(
      "Lesen Sie den [Leitfaden](https://example.com/a) oder rufen Sie `trackEvent` nach [init](/de/sdk/flutter#init) auf.",
    );
    expect(out).toContain('// Call it once\ntrack("Sign up", "[label](/not/a/link)");');
    expect(out).toContain('<Step title="„Einstellungen“ öffnen">');
    expect(out).toContain("![The page](/images/a.png)");
  });

  test("shows a changed paragraph in English, never the old translation", () => {
    const changed = parsePage(PAGE.replace("Then test", "Then test on a real device"));
    const out = renderPage(changed, (text) => ({ ...german, "Then test": "Dann testen" })[text], (target) => target);
    expect(out).toContain("- Then test on a real device");
    expect(out).not.toContain("Dann testen");
  });

  test("a moved link needs no new translation", () => {
    const moved = parsePage(PAGE.replace("/sdk/flutter#init", "/sdk/pay#start"));
    expect(textsOf(moved).map(({ text }) => text)).toEqual(textsOf(page).map(({ text }) => text));
  });

  test("knows how much of it is translated", () => {
    const every = Object.fromEntries(textsOf(page).map(({ text }) => [text, text]));
    expect(coverageOf(shareOf(page, every))).toBe("full");
    expect(coverageOf(shareOf(page, { ...every, "Send events": "" }))).toBe("partial");
    expect(coverageOf(shareOf(page, {}))).toBe("none");
  });
});

describe("Markdown shapes", () => {
  const keys = (source: string) => textsOf(parsePage(source)).map(({ text }) => text);
  const same = (source: string) => renderPage(parsePage(source), () => undefined, (target) => target).replace(/^---\n[\s\S]*?---\n/, "");

  test("headings over two lines, rules and hard breaks stay as they are", () => {
    const source = "New section\n---\n\nOne line\\\nnext line  \nlast line\n\n* * *\n\nEnd\n";
    expect(keys(source)).toEqual(["New section", "One line", "next line", "last line", "End"]);
    expect(same(source)).toBe(source);
  });

  test("attributes are escaped once", () => {
    const source = '<Step title="A &lt; B &amp; C &quot;D&quot;">\n';
    expect(keys(source)).toEqual(['A < B & C "D"']);
    expect(same(source)).toBe(source);
  });
});

describe("addresses", () => {
  test("splitLocale", () => {
    expect(splitLocale("de/sdk/flutter.md")).toMatchObject({ locale: { code: "de" }, path: "sdk/flutter.md" });
    expect(splitLocale("/de")).toMatchObject({ path: "/" });
    expect(splitLocale("sdk/flutter.md")).toBeUndefined();
    expect(splitLocale("/demo")).toBeUndefined();
  });

  test("localizeLink leaves files, other sites and unknown pages alone", () => {
    const link = (target: string) => localizeLink(target, "de", routes);
    expect(link("/sdk/flutter/?a=1#b")).toBe("/de/sdk/flutter?a=1#b");
    for (const same of ["/images/a.png", "https://linkrunner.io/sdk/flutter", "//x.io/sdk/flutter", "#init", "/gone"])
      expect(link(same)).toBe(same);
  });
});

describe("a translation is refused when it lost", () => {
  const labels = { Settings: "Einstellungen", Save: "Speichern" };
  const refused = (english: string, translated: string) => mismatch(english, translated, { labels, neverTranslate: ["Linkrunner"] });

  test("nothing: it fits", () => {
    expect(refused("Wait 1,000 ms for `init` in [Linkrunner](1).", "Warten Sie in [Linkrunner](1) 1.000 ms auf `init`.")).toBeNull();
    expect(refused("Between 1 and 1000, up to ₹5,00,000 or 1.5%.", "Zwischen 1 und 1.000, bis zu 500.000 ₹ oder 1,5 %.")).toBeNull();
    expect(refused("Changed on 2026-09-01.", "Geändert am 1. September 2026.")).toBeNull();
    expect(refused("Open **Settings → Save**.", "Öffnen Sie **Einstellungen → Speichern** (Settings → Save).")).toBeNull();
  });

  test.each([
    ["Call `init` once.", "Rufen Sie `Init` einmal auf.", "code"],
    ["See [the guide](1).", "Siehe Leitfaden.", "links"],
    ["Keep 30 days.", "20 Tage aufbewahren.", "number 30"],
    ["| a1 | b |", "| a1 b |", "cells"],
    ["Open **Settings**.", "Öffnen Sie **Einstellungen**.", "button"],
    ["Linkrunner sends it.", "Wir senden es.", "Linkrunner"],
    ["Line<br>break", "Zeilenumbruch", "tags"],
    ["May start", "1. Mai", "number 1"],
    ["Version v1.2.3", "Version v12.3", "number 1.2.3"],
    ["Wait 1.5 s", "15 s warten", "number 1.5"],
    ["See the guide.", "Siehe [Leitfaden](https://x.io).", "link of its own"],
    ["In {time}.", "Gleich.", "values"],
    ["A list", "- Eine Liste", "starts"],
  ])("%s", (english, translated, reason) => {
    expect(refused(english, translated)).toContain(reason);
  });

  test("a button the dashboard renamed since", () => {
    expect(refused("Click **Save**.", "Klicken Sie auf **Sichern** (Save).")).toBe('the button "Save" is called Speichern, not Sichern');
    expect(refused("Click **Save**.", "Klicken Sie auf **Speichern** (Save).")).toBeNull();
  });

  test("a renamed part of a path, next to a part that has no label", () => {
    expect(refused("Open **Settings → Meta**.", "Öffnen Sie **Optionen → Meta** (Settings → Meta).")).toContain("Einstellungen, not Optionen");
    expect(refused("Open **Settings → Meta**.", "Öffnen Sie **Einstellungen → Meta** (Settings → Meta).")).toBeNull();
    expect(refused("Open **Settings → Meta**.", "Öffnen Sie **Settings → Meta**.")).toBeNull();
  });

  test("S2S is a word, not the number 2", () => {
    expect(refused("Open **S2S**.", "Öffnen Sie **S2S-Zugang** (S2S).")).toBeNull();
  });

  test("an older text may have the German name without the English one", () => {
    expect(mismatch("Open **Settings**.", "Öffnen Sie **Einstellungen**.", { labels, settled: true })).toBeNull();
    expect(mismatch("Open **Settings**.", "Öffnen Sie **Optionen**.", { labels, settled: true })).toContain("button");
    // The word alone in the sentence is not the button.
    expect(mismatch("Open **Settings**.", "Öffnen Sie **Optionen** für Einstellungen.", { labels, settled: true })).toContain("button");
  });

  test("a path of labels needs all of them", () => {
    expect(labelFor("Settings → Save", labels)).toBe("Einstellungen → Speichern");
    expect(labelFor("Settings → Other", labels)).toBeUndefined();
  });
});

test("new and renamed dashboard labels reach the translations", () => {
  const before = { Settings: "Optionen", Save: "Speichern" };
  const now = { Settings: "Einstellungen", Save: "Speichern", "Test mode": "Testmodus" };
  const put = (english: string, translated: string) => relabel(english, translated, now, before);
  expect(put("Open **Settings**.", "Öffnen Sie **Optionen** (Settings).")).toBe("Öffnen Sie **Einstellungen** (Settings).");
  expect(put("Open [Settings → Test mode](1).", "Öffnen Sie [Settings → Test mode](1).")).toBe("Öffnen Sie [Einstellungen → Testmodus](1) (Settings → Test mode).");
  expect(put("Turn on **Test mode**.", "Aktivieren Sie **Testmodus** (Test mode).")).toBe("Aktivieren Sie **Testmodus** (Test mode).");
  expect(put("In Meta, turn on **Test mode**.", "Aktivieren Sie in Meta **Test mode**.")).toBe("Aktivieren Sie in Meta **Test mode**.");
  expect(relabel("Click **Create**.", "Klicken Sie auf **Create**.", { Create: "Erstellen" }, {}, "ad-networks/meta-ads.md")).toBe("Klicken Sie auf **Create**.");
  expect(relabel("Click **Create**.", "Klicken Sie auf **Create**.", { Create: "Erstellen" }, {}, "features/reports.md")).toBe("Klicken Sie auf **Erstellen** (Create).");
  expect(relabel("Click **Create**.", "Klicken Sie auf **Create**.", { Create: "Erstellen" }, {}, "sdk/android.md")).toBe("Klicken Sie auf **Create**.");
  expect(relabel("Open **Ads Manager** and click **Create**.", "Klicken Sie im **Ads Manager** auf **Create**.", { Create: "Erstellen" }, {}, "features/a.md")).toContain("**Create**");
  // Two words are no proof that a button is ours, on a page about another product.
  const accounts = { "Ad accounts": "Werbekonten", Settings: "Einstellungen" };
  const meta = (english: string, translated: string) => relabel(english, translated, accounts, {}, "ad-networks/meta-support-access.md");
  expect(meta("Select **Ad accounts**.", "Wählen Sie **Ad accounts** aus.")).toBe("Wählen Sie **Ad accounts** aus.");
  expect(meta("Open **Settings → Ad accounts**.", "Öffnen Sie **Settings → Ad accounts**.")).toContain("**Einstellungen → Werbekonten**");
  // Namecheap's button: neither the sentence nor the name says so, only the page does.
  for (const page of ["features/subdomain-setup.md", "features/remarketing-audiences.md"])
    expect(relabel("Click **Manage**.", "Klicken Sie auf **Manage**.", { Manage: "Verwalten" }, {}, page)).toBe("Klicken Sie auf **Manage**.");
  // Shopify's own button, left in English on purpose.
  expect(put("In Shopify, click **Save**.", "Klicken Sie in Shopify auf **Save**.")).toBe("Klicken Sie in Shopify auf **Save**.");
});

test("a reinstall is not a new install", () => {
  const wrong = [{ what: "a reinstall", english: "\\bre-?install", unless: "\\bnew\\b", never: "Neu-?install", say: "erneute Installation" }];
  expect(mismatch("Reinstall date", "Neuinstallationsdatum", { wrong })).toContain("wrong word");
  expect(mismatch("Reinstall date", "Datum der erneuten Installation", { wrong })).toBeNull();
});
