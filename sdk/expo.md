---
title: "Expo SDK"
description: "Linkrunner MMP SDK for Expo: install attribution, deferred deep linking, in-app events and revenue tracking."
---

# Expo SDK

<p class="vp-lead">Linkrunner MMP SDK for Expo: install attribution, deferred deep linking, in-app events and revenue tracking.</p>

<Note>

**Prefer to let your AI coding agent do this?** Install the Linkrunner skill and Claude Code, Cursor, GitHub Copilot, or Windsurf will wire up the SDK and deep links for you:

```bash
npx @linkrunner/skills add expo
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

This guide will help you install, configure, and use the Linkrunner SDK in your Expo application.

<Warning>

**Deprecated:** `capturePayment` and `removePayment` are deprecated. Track payments with `trackEvent` and payment keys (`amount`, `paymentId`, `currency`, `userId`); see [Track payments](/sdk/track-payments) and [Migrate to trackEvent](/sdk/migrate-to-track-event).

</Warning>

<Info>

**Migrating from an older version?** For instructions on upgrading from 1.x.x/2.x.x to version 3.x.x, see the
[Migration Guide](#migration-guide) below.

</Info>

## Requirements

-   Expo SDK 52.0 or higher
-   Node.js 18.0 or higher
-   React Native 0.70 or higher
-   `rn-linkrunner` 4.0.0 or higher when you use `expo-linkrunner` 4.0.0 or higher. `expo-linkrunner` 4.3.2 needs `rn-linkrunner` 4.3.2 or higher (its peer dependency)

## Installation

### Step 1: Install Both Packages

Install both the React Native and Expo packages:

```bash
npx expo install expo-linkrunner@4.3.2 rn-linkrunner@4.3.2
```

### Step 2: Add Plugin to app.json

**Important**: You must add the expo-linkrunner plugin to your `app.json` plugins array:

```json
{
    "expo": {
        "plugins": [
            [
                "expo-linkrunner",
                {
                    "userTrackingPermission": "This identifier will be used to deliver personalized ads."
                }
            ]
        ]
    }
}
```

The plugin also takes a `debug` option. It only prints the plugin's own logs during prebuild and does not turn on SDK debug mode, which is the `debug` argument of `init`.

## What the `expo-linkrunner` Plugin Does

When you add `expo-linkrunner` to your `app.json` plugins and run the Expo prebuild step, the config plugin automatically makes the following changes to your iOS project:

- **Adds `NSUserTrackingUsageDescription`** in your iOS `Info.plist` if not already present (skipped when `disableIdfa` or `privacyMode` is set).
- **Adds the SKAdNetwork postback keys** `NSAdvertisingAttributionReportEndpoint` and `AttributionCopyEndpoint` (both set to `https://linkrunner-skan.com`) in your iOS `Info.plist` if not already present (skipped when `privacyMode` is set), so Apple sends SKAN postback copies to Linkrunner.

These changes are required for IDFA (Identifier for Advertisers) tracking, Apple's App Tracking Transparency (ATT) compliance, and SKAN attribution. For complete SKAdNetwork integration details, see the [SKAdNetwork Integration Guide](/features/skadnetwork-integration).

### Step 3: Prebuild Your Project

The `expo-linkrunner` package is a config plugin that automatically configures your Expo project for Linkrunner SDK integration. Once you've completed the installation and configuration steps above:

- **For EAS Build**: If your `android` and `ios` folders are in `.gitignore` (recommended), EAS Build will automatically run the prebuild step during the build process. No manual action required.

- **For local development or custom development clients**:
  ```bash
  npx expo prebuild
  ```

From `rn-linkrunner` 4.3.2, the iOS SDK is bundled inside the package, so the iOS build doesn't download LinkrunnerKit from CocoaPods. Don't add `LinkrunnerKit` to `extraPods` or your `Podfile`.

### Step 4: Android Backup Configuration

For Android apps, the SDK provides backup rules to exclude Shared Preferences data from backup. This prevents the retention of the Linkrunner install ID during reinstallation, ensuring accurate detection of new installs and re-installs.

