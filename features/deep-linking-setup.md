---
title: "Deep Linking Setup"
description: "Complete guide to setting up, verifying, and debugging deep links with Linkrunner for React Native and Flutter apps"
---

# Deep Linking Setup

<p class="vp-lead">Complete guide to setting up, verifying, and debugging deep links with Linkrunner for React Native and Flutter apps</p>

Deep links allow users to navigate directly to specific content within your app by clicking on a URL. This guide walks you through the complete setup, from creating your verification config files and saving them in Linkrunner to making the necessary code changes in your app.

There are two primary approaches to deep linking:

1. **[HTTP/HTTPS Deep Links](#httphttps-deep-linking)**: URLs with `http://` or `https://` protocols that can open your app when clicked. Requires domain verification.
2. **[Custom URI Schemes](#custom-uri-schemes)**: URLs with a custom protocol like `myapp://` that are registered to your app. No verification needed.

---

## HTTP/HTTPS Deep Linking

HTTP/HTTPS deep links (including App Links on Android and Universal Links on iOS) require you to prove domain ownership before they work reliably. The setup has four parts:

1. Create your verification config files
2. Save them in Linkrunner
3. Update native configuration (Android & iOS)
4. Configure your app's navigation

### Step 1: Create Verification Config Files

<Tabs>

<Tab title="Android">

#### Create the Digital Asset Links file

Create a file named `assetlinks.json` with the following content:

```json
[
    {
        "relation": ["delegate_permission/common.handle_all_urls"],
        "target": {
            "namespace": "android_app",
            "package_name": "your.package.name",
            "sha256_cert_fingerprints": ["SHA-256:XX:XX:XX:..."]
        }
    }
]
```

Replace:

- `your.package.name` with your actual Android package name
- `SHA-256:XX:XX:XX:...` with your app's SHA-256 fingerprint

#### Get your app's SHA-256 fingerprint

For debug builds:

```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

For release builds:

```bash
keytool -list -v -keystore your_release_keystore.keystore -alias your_key_alias
```

Look for the "SHA-256 Certificate fingerprint" line in the output.

<Warning>

Debug and release builds are signed with different keystores, so they produce different SHA-256 fingerprints. App Links verification will only succeed for the build whose fingerprint is currently saved in Linkrunner.

Before testing or shipping a release build, either:

- Update the `sha256_cert_fingerprints` value in Linkrunner to your release keystore's fingerprint, or
- List both fingerprints in the array so debug and release builds both verify:

```json
"sha256_cert_fingerprints": [
    "SHA-256:DEBUG:FINGERPRINT:...",
    "SHA-256:RELEASE:FINGERPRINT:..."
]
```

If you use Google Play App Signing, get the release fingerprint from **Play Console → Setup → App integrity**, not your local upload keystore.

</Warning>

</Tab>

<Tab title="iOS">

#### Create the Apple App Site Association file

Create a file named `apple-app-site-association` (no file extension) with the following content:

```json
{
    "applinks": {
        "apps": [],
        "details": [
            {
                "appID": "TEAM_ID.BUNDLE_ID",
                "paths": ["/*"]
            }
        ]
    }
}
```

Replace:

- `TEAM_ID` with your Apple Developer Team ID (found in the [Apple Developer Portal](https://developer.apple.com/account) under Membership Details)
- `BUNDLE_ID` with your app's bundle identifier (found in your Xcode project settings)

The `paths` array can be customized to include only specific paths your app should handle. Use `/*` to handle all paths.

</Tab>

</Tabs>

### Step 2: Save Verification Config in Linkrunner

Linkrunner hosts your verification files automatically so you don't have to manage server configuration yourself.

1. Open [Settings → Deeplinks](https://dashboard.linkrunner.io/dashboard/settings/deeplinks) in your Linkrunner dashboard
2. Paste your `apple-app-site-association` JSON into **iOS Verification Object**
3. Paste your `assetlinks.json` content into **Android Verification Object**
4. Click **Save Changes**

Linkrunner will automatically host these files at:

- iOS: `https://your-domain.io/.well-known/apple-app-site-association`
- Android: `https://your-domain.io/.well-known/assetlinks.json`

### Step 3: Update Native Configuration

These changes are the same whether you're using React Native or Flutter.

<Tabs>

<Tab title="Android">

Open `android/app/src/main/AndroidManifest.xml` and add the following inside the `<activity>` section:

```xml
<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <!-- Your domain and subdomains. A Linkrunner sub-domain works the same way: add yourname.app-link.co -->
  <data android:scheme="https" android:host="example.com" />
  <data android:scheme="https" android:host="app.example.com" />
  <data android:scheme="https" android:host="store.example.com" />
</intent-filter>
```

#### Enable install detection (Continue to app popup)

To let the Linkrunner redirect page detect that your app is installed and show a [Continue to app popup](/features/link-redirection#open-in-app-popup) instead of sending the user to the store, declare an `asset_statements` link back to your subdomain.

Add the statement to `android/app/src/main/res/values/strings.xml`:

```xml
<string name="asset_statements" translatable="false">
  [{\"relation\": [\"delegate_permission/common.handle_all_urls\"],
    \"target\": {\"namespace\": \"web\", \"site\": \"https://your.subdomain.com\"}}]
</string>
```

Then reference it from `AndroidManifest.xml`, inside the `<application>` section:

```xml
<meta-data
  android:name="asset_statements"
  android:resource="@string/asset_statements" />
```

Replace `https://your.subdomain.com` with your Linkrunner subdomain. This is the app→site half of the Digital Asset Link. Linkrunner already hosts the site→app half at `/.well-known/assetlinks.json` on your subdomain.

</Tab>

<Tab title="iOS">

1. Open your iOS project in Xcode
2. Go to **Signing & Capabilities**
3. Add the **Associated Domains** capability
4. Add your domains:

```
applinks:example.com
applinks:app.example.com
applinks:store.example.com
```

Using a Linkrunner sub-domain? Add `applinks:yourname.app-link.co` the same way. Linkrunner hosts the `apple-app-site-association` file on it, as it does for a Branded sub-domain.

For more details, see the [official Apple documentation](https://developer.apple.com/documentation/xcode/supporting-associated-domains).

</Tab>

</Tabs>

### Step 4: Configure Navigation

This step maps link paths to screens and does not call the Linkrunner SDK. For Linkrunner links that open an installed app, also pass the URL to `handleDeeplink` and route to the `deeplink` it returns: see Handle Deeplink in the [React Native](/sdk/react-native#handle-deeplink) and [Flutter](/sdk/flutter#handle-deeplink) guides. Deferred deep links come from `getAttributionData()` instead, see [Deferred deep linking](/features/deferred-deep-linking).

<Tabs>

<Tab title="React Native">

React Native uses [React Navigation](https://reactnavigation.org/) for handling deep links.

```javascript
// App.js or your navigation configuration file
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

const Stack = createStackNavigator();

function App() {
    const linking = {
        prefixes: [
            "https://example.com",
            "https://app.example.com",
            "https://store.example.com",
        ],
        config: {
            screens: {
                Home: "",
                Profile: "profile/:id",
                Store: {
                    path: "store/:category?",
                    parse: {
                        category: (category) => category || "all",
                    },
                },
                "app.example.com": {
                    screens: {
                        AppSpecificScreen: ":id",
                    },
                },
                "store.example.com": {
                    screens: {
                        StoreSpecificScreen: ":id",
                    },
                },
            },
        },
    };

    return (
        <NavigationContainer linking={linking}>
            <Stack.Navigator>{/* Your screens */}</Stack.Navigator>
        </NavigationContainer>
    );
}

