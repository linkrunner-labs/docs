import { defineComponent, h, toRaw } from "vue";
import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./tokens.css";
import "./relay.css";
import "./chrome-icons.css";
import Layout from "./Layout.vue";
import { splitLocale } from "../i18n/locales";
import { loadLanguage, translatorFor } from "../i18n/ui";
import { localeTheme } from "./locale";
import { buildRelaySidebar } from "./sidebar";

// Mintlify-style content components shared with the classic theme. Their
// styles live in each theme's CSS; the markup is the same. Two exceptions:
// callouts use Relay's icons and labels, and the Accordion adds the
// description line and linkable entries.
import RelayCallout from "./components/RelayCallout.vue";
import Card from "../theme/components/Card.vue";
import CardGroup from "../theme/components/CardGroup.vue";
import Steps from "../theme/components/Steps.vue";
import Step from "../theme/components/Step.vue";
import Tabs from "../theme/components/Tabs.vue";
import Tab from "../theme/components/Tab.vue";
import AccordionGroup from "../theme/components/AccordionGroup.vue";
import Frame from "../theme/components/Frame.vue";
import Icon from "./components/RelayIcon.vue";
import Accordion from "./components/RelayAccordion.vue";

// Relay-only page sections used by relay-pages/.
import OverviewHero from "./components/OverviewHero.vue";
import GuideCards from "./components/GuideCards.vue";
import LinkGrid from "./components/LinkGrid.vue";
import HelpBox from "./components/HelpBox.vue";
import SectionLabel from "./components/SectionLabel.vue";
import BeforeYouStart from "./components/BeforeYouStart.vue";
import TranslationNote from "./components/TranslationNote.vue";

const callout = (type: "note" | "tip" | "warning" | "info") =>
  defineComponent({ setup: (_, { slots }) => () => h(RelayCallout, { type }, slots) });

const components = {
  Note: callout("note"),
  Tip: callout("tip"),
  Warning: callout("warning"),
  Info: callout("info"),
  Card,
  CardGroup,
  Steps,
  Step,
  Tabs,
  Tab,
  Accordion,
  AccordionGroup,
  Frame,
  Icon,
  OverviewHero,
  GuideCards,
  LinkGrid,
  HelpBox,
  SectionLabel,
  BeforeYouStart,
  TranslationNote,
};

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router, siteData }) {
    // Runs before the first render (client and SSR build). Dev serves site
    // data as a readonly proxy, so write through toRaw or the sidebar is
    // silently dropped and `dev:relay` renders every page without one.
    toRaw(siteData.value).themeConfig.sidebar = buildRelaySidebar();
    // The words of another language load with its first page, before that page renders. If the file
    // does not come (a bad connection, an old tab after a release), the page shows English words and
    // the next page tries again.
    const before = router.onBeforePageLoad;
    let latest = 0;
    router.onBeforePageLoad = async (to) => {
      const own = ++latest;
      const code = splitLocale(new URL(to, "http://a.com").pathname)?.locale.code;
      if (code) {
        const locale = toRaw(siteData.value).locales[code];
        const isNew = await loadLanguage(code).catch(() => true);
        // The reader went on to another page meanwhile: drop this one.
        if (own !== latest) return false;
        if (isNew || !locale.themeConfig) locale.themeConfig = localeTheme(code);
      }
      return before?.(to);
    };
    // For the tabs shared with the classic theme, which has one language.
    app.provide("lr-translate", (text: string) =>
      translatorFor(splitLocale(router.route.data.relativePath)?.locale.code)(text),
    );
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component);
    }
  },
} satisfies Theme;