For detailed backup configuration instructions, please refer to the [Android SDK Backup Configuration](/sdk/android#backup-configuration).

### Google Integrated Conversion Measurement (Optional)

Integrated Conversion Measurement (ICM) recovers Google Ads installs on iOS that Google cannot attribute because there is no click identifier and no IDFA to match on. Google's On-Device Measurement (ODM) SDK turns the click context into an encrypted signal that never leaves the device, and Linkrunner sends it with the install. See [Google ICM](/features/google-icm) for how it works.

Set this up if you run Google campaigns that drive installs of your iOS app, including App, Search, and Performance Max campaigns. Requires `rn-linkrunner` 3.1.0 or later.

<Note>

Google keeps ODM inactive for users in the European Economic Area, the United Kingdom, and Switzerland, so ICM recovers nothing for that traffic. Elsewhere, Google reports improved coverage for iOS 14+ users.

</Note>

<Note>

ICM also needs an **iOS link ID** configured in your Google Ads integration. Google has nowhere to send the conversion without one. See [Prerequisites](/features/google-icm#prerequisites).

</Note>

<Steps>

<Step title="Add Google's On-Device Measurement SDK to the iOS build">

<Note>

Already using the Firebase iOS SDK 11.14.0 or later? The `FirebaseAnalytics` pod brings this SDK in for you. Skip this step.

</Note>

`rn-linkrunner` does not bundle this SDK, so apps that skip ICM carry none of its weight. Expo generates the `Podfile`, so add the pod through `expo-build-properties`:

```bash
npx expo install expo-build-properties
```

```json
{
    "expo": {
        "plugins": [
            [
                "expo-build-properties",
                {
                    "ios": {
                        "extraPods": [{ "name": "GoogleAdsOnDeviceConversion" }]
                    }
                }
            ]
        ]
    }
}
```

CocoaPods adds the `-ObjC` and `-lc++` linker flags for you, so there are no Xcode Build Settings to change.

<Note>

If you manage `ios/` yourself instead of generating it, add `pod 'GoogleAdsOnDeviceConversion'` to `ios/Podfile` and run `pod install`.

</Note>

</Step>

<Step title="Rebuild your development client">

```bash
npx expo prebuild --clean
```

ICM needs native code, so it does not work in Expo Go. Build a development client or run an EAS build.

</Step>

<Step title="Report consent">

Set the values with `setConsent` before you call `init`:

```javascript
import linkrunner from "rn-linkrunner";

linkrunner.setConsent({
    isEEA: "granted",
    hasConsentForDataUsage: "granted",
    hasConsentForAdsPersonalization: "denied",
});

await linkrunner.init("YOUR_PROJECT_TOKEN");
```

See [Google Integrated Conversion Measurement](/sdk/react-native#google-integrated-conversion-measurement-optional) in the React Native guide for what each signal means and how to verify the setup. **For users outside the EEA, the UK, and Switzerland, report `isEEA` as denied and leave the other two unset.** See [Send Consent](/features/send-consent).

</Step>

</Steps>

## Meta Anonymous ID

If your app also has the Meta (Facebook) SDK, update to `expo-linkrunner` 4.2.0. Linkrunner reads the Meta SDK's anonymous ID automatically and sends it with your events, and the Linkrunner backend passes it to Meta as `anon_id`. Meta then matches those events to the same device it already knows from its own SDK. There is no code for you to write.

No set-up order is required. Linkrunner and the Meta SDK can start in either order, and if the Meta SDK only starts later, for example after a consent prompt, the ID is picked up on the next event. In apps without the Meta SDK nothing is read and nothing extra is sent.

<Note>

Finish the setup by removing your own Meta `logEvent` calls for the events you already send through Linkrunner, so each event reaches Meta from one source instead of two.

</Note>

**For a privacy review:** Linkrunner reads a single value, the Meta SDK's anonymous app ID. The Meta SDK creates it on the device, it is scoped to your app, and Linkrunner sends it only to Meta. Linkrunner creates no ID of its own and never writes to the Meta SDK's storage. Supported on Android and iOS.

### Turning it off

Expo apps do not edit the native files by hand, so the config plugin takes an option. Set `collectMetaAnonymousId` to `false` in `app.json` and the plugin writes both opt-out flags for you during prebuild:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-linkrunner",
        {
          "collectMetaAnonymousId": false
        }
      ]
    ]
  }
}
```

With the flag set, the SDK makes no lookup and sends no `meta_anonymous_id`.

## SDK Usage

<Note>

The `expo-linkrunner` plugin handles the native configuration automatically. It exports only the config plugin, not the SDK methods: import `linkrunner` from `rn-linkrunner`, never from `expo-linkrunner`. That is why you'll use the React Native documentation for implementation details.

</Note>

Since `expo-linkrunner` is a config plugin that prepares your project, the actual SDK usage is identical to React Native. Please refer to the [React Native SDK Guide](/sdk/react-native) for:

- Initializing the SDK
- User registration
- Handling deep links with `handleDeeplink`
- Getting attribution data
- Setting user data
- Tracking custom events
- Revenue tracking
- Ecommerce Events
- Enhanced privacy controls

### Initialize and Handle Deep Links

Call `init` once when the app starts, then read deferred deep links and pass direct opens to `handleDeeplink`. Pass `debug` as `false`: registering your device in [SDK Console](https://dashboard.linkrunner.io/dashboard/sdk-console/register-test-device) is enough for testing. Set it to `true` only if GAID collection is turned off on Android or the ATT prompt is turned off on iOS, and remove it before production. See [Verify your setup](/quickstart#verify-your-setup).

```javascript
import { useEffect } from "react";
import { Linking } from "react-native";
import linkrunner from "rn-linkrunner";

