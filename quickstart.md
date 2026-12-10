---
title: "Quickstart"
description: "Get Linkrunner attributing your installs in under 10 minutes"
---

# Quickstart

<p class="vp-lead">Get Linkrunner attributing your installs in under 10 minutes</p>

<Note>

**Using an AI coding agent?** You can skip the manual steps below. Install the Linkrunner skill for your platform and let Claude Code, Cursor, Copilot, or Windsurf integrate the SDK and deep links for you:

```bash
npx @linkrunner/skills list           # see all platforms
npx @linkrunner/skills add flutter    # e.g. Flutter
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

<Note>

**Prefer to set up in a chat?** Add the Linkrunner connector to Claude and ask it to "set up Linkrunner attribution for my app". It creates your project and gives you the SDK token, with no dashboard steps. See [Set up and use Linkrunner from Claude](/features/mcp).

</Note>

This guide walks you through the six steps every Linkrunner integration follows. Each step links out to platform-specific instructions when you need them.

For mobile SDK testing, [Open SDK Console](https://dashboard.linkrunner.io/dashboard/sdk-console/register-test-device) in the dashboard. It helps you register a test device and verify SDK events.

## 1. Create a Project & Get Your Token

1. Sign in to the [Linkrunner Dashboard](https://dashboard.linkrunner.io).
2. Create a new project (or open an existing one).
3. Copy your **Project Token** from the [SDK Console](https://dashboard.linkrunner.io/dashboard/sdk-console/register-test-device). For a website, copy the **Web project token** from [Settings → Project Details](https://dashboard.linkrunner.io/dashboard/settings/project-details) instead. See [Set up a website project](/features/website-projects).
4. (Optional, recommended for production) Grab your **Secret Key** and **Key ID** from [Dashboard → Settings → SDK Signing](https://dashboard.linkrunner.io/settings?s=sdk-signing) to enable request signing.

## 2. Install the SDK

Pick your platform and follow the install steps in the corresponding SDK guide.

<Tabs>

<Tab title="React Native">

```bash
npm install rn-linkrunner
# or
yarn add rn-linkrunner
```

[Full React Native guide →](/sdk/react-native)

</Tab>

<Tab title="Flutter">

```bash
flutter pub add linkrunner
```

[Full Flutter guide →](/sdk/flutter)

</Tab>

<Tab title="iOS">

```ruby
# Podfile
pod 'LinkrunnerKit'
```

[Full iOS guide →](/sdk/ios)

</Tab>

<Tab title="Android">

```kotlin
// build.gradle.kts
implementation("io.linkrunner:android-sdk:5.3.0")
```

[Full Android guide →](/sdk/android)

</Tab>

<Tab title="Expo">

```bash
npx expo install expo-linkrunner rn-linkrunner
```

[Full Expo guide →](/sdk/expo)

</Tab>

<Tab title="Capacitor">

```bash
npm install capacitor-linkrunner
npx cap sync
```

[Full Capacitor guide →](/sdk/capacitor)

</Tab>

<Tab title="Cordova">

```bash
cordova plugin add cordova-plugin-linkrunner
```

[Full Cordova guide →](/sdk/cordova)

</Tab>

<Tab title="Unity">

Add the Android and iOS bridges, then drop in `LinkrunnerSDK.cs`. [Full Unity guide →](/sdk/unity)

</Tab>

</Tabs>

## 3. Initialize the SDK (Required)

Call `init` as early as possible in your app's startup, typically in your root component, `Application` class, or `AppDelegate`. Pass the optional `secretKey` and `keyId` if you set them up in step 1.

<Tabs>

<Tab title="React Native">

```javascript
import linkrunner from "rn-linkrunner";

await linkrunner.init(
    "YOUR_PROJECT_TOKEN",
    "YOUR_SECRET_KEY", // Optional
    "YOUR_KEY_ID",     // Optional
);
```

</Tab>

<Tab title="Flutter">

```dart
import 'package:linkrunner/linkrunner.dart';

await LinkRunner().init(
  'YOUR_PROJECT_TOKEN',
  'YOUR_SECRET_KEY', // Optional
  'YOUR_KEY_ID',     // Optional
);
```

</Tab>

<Tab title="iOS">

```swift
import LinkrunnerKit