export default App;
```

</Tab>

<Tab title="Flutter">

Flutter uses [go_router](https://pub.dev/packages/go_router) or its own navigation system to handle deep links.

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  MyApp({Key? key}) : super(key: key);

  final GoRouter _router = GoRouter(
    initialLocation: '/',
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => HomeScreen(),
      ),
      GoRoute(
        path: '/profile/:id',
        builder: (context, state) {
          final id = state.params['id']!;
          return ProfileScreen(id: id);
        },
      ),
      GoRoute(
        path: '/app/:id',
        builder: (context, state) {
          final id = state.params['id']!;
          return AppSpecificScreen(id: id);
        },
      ),
      GoRoute(
        path: '/store/:category',
        builder: (context, state) {
          final category = state.params['category'] ?? 'all';
          return StoreScreen(category: category);
        },
      ),
    ],
    redirect: (context, state) {
      final uri = Uri.parse(state.location);
      if (uri.host == 'app.example.com') {
        return '/app/${uri.pathSegments.isNotEmpty ? uri.pathSegments.first : ''}';
      } else if (uri.host == 'store.example.com') {
        return '/store/${uri.pathSegments.isNotEmpty ? uri.pathSegments.first : 'all'}';
      }
      return null;
    },
  );

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      routerConfig: _router,
      title: 'My App',
    );
  }
}
```

</Tab>

</Tabs>

---

## Custom URI Schemes