// navigate() stands for your app's router
const routeLink = async (url) => {
    const result = await linkrunner.handleDeeplink(url);
    if (result?.deeplink) {
        navigate(result.deeplink);
    }
};

export default function App() {
    useEffect(() => {
        let subscription;

        const start = async () => {
            await linkrunner.init(
                "YOUR_PROJECT_TOKEN",
                undefined, // secretKey (optional)
                undefined, // keyId (optional)
                false, // disableIdfa
                false // debug: keep false; see /quickstart#verify-your-setup
            );

            // Deferred deep link: first open after install from a Linkrunner link
            const attribution = await linkrunner.getAttributionData();
            if (attribution?.deeplink) {
                navigate(attribution.deeplink);
            }

            // Direct open, cold start: the link that launched the app
            const initialUrl = await Linking.getInitialURL();
            if (initialUrl) {
                await routeLink(initialUrl);
            }

            // Direct open while the app is running
            subscription = Linking.addEventListener("url", ({ url }) => routeLink(url));
        };
        start();

        return () => subscription?.remove();
    }, []);

    // ...your app content
}
```

#### Deferred Deep Linking

A deferred deep link is the link a user clicked before installing, delivered on the first open after install. Read it with `getAttributionData` after `init` resolves, and route on its `deeplink` field when it is present. The same result also carries `campaignData`. If `deeplink` is empty on the first open, the install may be organic, or its attribution may not be processed yet. Calling `getAttributionData` again later in the session can return the attributed result. See [Deferred Deep Linking](/sdk/react-native#deferred-deep-linking).

#### Direct Opens with `handleDeeplink`

`handleDeeplink` is for links that open an app that is already installed (direct opens and re-engagement), not for deferred deep links. It returns nothing before `init` or for an empty URL. Otherwise it resolves to `deeplink` (the URL to route to: the resolved destination for a Linkrunner link, or the original URL if the call fails), `isLinkrunner` (whether the URL is a Linkrunner link), and `processing` (`true` while Linkrunner records the re-engagement in the background; the `deeplink` is already final, so there is nothing to wait for). See [Handle Deeplink](/sdk/react-native#handle-deeplink).

<Note>

`capturePayment` and `removePayment` are deprecated in `rn-linkrunner` 4.0.0. They still work and show a deprecation warning, and they will be removed in a future major version. With `expo-linkrunner` 4.0.0, send a payment as an in-app event: call `trackEvent` with the old payment type as the event name, and put `amount`, `paymentId`, `currency`, and `userId` in the event data. Keep the old type spelling exactly, such as `FIRST_PAYMENT`, so your existing mappings keep working. Any other name needs a new mapping in the dashboard. See [Migrate payments to in-app events](/sdk/migrate-to-track-event). For status, examples, and how payments reach ad networks, see [Track payments](/sdk/track-payments).

</Note>

### Tracking Payments

Expo apps call `trackEvent` from `rn-linkrunner`. When the event data has `amount`, `paymentId`, and `currency`, the event is a payment. For the full key table and status values, see [Tracking Payments](/sdk/react-native#tracking-payments) in the React Native guide.

```javascript
import linkrunner, { PaymentStatus } from "rn-linkrunner";

