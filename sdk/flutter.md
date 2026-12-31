---
title: "Flutter SDK"
description: "Linkrunner MMP SDK for Flutter: install attribution, deferred deep linking, in-app events and revenue tracking."
---

# Flutter SDK

<p class="vp-lead">Linkrunner MMP SDK for Flutter: install attribution, deferred deep linking, in-app events and revenue tracking.</p>

<Note>

**Prefer to let your AI coding agent do this?** Install the Linkrunner skill and Claude Code, Cursor, GitHub Copilot, or Windsurf will wire up the SDK and deep links for you:

```bash
npx @linkrunner/skills add flutter
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

<Warning>

**Deprecated:** `capturePayment` and `removePayment` are deprecated. Track payments with `trackEvent` and payment keys (`amount`, `paymentId`, `currency`, `userId`); see [Track payments](/sdk/track-payments) and [Migrate to trackEvent](/sdk/migrate-to-track-event).

</Warning>

<div class="video-container" style="border-radius: 12px; overflow: hidden; width: 100%; max-width: 100%">

<iframe style="width: 100%; height: min(410px, 50vh); display: block" src="https://www.youtube.com/embed/tX05ioHJ6bc" title="Flutter Installation Guide" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

</div>

## Installation

### Requirements

- Flutter 3.19.0 or higher
- Dart 3.3.0 or higher
- iOS 15.0+ / Android 5.0 (API level 21) and above

### Step 1: Add the Package

Add the `linkrunner` package (current version 5.3.2):

```bash
flutter pub add linkrunner:^5.3.2
```

This adds `linkrunner: ^5.3.2` to the `dependencies` in your `pubspec.yaml` and downloads the package. You can also add that line yourself and run `flutter pub get`.

Version numbers on this page, such as "`linkrunner` 3.5.0", are versions of the `linkrunner` plugin, not of the Flutter framework.

### Step 2: Platform Specific Setup

#### Android Configuration

1. Ensure your project's `minSdkVersion` is at least 21 in your `android/app/build.gradle` file:

```gradle
android {
    defaultConfig {
        minSdkVersion 21
        // other config...
    }
}
```

2. Add the following permissions to your `AndroidManifest.xml` file:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

> **Note:** The `AD_ID` permission (`<uses-permission android:name="com.google.android.gms.permission.AD_ID" />`) is already included in the SDK and is required for collecting device identifiers (GAID). If your app participates in [Designed for Families](https://support.google.com/googleplay/android-developer/topic/9877766?hl=en&ref_topic=9858052), you should revoke AAID and disable AAID collection. See the [Disabling AAID Collection](#disabling-aaid-collection) section for more details.

#### Revoking the AD_ID Permission

According to [Google's Policy](https://support.google.com/googleplay/android-developer/answer/11043825?hl=en), apps that target children must not transmit the Advertising ID.

To revoke the AD_ID permission, use `linkrunner` plugin 3.5.0 or later. Children apps targeting Android 13 (API 33) and above must prevent the permission from getting merged into their app by adding a revoke declaration to their Manifest. Use the [`setDisableAaidCollection()`](#disabling-aaid-collection) and [`isAaidCollectionDisabled()`](#disabling-aaid-collection) functions to disable AAID collection programmatically:

**android/app/src/main/AndroidManifest.xml**

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Remove AD_ID permission that comes from the SDK -->
    <uses-permission
        android:name="com.google.android.gms.permission.AD_ID"
        tools:node="remove" />

    <!-- Your other permissions -->
</manifest>
```

<Note>

Make sure to add `xmlns:tools="http://schemas.android.com/tools"` to your manifest tag to use the `tools:node="remove"` attribute. If you disable AAID collection, you should also remove the AD_ID permission from your manifest to fully comply with Google Play's Family Policy requirements.

</Note>

