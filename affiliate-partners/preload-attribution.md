---
title: "Preload Attribution"
description: "Credit installs of apps that ship preloaded on Android phones to the phone maker, carrier or partner that put them there"
---

# Preload Attribution

<p class="vp-lead">Credit installs of apps that ship preloaded on Android phones to the phone maker, carrier or partner that put them there</p>

A preload is an app that is already on the phone when the user gets it. A phone maker, carrier or retail partner installs it before the sale. There is no ad click and no store visit, so Linkrunner records the install as organic unless the phone carries a preload marker.

A marker is a small value on the device that names the partner, and optionally a campaign and a site ID. When the app opens for the first time, the Linkrunner Android SDK reads every marker it finds and sends them with the install. Linkrunner credits the install to that partner under the **Preload** channel.

<Note>

Preload attribution is Android only. On iOS, the wrapper SDKs accept the call and do nothing.

</Note>

## Before you start

- **SDK version.** Your app needs Linkrunner Android SDK 5.4.0 or later, or a wrapper that bundles it. See [Supported SDK versions](#supported-sdk-versions).
- **Turn it on for your project.** Preload attribution is off by default and has no dashboard switch. Email [support@linkrunner.io](mailto:support@linkrunner.io) with your project name and ask for preload attribution. Until it is on, Linkrunner ignores markers and attributes these installs as usual.

## Pick a marker

Who sets the marker decides how far Linkrunner trusts it.

| Who sets it | Marker | Strength |
| --- | --- | --- |
| Phone maker or carrier, on the system image | A config file named by the `ro.linkrunner.preinstall.path` system property, or `/etc/pre_install.linkrunner` | Strong, when the app is a system app on that phone |
| Partner that copies a file onto the phone, for example during setup in a store | `/data/local/tmp/pre_install.linkrunner` | Weak |
| You, the app developer, in an APK built for one partner | `LR_PRE_INSTALL_NAME` or `LR_PRE_INSTALL_PATH` manifest meta-data, or the `setPreinstallAttribution` SDK call | Weak |

A system app is one installed on the phone's system image. It stays a system app after a store update. A system image marker on an app the user installed is weak.

Phone makers and carriers should use the system image. You can send them [Preload setup for phone makers](/affiliate-partners/preload-setup-for-phone-makers), which has their steps. A strong marker wins over ad clicks and referrers, and it survives a Google Play update of the app before its first open. The `ro.linkrunner.preinstall.path` property is checked first, so it is the most reliable marker. See [Which source wins](#which-source-wins). A marker inside your APK is lost if the store replaces the APK with a build that doesn't carry it before the first open.

## Marker value

Each marker holds one value for your app. The value is either a plain partner name, such as `xiaomi`, or a JSON object with these keys:

| Key | Required | What it holds |
| --- | --- | --- |
| `pid` | Yes | The partner that preloaded the app |
| `c` | No | The campaign. Without it, the install goes to the `Preload` campaign |
| `site_id` | No | Your own site or placement ID. Stored with the install |

Linkrunner trims each value and cuts it at 64 characters. A value with `c` but no `pid` is credited to a partner named `unknown`, so always send `pid`.

## Config file format

`/etc/pre_install.linkrunner`, `/data/local/tmp/pre_install.linkrunner`, and the files named by the system property or `LR_PRE_INSTALL_PATH` all use the same format. Each entry is keyed by the app's package name, so one file can cover several apps.

Write `package=value` lines (Java properties format):

```properties
com.example.app=xiaomi
com.example.shop={"pid":"xiaomi","c":"diwali_2026","site_id":"redmi_note_15"}
```

Or one JSON object:

```json
{
  "com.example.app": "xiaomi",
  "com.example.shop": { "pid": "xiaomi", "c": "diwali_2026", "site_id": "redmi_note_15" }
}
```

The file must be readable by apps. The SDK reads only its first 64 KB.

## Set a marker

### System property

For phone makers and carriers. Set the read-only system property `ro.linkrunner.preinstall.path` on the system image to the full path of a config file, for example in `build.prop`:

```properties
ro.linkrunner.preinstall.path=/system/etc/linkrunner_preload.txt
```

The file it points to uses the [config file format](#config-file-format).

### Default file

Put a config file at one of these paths:

- `/etc/pre_install.linkrunner` on the system image (`/system/etc` on most phones). This is a strong marker for system apps.
- `/data/local/tmp/pre_install.linkrunner`, for a partner that sets up phones after they leave the factory. This is a weak marker. For example, with adb:

```bash
adb push pre_install.linkrunner /data/local/tmp/pre_install.linkrunner
```

### Manifest meta-data

For you, the app developer, in the APK you hand to one partner. Add the partner name inside `<application>` in `AndroidManifest.xml`:

```xml
<meta-data
    android:name="LR_PRE_INSTALL_NAME"
    android:value="xiaomi" />
```

Or point at a config file that the partner puts on the phone:

```xml
<meta-data
    android:name="LR_PRE_INSTALL_PATH"
    android:value="/data/local/tmp/partner_preload.txt" />
```

### SDK call

For you, the app developer, in the APK you hand to one partner. Call `setPreinstallAttribution` before `init`. The partner is required, the campaign and site ID are optional. The method keeps the name `setPreinstallAttribution` in every SDK, and it sets a preload marker.

```kotlin
LinkRunner.getInstance().setPreinstallAttribution(
    partner = "xiaomi",
    campaign = "diwali_2026", // Optional
    siteId = "redmi_note_15" // Optional
)

// Then call init as usual
```

The SDK saves the value on `init` and sends it from then on. For every other platform, see [Supported SDK versions](#supported-sdk-versions).

<Warning>

Only add the manifest meta-data or the SDK call to the build you give that partner. In your Google Play build, they would credit every organic install to the partner.

</Warning>

## Which source wins

The SDK checks the markers in this order. Linkrunner uses the first one that names a partner or a campaign:

1. The file named by `ro.linkrunner.preinstall.path`
2. The file named by `LR_PRE_INSTALL_PATH`
3. `/data/local/tmp/pre_install.linkrunner`
4. `/etc/pre_install.linkrunner`
5. `LR_PRE_INSTALL_NAME`
6. `setPreinstallAttribution`

Then it compares that marker with the other ways the install could be credited:

- **A strong marker** wins over ad clicks, ad network matches and the Google Play install referrer. Only the marker picked above counts, so an `/etc` file is ignored when a `/data/local/tmp` file or `LR_PRE_INSTALL_PATH` marker is also on the phone.
- **A weak marker** wins only when nothing else credits the install. A click, an ad network match, or a store referrer or deep link campaign that a click backs takes the install instead. A referrer campaign with no click behind it does not.

## When the install is counted

- **At the first open.** Linkrunner counts the install when the app first opens with SDK 5.4.0 or later, not when the phone was made or sold. The install date is that first open.
- **Once per device.** A device is credited to a preload once in 90 days, by its advertising ID. A reinstall or a clear data in that window is attributed as usual, so it is organic unless there is a new click. Devices without an advertising ID are not checked.
- **New installs only.** An install that Linkrunner already recorded keeps its attribution. Users who had the app before the marker or the SDK update are not credited again.
- **Markers are kept.** The SDK reads the markers once and saves them, so a marker removed later still counts.

## See preload installs

Preload installs show under the **Preload** channel. Linkrunner creates one campaign for each partner and campaign pair, named `<partner> (<campaign>)`, for example `xiaomi (Preload)` or `xiaomi (diwali_2026)`.

You don't add partners or create these campaigns in Linkrunner. The partner name and campaign come from the marker on the device, so agree on them with each partner before they ship. The first install with a new pair creates its campaign, and every later install with the same pair goes to that campaign. Partner names are matched without case, so `Xiaomi` and `xiaomi` share one campaign. Campaign names must match exactly.

Preload campaigns have no ad spend and no ad network account, so Linkrunner sends no ad network postbacks for them. Your own install webhooks still fire for these installs.

## Turn it off

To stop the SDK from sending any marker, add this inside `<application>` in `AndroidManifest.xml`:

```xml
<meta-data
    android:name="LR_PREINSTALL_DISABLED"
    android:value="true" />
```

The install is then attributed as usual, even when the phone carries a marker.

## Supported SDK versions

| Platform | Minimum version | Guide |
| --- | --- | --- |
| Android | `io.linkrunner:android-sdk` 5.4.0 | [Android](/sdk/android#preload-attribution) |
| React Native | `rn-linkrunner` 4.4.0 | [React Native](/sdk/react-native#preload-attribution) |
| Flutter | `linkrunner` 5.4.0 | [Flutter](/sdk/flutter#preload-attribution) |
| Expo | `expo-linkrunner` 4.4.0 with `rn-linkrunner` 4.4.0 | [Expo](/sdk/expo#preload-attribution) |
| Capacitor | `capacitor-linkrunner` 3.4.0 | [Capacitor](/sdk/capacitor#preload-attribution) |
| Cordova | `cordova-linkrunner` 2.4.0 | [Cordova](/sdk/cordova#preload-attribution) |
| Unity | Android SDK 5.4.0 in your bridge | [Unity](/sdk/unity#preload-attribution) |

The SDK reads the system property, file and manifest markers on its own during `init`. Only the SDK call needs code.

## Test it

1. Ask [support@linkrunner.io](mailto:support@linkrunner.io) to turn on preload attribution for your project.
2. Use a test Android phone that has not had your app, and has not been credited to a preload of your app in the last 90 days.
3. Write a weak marker for your package name:

   ```bash
   adb shell 'echo "com.example.app=test_partner" > /data/local/tmp/pre_install.linkrunner && chmod 644 /data/local/tmp/pre_install.linkrunner'
   ```

4. Install a build with SDK 5.4.0 or later with adb, not from Google Play, and open it. Don't tap any Linkrunner link first.
5. In the dashboard, check the **Preload** channel for a `test_partner (Preload)` campaign with one install.

## Troubleshooting

**The install shows as organic.**
Check, in this order:

1. Preload attribution is on for the project.
2. The app runs Android SDK 5.4.0 or later, or a wrapper that bundles it.
3. The key in the config file is the exact package name of the app.
4. The file is readable by apps, and its value has a `pid`.
5. This was the first open of a new install, not an app that was already on the phone with Linkrunner.
6. The device was not credited to a preload of this app in the last 90 days.
7. `LR_PREINSTALL_DISABLED` is not in the manifest.

**The install went to another campaign.**
The marker was weak, and a click, an ad network match, or a referrer campaign backed by a click credited the install. Use a system image marker on a system app if the partner should always win.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