const trackPurchase = async () => {
  try {
    await linkrunner.trackEvent(
      "purchase", // Payment name, stored as the payment type in reports and mappings
      {
        amount: 1499,                            // Required for a payment: total the user paid, a finite number >= 0
        paymentId: "order_123",                  // Required for a payment: your order or transaction ID, used to deduplicate
        currency: "INR",                         // Required for a payment: 3-letter ISO 4217 code
        userId: "user_123",                      // Required for a payment: your user ID. "" uses the user saved by signup or setUserData
        status: PaymentStatus.PAYMENT_COMPLETED, // Optional: PAYMENT_INITIATED, PAYMENT_COMPLETED (default), PAYMENT_FAILED, or PAYMENT_CANCELLED
        // Optional: any other keys stay as event data. Meta and Google read these product fields
        content_ids: ["sku_1", "sku_2"],
        contents: [
          { id: "sku_1", quantity: 1, item_price: 999 },
          { id: "sku_2", quantity: 1, item_price: 500 },
        ],
        content_type: "product",
        num_items: 2,
        order_id: "order_123",
      },
    );
  } catch (error) {
    // On Android an invalid payment throws here, and nothing is sent
    console.error("Error tracking payment:", error);
  }
};
```

Only `PAYMENT_COMPLETED` counts as revenue and is sent to ad networks. Plain strings such as `"PAYMENT_COMPLETED"` also work for `status`.

### Event parameters

Put details that change from one event to the next, such as a plan or a product category, in the event's parameters instead of creating one event per variant. Track `purchase` with a `plan` parameter, not `purchase_gold` and `purchase_silver`:

```javascript
import linkrunner from "rn-linkrunner";

await linkrunner.trackEvent("purchase", {
    plan: "gold",
    billing_period: "yearly",
    is_trial: false,
});
```

You can then filter and break down the event by each parameter in the dashboard. See [Event parameters](/features/event-parameters) for value types, limits, and reserved keys.

## Privacy mode

Use privacy mode for apps directed at children. It stops the native SDKs from collecting any device-level identifier, such as the advertising IDs, Android ID and IDFV, and the SDK never shows the ATT prompt. Only the SDK's install instance ID identifies the install. It needs native Android SDK 5.1.0 and iOS SDK 5.1.0. Use `expo-linkrunner` 4.1.0 and `rn-linkrunner` 4.1.0 or later.

Turn it on in two places.

First, set `privacyMode` in the plugin options in `app.json`, then run the prebuild step again:

```json
{
    "expo": {
        "plugins": [
            [
                "expo-linkrunner",
                {
                    "privacyMode": true
                }
            ]
        ]
    }
}
```

With `privacyMode: true`, the plugin does not add `NSUserTrackingUsageDescription` or the SKAdNetwork keys on iOS, and it removes the `com.google.android.gms.permission.AD_ID` permission on Android.

Then pass `true` as the sixth argument of `init` at runtime, after `debug`. See [Privacy mode](/sdk/react-native#privacy-mode) in the React Native guide:

```javascript
await linkrunner.init(
    "YOUR_PROJECT_TOKEN",
    undefined, // secretKey
    undefined, // keyId
    false, // disableIdfa
    false, // debug
    true // privacyMode
);
```

The plugin option only changes your native project files. The `init` argument is what stops the collection.

For everything privacy mode removes, what is still sent, and how it changes your store privacy answers, see [Privacy mode](/sdk/data-collection#privacy-mode).

## Privacy manifest (iOS)

Included with `rn-linkrunner` 4.3.2 and later. Run prebuild again after upgrading. See [Privacy manifest](/sdk/data-collection#privacy-manifest).

## Preload attribution

For apps that ship preloaded on Android phones. Call `setPreinstallAttribution` before `init` in the build you give one preload partner, never in your Google Play build. The partner is required, the campaign and site ID are optional. The SDK also reads preload markers that a phone maker sets on the device by itself, with no code. Requires `expo-linkrunner` 4.4.0 with `rn-linkrunner` 4.4.0 or later. Run the prebuild step again after upgrading. Android only. On iOS the call does nothing.

```javascript
import linkrunner from "rn-linkrunner";

