/** Words VitePress itself puts on a page, in English. theme-relay/locale.ts translates them. */
export const RELAY_LABELS = {
  outline: "On this page",
  docFooter: { prev: "Previous", next: "Next" },
  returnToTopLabel: "Back to top",
  sidebarMenuLabel: "Menu",
  darkModeSwitchLabel: "Appearance",
  darkModeSwitchTitle: "Switch to dark theme",
  lightModeSwitchTitle: "Switch to light theme",
  skipToContentLabel: "Skip to content",
  lastUpdated: "Last updated",
  notFound: {
    title: "PAGE NOT FOUND",
    quote: "But if you don't change your direction, and if you keep looking, you may end up where you are heading.",
    linkLabel: "go to home",
    linkText: "Take me home",
  },
  search: {
    button: { buttonText: "Search documentation", buttonAriaLabel: "Search documentation" },
    modal: {
      displayDetails: "Show details",
      resetButtonTitle: "Clear search",
      backButtonTitle: "Close search",
      noResultsText: "No results for",
      footer: { selectText: "to open", navigateText: "to move", closeText: "to close" },
    },
  },
};

/** Added while a page is built (config.ts). */
export const BUILD_LABELS = { permalink: "Permalink to", copyCode: "Copy Code" };
