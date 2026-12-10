---
title: "Preload Setup for Phone Makers"
description: "Steps for phone makers and carriers to mark a preloaded app so Linkrunner credits its installs to them"
---

# Preload Setup for Phone Makers

<p class="vp-lead">Steps for phone makers and carriers to mark a preloaded app so Linkrunner credits its installs to them</p>

This page is for the phone maker, carrier or partner that preloads an app on Android phones. The app developer can share it with you as it is. You don't need a Linkrunner account.

You add a small config file to the system image that names you as the partner. When the user opens the app for the first time, the Linkrunner SDK inside the app reads the file, and Linkrunner credits that install to you. For how the app developer sees these installs, see [Preload attribution](/affiliate-partners/preload-attribution).

## What you need from the app developer

| Value | Example | Notes |
| --- | --- | --- |
| Package name of each app | `com.example.app` | Must match the app exactly |
| Partner name | `xiaomi` | Agree on one name and use it in every build. Linkrunner shows it as the campaign's partner |
| Campaign | `diwali_2026` | Optional. Use it to split installs by model, region or launch |

The developer confirms that preload attribution is on for their Linkrunner project. Until it is on, the file is ignored.

## Step 1: Write the config file

Create a text file with one line per app, keyed by the app's package name (Java properties format). The value is the partner name, or a JSON object with the partner, campaign and site ID:

```properties
# Linkrunner preload markers
com.example.app=xiaomi
com.example.shop={"pid":"xiaomi","c":"diwali_2026","site_id":"redmi_note_15"}
```

| Key | Required | What it holds |
| --- | --- | --- |
| `pid` | Yes | Your partner name |
| `c` | No | The campaign. Without it, the install goes to a campaign named `Preload` |
| `site_id` | No | Your own model, region or placement ID. `af_siteid` is also accepted |

Keep each value to 64 characters or fewer. One file can cover every app you preload with Linkrunner.

## Step 2: Put the file on the system image

Add the file under `/system/etc`, for example `/system/etc/linkrunner_preload.txt`, and make it readable by apps (mode `0644`).

## Step 3: Point the system property at the file

Set this read-only property on the system image, for example in `build.prop`:

```properties
ro.linkrunner.preinstall.path=/system/etc/linkrunner_preload.txt
```

Use exactly `ro.linkrunner.preinstall.path`. Don't use a `ro.vendor.` or other vendor prefix: Android blocks apps from reading vendor properties, so the SDK would never see it.

If you can't set a system property, name the file `/system/etc/pre_install.linkrunner` instead. The SDK reads it as `/etc/pre_install.linkrunner` on its own, but only when there is no `/data/local/tmp/pre_install.linkrunner` file and the app has no `LR_PRE_INSTALL_PATH` marker, so the property is the more reliable option.

## Step 4: Install the app as a system app

Preload the app in `/system/app` or `/system/priv-app`. Linkrunner fully trusts the marker only for a system app. With a system app and a system image marker:

- Your marker wins over ad clicks and store referrers.
- It still counts if the app is updated from Google Play before its first open.

A marker for an app the user installed from the store, or a file outside the system image, is treated as weak. A weak marker loses to an ad click or any other source that credits a campaign.

## Check it on a test phone

With adb on a test build of the phone:

```bash
# The property points at your file
adb shell getprop ro.linkrunner.preinstall.path

# The file has a line for the app
adb shell cat /system/etc/linkrunner_preload.txt

# Apps can read it (expect -rw-r--r--)
adb shell ls -lZ /system/etc/linkrunner_preload.txt

# The app is a system app (look for SYSTEM in pkgFlags)
adb shell dumpsys package com.example.app | grep pkgFlags
```

Then open the app once, without tapping any ad first. Ask the app developer to check their Linkrunner dashboard for a campaign named after you, for example `xiaomi (diwali_2026)`, under the **Preload** channel.

## What gets counted

- **At first open.** The install is counted when the user first opens the app, not when the phone is made or sold.
- **Once per device in 90 days.** A reinstall or clear data on the same phone (same advertising ID) within 90 days is not credited again.
- **The app needs a supported SDK.** The app must ship Linkrunner Android SDK 5.4.0 or later, or a wrapper that bundles it. Older builds ignore the file.
- **Android only.** There is no preload attribution on iOS.

## Already preload for AppsFlyer?

The file format is the same. You can copy the values from your `pre_install.appsflyer` file into a separate Linkrunner file, and keep `pid`, `c` and `af_siteid` as they are. Linkrunner doesn't read the AppsFlyer file or property, so set `ro.linkrunner.preinstall.path` as well.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