linkrunner.setPreinstallAttribution("xiaomi", "diwali_2026", "redmi_note_15");
await linkrunner.init("YOUR_PROJECT_TOKEN");
```

The last two arguments are optional. For the markers, how they are credited and how to turn it on for your project, see [Preload attribution](/affiliate-partners/preload-attribution).

## Function Placement Guide

Expo uses the `rn-linkrunner` runtime. The function links below open the implementation details in the React Native guide.

| Function | Requirement | Where to Place | When to Call |
| --- | --- | --- | --- |
| [`linkrunner.init`](/sdk/react-native#initialization-required) | Required | `App.tsx` within `useEffect` | Once when app starts |
| [`linkrunner.signup`](/sdk/react-native#user-identification-required) | Required | Identification flow (sign-up or login) | Once per user on each install, the first time the user is identified on that install |
| [`linkrunner.setCustomerUserId`](/sdk/react-native#setting-the-customer-user-id) | Optional | After `init`, when your user ID is known before or without `signup` | When the user ID is known, for example a different user logging in on the same install |
| [`linkrunner.handleDeeplink`](/sdk/react-native#handle-deeplink) | Required | Deep link entry points | When an installed app is opened via a deep link (cold start and while running) |
| [`linkrunner.getAttributionData`](/sdk/react-native#getting-attribution-data) | Optional | After `init` resolves | On first open for [deferred deep links](#deferred-deep-linking), and whenever attribution data is needed |
| [`linkrunner.setAdditionalData`](/sdk/react-native#setting-clevertap-id) | Optional | Integration code | When third-party integration IDs are available |
| [`linkrunner.setUserData`](/sdk/react-native#setting-user-data) | Optional | App start, authentication or profile update logic | Right after `init` with your analytics IDs, and when user details become available |
| [`linkrunner.trackEvent`](/sdk/react-native#tracking-custom-events) | Optional | Throughout app, including ecommerce flows | When specific user actions occur, including AddToCart or ViewContent events |
| [`linkrunner.trackEvent` with payment keys](/sdk/react-native#tracking-payments) | Optional | Payment processing, including ecommerce purchases | When user makes a payment, including Purchase events with ecommerce data |
| [`linkrunner.setPushToken`](/sdk/react-native#uninstall-tracking) | Optional | Push notification setup | When FCM/APNs token is available |
| [`linkrunner.setConsent`](/sdk/react-native#google-integrated-conversion-measurement-optional) | Optional | App initialization or consent flow | Before `init`, and again when consent changes |
| [`linkrunner.enablePIIHashing`](/sdk/react-native#enhanced-privacy-controls) | Optional | Privacy configuration | When enabling PII hashing |
| [`linkrunner.enableTCFConsentCollection`](/sdk/react-native#tcf-consent-collection) | Optional | iOS consent configuration | On every launch before `init`, if you opt into TCF consent collection |
| [`linkrunner.getPackageVersion`](/sdk/react-native#sdk-package-version) | Optional | Diagnostics | When you need the installed SDK package version |

## Migration Guide

If you are using expo-linkrunner with v1.x.x or v2.x.x then moving forward you'll need to migrate to a v3.x.x.

### Architecture Changes

Starting with version 3.0.0, the Expo SDK has been redesigned to use a new architecture:

- **Config Plugin Architecture**: The SDK now uses an Expo config plugin for better integration with the Expo ecosystem
- **React Native SDK**: Business logic is now handled by the React Native SDK, ensuring consistency across platforms
- **Improved Developer Experience**: Simplified setup with automatic native configuration

### Breaking Changes

- The package installation process has changed to require both React Native and Expo SDKs
- Plugin configuration is now required in `app.json`
- All SDK methods and APIs are now provided by the `rn-linkrunner` package

### Migration Steps

1. **Uninstall the old package**:

   ```bash
   npx expo uninstall expo-linkrunner
   ```

2. **Install the new version**:

   Follow the [Installation](#installation) steps above to install both `rn-linkrunner` and `expo-linkrunner`.

3. **Update your code to use `rn-linkrunner`**:

   The `expo-linkrunner` package is now just a config plugin. All SDK methods and APIs are now provided by the `rn-linkrunner` package. You'll need to update your imports and usage accordingly.

   For detailed implementation instructions, see the [SDK Usage](#sdk-usage) section above.

<Note>

**Publishing to Google Play or the App Store?** See [Data the SDK collects](/sdk/data-collection) for what the SDK sends and the answers for the Play Data safety form and Apple's App Privacy questions.

</Note>

## Next Steps

<CardGroup :cols="2">

<Card title="Test Your Integration" icon="flask" href="/testing/integration-testing">

Validate your setup end-to-end

</Card>

<Card title="Set Up Deep Linking" icon="link" href="/features/deep-linking-setup">

Configure deep links for your app

</Card>

<Card title="Check Your Android Build" icon="shield-check" href="/testing/sdk-health">

Get a report with fixes

</Card>

</CardGroup>

## Support

If you encounter issues during integration, contact us at <support@linkrunner.io>.