try await LinkrunnerSDK.shared.initialize(
    token: "YOUR_PROJECT_TOKEN",
    secretKey: "YOUR_SECRET_KEY", // Optional
    keyId: "YOUR_KEY_ID"          // Optional
)
```

</Tab>

<Tab title="Android">

```kotlin
LinkRunner.getInstance().init(
    context = applicationContext,
    token = "YOUR_PROJECT_TOKEN",
    secretKey = "YOUR_SECRET_KEY", // Optional
    keyId = "YOUR_KEY_ID"          // Optional
)
```

</Tab>

<Tab title="Web">

```javascript
linkrunner.init({ token: "YOUR_WEB_SDK_TOKEN" });
```

</Tab>

</Tabs>

## 4. Identify the User (Required)

Call `signup` **once**, as soon as the user is identified, whether through signup or login. This is what ties the install (and any future events) to a user identifier and powers revenue and lifecycle attribution.

<Tabs>

<Tab title="React Native">

```javascript
await linkrunner.signup({
    user_data: {
        id: "user_123",        // Required
        name: "Jane Doe",      // Optional
        email: "jane@example.com",
        phone: "9876543210",
        is_first_time_user: true,
    },
});
```

</Tab>

<Tab title="Flutter">

```dart
await LinkRunner().signup(
  userData: LRUserData(
    id: 'user_123',
    name: 'Jane Doe',
    email: 'jane@example.com',
  ),
);
```

</Tab>

<Tab title="iOS">

```swift
try await LinkrunnerSDK.shared.signup(
    userData: LinkrunnerUserData(
        id: "user_123",
        name: "Jane Doe",
        email: "jane@example.com"
    )
)
```

</Tab>

<Tab title="Android">

```kotlin
LinkRunner.getInstance().signup(
    userData = UserDataRequest(
        id = "user_123",
        name = "Jane Doe",
        email = "jane@example.com"
    )
)
```

</Tab>

</Tabs>

<Note>

**`signup` is required.** `setUserData` is optional and is **not** a replacement for `signup`. Use it to send your product analytics IDs (you can call it right after `init`, without `id`) or user details that become available later, such as a phone number.

</Note>

## 5. Handle Deep Links

To unlock [remarketing](/features/remarketing) and deferred deep linking, forward incoming deep link URLs to Linkrunner. Each SDK exposes a `handleDeeplink` (or equivalent) method. See the SDK guide for the cold-start and warm-start hooks specific to your platform.

<CardGroup :cols="2">

<Card title="Deep Linking Setup" icon="link" href="/features/deep-linking-setup">

Configure universal links and app links for your domain.

</Card>

<Card title="Deferred Deep Linking" icon="link-slash" href="/features/deferred-deep-linking">

Route brand-new installs to the right in-app screen.

</Card>

</CardGroup>

## 6. Verify Your Setup

For mobile SDKs, use SDK Console to register a test device, verify SDK initialization, check attribution data, and test signup, custom events, and revenue events.

<Note>

For normal testing, registering the device in SDK Console is enough. Set `debug = true` in SDK init only if GAID collection is disabled on Android, or the ATT prompt is disabled on iOS so IDFA is unavailable. Remove `debug = true` before production.

</Note>

<CardGroup :cols="2">

<Card title="Run the integration test suite" icon="flask" href="/testing/integration-testing">

End-to-end checks for clicks, installs, events, and postbacks.

</Card>

<Card title="Troubleshoot attribution" icon="bug" href="/testing/testing-attribution-troubleshooting">

Common issues and how to debug them.

</Card>

</CardGroup>

## What to Build Next

<CardGroup :cols="2">

<Card title="Connect Ad Networks" icon="bullhorn" href="/ad-networks/meta-ads">

Hook up Meta, Google, TikTok, Snapchat, or LinkedIn.

</Card>

<Card title="Track Revenue" icon="circle-dollar" href="/api-reference/revenue-tracking">

Send purchases and tie them back to acquisition source.

</Card>

<Card title="Forward to Analytics" icon="chart-line" href="/analytics-integrations/mixpanel">

Pipe attribution into Mixpanel, Amplitude, PostHog, GA4, and more.

</Card>

<Card title="Build Remarketing Audiences" icon="users" href="/features/remarketing-guide">

Re-engage users with on-device event-based segments.

</Card>

<Card title="Create a Trackable Link" icon="link" href="/features/create-trackable-link">

Give each creator, partner, QR code or email its own link.

</Card>

</CardGroup>

## Need Help?

Email <support@linkrunner.io>. We typically respond within a few hours during business hours.
