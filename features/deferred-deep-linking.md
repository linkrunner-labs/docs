---
title: "Deferred Deep Linking"
description: "Configure deferred deep links in campaigns to direct users to specific content after app installation"
---

# Deferred Deep Linking

<p class="vp-lead">Configure deferred deep links in campaigns to direct users to specific content after app installation</p>

Direct users to specific screens after they install your app from a campaign link. Works on Android & iOS.

<Note>

For Meta App Promotion campaigns, you can add the app link in Meta Ads Manager. Linkrunner syncs the Meta ad creative app link and returns it from `getAttributionData()`. Manual ad set and ad creative deep links saved in Linkrunner override synced Meta links.

</Note>

<Note>

Google App Campaigns have no Linkrunner link to click. Set the deep link on the Google campaign in Linkrunner instead. This covers iOS installs that Google credits through ICM, see [Deferred deep links with ICM](/features/google-icm#deferred-deep-links).

</Note>

## Quick Example

**Campaign Setup:** Enable deferred deep linking, set URL to `get.yourdomain.com/product/123`

**What Happens:**

1. User clicks campaign link (no app installed)
2. Redirects to App Store/Google Play
3. User installs and opens app
4. After `init`, the app calls `getAttributionData()` and receives the deep link
5. Navigate user to product page

## Setup

### 1. Create Campaign with Deep Link

![Create Campaign Screenshot](/images/create-campaign.png)

In the [Linkrunner Dashboard](https://dashboard.linkrunner.io/dashboard?m=create-campaign):

1. Click **"Create Campaign"**
2. Enable **"Deferred Deep Linking"** toggle
3. Enter deep link URL: `get.yourdomain.com/product/123`

**URL Format:**

```
get.yourdomain.com/product/sneakers-123
get.yourdomain.com/promo/SAVE20
get.yourdomain.com/onboarding?type=premium
```

### 2. Handle in Your App

A deferred deep link is delivered on the first open after the install. Read it with `getAttributionData()` once `init` has finished, and route to its `deeplink` field when it is present. The same result also carries `campaignData`.

`handleDeeplink` is not part of this flow. Use it for links that open an app that is already installed, see [Deep linking setup](/features/deep-linking-setup).

`getAttributionData()` waits up to 5 seconds for the SDK to send the install, then makes one request, with no retry. If `deeplink` is empty on the first open, the install may be organic, or Linkrunner may not have processed the attribution yet. Calling `getAttributionData()` again later in the session can return the attributed result. If the request fails, the call fails with an error on Android (including the cross-platform SDKs on Android) and returns a result without `deeplink` on iOS.

In each example, `openDeepLink` stands for your app's own routing.

<Tabs>

<Tab title="Android">

`init` runs in your `Application` class, as in the [Quickstart](/quickstart#initialize-the-sdk). Both calls are suspend functions. If `init` is still running, `getAttributionData()` waits for it.

```kotlin
// MyApplication.kt
import android.app.Application
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        CoroutineScope(Dispatchers.IO).launch {
            LinkRunner.getInstance().init(
                context = applicationContext,
                token = "YOUR_PROJECT_TOKEN",
                debug = false // Leave false; see /quickstart#verify-your-setup
            )
        }
    }
}
```

```kotlin
// MainActivity.kt, inside onCreate
// Imports: androidx.lifecycle.lifecycleScope, io.linkrunner.sdk.LinkRunner, kotlinx.coroutines.launch
lifecycleScope.launch {
    LinkRunner.getInstance().getAttributionData()
        .onSuccess { attribution ->
            attribution.deeplink?.let { openDeepLink(it) }
        }
        .onFailure {
            // The request failed: continue without a deep link
        }
}
```

[Getting attribution data in the Android SDK](/sdk/android#getting-attribution-data)

</Tab>

<Tab title="iOS">

Run this in an async context at startup, for example a SwiftUI `.task` modifier on your root view.

```swift
import LinkrunnerKit

await LinkrunnerSDK.shared.initialize(
    token: "YOUR_PROJECT_TOKEN",
    debug: false // Leave false; see /quickstart#verify-your-setup
)

let attribution = await LinkrunnerSDK.shared.getAttributionData()
if let deeplink = attribution.deeplink, !deeplink.isEmpty {
    openDeepLink(deeplink)
}
```

[Getting attribution data in the iOS SDK](/sdk/ios#getting-attribution-data)

</Tab>

<Tab title="React Native">

```javascript
import linkrunner from "rn-linkrunner";

async function startLinkrunner() {
    // debug is the fifth argument and defaults to false; see /quickstart#verify-your-setup
    await linkrunner.init("YOUR_PROJECT_TOKEN");

    try {
        const attribution = await linkrunner.getAttributionData();
        if (attribution?.deeplink) {
            openDeepLink(attribution.deeplink);
        }
    } catch (error) {
        // The request failed: continue without a deep link
    }
}
```

[Getting attribution data in the React Native SDK](/sdk/react-native#getting-attribution-data)

</Tab>

<Tab title="Flutter">

```dart
import 'package:linkrunner/linkrunner.dart';

Future<void> startLinkrunner() async {
  // debug is the fifth argument and defaults to false; see /quickstart#verify-your-setup
  await LinkRunner().init('YOUR_PROJECT_TOKEN');

  try {
    final attribution = await LinkRunner().getAttributionData();
    final deeplink = attribution?.deeplink;
    if (deeplink != null && deeplink.isNotEmpty) {
      openDeepLink(deeplink);
    }
  } catch (e) {
    // The request failed: continue without a deep link
  }
}
```

[Getting attribution data in the Flutter SDK](/sdk/flutter#getting-attribution-data)

</Tab>

<Tab title="Expo">

Expo apps call the SDK through `rn-linkrunner`, so use the React Native code.

[Getting attribution data in the React Native SDK](/sdk/react-native#getting-attribution-data)

</Tab>

<Tab title="Capacitor">

```javascript
import linkrunner from "capacitor-linkrunner";

async function startLinkrunner() {
    // debug is the fifth argument and defaults to false; see /quickstart#verify-your-setup
    await linkrunner.init("YOUR_PROJECT_TOKEN");

    try {
        const attribution = await linkrunner.getAttributionData();
        if (attribution?.deeplink) {
            openDeepLink(attribution.deeplink);
        }
    } catch (error) {
        // The request failed: continue without a deep link
    }
}
```

[Getting attribution data in the Capacitor SDK](/sdk/capacitor#getting-attribution-data)

</Tab>

<Tab title="Cordova">

The Cordova plugin returns the attribution data inside a `data` field.

```javascript
document.addEventListener("deviceready", async function () {
    await linkrunner.init({
        token: "YOUR_PROJECT_TOKEN",
        debug: false, // Leave false; see /quickstart#verify-your-setup
    });

    try {
        const result = await linkrunner.getAttributionData();
        const deeplink = result && result.data && result.data.deeplink;
        if (deeplink) {
            openDeepLink(deeplink);
        }
    } catch (error) {
        // The request failed: continue without a deep link
    }
}, false);
```

[Getting attribution data in the Cordova SDK](/sdk/cordova#getting-attribution-data)

</Tab>

</Tabs>

Using Unity? See the [Unity guide](/sdk/unity).

## Common Use Cases

**Product Links:** `get.yourdomain.com/product/sneakers-123` → Opens product page

**Promo Codes:** `get.yourdomain.com/promo/SAVE20` → Opens promo with code applied

**Onboarding:** `get.yourdomain.com/onboarding?trial=30days` → Custom onboarding flow

**Referral tracking:** `get.yourdomain.com/product/123?referrer=jane` → Deep link + attribution ([learn more](/features/referral-codes))

## Testing

1. Create test campaign with deferred deep linking enabled
2. Uninstall app completely
3. Click campaign link on mobile device
4. Install and verify you land on the correct screen

<Warning>Always test on real devices before launching campaigns.</Warning>

## Troubleshooting

**No deep link returned?** Check that deferred deep linking is enabled in campaign settings and URL is formatted correctly.

**Navigation fails?** Add logging to your URL parsing logic, verify route names match your app's navigation structure, and test with simple paths first.

**No `deeplink` on the first open?** Check that the app was installed from the campaign link (not directly from the store) and that `getAttributionData()` runs after `init` has finished. If attribution was not processed yet, call `getAttributionData()` again later in the session.

---

Questions? Contact <support@linkrunner.io>