For more information, see [Google Play Services documentation](https://developers.google.com/android/reference/com/google/android/gms/ads/identifier/AdvertisingIdClient.Info#public-string-getid).

#### Backup Configuration

For Android apps, the SDK provides backup rules to exclude Shared Preferences data from backup. This prevents the retention of the Linkrunner install ID during reinstallation, ensuring accurate detection of new installs and re-installs.

For detailed backup configuration instructions, please refer to the [Android SDK Backup Configuration](/sdk/android#backup-configuration).

#### Encrypted SharedPreferences

<Note>

**SDK Version Requirement:** Starting from `linkrunner` **v3.9.1**, the SDK automatically encrypts the credentials it stores in Android SharedPreferences (such as the install ID and other persisted SDK state). No additional configuration is required. Upgrade to v3.9.1 or above to get this behavior by default.

</Note>

On Android, values written by the SDK are encrypted at rest, with a hardware-protected key generated on the device and stored in the [Android Keystore](https://developer.android.com/training/articles/keystore). The key never leaves the device and is not bundled with the SDK.

If you are upgrading from an earlier version, the SDK will transparently migrate any existing plaintext entries to the encrypted store on the next read after the upgrade. No code changes are needed on your side.

#### iOS Configuration

From 5.3.2, the plugin supports both Swift Package Manager and CocoaPods. With Swift Package Manager (the default from Flutter 3.44), the plugin pulls LinkrunnerKit from GitHub. With CocoaPods, it builds a copy of the iOS SDK bundled inside the plugin. Either way there's nothing to add for LinkrunnerKit. Don't add `pod 'LinkrunnerKit'` to your `Podfile`.

1. Update your iOS deployment target to iOS 15.0 or higher in your `ios/Podfile`:

```ruby
platform :ios, '15.0'
```

2. Add the following to your `Info.plist` file for App Tracking Transparency:

```xml
<key>NSUserTrackingUsageDescription</key>
<string>This identifier will be used to deliver personalized ads and improve your app experience.</string>
```

3. To enable SKAdNetwork postback copies to be sent to Linkrunner, add the following keys to your `Info.plist` file:

```xml
<key>NSAdvertisingAttributionReportEndpoint</key>
<string>https://linkrunner-skan.com</string>
<key>AttributionCopyEndpoint</key>
<string>https://linkrunner-skan.com</string>
```

For complete SKAdNetwork integration details, see the [SKAdNetwork Integration Guide](/features/skadnetwork-integration).

### Google Integrated Conversion Measurement (Optional)

<Note>

**Prefer to let your AI coding agent do this?** The Flutter skill already handles ICM. It adds the pod and wires `setConsent`:

```bash
npx @linkrunner/skills add flutter
```

See [Linkrunner Agent Skills](/ai-agent-skills).

</Note>

Integrated Conversion Measurement (ICM) recovers Google Ads installs on iOS that Google cannot attribute because there is no click identifier and no IDFA to match on. Google's On-Device Measurement (ODM) SDK turns the click context into an encrypted signal that never leaves the device, and Linkrunner sends it with the install. See [Google ICM](/features/google-icm) for how it works.

Set this up if you run Google campaigns that drive installs of your iOS app, including App, Search, and Performance Max campaigns. Requires `linkrunner` 4.1.1 or later.

<Note>

Google keeps ODM inactive for users in the European Economic Area, the United Kingdom, and Switzerland, so ICM recovers nothing for that traffic. Elsewhere, Google reports improved coverage for iOS 14+ users.

</Note>

<Note>

ICM also needs an **iOS link ID** configured in your Google Ads integration. Google has nowhere to send the conversion without one. See [Prerequisites](/features/google-icm#prerequisites).

</Note>

<Steps>

<Step title="Add Google's On-Device Measurement SDK (iOS)">

<Note>

Already using the Firebase iOS SDK 11.14.0 or later? The `FirebaseAnalytics` pod brings this SDK in for you. Skip this step.

</Note>

The plugin does not bundle this SDK, so apps that skip ICM carry none of its weight. Add it inside the `Runner` target in `ios/Podfile`:

```ruby
target 'Runner' do
  # ...your existing config

  pod 'GoogleAdsOnDeviceConversion'
end
```

Then install the pods:

```bash
cd ios && pod install
```

CocoaPods adds the `-ObjC` and `-lc++` linker flags for you, so there are no Xcode Build Settings to change.

</Step>

<Step title="Report consent">

Set the values with `setConsent` before you call `init`, and again whenever the user changes their choice:

```dart
import 'package:linkrunner/main.dart';

await LinkRunner().setConsent(
  LRConsent(
    isEEA: ConsentStatus.GRANTED,
    hasConsentForDataUsage: ConsentStatus.GRANTED,
    hasConsentForAdsPersonalization: ConsentStatus.DENIED,
  ),
);

await LinkRunner().init('YOUR_PROJECT_TOKEN');
```

Each signal takes `ConsentStatus.GRANTED`, `ConsentStatus.DENIED`, or `ConsentStatus.UNKNOWN`. Anything omitted or left `UNKNOWN` is dropped from the payload rather than reported as a denial, so Linkrunner never reports a choice your user did not make.

| Parameter                         | Meaning                                                                   |
| --------------------------------- | ------------------------------------------------------------------------- |
| `isEEA`                           | European regulations apply to this user (the EEA, the UK, or Switzerland) |
| `hasConsentForDataUsage`          | The user agreed to their data being sent to Google for advertising        |
| `hasConsentForAdsPersonalization` | The user agreed to their data being used to personalize ads               |

Google treats these as required whenever their value is known. `hasConsentForDataUsage` decides whether Google may use the conversion at all, `hasConsentForAdsPersonalization` decides whether it may feed audiences and remarketing, and `isEEA` tells Google which rules apply. Set them from your app's real consent state rather than hardcoding them. **For users outside the EEA, the UK, and Switzerland, report `isEEA` as denied and leave the other two unset.** See [Send Consent](/features/send-consent).

`setConsent` works on both iOS and Android. Android has no ODM SDK to add, but its installs reach Google through the App Conversion API, which reads the same signals.

</Step>

</Steps>

That is the whole integration. The native SDK fetches the value at initialization and there is no other Dart API to call. Attribution comes back through [`getAttributionData`](#getting-attribution-data) as usual.

<Warning>

Consent is stored between launches. Call `setConsent` again whenever the user's consent state changes, otherwise the previous value keeps being sent after the user has withdrawn it.

</Warning>

#### Verifying your setup

Initialize with `debug` set to `true` and look for this line in the Xcode console:

```
Linkrunner: odm_available=true odm_fetch_result=success odm_fetch_latency_ms=124
```

`odm_available=false` with `odm_fetch_result=unavailable` means Google's SDK is not linked. Check that `pod install` picked up `GoogleAdsOnDeviceConversion`.

## Initialization (Required)

You'll need your [project token](https://dashboard.linkrunner.io/dashboard?m=documentation) to get started!

`init` returns nothing. To read attribution and the deferred deep link, call [`getAttributionData`](#getting-attribution-data) after `init` completes.

<Note>

The examples on this page import `package:linkrunner/main.dart`. It exports the `LinkRunner` class and the `LRUserData`, `LRConsent`, `ConsentStatus`, `DeeplinkData` and `PaymentStatus` types. `package:linkrunner/linkrunner.dart` exports only the `LinkRunner` class. `AttributionData` and `CampaignData` are exported by neither; import `package:linkrunner/models/attribution_data.dart` if you write those type names in your code.

</Note>

Call `init` once when the app starts, for example from your root widget's `initState`, and `await` it before any other Linkrunner call:

```dart
import 'package:linkrunner/main.dart';

Future<void> initLinkrunner() async {
  await LinkRunner().init(
    'YOUR_PROJECT_TOKEN',
    'YOUR_SECRET_KEY', // Optional: for SDK signing, pass null if you don't use it
    'YOUR_KEY_ID', // Optional: for SDK signing, pass null if you don't use it
    false, // Optional: true disables IDFA collection on iOS (default false)
    false, // debug: leave false. See /quickstart#verify-your-setup for when to turn it on
  );
}
```

Leave `debug` as `false`. Registering your device in SDK Console is enough for testing; set it to `true` only if GAID collection is off on Android or the ATT prompt is off on iOS, and remove it before production. See [Verify your setup](/quickstart#verify-your-setup).

`init` catches and logs its own errors, except a missing project token, which throws.

## SDK Signing Parameters (Optional)

For enhanced security, the LinkRunner SDK requires the following signing parameters during initialization:

- **`secretKey`**: A unique secret key used for request signing and authentication
- **`keyId`**: A unique identifier for the key pair used in the signing process

You can find your project token, secret key, and key ID [here](https://dashboard.linkrunner.io/settings?s=sdk-signing).

### Platform-Specific SDK Signing

For applications requiring different signing keys per platform:

```dart
import 'dart:io' show Platform;
import 'package:linkrunner/main.dart';

Future<void> initLinkrunnerWithSigning() async {
  try {
    // Initialize with your project token and SDK signing parameters
    await LinkRunner().init(
      'YOUR_PROJECT_TOKEN',
      Platform.isIOS ? 'YOUR_IOS_SECRET_KEY' : 'YOUR_ANDROID_SECRET_KEY', // Platform-specific secret key
      Platform.isIOS ? 'YOUR_IOS_KEY_ID' : 'YOUR_ANDROID_KEY_ID', // Platform-specific key ID
    );
    print('LinkRunner initialized with SDK signing');
  } catch (e) {
    print('Error initializing LinkRunner: $e');
  }
}
```

## Setting the Customer User ID

`setCustomerUserId` is optional. [`signup`](#user-identification-required) already sets the customer user ID. Use `setCustomerUserId` when your user ID is known before or without `signup`, for example an existing user who is already logged in when you add Linkrunner, or a different user logging in on the same install. Once set, the identifier is stored securely on-device and included in every event you track, so you don't pass it on each `trackEvent` call.

<Note>

Available from `linkrunner` plugin 3.10.0.

</Note>

<Note>

**Best practice:** set the Customer User ID as early as possible. The `user_id` is only attached to events tracked **after** it's set, and is not applied retroactively. Use a stable, unique identifier from your own system (for example your internal user ID or a UUID) rather than an email address or other PII.

</Note>

```dart
try {
  await LinkRunner().setCustomerUserId("f47ac10b-58cc-4372-a567-0e02b2c3d479"); // Your unique customer user ID (e.g. a UUID)
  print('Customer user id set');
} catch (e) {
  print('Error setting customer user id: $e');
}
```

<Note>

The identifier is stored securely on-device and persists across app restarts. Calling `setCustomerUserId` again with a **different** identifier updates the stored value; passing the same identifier is a no-op. `signup()`, and `setUserData()` called with an `id`, also update it.

</Note>

## User Identification (Required)

Call `signup` once per user on each install, the first time the user is identified on that install: when they finish sign-up, or when they log in. This is the moment Linkrunner ties the install (and later events) to your user ID. It also sets the customer user ID.

It is strongly recommended to use the integrated platform's identify function to set a persistent user_id once it becomes available (typically after signup or login).

- [Mixpanel - ID Management & User Identification](https://docs.mixpanel.com/docs/tracking-methods/id-management/identifying-users-simplified)
- [PostHog - How User Identification Works](https://posthog.com/docs/product-analytics/identify#how-identify-works)
- [Amplitude - Identify Users Documentation](https://amplitude.com/docs/get-started/identify-users)

If the platform's identifier function is not called, you must provide a user identifier for Mixpanel, PostHog, and Amplitude integration.

- mixpanelDistinctId for Mixpanel
- amplitudeDeviceId for Amplitude
- posthogDistinctId for PostHog

```dart
import 'package:linkrunner/main.dart'; // exports LinkRunner and LRUserData

Future<void> onSignup() async {
  try {
    await LinkRunner().signup(
      userData: LRUserData(
        id: '123', // Required: User ID
        name: 'John Doe', // Optional
        phone: '9876543210', // Optional
        email: 'user@example.com', // Optional
        // These properties are used to track reinstalls
        userCreatedAt: '2024-01-01T00:00:00Z', // Optional
        isFirstTimeUser: true, // Optional
        mixpanelDistinctId: 'mixpanelDistinctId', // Optional - Mixpanel Distinct ID
        amplitudeDeviceId: 'amplitudeDeviceId', // Optional - Amplitude User ID
        posthogDistinctId: 'posthogDistinctId', // Optional - PostHog Distinct ID
      ),
      data: {}, // Optional: Any additional data
    );
    print('Signup successful');
  } catch (e) {
    print('Error during signup: $e');
  }
}
```

## Deferred Deep Linking

A deferred deep link is the destination of a Linkrunner link that a user clicked before installing the app. Read it on the first open after install with [`getAttributionData`](#getting-attribution-data), after `init` has completed, and route on its `deeplink` field when it is set. `campaignData` on the same object tells you which campaign the install came from.

```dart
import 'package:linkrunner/main.dart';

Future<void> routeDeferredDeepLink(void Function(String) navigate) async {
  // Call after `await LinkRunner().init(...)` has completed
  try {
    final attribution = await LinkRunner().getAttributionData();
    final deeplink = attribution?.deeplink;
    if (deeplink != null && deeplink.isNotEmpty) {
      navigate(deeplink);
    }
  } catch (e) {
    print('Error getting attribution data: $e');
  }
}
```

`getAttributionData` waits up to 5 seconds for the `init` request to be sent, then makes one request with no retry. If attribution for the install has not been processed yet, the result is organic with no `deeplink`. So an empty `deeplink` on the first open means the install is organic or not processed yet; calling `getAttributionData` again later in the session can return the attributed result. It throws a `PlatformException` if it is called before `init` has completed, or, on Android, if the request fails, so wrap it in `try`/`catch`.

`handleDeeplink` (below) is not for deferred deep links. It handles links that open an app that is already installed.

## Handle Deeplink

Pass every link that opens the app to `handleDeeplink`: the link that launched the app, and links received while it is running. This records [remarketing and re-engagement](/features/remarketing) for returning users, and returns the destination to route to.

These examples use the [`app_links`](https://pub.dev/packages/app_links) package to receive links. You only need it if your app handles links that open it. Add it with:

```bash
flutter pub add app_links
```

Use `app_links` 6.0.0 or later. From 6.0.0 its `uriLinkStream` delivers both the link that launched the app and later links, so you don't also need `getInitialLink`.

```dart
import 'dart:async';

import 'package:app_links/app_links.dart';
import 'package:flutter/material.dart';
import 'package:linkrunner/main.dart';

class MyApp extends StatefulWidget {
  const MyApp({super.key});

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  final _appLinks = AppLinks();
  StreamSubscription<Uri>? _linkSubscription;

  @override
  void initState() {
    super.initState();
    _initLinkrunner();
  }

  Future<void> _initLinkrunner() async {
    // Init first, then start listening for links
    await LinkRunner().init('YOUR_PROJECT_TOKEN');

    _linkSubscription = _appLinks.uriLinkStream.listen((Uri uri) async {
      String destination = uri.toString();
      try {
        final DeeplinkData? result = await LinkRunner().handleDeeplink(destination);
        if (result?.deeplink != null) {
          destination = result!.deeplink!; // Resolved destination for Linkrunner links
        }
      } catch (e) {
        // Request failed (Android throws); keep the original URL
      }
      // Route to `destination` with your app's navigation
      print('Navigate to $destination');
    });
  }

  @override
  void dispose() {
    _linkSubscription?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      home: Placeholder(), // your app content
    );
  }
}
```

`handleDeeplink` returns a `DeeplinkData?`. It returns `null` for a null or empty URL. If the request to Linkrunner fails, iOS returns the original URL as `deeplink` with `isLinkrunner: false`, while Android throws a `PlatformException`. Catch it and route on the original URL.

| Field | Type | Meaning |
| --- | --- | --- |
| `deeplink` | `String?` | The URL to route to. For a Linkrunner link this is the resolved destination, not the tracking URL. Route on it. |
| `isLinkrunner` | `bool` | Whether the URL is a Linkrunner link. |
| `processing` | `bool?` | `true` means Linkrunner is still recording the re-engagement in the background. The `deeplink` is already final, so there is nothing to wait for or poll. |

Called before `init` has completed, `handleDeeplink` throws a `PlatformException`. That is why the example awaits `init` before listening.

## Getting Attribution Data

<Note>

Using Amplitude for install or pre-login onboarding reports? [Send attribution from your app before tracking those events](/analytics-integrations/amplitude#send-attribution-before-login). The automatic signup integration does not add campaign properties to earlier events.

</Note>

To get attribution data and deeplink information for the current installation, use the `getAttributionData` function:

```dart
import 'package:linkrunner/main.dart';

Future<void> getAttributionInfo() async {
  try {
    final attributionData = await LinkRunner().getAttributionData();
    print('Attribution data: $attributionData');
  } catch (e) {
    print('Error getting attribution data: $e');
  }
}
```

The `getAttributionData` function returns an `AttributionData` object with the following structure:

```dart
class AttributionData {
  final String? deeplink;            // Optional: The deep link URL that led to app installation
  final CampaignData campaignData;   // Required: Campaign information
  final String? gaid;                // Optional: Android only
  final String? idfa;                // Optional: iOS only, null when ATT is not authorized
}

class CampaignData {
  final String id;                   // Required: Campaign ID
  final String name;                 // Required: Campaign name
  final String? adNetwork;           // Optional: "META" | "GOOGLE" | null
  final String? groupName;           // Optional: Campaign group name
  final String? assetGroupName;      // Optional: Asset group name
  final String? adNetworkCampaignId; // Optional: Ad network campaign ID
  final String? adSetId;             // Optional: Ad set ID
  final String? adSetName;           // Optional: Ad set name
  final String? adCreativeId;        // Optional: Ad creative ID
  final String? adCreativeName;      // Optional: Ad creative name
  final String? assetName;           // Optional: Asset name
  final String type;                 // Required: Campaign type ("ORGANIC" | "INORGANIC")
  final String installedAt;          // Required: Installation timestamp
  final String storeClickAt;         // Required: Store click timestamp
}
```

`gaid` is set on Android and `idfa` on iOS. Each one is `null` when it is not available, for example on the other platform, when the user has not allowed tracking (ATT), or when limited ad tracking is on. Requires `linkrunner` 4.2.0 or later.

**Example response** (fields of the returned `AttributionData` object, shown as JSON):

```json
{
    "deeplink": "https://app.yourdomain.com/product/123",
    "campaignData": {
        "id": "camp_123",
        "name": "Summer Sale 2024",
        "type": "INORGANIC",
        "adNetwork": "META",
        "installedAt": "2024-03-20T10:30:00Z",
        "storeClickAt": "2024-03-20T10:29:45Z",
        "groupName": "Summer Sale Group",
        "assetName": "Banner Ad 1",
        "assetGroupName": "Product Catalog",
        "adNetworkCampaignId": "120214682829390250",
        "adSetId": "120214682829640250",
        "adSetName": "Productivity",
        "adCreativeId": "120214682926100250",
        "adCreativeName": "Static_2"
    },
    "gaid": "38400000-8cf0-11bd-b23e-10b96e40000d",
    "idfa": null
}
```

## Setting User Data

Call `setUserData` to send user details and the IDs your product analytics tools use for this user. You can call it right after `init`, before the user logs in: `id` is optional for `setUserData`. Pass `id` once the user is logged in.

When you pass a tool's ID and that integration is configured in Linkrunner, Linkrunner sends this install's attribution to that tool for this user, the same attribution it sends after `signup` (for example, `lr_campaign` and `lr_ad_network` on the Mixpanel profile). This applies to installs attributed to a campaign. If the install is not attributed yet, Linkrunner sends the properties once attribution completes. Supported IDs:

| Tool               | Field                               |
| ------------------ | ----------------------------------- |
| Mixpanel           | `mixpanelDistinctId`                |
| Amplitude          | `amplitudeDeviceId`                 |
| PostHog            | `posthogDistinctId`                 |
| MoEngage           | `moengageUserId`                    |
| Braze              | `brazeDeviceId`                     |
| Google Analytics 4 | `gaAppInstanceId` and `gaSessionId` |
| Netcore            | `netcoreDeviceGuid`                 |

<Note>

**`setUserData` is not a replacement for `signup`.** Call `signup` as soon as the user is identified (signup or login). `signup` still requires `id`.

</Note>

<Note>

Calling `setUserData` without `id` requires `linkrunner` plugin 4.3.0 or later. On earlier versions `id` is required.

</Note>

Right after `init`, before the user logs in:

```dart
Future<void> setAnalyticsIds(String mixpanelDistinctId) async {
  await LinkRunner().setUserData(
    userData: LRUserData(mixpanelDistinctId: mixpanelDistinctId),
  );
}
```

After the user logs in:

```dart
Future<void> setUserData() async {
  await LinkRunner().setUserData(
    userData: LRUserData(
      id: '123', // Your customer user ID
      name: 'John Doe', // Optional
      phone: '9876543210', // Optional
      email: 'user@example.com', // Optional
      mixpanelDistinctId: 'mixpanel_distinct_id', // Optional
    ),
  );
}
```

## Setting CleverTap ID

Use the `setAdditionalData` method to set CleverTap ID:

```dart
Future<void> setIntegrationData() async {
  try {
    await LinkRunner().setAdditionalData(
      integrationData: {
        'clevertap_id': 'YOUR_CLEVERTAP_USER_ID', // CleverTap user identifier
      },
    );
    print('CleverTap ID set successfully');
  } catch (e) {
    print('Error setting CleverTap ID: $e');
  }
}
```

### Parameters for `LinkRunner.setAdditionalData`

- `clevertap_id`: String (optional) - CleverTap user identifier

This method allows you to connect user identities across different analytics and marketing platforms.

## Meta Anonymous ID

If your app also has the Meta (Facebook) SDK, update to `linkrunner` 5.2.0. Linkrunner reads the Meta SDK's anonymous ID automatically and sends it with your events, and the Linkrunner backend passes it to Meta as `anon_id`. Meta then matches those events to the same device it already knows from its own SDK. There is no code for you to write.

No set-up order is required. Linkrunner and the Meta SDK can start in either order, and if the Meta SDK only starts later, for example after a consent prompt, the ID is picked up on the next event. In apps without the Meta SDK nothing is read and nothing extra is sent.

<Note>

Finish the setup by removing your own Meta `logEvent` calls for the events you already send through Linkrunner, so each event reaches Meta from one source instead of two.

</Note>

**For a privacy review:** Linkrunner reads a single value, the Meta SDK's anonymous app ID. The Meta SDK creates it on the device, it is scoped to your app, and Linkrunner sends it only to Meta. Linkrunner creates no ID of its own and never writes to the Meta SDK's storage. Supported on Android and iOS.

### Turning it off

Add the opt-out flag to each native project:

```xml
<!-- android/app/src/main/AndroidManifest.xml, inside <application> -->
<meta-data
    android:name="io.linkrunner.sdk.MetaAnonymousIdCollectionEnabled"
    android:value="false" />
```

```xml
<!-- ios/<YourApp>/Info.plist -->
<key>LinkrunnerMetaAnonymousIdCollectionEnabled</key>
<false/>
```

With the flag set, the SDK makes no lookup and sends no `meta_anonymous_id`.

## Revenue Tracking

<Note>

Revenue is stored for all users, including organic ones. Payments from users with no matching click are stored without campaign attribution. Pass your user ID as `userId` so each payment is linked to the user who paid. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page.

</Note>

### Tracking Payments

A payment is an in-app event with revenue. Send it with `trackEvent`, and put `amount`, `paymentId`, and `currency` in `eventData`. The event name becomes the payment type in reports and mappings, so you can use any name, such as `purchase` or `SUBSCRIPTION_RENEWED`. Requires `linkrunner` 5.0.0 or later. For examples for every case and how payments reach ad networks, see the full [Track payments](/sdk/track-payments) guide.

This example sends every payment key. `amount`, `paymentId`, `currency`, and `userId` are required for a payment.

```dart
import 'package:flutter/services.dart';
import 'package:linkrunner/main.dart';

Future<void> trackPurchase() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'purchase',             // Payment name, stored as the payment type in reports and mappings
      eventData: {
        'amount': 1499.0,                // Required for a payment: total the user paid, a finite number >= 0
        'paymentId': 'order_123',        // Required for a payment: your order or transaction ID, used to deduplicate
        'currency': 'INR',               // Required for a payment: 3-letter ISO 4217 code
        'userId': 'user_123',            // Required for a payment: your user ID. '' uses the user saved by signup or setUserData
        'status': 'PAYMENT_COMPLETED',   // Optional: defaults to PAYMENT_COMPLETED (see statuses below)
        // Optional: any other keys stay as event data. Meta and Google read these product fields
        'content_ids': ['sku_1', 'sku_2'],
        'contents': [
          {'id': 'sku_1', 'quantity': 1, 'item_price': 999},
          {'id': 'sku_2', 'quantity': 1, 'item_price': 500},
        ],
        'content_type': 'product',
        'num_items': 2,
        'order_id': 'order_123',
      },
      eventId: 'evt_order_123',          // Optional: your own ID for this event
    );
  } on PlatformException catch (e) {
    // On Android an invalid payment throws here (code TRACK_EVENT_FAILED), and nothing is sent
    print('Invalid payment: ${e.message}');
  } catch (e) {
    print('Error tracking payment: $e');
  }
}
```

#### Payment keys in `eventData`

| Key | Type | Required | Description |
| --- | ---- | -------- | ----------- |
| `amount` | `double` or `int` | Yes | Total the user paid. Must be a finite number, 0 or greater. This is the revenue value. |
| `paymentId` | `String` | Yes | Your order or transaction ID. Must not be blank. Used to recognize the same payment when it arrives again. |
| `currency` | `String` | Yes | 3-letter ISO 4217 currency code, such as `INR` or `USD`. Case-insensitive, sent in uppercase. |
| `userId` | `String` | Yes | Your ID for the user who paid. If you pass an empty string, the SDK uses the user saved by `signup` or `setUserData`. |
| `status` | `String` | No | `PAYMENT_INITIATED`, `PAYMENT_COMPLETED` (default), `PAYMENT_FAILED`, or `PAYMENT_CANCELLED`. |
| Any other key | Any | No | Stays in the event data, such as product details for [ecommerce events](#ecommerce-events). |

How `trackEvent` decides:

- **`amount`, `paymentId`, and `currency` are all in `eventData`:** the event is a payment. The SDK checks the payment keys and sends them as payment fields.
- **None of them, or `amount` or `currency` without `paymentId`:** the event is a normal custom event, exactly as before. An `amount` or `currency` key on its own is ordinary event data.
- **`paymentId` with `amount` or `currency` missing:** on Android `trackEvent` throws `PlatformException` (code `TRACK_EVENT_FAILED`) with `amount, paymentId and currency must be sent together`; on iOS the payment is dropped and debug builds log the reason. Nothing is sent.
- **A negative or non-numeric `amount`, a blank `paymentId`, a currency that is not 3 letters, or an unknown `status`:** on Android `trackEvent` throws `PlatformException` with the reason; on iOS the payment is dropped and debug builds log it. Nothing is sent.

#### Payment status

`status` is a string. The `PaymentStatus` enum exported by `package:linkrunner/main.dart` has the same values, so `PaymentStatus.PAYMENT_CANCELLED.name` also works.

| Status | Use it when | Effect |
| ------ | ----------- | ------ |
| `PAYMENT_INITIATED` | The user started paying, such as opening the checkout or payment sheet. | Stored for reports and analytics. Not added to revenue and not sent to ad networks. |
| `PAYMENT_COMPLETED` (default) | The charge succeeded. | Added to revenue and paying users. Sent to ad networks when the event name is mapped. |
| `PAYMENT_FAILED` | The charge was declined or errored. | Stored for reports and analytics. Not added to revenue and not sent to ad networks. |
| `PAYMENT_CANCELLED` | The user backed out before paying, or you refunded it. Send it with the same event name, `paymentId`, `amount`, and `currency` as the completed payment. | Stored for reports and analytics. The payment no longer counts as revenue and nothing is sent to ad networks. |

Linkrunner keeps one payment per `paymentId`, event name, and status, so a retry with the same values is recorded once. See [Payment status](/sdk/track-payments#payment-status) for a full lifecycle example.

<Note>

The event name is stored exactly as you send it. If you used one of the old payment types, pass it in uppercase exactly as before, such as `FIRST_PAYMENT` or `DEFAULT`, so your existing mappings and reports keep working. A different spelling such as `first_payment` is a new payment type. Any other name, such as `purchase`, is also stored as sent, and you need to add a mapping for it in the dashboard before it reaches ad networks.

</Note>

<Note>

`capturePayment` and `removePayment` are deprecated. They still work in 5.0.0 and show a deprecation warning, and they will be removed in a future major version. Use `trackEvent` with the payment keys instead. Apps on `linkrunner` 4.x keep working unchanged. To move, see [Migrate payments to in-app events](/sdk/migrate-to-track-event).

</Note>

## Ecommerce Events

> **Minimum SDK Version:** Ecommerce Event Manager requires `linkrunner` **v3.7.0** or above. Please ensure your SDK is updated before using this feature.

If you are tracking Ecommerce events to sync with Meta or Google, you must format your `eventData` to include the required fields. **You also need to map your custom event to the standard commerce event in the Linkrunner Dashboard.**

For detailed explanations of the required fields like `content_ids`, `contents`, and `value`, refer to our [Meta Commerce Manager documentation](/ecommerce-manager/meta-commerce-manager#understanding-event_data) or [Google Commerce Manager documentation](/ecommerce-manager/google-commerce-manager#understanding-event_data-for-google).

### Add To Cart Example

Use the `trackEvent` method to send an `AddToCart` event:

```dart
Future<void> trackAddToCart() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'add_to_cart', // Map this custom event to "AddToCart" (Meta) or "add_to_cart" (Google) in the Linkrunner Dashboard. See: /ecommerce-manager/meta-commerce-manager, /ecommerce-manager/google-commerce-manager
      eventData: {
        'content_ids': ['product_123'],
        'contents': [
          {
            'id': 'product_123', // Matches content_ids
            'quantity': 1,
            'item_price': 49.99
          }
        ],
        'content_type': 'product',
        'currency': 'USD',
        'value': 49.99,
        'num_items': 1
      },
    );
    print('Add To Cart event tracked successfully');
  } catch (e) {
    print('Error tracking Add To Cart event: $e');
  }
}
```

### View Content Example

Use the `trackEvent` method to send a `ViewContent` event:

```dart
Future<void> trackViewContent() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'view_item', // Map this custom event to "ViewContent" (Meta) or "view_item" (Google) in the Linkrunner Dashboard. See: /ecommerce-manager/meta-commerce-manager, /ecommerce-manager/google-commerce-manager
      eventData: {
        'content_ids': ['product_123'],
        'contents': [
          {
            'id': 'product_123', // Matches content_ids
            'quantity': 1,
            'item_price': 49.99
          }
        ],
        'content_type': 'product',
        'currency': 'USD',
        'value': 49.99,
        'num_items': 1
      },
    );
    print('View Content event tracked successfully');
  } catch (e) {
    print('Error tracking View Content event: $e');
  }
}
```

### Payment / Purchase Example

Use `trackEvent` with the [payment keys](#tracking-payments) and the ecommerce fields in `eventData` to send a `Purchase` event:

```dart
Future<void> trackPurchase() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'purchase', // Map this event to "Purchase" (Meta) or "ecommerce_purchase" (Google) in the Linkrunner Dashboard
      eventData: {
        'amount': 49.99, // Order total, sent to ad networks as the value
        'paymentId': 'payment_456',
        'currency': 'USD',
        'userId': 'user_123',
        'status': 'PAYMENT_COMPLETED', // Optional, the default
        'content_ids': ['product_123'],
        'contents': [{'id': 'product_123', 'quantity': 1, 'item_price': 49.99}],
        'content_type': 'product',
        'num_items': 1,
        'order_id': 'order_abc123', // Required for Purchase events
      },
    );
  } catch (e) {
    print('Error tracking payment: $e');
  }
}
```

> **Note:** For more information on testing and verifying your ecommerce events, please see our [Meta Commerce Manager](/ecommerce-manager/meta-commerce-manager#testing-ecommerce-events) or [Google Commerce Manager](/ecommerce-manager/google-commerce-manager#verifying-events-in-google-ads) guide.

## Tracking Custom Events

<Note>

From `linkrunner` plugin 3.10.0, custom events automatically include the `user_id` you set during `signup()` / `setUserData()`. The SDK stores this identifier securely on-device and attaches it to every `trackEvent` call, so you no longer need to pass it manually. Events tracked before signup are sent without a `user_id`.

</Note>

<Note>

Events are stored for all users, including organic ones. Events from users with no matching click are stored without campaign attribution. Call [`.signup`](#user-identification-required) so events are linked to a user. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page. To record revenue, add the [payment keys](#tracking-payments) to `eventData`.

</Note>

Track custom events in your app:

```dart
Future<void> trackEvent() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'purchase_initiated', // Event name
      eventData: { // Optional: event parameters
        'product_id': '12345',
        'category': 'electronics',
      },
      eventId: 'order_12345', // Optional: Your own unique event identifier (String or num)
    );
    print('Event tracked successfully');
  } catch (e) {
    print('Error tracking event: $e');
  }
}
```

#### Parameters for `LinkRunner().trackEvent`

- `eventName`: `String` (required) - Name of the event to track
- `eventData`: `Map<String, dynamic>` (optional) - [Event parameters](/features/event-parameters): key-value pairs that describe the event, including the Meta and Google ecommerce keys. Add `amount`, `paymentId`, `currency`, and `userId` to make it a payment. See [Tracking Payments](#tracking-payments).
- `eventId`: `Object` (optional) - Your own unique identifier for the event (`String` or `num`), useful for deduplication and correlating with your backend

### Event parameters

Put details that change from one event to the next, such as a plan or a product category, in `eventData` instead of creating one event per variant. Track `purchase` with a `plan` parameter, not `purchase_gold` and `purchase_silver`. You can then filter and break down the event by each parameter in the dashboard. See [Event parameters](/features/event-parameters) for value types, limits, and reserved keys.

```dart
await LinkRunner().trackEvent(
  eventName: 'purchase',
  eventData: {
    'plan': 'gold',
    'billing_period': 'yearly',
    'is_trial': false,
  },
);
```

### Revenue Sharing with Ad Networks

Send revenue to ad networks such as Google Ads and Meta as a [payment](#tracking-payments). Meta and Google receive the value and currency from the payment `amount` and `currency`, so send the order total as `amount`. Linkrunner does not add up item prices.

Put the payment keys and the product details in `eventData`. Meta receives `content_ids`, `contents`, `content_type`, `num_items`, and `order_id`. Google receives `content_ids` as item IDs.

```dart
Future<void> trackPurchase() async {
  try {
    await LinkRunner().trackEvent(
      eventName: 'purchase',
      eventData: {
        'amount': 149.99, // Order total, sent to ad networks as the value
        'paymentId': 'order_12345',
        'currency': 'USD',
        'userId': 'user_123',
        'content_ids': ['product_123'],
        'num_items': 1,
        'order_id': 'order_12345',
      },
    );
  } catch (e) {
    print('Error tracking payment: $e');
  }
}
```

An `amount` in `eventData` is revenue only when `paymentId` and `currency` are there too. On its own it is ordinary event data. Revenue is shared only when **Send Revenue** is turned on for the event's mapping in the dashboard. See [Meta Ads](/ad-networks/meta-ads) and [Google Ads](/ad-networks/google-ads).

## Enhanced Privacy Controls

The SDK offers options to enhance user privacy:

```dart
// Enable PII (Personally Identifiable Information) hashing
LinkRunner().enablePIIHashing(true);
```

When PII hashing is enabled, sensitive user data like name, email, and phone number are hashed using SHA-256 before being sent to Linkrunner servers.

## Disabling AAID Collection

<Note>

**SDK Version Requirement:** The AAID collection disable functionality requires `linkrunner` plugin 3.5.0 or later.

</Note>

The SDK provides options to disable AAID (Google Advertising ID) collection. This is useful for apps targeting children or families to comply with Google Play's Family Policy.

<Warning>

Disabling AAID collection is not recommended unless absolutely necessary. The GAID is a primary signal for Google Ads attribution and install matching, so disabling it reduces attribution accuracy. Only disable it if your app is built for children or families and must comply with Google Play's Family Policy.

</Warning>

### Disable AAID Collection

To disable AAID collection, call `setDisableAaidCollection` before SDK initialization:

```dart
// Disable AAID collection
LinkRunner().setDisableAaidCollection(true);

// Check if AAID collection is disabled (returns a Future<bool>)
final bool isDisabled = await LinkRunner().isAaidCollectionDisabled();
```

When AAID collection is disabled, the SDK will not collect or send the Google Advertising ID (GAID) to Linkrunner servers.

### Removing AD_ID Permission

If you want to completely remove the `AD_ID` permission from your app's manifest (for example, for apps targeting children), you can override the SDK's permission declaration in your `android/app/src/main/AndroidManifest.xml`. For detailed instructions on revoking the AD_ID permission, including Google's policy requirements for apps targeting children and Android 13+ (API 33+), see the [Revoking the AD_ID Permission](#revoking-the-ad_id-permission) section above.

## Privacy mode

Use privacy mode for apps directed at children. It stops the native SDKs from collecting any device-level identifier. On Android: no Google Advertising ID, App Set ID or Android ID, no local IP address, no carrier name and no Meta install referrer. On iOS: no IDFA, no ATT prompt, no IDFV, no Google on-device conversion value, no user-assigned device name and no SKAdNetwork conversion values. Only the SDK's install instance ID identifies the install.

It needs native Android SDK 5.1.0 and iOS SDK 5.1.0. Use `linkrunner` 5.1.0 or later.

Pass `true` as the sixth argument of `init`, after `debug`:

```dart
await LinkRunner().init(
  'YOUR_PROJECT_TOKEN',
  null, // secretKey
  null, // keyId
  false, // disableIdfa
  false, // debug
  true, // privacyMode
);
```

The SDK saves the setting. `true` stays on across launches until you call `init` with `privacyMode` set to `false`. If you leave the argument out, the SDK keeps the saved value.

When privacy mode is on:

- On iOS, skip the `NSUserTrackingUsageDescription` step in [iOS Configuration](#ios-configuration). You don't need the SKAdNetwork keys either.
- On Android, [revoke the `AD_ID` permission](#revoking-the-ad_id-permission), because the SDK still declares it.

For everything privacy mode removes, what is still sent, and how it changes your store privacy answers, see [Privacy mode](/sdk/data-collection#privacy-mode).

## Privacy manifest (iOS)

`linkrunner` 5.3.2 and later include it. Run `pod install` after upgrading. See [Privacy manifest](/sdk/data-collection#privacy-manifest).

## Preload attribution

For apps that ship preloaded on Android phones. Call `setPreinstallAttribution` before `init` in the build you give one preload partner, never in your Google Play build. The partner is required, the campaign and site ID are optional. The SDK also reads preload markers that a phone maker sets on the device by itself, with no code. Requires `linkrunner` 5.4.0 or later. Android only. On iOS the call does nothing.

```dart
import 'package:linkrunner/linkrunner.dart';

await LinkRunner().setPreinstallAttribution(
  partner: 'xiaomi',
  campaign: 'diwali_2026', // Optional
  siteId: 'redmi_note_15', // Optional
);
await LinkRunner().init('YOUR_PROJECT_TOKEN');
```

For the markers, how they are credited and how to turn it on for your project, see [Preload attribution](/affiliate-partners/preload-attribution).

## Uninstall Tracking

### Before you begin

Here's what you need to know before getting started:

**Requirements:**

- `linkrunner` plugin 3.2.2 or later
- [Firebase in your Flutter project (Android)](https://firebase.google.com/docs/flutter/setup)
- [Registering your app with APNs (iOS)](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns)

### Android

Connect Firebase Cloud Messaging (FCM) with Linkrunner

<AccordionGroup>

<Accordion title="FCM HTTP v1 API">

To configure FCM HTTP V1 for uninstalls:

**Enable the FCM API:**

1. Go to the [FCM console](https://console.firebase.google.com).
2. Select a project.
3. Go to **Project Overview** > **Project settings**.
4. Copy the Project ID. This will be required in a later step.
   ![Project ID](/images/firebase-project-id.png)
5. Go to the **Cloud Messaging** tab.
6. Make sure that Firebase Cloud Messaging API (V1) is set to Enabled.

**Create a custom role for Linkrunner Uninstall:**

1. Go to the **Service accounts** tab.
2. Click **Manage service account permissions**.
3. A new browser tab opens in Google Cloud Platform.
4. In the side menu, select **Roles**.
5. Click **+ Create role**.
6. Enter the following details:
   - **Title**: Linkrunner Uninstalls
   - **ID**: lr_uninstalls
   - **Role launch stage**: General availability
7. Click **+ Add permissions**.
8. In **Enter property name or value** field, enter `cloudmessaging.messages.create` and select it from the search results.
   ![Google Cloud Permission](/images/google-cloud-permission.png)
9. Check the **cloudmessaging.messages.create** option and click **Add**.
10. Click **Create**.

**Assign Linkrunner the FCM uninstall role:**

1. In the side menu, select **IAM**.
2. Open the **View by Principals** tab.
3. Click **Grant Access**.
4. In **Add Principals** -> **New principals** field, enter `lr-uninstalls-tracking@lr-uninstalls-tracking.iam.gserviceaccount.com`
5. In **Assign Roles** -> **Select a role** field, enter `Linkrunner Uninstalls` and select it from the search results.
6. Click **Save**.

The Linkrunner service account has been assigned the role of Linkrunner Uninstalls.

</Accordion>

<Accordion title="Linkrunner Dashboard">

1. In Linkrunner, go to **Settings** > **Uninstall Tracking**.
2. Under the **Android** tab, enter the Firebase Project ID that you copied initially and click **Save**.

![Uninstall Tracking](/images/uninstall-tracking-dashboard-android.png)

</Accordion>

<Accordion title="Integrate with Linkrunner SDK">

Follow these instructions to integrate FCM with the Linkrunner SDK:

1. **Set up Firebase Cloud Messaging:**

Set up Firebase Cloud Messaging in your flutter app. See the [Firebase Cloud Messaging documentation](https://firebase.google.com/docs/cloud-messaging/flutter/client) for detailed instructions.

2. Configure your app to provide the device's push token to the Linkrunner SDK.

```dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:linkrunner/main.dart';

class MyFirebaseMessagingService {

    static Future<void> initialize() async {
        // Fetch FCM token and set in Linkrunner SDK
        String? token = await FirebaseMessaging.instance.getToken();
        if (token != null) {
            await LinkRunner().setPushToken(token);
        }
    }

    static void setupTokenRefresh() {
        // Receive new FCM token and set in Linkrunner SDK
        FirebaseMessaging.instance.onTokenRefresh
            .listen((fcmToken) async {
                await LinkRunner().setPushToken(fcmToken);
            })
            .onError((err) {
                // Error getting token.
            });
    }

    static void setupMessageListener() {
        FirebaseMessaging.onMessage.listen((RemoteMessage message) {
            if (message.data.containsKey("lr-uninstall-tracking")) {
                return;
            } else {
                // Handle other data payloads here
            }
        });
    }
}
```

Custom implementations of FCM's `onMessageReceived` method can unintentionally make uninstall push notifications visible to users, disrupting the intended silent experience. To avoid this, ensure your logic checks if the message contains `lr-uninstall-tracking` and handles it accordingly, as shown in the code example above.

</Accordion>

</AccordionGroup>

### iOS

Connect APNs with Linkrunner

<AccordionGroup>

<Accordion title="Apple Developer Portal">

Get the required credentials from the Apple Developer Portal:

**APNs Authentication Key (p8) and Key ID:**

- Go to the [Apple Developer Portal](https://developer.apple.com/account).
- Select **Identifiers** under **Certificates, IDs & Profiles**.
- Click on the app you want to track uninstalls for. Then, under **Capabilities**, search for **Push Notifications** and enable it.
- Under **Certificates, IDs & Profiles**, select **Keys** and click on plus (+) icon to create a key. Enable APNs when creating the key and download the key file (p8).
- The Key ID can be found in the **Keys** tab.

**Bundle ID and Team ID:**

- Under **Identifiers**, click on your app and you will see the Bundle ID and Team ID (App ID Prefix).

</Accordion>

<Accordion title="Linkrunner Dashboard">

1. In Linkrunner, go to **Settings** > **Uninstall Tracking**.
2. Under the **iOS** tab, upload the APNs Authentication Key (p8) file and enter the Key ID, Bundle ID and Team ID (App ID Prefix) that you copied from the Apple Developer Portal.

![Uninstall Tracking](/images/uninstall-tracking-dashboard-ios.png)

</Accordion>

<Accordion title="Integrate with Linkrunner SDK">

Follow these instructions to integrate FCM with the Linkrunner SDK:

1. **Set up Firebase Cloud Messaging:**

Set up Firebase Cloud Messaging in your flutter app if you haven't already. See the [Firebase Cloud Messaging documentation](https://firebase.google.com/docs/cloud-messaging/flutter/client) for detailed instructions.

2. Configure your app to provide the device's APNs token to the Linkrunner SDK.

```dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:linkrunner/main.dart';

class MyFirebaseMessagingService {

    static Future<void> initialize() async {
        // Fetch APNs token and set in Linkrunner SDK
        String? token = await FirebaseMessaging.instance.getAPNSToken();
        if (token != null) {
            await LinkRunner().setPushToken(token);
        }
    }
}
```

</Accordion>

</AccordionGroup>

## Function Placement Guide

| Function | Requirement | Where to Place | When to Call |
| --- | --- | --- | --- |
| [`LinkRunner().init`](/sdk/flutter#initialization-required) | Required | App initialization | Once when app starts |
| [`LinkRunner().signup`](/sdk/flutter#user-identification-required) | Required | Identification flow (sign-up or login) | Once per user on each install, the first time the user is identified on that install |
| [`LinkRunner().setCustomerUserId`](/sdk/flutter#setting-the-customer-user-id) | Optional | App initialization or identification flow | After `init`, when your user ID is known before or without `signup` |
| [`LinkRunner().handleDeeplink`](/sdk/flutter#handle-deeplink) | Required | Deep link entry points | When a link opens the installed app (launch and while running) |
| [`LinkRunner().getAttributionData`](/sdk/flutter#getting-attribution-data) | Optional | Attribution data handling flow | After `init` on the first open, for [deferred deep linking](/sdk/flutter#deferred-deep-linking), and whenever attribution data is needed |
| [`LinkRunner().setAdditionalData`](/sdk/flutter#setting-clevertap-id) | Optional | Integration code | When third-party integration IDs are available |
| [`LinkRunner().setUserData`](/sdk/flutter#setting-user-data) | Optional | App start, authentication or profile update logic | Right after `init` with your analytics IDs, and when user details become available |
| [`LinkRunner().trackEvent`](/sdk/flutter#tracking-custom-events) | Optional | Throughout app | When specific user actions occur, including [ecommerce events](/sdk/flutter#ecommerce-events) |
| [`LinkRunner().trackEvent` with payment keys](/sdk/flutter#tracking-payments) | Optional | Payment processing | When user makes a payment, including [ecommerce purchases](/sdk/flutter#ecommerce-events) |
| [`LinkRunner().setPushToken`](/sdk/flutter#uninstall-tracking) | Optional | Push notification setup | When FCM (Android) or APNs (iOS) token is available |
| [`LinkRunner().setConsent`](/sdk/flutter#google-integrated-conversion-measurement-optional) | Optional | App initialization or consent flow | Before `init`, and again when consent changes |
| [`LinkRunner().enablePIIHashing`](/sdk/flutter#enhanced-privacy-controls) | Optional | Privacy settings | When you want to enable PII hashing |
| [`LinkRunner().setDisableAaidCollection`](/sdk/flutter#disable-aaid-collection) | Optional | App initialization or privacy settings | Before `init`, when you need to disable AAID collection on Android |
| [`LinkRunner().isAaidCollectionDisabled`](/sdk/flutter#disable-aaid-collection) | Optional | Privacy settings or compliance checks | When you need to check AAID collection status on Android |

## Complete Example

A minimal `lib/main.dart` that initializes the SDK, routes a deferred deep link, handles links that open the app, identifies the user and tracks a payment. It needs the `linkrunner` and `app_links` packages (see [Step 1](#step-1-add-the-package) and [Handle Deeplink](#handle-deeplink)). Replace `YOUR_PROJECT_TOKEN` with your [project token](https://dashboard.linkrunner.io/dashboard?s=members&m=documentation).

```dart
import 'dart:async';

import 'package:app_links/app_links.dart';
import 'package:flutter/material.dart';
import 'package:linkrunner/main.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MyApp());
}

class MyApp extends StatefulWidget {
  const MyApp({super.key});

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  final _appLinks = AppLinks();
  StreamSubscription<Uri>? _linkSubscription;
  String _status = 'Initializing...';

  @override
  void initState() {
    super.initState();
    _setUpLinkrunner();
  }

  Future<void> _setUpLinkrunner() async {
    // 1. Initialize once, and wait for it before any other Linkrunner call
    await LinkRunner().init(
      'YOUR_PROJECT_TOKEN',
      null, // secretKey (SDK signing)
      null, // keyId (SDK signing)
      false, // disableIdfa
      false, // debug: see /quickstart#verify-your-setup
    );

    // 2. Deferred deep link: first open after install from a Linkrunner link
    try {
      final attribution = await LinkRunner().getAttributionData();
      final deferred = attribution?.deeplink;
      if (deferred != null && deferred.isNotEmpty) {
        _navigate(deferred);
      }
    } catch (e) {
      debugPrint('getAttributionData failed: $e');
    }

    // 3. Links that open the installed app (at launch and while running)
    _linkSubscription = _appLinks.uriLinkStream.listen((Uri uri) async {
      String destination = uri.toString();
      try {
        final DeeplinkData? result = await LinkRunner().handleDeeplink(destination);
        if (result?.deeplink != null) {
          destination = result!.deeplink!;
        }
      } catch (e) {
        debugPrint('handleDeeplink failed: $e');
      }
      _navigate(destination);
    });

    if (mounted) setState(() => _status = 'Initialized');
  }

  // 4. Call when the user finishes sign-up or logs in on this install
  Future<void> onUserIdentified(String userId, String email) async {
    await LinkRunner().signup(
      userData: LRUserData(id: userId, email: email),
    );
  }

  // 5. Call when a payment succeeds
  Future<void> onPaymentCompleted(String userId) async {
    await LinkRunner().trackEvent(
      eventName: 'purchase',
      eventData: {
        'amount': 1499.0,
        'paymentId': 'order_123',
        'currency': 'INR',
        'userId': userId,
        'status': PaymentStatus.PAYMENT_COMPLETED.name,
      },
    );
  }

  void _navigate(String url) {
    // Replace with your router, for example parse the path and push a route
    debugPrint('Navigate to $url');
  }

  @override
  void dispose() {
    _linkSubscription?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('Linkrunner Demo')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text('Linkrunner: $_status'),
              ElevatedButton(
                onPressed: () => onUserIdentified('user_123', 'user@example.com'),
                child: const Text('Sign up'),
              ),
              ElevatedButton(
                onPressed: () => onPaymentCompleted('user_123'),
                child: const Text('Pay'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
```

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
