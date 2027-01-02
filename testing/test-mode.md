---
title: "Test mode"
description: "Try installs, links, events and payments in a separate Test space, without touching your live numbers."
---

# Test mode

<p class="vp-lead">Try installs, links, events and payments in a separate Test space, without touching your live numbers.</p>

Test mode adds a second, linked space to your project. Your app and its SDK token stay the same. Linkrunner decides where each install goes:

| Install | Goes to |
| --- | --- |
| A debug build you run from your computer, on a [supported SDK version](#debug-builds) | Test |
| Any build on a phone you [registered as a test device](#test-devices) | Test |
| Everything else: App Store, Play Store, TestFlight, Play internal testing | Live |

Sign-ups, events and payments follow the install. Nothing in Test is added to your live numbers, billed, or sent to ad networks and integrations.

Use it while you add the SDK, before each release, and whenever you want to try a link or an event safely.

## 1. Turn on Test mode

You need to be a project admin. You do this once per project.

1. Open [Settings → Test mode](https://dashboard.linkrunner.io/dashboard/settings/test-mode) and click **Set up Test mode**.
2. Read what to expect, then click **Set up Test mode** again.
3. Wait 30 seconds before you open your app.

![Set up Test mode dialog: test devices and debug builds go to Test, everyone else goes to Live](/images/test-mode/set-up-test-mode.webp)

Your timezone, currency, attribution windows and deep link settings are copied from Live, and stay in sync when you change them there.

### Switch between Live and Test {#live-test-switch}

Admins and members see a **Live** switch beside the Linkrunner logo. Click it to see Test data.

![Live dashboard, with the Live switch beside the Linkrunner logo](/images/test-mode/live-dashboard.webp)

In Test, the dashboard has an orange frame, and pages that need live data are hidden:

![The same dashboard in Test mode, with the orange frame, the Test switch and the Back to Live button](/images/test-mode/test-dashboard.webp)

The switch only changes what **you** see. It does not change where installs go.

## 2. Send a test install

Pick the way that matches your build.

| Your build | Use |
| --- | --- |
| Run from Android Studio, Xcode or the iOS Simulator | [A debug build](#debug-builds) |
| TestFlight, Play internal testing, a store build, or a release build | [A test device](#test-devices) |
| A debug APK shared as a download, for example with Firebase App Distribution | [A test device](#test-devices) |
| Any build on an older SDK | [A test device](#test-devices) |

### Debug builds

There is nothing to register and no code to change. Check that your SDK is on one of these versions or later:

| SDK | Version | Debug builds go to Test on |
| --- | --- | --- |
| Android | 5.5.0 | Android |
| iOS | 5.5.0 | iOS |
| React Native | 4.5.0 | Android and iOS |
| Flutter | 5.5.0 | Android and iOS |
| Expo | 4.5.0, with `rn-linkrunner` 4.5.0 | Android and iOS |
| Capacitor | 3.5.0 | Android and iOS |
| Cordova | 2.5.0 | Android and iOS |
| Unity | 3.4.0 | Android. On iOS, use `LinkrunnerKit` 5.5.0 in the Xcode project |

First **uninstall the app** from the phone, emulator or Simulator. An app that is already in Live stays in Live.

<Tabs>

<Tab title="Android">

Run the debug build from Android Studio, or install it with `adb`:

```bash
adb install app-debug.apk
```

Then open the app. It works on a phone and on an emulator.

</Tab>

<Tab title="iOS">

Run the app from Xcode on the iOS Simulator or on a connected iPhone. On an iPhone, sign it with a development profile, which Xcode uses by default when you click **Run**.

</Tab>

</Tabs>

### Test devices

Register a phone by its advertising ID. Every build of your app on that phone then goes to Test, on any SDK version, even if the app was in Live before.

<Steps>

<Step title="Find the advertising ID">

<Tabs>

<Tab title="Android">

On the phone, open **Settings → Google → Ads** and copy **This device's advertising ID** (GAID). If your phone has a different menu, search for "Ads" in Settings. If there is no ID, create one on the same screen.

<img src="/images/test-mode/android-advertising-id.webp" alt="Ads screen in Android settings, with the advertising ID at the bottom" width="360" />

</Tab>

<Tab title="iOS">

iPhone settings do not show the advertising ID (IDFA), so read it from code. It is the same for every app on the phone that is allowed to track.

Add this to any app you can run from Xcode on that iPhone, and call `printIDFA()` once the app is on screen. The app needs `NSUserTrackingUsageDescription` in its `Info.plist`, or it crashes.

```swift
import AdSupport
import AppTrackingTransparency

func printIDFA() {
    ATTrackingManager.requestTrackingAuthorization { status in
        print("Tracking allowed:", status == .authorized)
        print("IDFA:", ASIdentifierManager.shared().advertisingIdentifier.uuidString)
    }
}
```

Tap **Allow** when iOS asks, then copy the ID from the Xcode console. If it is all zeros, tracking is not allowed on the phone.

The app you want to test needs the same permission. The Linkrunner SDK asks for it the first time the app opens, so tap **Allow** there too.

</Tab>

</Tabs>

</Step>

<Step title="Add the device">

In [Settings → Test mode](https://dashboard.linkrunner.io/dashboard/settings/test-mode), click **Add device**. Choose the platform, paste the ID and give the phone a name. Set how many days it stays registered: 30 by default, 90 at most. Only admins can do this.

![Add test device form with the platform, advertising ID, name and number of days](/images/test-mode/add-test-device.webp)

</Step>

<Step title="Wait 30 seconds, then open the app">

You can use the build that is already on the phone. If the app is open, close it fully and open it again.

</Step>

</Steps>

## 3. Check where it went {#check-where-it-went}

Open [Settings → Test mode](https://dashboard.linkrunner.io/dashboard/settings/test-mode) and look at **Where recent installs went**. Your install shows up within a minute.

![Test mode settings, with Force live, the test devices and where recent installs went](/images/test-mode/test-mode-settings.webp)

| Why | What it means |
| --- | --- |
| **Debug build, not installed from a store** | Test. Linkrunner recognised your debug build. |
| **Registered test device** | Test. The phone's advertising ID is in your list. |
| **Already installed in Live before** | Live. This copy of the app was in Live first. Uninstall it and install the debug build again, or register the phone. |
| **Force live was on** | Live. Turn off [Force live](#force-live), uninstall the app and install it again. |

The list shows installs that went to Test, and debug builds or test devices that went to Live. It does not show normal Live installs. If your install is not there, see [Nothing shows up](#nothing-shows-up).

## 4. Test a link and attribution

Test has its own links. A Test link uses your live [link domain](/features/subdomain-setup).

1. Switch to **Test**, open [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) and click **Create Link**. A link code can be used once, in Live or in Test.
2. Uninstall the app from your test phone.
3. Open the Test link on the phone.
4. Install the build and open it. The click must come before the first open.

The link now shows 1 click and 1 install.

![App Campaigns in Test mode, with one click, one install and one sign-up on the QA test link](/images/test-mode/test-link-results.webp)

Links and installs only match inside the same mode:

- A test install after a **Live** link shows as organic in Test.
- A live install after a **Test** link shows as organic in Live.
- Ad campaigns from Meta, Google and other networks are not credited in Test.

## 5. Test sign-up, events and payments

Use the app as a normal user would, and check each step in Test:

| Do this in the app | Check in Test |
| --- | --- |
| Sign up or log in, so the app calls `signup` | **Users**, and **Sign-ups** on your Test link |
| Do something you track with `trackEvent` | **Events → Events Log** |
| Make a payment | **Events → Events Log**, and revenue on your Test link |

Use a `user_id` that no live user has. Events you send from your server only carry the `user_id`, so Linkrunner uses it to find the right mode. Keep using your live server key, and send them after the test user has signed up in the app.

![Events log in Test mode, with a test payment and custom events](/images/test-mode/test-events-log.webp)

For field names and duplicates, see [Test events and payments](/testing/event-and-revenue-testing).

### Test your webhook

Live and Test have separate webhook URLs. Test data never goes to your live URL.

1. Switch to **Test** and open [Settings → Data Export → Webhooks](https://dashboard.linkrunner.io/dashboard/settings/data-export?tab=webhooks).
2. Enter your URL and click **Update Webhook**.
3. Turn on **Send webhooks for organic users** if you test without a link.

![Webhook settings in Test mode, with a test URL](/images/test-mode/test-webhook.webp)

Payloads are the same as in Live, with one extra field:

```json
{
  "event_type": "install",
  "environment": "test"
}
```

Live payloads do not have `environment`. Test webhooks are signed with your live server key in the `linkrunner-key` header. See [Webhooks](/features/webhooks) for all the fields.

## Manage test devices

Your devices are listed in [Settings → Test mode](https://dashboard.linkrunner.io/dashboard/settings/test-mode).

- **Renew** adds 30 days, up to 90 days from today.
- The bin icon removes the device. New installs and later activity from it go to Live within a minute.
- A device that expires goes back to Live in the same way.

Data that is already in Test stays in Test.

## Force live

Turn on **Force live** in [Settings → Test mode](https://dashboard.linkrunner.io/dashboard/settings/test-mode) if a build meant for Live went to Test. New installs then go to Live, including debug builds and test devices. It works within a minute, with no app update.

Installs that are already in Test stay in Test. Turn it off to start testing again.

## Go back to Live

To see live data, click the switch or **Back to Live**. You do not need to turn Test mode off after testing, because your customers' installs from the app stores always go to Live.

To move your **own phone** back to Live:

1. If the phone is a test device, remove it from the list.
2. Uninstall the app.
3. Install the build from the store and open it.

Do not skip the uninstall. A store build installed over a debug build is still the same install, so it stays in Test.

## What is different in Test

| | In Test mode |
| --- | --- |
| **Works** | Home, App Campaigns, Users, Events, Webhooks and Export Data |
| **Read only** | Project Details, Store Listings, Deeplinks, Remarketing and Attribution Windows. Change them in Live. |
| **Live only** | Integrations, Signals, Multi-touch, Web Campaigns, SKAN, Creatives, Fraud Control, Reports, SDK Console, Ask AI, MCP, Members, Manage Domains and Usage & Billing |

- **Campaign limit:** Test links count towards your plan's campaign limit, together with your live links.
- **Access:** admins and members can use Test mode. Partner and finance accounts cannot.
- **Uninstall tracking** does not run in Test.

## Use your staging project as Test

Do you already have a separate Linkrunner project for staging? We can link it to your main project, so it becomes the Test side of the switch. Write to [support@linkrunner.io](mailto:support@linkrunner.io) with the names of both projects.

**What stays:** its data, links, link domain and SDK token. Your staging app needs no change.

**What changes:**

- It leaves the project list. Open your main project and switch to **Test** to see it.
- Only admins and members of the main project can open it.
- Its project settings are read only while it is linked.
- It stops sending data to ad networks and integrations.
- MCP and Ask AI stop working on it. They keep working on your main project.
- Its links count towards the main project's campaign limit.

Test mode is then on for the main project too, so its debug builds and test devices also go to Test.

## Troubleshooting

### My install went to Live

Check these in order:

1. **SDK version.** On a version below the ones in [Debug builds](#debug-builds), a debug build goes to Live. Update the SDK or register the phone.
2. **How it was installed.** TestFlight, Play internal testing, release builds and a debug APK opened from a download go to Live. Register the phone.
3. **An older install.** If the app was in Live on this phone, uninstall it first. On Android, also add the SDK's [backup rules](/sdk/android#step-3%3A-backup-configuration), or Android can bring the old install back.
4. **Timing.** After you turn on Test mode or add a device, wait 30 seconds before you open the app.
5. **Force live.** Check that it is off.

### Nothing shows up

- The install may have gone to Live as a normal install, which the list does not show. Switch to **Live** and look in **Users**, then use the checks above.
- Check that the app calls `init` with this project's token, from **Settings → Project Details**.
- Check that the phone is online. Close the app fully and open it again.
- An app that was already in Test is not listed again each time you open it. Look in **Users** in Test, or uninstall and install it again.

### My test device is not recognised

- **Expired:** the list shows **Expired (data goes to Live)**. Click **Renew**.
- **ID changed:** resetting the advertising ID, or turning tracking off and on, gives the phone a new ID. Copy it again and add the device again.
- **ID not sent:** on Android, check that the advertising ID was not deleted. On iOS, allow tracking for the app you are testing. If you allowed it after the first open, close the app and open it again.
- **ID turned off in your app:** [privacy mode](/sdk/data-collection#privacy-mode), or a setting that stops the SDK from reading the advertising ID, means the phone cannot be matched. Use a debug build.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