Custom URI schemes use a custom protocol like `myapp://` and don't require domain verification. They're useful for backward compatibility or simpler setups.

### Native Configuration

<Tabs>

<Tab title="Android">

Open `android/app/src/main/AndroidManifest.xml` and add inside the `<activity>` section:

```xml
<intent-filter>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="myapp" />
</intent-filter>
```

</Tab>

<Tab title="iOS">

1. Open your iOS project in Xcode
2. Go to the **Info** tab
3. Add a new entry to **URL Types** with:
   - Identifier: Your app bundle identifier (e.g., `com.example.myapp`)
   - URL Schemes: Your custom scheme (e.g., `myapp`)

In `Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleTypeRole</key>
    <string>Editor</string>
    <key>CFBundleURLName</key>
    <string>com.example.myapp</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>myapp</string>
    </array>
  </dict>
</array>
```

</Tab>

</Tabs>

---

## Testing Your Deep Links

<Tabs>

<Tab title="Android">

Use `adb` to test:

```bash
# Test HTTP/HTTPS deep links
adb shell am start -a android.intent.action.VIEW -d "https://app.example.com/profile/123" your.package.name

# Test custom URI scheme
adb shell am start -a android.intent.action.VIEW -d "myapp://profile/123" your.package.name
```

If the HTTPS link opens the browser instead of your app, see [Debugging Domain Verification](#debugging-domain-verification).

</Tab>

<Tab title="iOS">

Use the iOS Simulator:

```bash
# Test HTTP/HTTPS deep links
xcrun simctl openurl booted "https://app.example.com/profile/123"

# Test custom URI scheme
xcrun simctl openurl booted "myapp://profile/123"
```

If the link opens Safari instead of your app, see [Debugging Domain Verification](#debugging-domain-verification).

</Tab>

<Tab title="Web">

Create actual links on your website and test on real devices:

- For HTTP/HTTPS links: `https://app.example.com/profile/123`
- For custom URI schemes: `myapp://profile/123`

</Tab>

</Tabs>

---

## Debugging Domain Verification

If an HTTPS link opens the browser instead of your app, domain verification is the usual cause. Work through these checks to find where it's failing.

<Note>

**Prefer to let your AI coding agent diagnose it?** Run:

```bash
npx @linkrunner/skills add deep-links
```

The skill runs the full gauntlet below automatically (hosted files, Apple CDN freshness, Android fingerprint + verification state, native wiring) and tells you exactly what is broken. See [Linkrunner Agent Skills](/ai-agent-skills).

</Note>

<Tabs>

<Tab title="Android">

<Steps>

<Step title="Check the hosted file">

Confirm the file Linkrunner hosts for you is live and correct:

```bash
curl https://your-domain.io/.well-known/assetlinks.json
```

If it returns a 404, your config isn't saved. Re-save it in [Project Settings → Domain Verification](https://dashboard.linkrunner.io/settings?sort_by=activity-1&s=store-verification). If it loads, check that `package_name` matches your app and `sha256_cert_fingerprints` includes the fingerprint of the keystore that signed the build you're testing.

You can also have Google's Digital Asset Links API validate it, which surfaces formatting errors:

```bash
curl "https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://your-domain.io&relation=delegate_permission/common.handle_all_urls"
```

</Step>

<Step title="Check the verification state">

On Android 12+, print the verification state of every domain in your manifest:

```bash
adb shell pm get-app-links your.package.name
```

```text
your.package.name:
    ID: 01234567-89ab-cdef-0123-456789abcdef
    Signatures: [F2:52:4D:82:...]
    Domain verification state:
      example.com: verified
      app.example.com: 1024
```

| State                                 | Meaning                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| `verified`                            | Verification passed. Links for this domain open your app.                          |
| `none`                                | Verification hasn't run yet. It runs automatically about 20 seconds after install. |
| `1024` (or higher) / `legacy_failure` | Verification failed. Check the fingerprint and hosted file.                        |
| `approved`                            | Manually approved, e.g. by the user in app settings.                               |
| `denied`                              | Manually disallowed by the user in app settings.                                   |

<Note>

On Android 11 and below, run `adb shell dumpsys package domain-preferred-apps` instead, and watch `adb logcat | grep IntentFilter` during install for verification messages.

</Note>

</Step>

<Step title="Clear the cached state and re-verify">

Android caches verification results, so fixing `assetlinks.json` has no effect until verification runs again. Clear the cached state and re-run it:

```bash
# Clear the cached verification state for all domains
adb shell pm set-app-links --package your.package.name 0 all

# Re-run verification against the hosted assetlinks.json
adb shell pm verify-app-links --re-verify your.package.name

# Wait a few seconds, then check the result
adb shell pm get-app-links your.package.name
```

Reinstalling the app also triggers a fresh verification pass.

</Step>

<Step title="Force-approve the domain while debugging (optional)">

To test your in-app navigation before verification passes, approve the domains manually. This is equivalent to the user enabling **Open supported links** in app settings:

```bash
adb shell pm set-app-links-user-selection --user cur --package your.package.name true all
```

If links open your app after this but verification still fails, the problem is in the hosted file or fingerprint, not your app code.

</Step>

</Steps>

</Tab>

<Tab title="iOS">

<Steps>

<Step title="Check the hosted file">

```bash
curl -v https://your-domain.io/.well-known/apple-app-site-association
```

If it returns a 404, re-save your config in [Project Settings → Domain Verification](https://dashboard.linkrunner.io/settings?sort_by=activity-1&s=store-verification). The file must be valid JSON served over HTTPS without redirects, and `appID` must be exactly `TEAM_ID.BUNDLE_ID`.

</Step>

<Step title="Check Apple's CDN">

Devices don't download the file from your domain. Apple's CDN fetches it from your domain, and devices download it from the CDN. Check what the CDN is serving:

```bash
curl -v https://app-site-association.cdn-apple.com/a/v1/your-domain.io
```

If this is older than what your server returns, the CDN hasn't picked up your change yet. There is no command to purge it. Updates typically propagate within a few hours but can take up to a day. Use developer mode (next step) to bypass the CDN while testing.

</Step>

<Step title="Bypass the CDN with developer mode">

1. In Xcode, change your Associated Domains entry to `applinks:your-domain.io?mode=developer`
2. On the device, enable **Settings → Developer → Associated Domains Development**
3. Delete the app and reinstall it

Development builds now fetch the file directly from your domain, skipping the CDN cache. App Store builds ignore developer mode, so test with the normal entitlement before release.

</Step>

<Step title="Clear the device's cached copy">

iOS caches the association file at install or update time and only refreshes it occasionally afterward. To force a re-fetch, delete the app and reinstall it.

</Step>

<Step title="Read the verification logs">

Connect the device to a Mac, open **Console.app**, and filter for `swcd` (the daemon that downloads and verifies associated domains). Reinstall the app and watch for download failures or parse errors.

</Step>

</Steps>

<Note>

Typing a universal link into Safari's address bar never opens the app. Test by tapping a link from another app instead: paste it into Notes and long-press it. If **Open in "YourApp"** appears, verification succeeded.

</Note>

</Tab>

</Tabs>

---

## Troubleshooting

<AccordionGroup>

<Accordion title="Links open in the browser instead of the app (Android)">

- Check that the intent filter includes `android:autoVerify="true"` and lists the exact host you're testing.
- Check the verification state and re-verify (see [Debugging Domain Verification](#debugging-domain-verification)).
- The SHA-256 fingerprint in Linkrunner must match the keystore that signed the build on your device. Debug and release builds have different fingerprints.

</Accordion>

<Accordion title="Works with a debug build but not the release build (Android)">

Release builds are signed with a different keystore, so they have a different SHA-256 fingerprint. If you use Google Play App Signing, the production fingerprint comes from **Play Console → Setup → App integrity**, not your local keystore. Add the release fingerprint to `sha256_cert_fingerprints` in Linkrunner alongside the debug one.

</Accordion>

<Accordion title="Universal Links don't open the app (iOS)">

- Check that `appID` is `TEAM_ID.BUNDLE_ID` with the correct Team ID, and that the **Associated Domains** capability lists your domain.
- Check what Apple's CDN is serving (see [Debugging Domain Verification](#debugging-domain-verification)). If it's stale, use developer mode.
- Don't type the URL into Safari. Universal links only trigger when tapped from another app.

</Accordion>

<Accordion title="I updated the verification files but nothing changed">

Both platforms cache verification results:

- **Android:** clear the cached state with `adb shell pm set-app-links --package your.package.name 0 all`, then re-verify with `adb shell pm verify-app-links --re-verify your.package.name`.
- **iOS:** wait for Apple's CDN to refresh (up to a day) or enable developer mode, then delete and reinstall the app.

</Accordion>

<Accordion title="Custom URI scheme doesn't open the app">

Check that the scheme is registered (intent filter on Android, **URL Types** in Xcode on iOS) and that the app is installed on the device. Use lowercase schemes everywhere; Android matches them case-sensitively.

</Accordion>

</AccordionGroup>

**Need help?** Contact <support@linkrunner.io>
