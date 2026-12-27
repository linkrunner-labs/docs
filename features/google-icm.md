---
title: "Google Integrated Conversion Measurement"
description: "Recover Google Ads attribution on iOS when no click identifier or advertising ID is available"
---

# Google Integrated Conversion Measurement

<p class="vp-lead">Recover Google Ads attribution on iOS when no click identifier or advertising ID is available</p>

<Note>

**Using an AI coding agent?** The Linkrunner skill for your platform already handles ICM setup. It adds Google's ODM SDK where needed and wires `setConsent`:

```bash
npx @linkrunner/skills add ios          # or react-native, flutter, android
```

See [Linkrunner Agent Skills](/ai-agent-skills).

</Note>

## What it is

Google Ads campaigns lose iOS installs when there is no click identifier and no IDFA to match on, which is the normal state once a user declines App Tracking Transparency. Integrated Conversion Measurement (ICM) closes that gap.

Google's [On-Device Measurement (ODM) SDK](https://github.com/googleads/google-ads-on-device-conversion-ios-sdk) keeps the ad click context on the device and turns it into an encrypted value, `odm_info`. Linkrunner reads that value when the SDK initializes and sends it with the install, so Google can match the conversion without an identifier ever leaving the device.

Set this up if you run Google campaigns that drive installs of your iOS app. App campaigns are the most common case, but Google also credits installs to Search, Performance Max, and Demand Gen campaigns through ICM. Google's SDK requires iOS 12 or later, and Google reports the improved coverage for users on iOS 14 and later.

<Warning>

Google keeps ODM inactive for users located in the European Economic Area, the United Kingdom, and Switzerland. For those users the SDK returns nothing and the field is left out, so ICM recovers no installs there.

</Warning>

On Android there is nothing to install. Google applies the same ICM improvements automatically through the App Conversion API, mainly for EEA users and users who opt out of device-level permissions.

<Note>

ICM complements SKAdNetwork, it does not replace it. Keep your [SKAdNetwork integration](/features/skadnetwork-integration) in place.

</Note>

## What data you get

Each ICM install is an individual install in Linkrunner, not an aggregated count like SKAN. It carries the Google campaign and, in most cases, the ad group. The creative is often missing. Later events and payments from that user are credited to the same campaign.

Google labels how it matched each install:

| Type              | What it means                                                  | How to use it                                                                                       |
| ----------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Deterministic** | Google matched the install to a real signal                    | Treat it like any other attributed install                                                          |
| **Modeled**       | Google estimated the match because no exact signal was available | Use it to judge campaign performance, not as proof that a specific person clicked a specific ad |

The split differs a lot between apps, and most of an app's ICM installs can be modeled. To see it per campaign, turn on **Deterministic Installs** and **Modeled Installs** in **Edit columns** on [Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns). They cover every iOS install Google credited, not only ICM installs. An install that Google did not label is in neither column.

<Warning>

For Google campaigns that run only on iOS, the **Installs** column is Google's own SKAdNetwork count, so it does not include your ICM installs. Use the **ICM** tag, **Deterministic Installs**, and **Modeled Installs** for these campaigns instead.

</Warning>

