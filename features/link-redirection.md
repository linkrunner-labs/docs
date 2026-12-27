---
title: "Link redirection"
description: "How Linkrunner routes users to the right destination when they click a campaign link"
---

# Link redirection

<p class="vp-lead">How Linkrunner routes users to the right destination when they click a campaign link</p>

When someone clicks a Linkrunner campaign link, the system detects their device, records the click for attribution, and redirects them to the best destination, whether that's your app, the app store, or your website.

## How it works

<Steps>

<Step title="URL parsing">

Linkrunner extracts the campaign identifier from the link. This can be a `?c=` query parameter or a single path segment (e.g., `get.yourapp.com/AbCdEf`).

</Step>

<Step title="Device detection">

The system reads the user agent to determine the device type (mobile, tablet, or desktop), the operating system (iOS or Android), and whether the click came from an in-app browser like Instagram, Facebook, TikTok, Snapchat, LinkedIn, or Twitter.

</Step>

<Step title="Click recording">

Linkrunner records the click with device info, operating system, browser details, referrer URL, advertising IDs (`gaid` / `idfa`), ad network click IDs, and a unique attribution identifier (`lr_ia_id`) used to match the click to a future install.

</Step>

<Step title="Platform-specific routing">

Based on the device type and browser context, Linkrunner routes the user to the appropriate destination using the fallback chains described below.

</Step>

</Steps>

## Routing by platform

<Tabs>

<Tab title="In-app browser">

Social media apps like Instagram and TikTok open links in their own built-in browser, which blocks normal redirects to the app store or your installed app. Linkrunner handles this by rendering an intermediary page.

### What happens

1. The intermediary page loads and immediately attempts to open your app via a deep link (custom URI scheme).
2. If the app is installed and opens, the page detects this and stops.
3. If the app does not open within the timeout, the page redirects to the App Store (iOS) or Play Store (Android).
4. The user can also tap the **"Get the App"** button to go to the store immediately.

### Timeout behavior

- **iOS**: 2-second timeout in Instagram, Facebook, LinkedIn, and X (Twitter), or 300ms in other browsers, before falling back to the App Store.
- **Android**: 2-second timeout with a visible countdown before falling back to the Play Store.

<Note>

The intermediary page can be customized to match your brand. See [Social media intermediary page](/features/social-media-intermediary-page) for details.

</Note>

This flow also applies when the **"Open in app"** option is enabled on a campaign, regardless of which browser the user is in.

</Tab>

<Tab title="iOS / Android">

On mobile and tablet devices using a regular browser (Safari, Chrome, etc.), Linkrunner redirects through a fallback chain without showing an intermediary page.

### iOS

1. **iOS redirect URL**: A custom redirect URL configured on the campaign
2. **App Store link**: Your app's App Store page (with custom store listing if configured)
3. **Campaign website**: The website URL set on the campaign
4. **Project website**: Your project's default website (with the deep link path appended if a deferred deep link is configured)

### Android

1. **Android redirect URL**: A custom redirect URL configured on the campaign
2. **Play Store link**: Your app's Play Store page (with UTM parameters and custom store listing if configured)
3. **Campaign website**: The website URL set on the campaign
4. **Project website**: Your project's default website (with the deep link path appended if a deferred deep link is configured)

Linkrunner uses the first available URL in the chain. If a platform-specific redirect URL is set on the campaign, it takes priority over the store link.

</Tab>

<Tab title="Desktop">

Desktop visitors are redirected through a different fallback chain since they cannot install a mobile app directly.

1. **Campaign website**: The website URL set on the campaign
2. **Project website**: Your project's default website (with the deep link path appended if a deferred deep link is configured)
3. **Store link**: Falls back to the appropriate store page if no website is configured

To count these visitors in Web Campaigns, turn on **Track app and website with one link** when you create the link. See [Track your app and website with one link](/features/create-trackable-link#track-your-app-and-website-with-one-link).

</Tab>

</Tabs>

## Open in app popup

When **Open in app** is enabled on a campaign and Linkrunner detects that your app is already installed, the redirect page shows a **Continue to your app** prompt that opens the app directly, instead of auto-redirecting to the store.

<img src="/images/link-redirection/continue-popup.png" alt="Continue to app popup shown on the Linkrunner redirect page" width="300" />

On Android, detection uses Chrome's `navigator.getInstalledRelatedApps()`. This only works when your app declares an `asset_statements` link back to your Linkrunner subdomain. Linkrunner already hosts the matching `/.well-known/assetlinks.json` on your subdomain; you add the app→site half in your app. See [Enable install detection in Deep linking setup](/features/deep-linking-setup#enable-install-detection-continue-to-app-popup) for the `asset_statements` snippet.

If the app is not installed, or detection is unavailable, the page falls back to the normal store redirect chain.

## Redirect priority

| Scenario                  | Priority 1           | Priority 2             | Priority 3       | Priority 4      |
| ------------------------- | -------------------- | ---------------------- | ---------------- | --------------- |
| In-app browser            | Deep link into app   | App Store / Play Store | Campaign website | Project website |
| iOS (regular browser)     | iOS redirect URL     | App Store              | Campaign website | Project website |
| Android (regular browser) | Android redirect URL | Play Store             | Campaign website | Project website |
| Desktop                   | Campaign website     | Project website        | Store link       | None            |

## Troubleshooting

**Store redirect not working?** Verify that your App Store and Play Store links are configured correctly in [project settings](https://dashboard.linkrunner.io/settings). The Play Store link must include `google.com` in the URL.

**Deep link not opening the app?** Ensure your app has a custom URI scheme configured and that the Linkrunner SDK is initialized. See [Deep linking setup](/features/deep-linking-setup) for configuration steps.

**Blank intermediary page?** This usually means the app link or store link failed to load. Check that your custom URI scheme and store links are set correctly in project settings.

**Attribution not matching?** Make sure the Linkrunner SDK is initialized before calling `getAttributionData()`. The app must be installed through the campaign link. Direct store installs cannot be attributed.

**Desktop users seeing the store instead of your website?** Add a website URL to your campaign or project settings. Without a website configured, Linkrunner falls back to the store link on all platforms.

---

<CardGroup :cols="2">

<Card title="Social media intermediary page" icon="mobile-screen" href="/features/social-media-intermediary-page">

Customize the intermediary page for in-app browsers

</Card>

<Card title="Deep linking setup" icon="link" href="/features/deep-linking-setup">

Configure deep links to open specific screens in your app

</Card>

<Card title="Deferred deep linking" icon="link-simple" href="/features/deferred-deep-linking">

Route users to content after they install your app

</Card>

<Card title="Custom store listings" icon="store" href="/features/custom-store-listing">

Show tailored store pages for different campaigns

</Card>

</CardGroup>

For any help please reach out to <support@linkrunner.io>