If another network has a stronger match for the same install, such as a click, that network gets the credit instead of a modeled ICM match. See [how an install is credited](/features/campaign-metrics#how-it-is-credited-to-a-campaign).

ICM does not give you the IDFA of a user who declined tracking.

## Prerequisites

ICM on iOS needs a supported Linkrunner SDK version, an iOS link ID, and Google's ODM SDK in your app. If any of them is missing, ICM records nothing and shows no error, so [check that it works](#check-that-it-works) after your release.

Reporting consent is recommended. ICM can credit installs without it.

### Minimum SDK versions

Older versions can miss `odm_info` or the consent API. The Capacitor and Cordova plugins do not expose the consent API.

| Platform                                                                            | Minimum supported version                                 |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [Android](/sdk/android#google-ads-consent)                                          | `io.linkrunner:android-sdk:4.1.0`                         |
| [iOS](/sdk/ios#google-integrated-conversion-measurement-optional)                   | LinkrunnerKit 4.1.0                                       |
| [React Native](/sdk/react-native#google-integrated-conversion-measurement-optional) | `rn-linkrunner` 3.1.0                                     |
| [Flutter](/sdk/flutter#google-integrated-conversion-measurement-optional)           | `linkrunner` 4.1.1                                        |
| [Expo](/sdk/expo#google-integrated-conversion-measurement-optional)                 | `rn-linkrunner` 3.1.0                                     |
| [Capacitor](/sdk/capacitor)                                                         | `capacitor-linkrunner` 3.3.2                              |
| [Cordova](/sdk/cordova)                                                             | `cordova-linkrunner` 2.3.2                                |
| [Unity](/sdk/unity#google-integrated-conversion-measurement-optional)               | LinkrunnerKit 4.1.0 and `io.linkrunner:android-sdk:4.1.0` |

<Steps>

<Step title="Create an iOS link ID in Google Ads">

Link IDs are per platform. An Android link ID does not cover your iOS app, and without an iOS one Google has nowhere to send the conversion, so ICM produces nothing no matter what the app does.

In Google Ads, go to **Tools** → **Data Manager** → **Third-party app analytics**, create a link ID with provider ID `9936233049`, and select the **iOS** platform and your app.

Then in Linkrunner, go to [Integrations → Google Ads](https://dashboard.linkrunner.io/dashboard/integrations/google-ads), open the three-dot menu on the Google Ads row, choose **Setup Link IDs**, and paste it into **iOS Link ID**. Click **Save Link IDs**.

Full walkthrough with screenshots: [Create Link ID for Android/iOS App](/ad-networks/google-ads#2-create-link-id-for-android/ios-app). Allow 12 hours after you save the link ID before you expect ICM installs.

</Step>

<Step title="Add Google's ODM SDK to your iOS app">

Linkrunner does not bundle it, so updating the Linkrunner SDK alone does not turn ICM on. The SDK is detected at runtime, so apps that skip ICM carry no extra dependency and no size increase.

On Capacitor and Cordova, add the pod or package to the iOS project as described for [iOS](/sdk/ios#google-integrated-conversion-measurement-optional). For the other SDKs, the installation section has the exact pod or package to add, along with any linker flags: [iOS](/sdk/ios#google-integrated-conversion-measurement-optional), [React Native](/sdk/react-native#google-integrated-conversion-measurement-optional), [Flutter](/sdk/flutter#google-integrated-conversion-measurement-optional), [Expo](/sdk/expo#google-integrated-conversion-measurement-optional), [Unity](/sdk/unity#google-integrated-conversion-measurement-optional).

If your app already uses the Firebase iOS SDK 11.14.0 or later, the `FirebaseAnalytics` pod brings it in and there is nothing to add.

</Step>

<Step title="Report consent with setConsent (recommended)">

Google asks for consent signals whenever you know them. ICM can credit installs without them, but Google also uses these signals for its other attribution, and they matter most for users in the EEA, the UK, or Switzerland. Call `setConsent` with your consent values before you initialize the SDK, and again whenever the user changes their choice.

This applies on Android too, even though there is no ODM SDK to add there. See [Consent signals](#consent-signals) below for what each parameter means, and [Send Consent](/features/send-consent) for what to report and how to collect it.

</Step>

</Steps>

Everything else is automatic. There is no ICM API to call and attribution still comes back through `getAttributionData`.

## Platform support

| Platform                                                                            | Collects `odm_info` | Consent API                    |
| ----------------------------------------------------------------------------------- | ------------------- | ------------------------------ |
| [Android](/sdk/android#google-ads-consent)                                          | Not applicable      | `setConsent`                   |
| [iOS](/sdk/ios#google-integrated-conversion-measurement-optional)                   | Yes                 | `setConsent`                   |
| [React Native](/sdk/react-native#google-integrated-conversion-measurement-optional) | Yes (iOS)           | `setConsent`                   |
| [Flutter](/sdk/flutter#google-integrated-conversion-measurement-optional)           | Yes (iOS)           | `setConsent`                   |
| [Expo](/sdk/expo#google-integrated-conversion-measurement-optional)                 | Yes (iOS)           | `setConsent`                   |
| [Capacitor](/sdk/capacitor)                                                         | Yes (iOS)           | Not available                  |
| [Cordova](/sdk/cordova)                                                             | Yes (iOS)           | Not available                  |
| [Unity](/sdk/unity#google-integrated-conversion-measurement-optional)               | Yes (iOS)           | `setConsent` on both platforms |

<Note>

ODM is an iOS-only SDK. There is no Android equivalent and none is needed, because Android installs reach Google through the App Conversion API. That API reads the same consent signals, so `setConsent` still matters on Android.

</Note>

## Consent signals

`setConsent` takes three signals, each of which is `granted`, `denied`, or `unknown`. Linkrunner forwards them to Google with your installs and events.

| Parameter                         | Sent to Google as    | What it means                                                             |
| --------------------------------- | -------------------- | ------------------------------------------------------------------------- |
| `isEEA`                           | `eea`                | European regulations apply to this user (the EEA, the UK, or Switzerland) |
| `hasConsentForDataUsage`          | `ad_user_data`       | The user agreed to their data being sent to Google for advertising        |
| `hasConsentForAdsPersonalization` | `ad_personalization` | The user agreed to their data being used to personalize ads               |

A signal left `unknown` is dropped from the request rather than sent as a denial, so Linkrunner never reports a choice your user did not make. Never map `unknown` to `granted`.

App Tracking Transparency is not a substitute: it governs IDFA access, not Google's use of ad user data or personalization, and Linkrunner reports ATT status separately.

See [Send Consent](/features/send-consent) for what to report for users outside the EEA, and how to collect consent manually or from a Consent Management Platform.

## Set it up

<CardGroup :cols="2">

<Card title="Android" icon="android" href="/sdk/android#google-ads-consent">

Report consent for the App Conversion API

</Card>

<Card title="iOS" icon="apple" href="/sdk/ios#google-integrated-conversion-measurement-optional">

Add the ODM SDK and report consent

</Card>

<Card title="React Native" icon="react" href="/sdk/react-native#google-integrated-conversion-measurement-optional">

Add the pod and report consent

</Card>

<Card title="Flutter" icon="flutter" href="/sdk/flutter#google-integrated-conversion-measurement-optional">

Add the pod and report consent

</Card>

</CardGroup>

## Check that it works

**Before you release:** run the app with `debug: true` and look for `odm_available=true` in the Xcode console. `odm_available=false` means Google's ODM SDK is not linked. See [Verifying your setup](/sdk/ios#verifying-your-setup).

**After you release:** let the campaign get installs from the new build. Then open [Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) and filter by **Google**. ICM works when a campaign shows the **ICM** tag next to its name. Hover over the tag to see how many installs Google credited through ICM in the selected date range.

If no campaign shows the tag, check these in order:

| What you see                                                      | What to do                                                                                                                                                                                                                         |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Few or no iOS installs in Linkrunner, from any source             | Confirm the build that is live on the App Store includes the Linkrunner SDK and calls `init`                                                                                                                                       |
| **iOS Link ID** is empty in **Setup Link IDs**                    | [Create an iOS link ID](/ad-networks/google-ads#2-create-link-id-for-android/ios-app), save it, and allow 12 hours                                                                                                                 |
| iOS installs arrive and the link ID is saved, but there is no tag | Run the `odm_available` check above on the same code as your live build, and confirm it uses a [supported Linkrunner SDK version](#minimum-sdk-versions). With Swift Package Manager, a missing `-ObjC` linker flag is a common cause |
| Most of your users are in the EEA, the UK, or Switzerland         | Nothing to fix. Google keeps ODM inactive there. Use [SKAdNetwork](/features/skadnetwork-integration) for these users                                                                                                              |

No tag can also mean that Google credited no installs through ICM in that date range. Try a longer range before you change your app.

## Deferred deep links

An install that Google credits through ICM can open a specific screen on first launch, the same as any other Google install. You set the deep link on the Google campaign in Linkrunner, and your app reads it from `getAttributionData()`. There is no ICM-specific code to write.

<Steps>

<Step title="Open the Google campaign">

Go to [Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns), filter by **Google**, and click the campaign. Campaigns where Google credited installs through ICM in the selected date range show an **ICM** tag next to the name.

![Linkrunner Campaigns list filtered to Google, with the ICM tag next to a campaign name](/images/google_ads/icm-deep-link/campaigns-icm-tag.webp)

<Note>

A Google campaign shows up in Linkrunner after its first attributed install. Add the deep link once it appears. Installs attributed before you save it do not get it.

</Note>

</Step>

<Step title="Set the deep link destination">

In the campaign panel, click **Edit**.

![Google campaign panel with the Edit button highlighted](/images/google_ads/icm-deep-link/campaign-panel-edit.webp)

Enter the in-app path in **Deeplink destination** (for example `/product/sneakers-123`) and click **Update**.

![Edit campaign window with a path entered in Deeplink destination](/images/google_ads/icm-deep-link/edit-campaign-deeplink.webp)

The path is added to your project's domain, as shown under the field.

</Step>

<Step title="Read it in your app">

On first launch, call `getAttributionData()` and route the user with the `deeplink` field. See [Handle in your app](/features/deferred-deep-linking#2-handle-in-your-app).

</Step>

</Steps>

<Warning>

Set the deep link on the campaign, not on an ad set. Ad set deep links are not available for Google iOS campaigns.

</Warning>

What your app receives:

| Situation                                      | `deeplink`                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| The campaign has a deep link                   | The full URL, for example `https://yourdomain.com/product/sneakers-123`                            |
| The campaign has no deep link                  | Empty. Open your default screen.                                                                   |
| The user is in the EEA, the UK, or Switzerland | ICM does not run there, so the install gets the deep link only if Google attributes it another way |

## Upgrade from a pre-ICM SDK version

Update the Linkrunner SDK before adding Google's ODM SDK or calling `setConsent`.

<Tabs>

<Tab title="Android">

Update the dependency in your app's `build.gradle`:

```gradle
dependencies {
    implementation 'io.linkrunner:android-sdk:4.4.0'
}
```

Sync Gradle, then follow the [Google Ads consent setup](/sdk/android#google-ads-consent). Android does not need the ODM SDK.

</Tab>

<Tab title="iOS">

In Xcode, update the `linkrunner-ios` package to LinkrunnerKit 4.1.0 or later. If you use `Package.swift`, set the minimum version:

```swift
.package(
    url: "https://github.com/linkrunner-labs/linkrunner-ios.git",
    from: "4.3.2"
)
```

Keep `LinkrunnerKitStatic` linked to your app target, then complete the [iOS ICM setup](/sdk/ios#google-integrated-conversion-measurement-optional).

</Tab>

<Tab title="React Native">

Upgrade `rn-linkrunner`, then reinstall the iOS pods:

```bash
npm install rn-linkrunner@latest
cd ios && pod install
```

Confirm the installed version is 3.1.0 or later, then complete the [React Native ICM setup](/sdk/react-native#google-integrated-conversion-measurement-optional).

</Tab>

<Tab title="Flutter">

Upgrade the package to 4.1.1 or later:

```bash
flutter pub add linkrunner:^4.4.1
```

Then complete the [Flutter ICM setup](/sdk/flutter#google-integrated-conversion-measurement-optional).

</Tab>

<Tab title="Expo">

Upgrade both packages and regenerate the native projects:

```bash
npm install rn-linkrunner@latest
npx expo install expo-linkrunner
npx expo prebuild --clean
```

Confirm `rn-linkrunner` is 3.1.0 or later, then complete the [Expo ICM setup](/sdk/expo#google-integrated-conversion-measurement-optional). If you are upgrading from Expo SDK 1.x or 2.x, follow the [Expo migration guide](/sdk/expo#migration-guide) first.

</Tab>

<Tab title="Unity">

Update both native dependencies:

- Set `io.linkrunner:android-sdk` to 4.1.0 or later in `Assets/Plugins/Android/mainTemplate.gradle`.
- Update the `linkrunner-ios` Swift package to LinkrunnerKit 4.1.0 or later in the generated Xcode project.

Then complete the [Unity ICM setup](/sdk/unity#google-integrated-conversion-measurement-optional).

</Tab>

</Tabs>

<Note>

On Capacitor and Cordova, update to `capacitor-linkrunner` 3.3.2 or `cordova-linkrunner` 2.3.2 or later, then add Google's ODM SDK to the iOS project. These plugins do not expose `setConsent`.

</Note>

**Need help?** Contact <support@linkrunner.io>
