---
title: "Webhooks"
description: "Receive real-time notifications when attribution events occur"
---

# Webhooks

<p class="vp-lead">Receive real-time notifications when attribution events occur</p>

<Note>

**Using an AI coding agent?** Have it write your webhook receiver for you:

```bash
npx @linkrunner/skills add webhooks
```

The skill generates a handler for your backend that verifies the `linkrunner-key` header and processes install/signup payloads. See [Linkrunner Agent Skills](/ai-agent-skills).

</Note>

## Overview

Webhooks allow you to receive real-time HTTP notifications when attribution events occur in your app. When a user installs your app or signs up, Linkrunner sends a POST request to your configured endpoint with detailed attribution data.

**Common use cases:**

- Server-side analytics and reporting
- CRM integration for user onboarding
- Real-time Slack notifications
- Custom attribution pipelines

## Configuration

![Data Export settings with the Webhooks tab and organic user toggle](/images/webhooks/data-export-organic-webhooks.png)

<Steps>

<Step title="Open webhook settings">

In the dashboard, go to **Settings → Data Export**, then select the **Webhooks** tab. You can also [open Webhook settings directly](https://dashboard.linkrunner.io/dashboard/settings/data-export?tab=webhooks).

</Step>

<Step title="Add your endpoint">

Enter your public webhook URL, then click **Update Webhook**.

</Step>

<Step title="Test the endpoint">

Click **Test Webhook**. Your endpoint must accept JSON POST requests and return a direct 2xx response.

To receive webhooks for real test installs, use [Test mode](/testing/test-mode#test-your-webhook). It has its own webhook URL, and its payloads have `environment: "test"`.

</Step>

<Step title="Include organic users">

Turn on **Send webhooks for organic users** to receive install and signup webhooks for organic users. These payloads use `network_name: "ORGANIC"`.

</Step>

</Steps>

<Note>

Your endpoint must be publicly accessible. Linkrunner retries failed requests up to three times, but does not follow redirects.

</Note>

### Allowlisting Linkrunner IPs

If your endpoint sits behind a firewall or IP allowlist, allow inbound requests from these addresses. All Linkrunner webhooks are sent from one of them:

<Warning>

Add `4.213.10.200/30` by **14 December 2026**. From that date, Linkrunner sends webhooks only from this range, and a firewall that does not accept it will reject them. Until then, keep `8.234.94.188` and `8.234.80.204` too. The same applies to [postbacks](/affiliate-partners/postbacks#allowlist-linkrunner-postback-ips).

</Warning>

| IP address or range | Addresses                          |
| ------------------- | ---------------------------------- |
| `8.234.94.188`      | 1                                  |
| `8.234.80.204`      | 1                                  |
| `4.213.10.200/30`   | 4 (`4.213.10.200` to `4.213.10.203`) |

<Note>

Allowlist all of them, because webhooks may be sent from any one.

</Note>

## Webhook Events

Linkrunner sends webhooks for the following events:

| Event        | Description                                                                             |
| ------------ | --------------------------------------------------------------------------------------- |
| `install`    | Triggered when an app install is attributed to a campaign or organic source             |
| `signup`     | Triggered when a user signup event is recorded via the SDK                              |
| `web_signup` | Website sign-ups, when **Send web events** is on. See [Website Events](#website-events) |

### Install Webhook

The `install` webhook is triggered immediately when Linkrunner attributes an app installation. At this point, your app has just been opened for the first time and the user hasn't had a chance to sign up or log in yet. Because of this, user identity fields such as `user_id`, `name`, `phone`, `email`, and `additional_data` are only included in signup webhooks.

By default, install webhooks fire only for attributed (paid) installs. To also receive webhooks for organic users, enable **Send webhooks for organic users** in [Settings → Webhooks](https://dashboard.linkrunner.io/dashboard/settings/data-export?tab=webhooks). This covers both install and signup webhooks. Organic webhooks are sent with `network_name` set to `ORGANIC`, `ad_channel` set to `null`, and no campaign details.

However, the install webhook does include `lr_install_id` (Linkrunner's ID for the install) and device identifiers (`gaid` for Android, `idfa` for iOS) when available. You can use these to match the install with the user later when they sign up.

Use the install webhook for:

- Tracking install counts by campaign
- Analyzing attribution data (network, ad creative, etc.)
- Monitoring app store conversion rates
- Storing device IDs to link with user accounts later

### Signup Webhook

The `signup` webhook is triggered when you call the `.signup()` method in your app via the Linkrunner SDK. This happens after the user has signed up or logged in, so the `user_id` field will contain the ID you passed to the SDK.

The signup webhook includes `lr_install_id` and device identifiers (`gaid`/`idfa`) along with the `user_id`, giving you a complete picture of both the device and the user. Because the install webhook carries the same `lr_install_id`, you can join the two payloads without relying on device identifiers. It also includes user identity fields (`name`, `phone`, `email`) and any custom parameters you passed via `additional_data`, such as referral codes or other custom key-value pairs.

Like install webhooks, signup webhooks fire only for attributed users by default. Enabling **Send webhooks for organic users** also delivers signup webhooks for organic users, with `network_name` set to `ORGANIC` and no campaign details.

Use the signup webhook for:

- Linking attribution data to your user records
- CRM integration and user onboarding flows
- Calculating signup conversion rates from installs
- Forwarding custom parameters (e.g., referral codes) to your backend

<Note>

To receive signup webhooks, you must call `.signup()` in your app after the user signs up or logs in. See your SDK's usage guide for implementation details.

</Note>

## Payload Structure

All webhooks are sent as POST requests with a JSON body.

### Headers

| Header           | Description                                   |
| ---------------- | --------------------------------------------- |
| `Content-Type`   | `application/json`                            |
| `linkrunner-key` | Your project's private key for authentication |

### Body Parameters

| Field                      | Type                      | Description                                                                                                                                                                                                                |
| -------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `event_type`               | `"install"` \| `"signup"` | The type of attribution event                                                                                                                                                                                              |
| `source`                   | `"app"`                   | Always `app` for these events. Website events send `web`, so one endpoint can handle both                                                                                                                                  |
| `lr_install_id`            | `string`                  | Linkrunner's unique ID for the install                                                                                                                                                                                     |
| `user_id`                  | `string` \| `null`        | Customer user ID for signup webhooks                                                                                                                                                                                       |
| `campaign_id`              | `string`                  | Unique identifier for the campaign                                                                                                                                                                                         |
| `campaign_name`            | `string` \| `null`        | Human-readable campaign name                                                                                                                                                                                               |
| `network_name`             | `string` \| `null`        | Attribution network: `ORGANIC`, `META`, `GOOGLE`, etc.                                                                                                                                                                     |
| `ad_channel`               | `string` \| `null`        | Ad channel: `META`, `GOOGLE`, `TIKTOK`, `APPLE_SEARCH_ADS`, etc.                                                                                                                                                           |
| `attributed_on`            | `ISO 8601 date`           | Timestamp when attribution occurred                                                                                                                                                                                        |
| `installed_at`             | `ISO 8601 date` \| `null` | Timestamp of app installation                                                                                                                                                                                              |
| `store_click_at`           | `ISO 8601 date` \| `null` | Timestamp of store redirect click                                                                                                                                                                                          |
| `onboarded_at`             | `ISO 8601 date` \| `null` | Signup webhooks only. When the user first signed up in your project. On a user's first signup this is that signup's time. If the same `user_id` signed up before, for example on another device, it is the earliest signup |
| `link`                     | `string`                  | The campaign link URL                                                                                                                                                                                                      |
| `app_version`              | `string` \| `null`        | Installed app version                                                                                                                                                                                                      |
| `gaid`                     | `string` \| `null`        | Google Advertising ID (Android)                                                                                                                                                                                            |
| `idfa`                     | `string` \| `null`        | Identifier for Advertisers (iOS)                                                                                                                                                                                           |
| `name`                     | `string` \| `null`        | User's name (from `user_data.name` passed to the SDK)                                                                                                                                                                      |
| `phone`                    | `string` \| `null`        | User's phone number (from `user_data.phone` passed to the SDK)                                                                                                                                                             |
| `email`                    | `string` \| `null`        | User's email address (from `user_data.email` passed to the SDK)                                                                                                                                                            |
| `additional_data`          | `object` \| `null`        | Custom parameters and device data (from the `data` field passed to the SDK)                                                                                                                                                |
| `meta_campaign_details`    | `object` \| `null`        | Meta Ads campaign details (see below)                                                                                                                                                                                      |
| `google_campaign_details`  | `object` \| `null`        | Google Ads campaign details (see below)                                                                                                                                                                                    |
| `apple_search_ads_details` | `object` \| `null`        | Apple Search Ads campaign details (see below)                                                                                                                                                                              |
| `campaign_details`         | `object` \| `null`        | Generic ad network campaign details (see below)                                                                                                                                                                            |
| `device_data`              | `object`                  | Device details captured at install (see below)                                                                                                                                                                             |
| `location_data`            | `object`                  | Location resolved from the install's IP address (see below)                                                                                                                                                                |

<Note>

The `name`, `phone`, and `email` fields are populated from `user_data` passed to the SDK's `.signup()` or `.trigger()` methods.\
The `additional_data` field is populated from the SDK `data` object.\
Fields that are not available can be `null` or omitted from the payload.

</Note>

Timestamps such as `attributed_on` and `installed_at` are in UTC. The dashboard and exports group days in your project's time zone, so convert webhook timestamps before you compare daily counts.

### Install ID

`lr_install_id` identifies a single install of your app. Both webhooks for that install carry the same value, so it is the join key between them: store it from the install webhook, then look it up when the signup webhook for the same install arrives.

It is also the `install_instance_id` used by the [SDK-less API](/sdk-less/api-reference), so a webhook payload can be matched to the `attribution-data` response for the same install.

<Note>

A user who reinstalls or reuses your app on another device produces a new install, and therefore a new `lr_install_id`. Use `user_id` to group installs by user.

</Note>

### Meta Campaign Details

When the attribution is from Meta Ads, `meta_campaign_details` contains:

| Field                 | Type                | Description                               |
| --------------------- | ------------------- | ----------------------------------------- |
| `ad_creative_id`      | `string` \| `null`  | Meta ad creative ID                       |
| `ad_creative_name`    | `string` \| `null`  | Ad creative name                          |
| `ad_set_id`           | `string` \| `null`  | Ad set ID                                 |
| `ad_set_name`         | `string` \| `null`  | Ad set name                               |
| `campaign_group_id`   | `string` \| `null`  | Campaign group ID                         |
| `campaign_group_name` | `string` \| `null`  | Campaign group name                       |
| `account_id`          | `string` \| `null`  | Meta Ads account ID                       |
| `ad_objective_name`   | `string` \| `null`  | Campaign objective (e.g., `APP_INSTALLS`) |
| `is_instagram`        | `boolean` \| `null` | Whether the ad was on Instagram           |
| `publisher_platform`  | `string` \| `null`  | Platform where ad was shown               |
| `platform_position`   | `string` \| `null`  | Placement position                        |

### Google Campaign Details

When the attribution is from Google Ads, `google_campaign_details` contains:

| Field           | Type               | Description                            |
| --------------- | ------------------ | -------------------------------------- |
| `gclid`         | `string` \| `null` | Google Click ID                        |
| `gbraid`        | `string` \| `null` | Google app campaign tracking parameter |
| `ga_source`     | `string` \| `null` | Google Analytics source                |
| `ad_group_id`   | `string` \| `null` | Ad group ID                            |
| `ad_group_name` | `string` \| `null` | Ad group name                          |

### Apple Search Ads Details

When the attribution is from Apple Search Ads, `apple_search_ads_details` contains:

| Field               | Type               | Description                           |
| ------------------- | ------------------ | ------------------------------------- |
| `ad_group_id`       | `string` \| `null` | Apple Search Ads ad group ID          |
| `ad_group_name`     | `string` \| `null` | Ad group name                         |
| `keyword_id`        | `string` \| `null` | Keyword ID                            |
| `keyword_name`      | `string` \| `null` | Keyword name                          |
| `ad_id`             | `string` \| `null` | Ad creative ID                        |
| `ad_name`           | `string` \| `null` | Ad creative name                      |
| `country_or_region` | `string` \| `null` | Country or region for the attribution |

### Campaign Details

For supported non-Meta and non-Google ad networks, `campaign_details` contains:

| Field             | Type               | Description                            |
| ----------------- | ------------------ | -------------------------------------- |
| `ad_network_code` | `string` \| `null` | Internal ad network code               |
| `ad_network_name` | `string` \| `null` | Ad network name                        |
| `campaign_id`     | `string` \| `null` | Network campaign ID, when available    |
| `adset_id`        | `string` \| `null` | Network ad set ID, when available      |
| `ad_creative_id`  | `string` \| `null` | Network ad creative ID, when available |

### Device Data

`device_data` describes the device at the time of install. It is present on every install and signup webhook. The signup webhook reports the device of the install it belongs to, so both webhooks for the same `lr_install_id` carry the same values.

| Field          | Type                   | Description                                                                                                                                                                                                           |
| -------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platform`     | `"IOS"` \| `"ANDROID"` | Operating system of the install. React Native, Flutter, Expo, and Capacitor apps report the underlying OS                                                                                                             |
| `ip_address`   | `string` \| `null`     | IP address the install request came from, as seen by Linkrunner's servers                                                                                                                                             |
| `user_agent`   | `string` \| `null`     | `User-Agent` header of the install request. This is usually your app's HTTP client, such as `okhttp/4.12.0`, not a browser                                                                                            |
| `manufacturer` | `string` \| `null`     | Device manufacturer, such as `samsung`                                                                                                                                                                                |
| `brand`        | `string` \| `null`     | Device brand                                                                                                                                                                                                          |
| `device_name`  | `string` \| `null`     | Device model, such as `SM-S936B` on Android or `iPhone` and `iPhone 17 Pro` on iOS. The user-assigned iOS device name (for example `Becca's iPhone`) is never sent; when that is all the SDK reported, this is `null` |
| `os_version`   | `string` \| `null`     | Operating system version                                                                                                                                                                                              |
| `connectivity` | `string` \| `null`     | Network connection at install: `wifi`, `cellular`, `ethernet`, `offline`, or `unknown`                                                                                                                                |

### Location Data

`location_data` is resolved from `device_data.ip_address`, so it shows where the device connected from, not its GPS position. Like `device_data`, it is present on every webhook and describes the install.

| Field     | Type               | Description                   |
| --------- | ------------------ | ----------------------------- |
| `country` | `string` \| `null` | Country name, such as `India` |
| `state`   | `string` \| `null` | State or region name          |
| `city`    | `string` \| `null` | City name                     |

<Note>

Both objects always contain every key. Apart from `device_data.platform`, which is always set, a key is `null` when Linkrunner did not receive that value or could not resolve the IP address. The values match the device and location columns in the user files from [Data Export](/features/data-export).

</Note>

### Additional Data

The `additional_data` object contains custom parameters and device data passed through the SDK. This is useful for forwarding arbitrary key-value pairs like referral codes or custom identifiers through the attribution flow.

Example:

```json
{
  "id": "user_123",
  "name": "Test User",
  "email": "test@example.com",
  "phone": "9876543210",
  "device_data": {},
  "referral_code": "ABC123",
  "custom_param_name": "custom_value"
}
```

`additional_data.device_data` is whatever your app passes in the SDK `data` object. It is separate from the top-level `device_data` object, which Linkrunner fills in.

## Example Payloads

### Install Event

```json
{
  "event_type": "install",
  "source": "app",
  "lr_install_id": "e1c0f4a2-5b7d-4c19-9a3f-2d8e6b1c7a04",
  "campaign_id": "camp_XYZ123",
  "ad_channel": "META",
  "network_name": "META",
  "app_version": "2.4.1",
  "campaign_name": "Summer Promotion 2023",
  "attributed_on": "2026-03-24T08:11:00.464Z",
  "installed_at": "2026-03-24T08:11:00.464Z",
  "store_click_at": "2026-03-24T08:11:00.464Z",
  "link": "https://dl.linkrunner.io/?c=camp_XYZ123",
  "meta_campaign_details": {
    "ad_creative_id": "cr_987654321",
    "ad_creative_name": "Summer Sale Creative",
    "ad_set_id": "as_12345",
    "ad_set_name": "Mobile Users Segment",
    "campaign_group_id": null,
    "campaign_group_name": null,
    "account_id": "acc_1122334455",
    "ad_objective_name": "APP_INSTALLS",
    "is_instagram": null,
    "publisher_platform": "facebook",
    "platform_position": "feed"
  },
  "google_campaign_details": null,
  "apple_search_ads_details": null,
  "campaign_details": null,
  "gaid": "bk9384xs-p449-96ds-r132",
  "idfa": null,
  "device_data": {
    "platform": "ANDROID",
    "ip_address": "203.0.113.24",
    "user_agent": "okhttp/4.12.0",
    "manufacturer": "samsung",
    "brand": "samsung",
    "device_name": "SM-S936B",
    "os_version": "14",
    "connectivity": "wifi"
  },
  "location_data": {
    "country": "India",
    "state": "Karnataka",
    "city": "Bengaluru"
  }
}
```

### Install Event (Organic)

Sent only when **Send webhooks for organic users** is enabled:

```json
{
  "event_type": "install",
  "source": "app",
  "lr_install_id": "7f3b9d61-24ae-4f08-b512-c9a70e3d8b45",
  "campaign_id": "",
  "ad_channel": null,
  "network_name": "ORGANIC",
  "app_version": "2.4.1",
  "campaign_name": null,
  "attributed_on": "2026-03-24T08:11:00.464Z",
  "installed_at": "2026-03-24T08:11:00.464Z",
  "store_click_at": null,
  "link": null,
  "meta_campaign_details": null,
  "google_campaign_details": null,
  "apple_search_ads_details": null,
  "campaign_details": null,
  "gaid": "bk9384xs-p449-96ds-r132",
  "idfa": null,
  "device_data": {
    "platform": "ANDROID",
    "ip_address": "198.51.100.7",
    "user_agent": "okhttp/4.12.0",
    "manufacturer": "Xiaomi",
    "brand": "Redmi",
    "device_name": "23129RN51X",
    "os_version": "13",
    "connectivity": "cellular"
  },
  "location_data": {
    "country": "India",
    "state": "Maharashtra",
    "city": "Pune"
  }
}
```

### Signup Event

```json
{
  "event_type": "signup",
  "source": "app",
  "lr_install_id": "a48d2c07-6e91-4b33-8f5a-1b0c9de74265",
  "user_id": "test_user_webhook_002",
  "campaign_id": "OgWmhiSXhG",
  "ad_channel": "META",
  "network_name": "META",
  "app_version": "1.0.0",
  "campaign_name": "TOF - Free trial - AAA - DSDT - 17/12",
  "attributed_on": "2026-03-25T15:52:00.007Z",
  "installed_at": "2025-12-30T12:34:29.742Z",
  "store_click_at": null,
  "onboarded_at": "2026-03-25T15:52:00.007Z",
  "link": "https://dl.linkrunner.io/?c=OgWmhiSXhG&utm_source=meta_ads",
  "meta_campaign_details": null,
  "google_campaign_details": null,
  "apple_search_ads_details": null,
  "campaign_details": null,
  "gaid": "5faa2433-d7e1-4a8e-9a1c-a5880c26ab5c",
  "idfa": null,
  "name": "Test User",
  "phone": "9876543210",
  "email": "test@example.com",
  "additional_data": {
    "id": "test_user_webhook_002",
    "name": "Test User",
    "email": "test@example.com",
    "phone": "9876543210",
    "device_data": {},
    "referral_code": "ABC123",
    "custom_param_name": "custom_value"
  },
  "device_data": {
    "platform": "ANDROID",
    "ip_address": "203.0.113.58",
    "user_agent": "Dart/3.4 (dart:io)",
    "manufacturer": "Google",
    "brand": "google",
    "device_name": "Pixel 8",
    "os_version": "15",
    "connectivity": "wifi"
  },
  "location_data": {
    "country": "India",
    "state": "Delhi",
    "city": "New Delhi"
  }
}
```

## Website Events

Projects with [Web Campaigns](/features/website-projects) can also receive website sign-ups at the same webhook URL. Turn on **Send web events** in [Settings → Data Export → Webhooks](https://dashboard.linkrunner.io/dashboard/settings/data-export?tab=webhooks). A website project has this on by default for a new webhook.

| Event        | Sent when                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web_signup` | The Web SDK records `signup`, `sign_up`, `register` or `o2_sign_up_complete`. Sent once per user in any 90 days, so a later login or a repeated sign-up does not send it again. |

Website events use the same `linkrunner-key` header, retries and IP addresses as app webhooks. **Send webhooks for organic users** works the same way: without it, only visitors who arrived from a paid ad or a tagged link are sent.

### Website Payload

| Field                       | Type               | Description                                                                                                                                                                           |
| --------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `event_type`                | `"web_signup"`     | Always `web_signup`                                                                                                                                                                   |
| `source`                    | `"web"`            | Always `web`, so one endpoint can handle app and website events                                                                                                                       |
| `event_id`                  | `string`           | Unique ID of the event                                                                                                                                                                |
| `event_name`                | `string`           | The event name your website sent                                                                                                                                                      |
| `occurred_at`               | `ISO 8601 date`    | When Linkrunner received the event                                                                                                                                                    |
| `user_id`                   | `string` \| `null` | The ID you passed to `lr.identify`                                                                                                                                                    |
| `visitor_id` / `session_id` | `string` \| `null` | The Web SDK's visitor and session                                                                                                                                                     |
| `name` / `email` / `phone`  | `string` \| `null` | From the event's data, when you sent them                                                                                                                                             |
| `attributed`                | `boolean`          | `true` when the visitor came from a paid ad or a tagged link                                                                                                                          |
| `attribution`               | `object`           | The visit that led to the event (last touch): `channel`, `network_name`, `utm`, `web_campaign` (your Linkrunner web link, when the `utm_id` is one), `click_ids`, `gad_campaignid` and `sub` (`sub1` to `sub5`, the values a partner filled in a [partner web link](/features/web-partner-link), `null` when not passed) |
| `first_touch`               | `object`           | The same fields for the visitor's first visit                                                                                                                                         |
| `page`                      | `object`           | `url`, `entry_page` and `referring_domain`                                                                                                                                            |
| `device`                    | `object`           | `user_agent`, `language` and `timezone`                                                                                                                                               |
| `additional_data`           | `object` \| `null` | The event's data as your website sent it                                                                                                                                              |

<Note>

The campaign in a website webhook is the one known when the event happens. For a Google Performance Max click, Linkrunner learns the exact campaign from Google later, so the Web Campaigns page may later show the visit under that campaign while the webhook carried the click's `gclid` and `gad_campaignid`.

</Note>

### Website Sign-up Example

```json
{
  "event_type": "web_signup",
  "source": "web",
  "event_id": "evt_sample_123",
  "event_name": "signup",
  "occurred_at": "2026-10-28T10:15:00.000Z",
  "user_id": "user_12345",
  "visitor_id": "vis_6f1c2a",
  "session_id": "ses_91d0b4",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+919999999999",
  "attributed": true,
  "attribution": {
    "model": "last_touch",
    "channel": "google",
    "channel_label": "Google",
    "traffic_source_type": "paid_search",
    "traffic_source_name": "google",
    "network_name": "GOOGLE",
    "utm": {
      "source": "google",
      "medium": "cpc",
      "campaign": "diwali_sale",
      "id": "lr_sample_utm",
      "term": null,
      "content": null
    },
    "web_campaign": {
      "name": "Diwali sale (Search)",
      "link": "https://example.com/?utm_id=lr_sample_utm"
    },
    "click_ids": {
      "gclid": "Cj0KCQjw_sample"
    },
    "gad_campaignid": "21234567890",
    "sub": { "sub1": null, "sub2": null, "sub3": null, "sub4": null, "sub5": null }
  },
  "first_touch": {
    "channel": "meta",
    "channel_label": "Meta",
    "traffic_source_type": "paid_social",
    "traffic_source_name": "meta",
    "network_name": "META",
    "utm": {
      "source": "facebook",
      "medium": "paid_social",
      "campaign": "launch_week",
      "id": null,
      "term": null,
      "content": null
    },
    "web_campaign": null,
    "click_ids": {
      "fbclid": "IwAR_sample"
    },
    "gad_campaignid": null,
    "sub": { "sub1": null, "sub2": null, "sub3": null, "sub4": null, "sub5": null }
  },
  "page": {
    "url": "https://example.com/signup?utm_source=google",
    "entry_page": "/pricing",
    "referring_domain": "google.com"
  },
  "device": {
    "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
    "language": "en-IN",
    "timezone": "Asia/Kolkata"
  },
  "additional_data": {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+919999999999"
  }
}
```

## Authentication

Every webhook request includes a `linkrunner-key` header containing your project's private key. Use this to verify that requests are genuinely from Linkrunner.

```javascript
// Example: Verifying the webhook key
const PRIVATE_KEY = process.env.LINKRUNNER_PRIVATE_KEY;

app.post('/webhook', (req, res) => {
  const receivedKey = req.headers['linkrunner-key'];

  if (receivedKey !== PRIVATE_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Process the webhook...
  res.status(200).json({ received: true });
});
```

<Warning>

Never expose your private key in client-side code. Store it securely as an environment variable.

</Warning>

## Slack Integration

Linkrunner automatically formats webhook payloads for Slack when your URL contains `hooks.slack.com`. Instead of raw JSON, Slack receives a rich Block Kit formatted message displaying:

- Event type and user ID
- App version and network
- Campaign name
- Attribution timestamps
- Device identifiers (GAID/IDFA)
- User identity (name, phone, email)
- Meta, Google, Apple Search Ads, or generic campaign details, when available

To set up Slack notifications:

1. Create an [Incoming Webhook](https://api.slack.com/messaging/webhooks) in your Slack workspace
2. Copy the webhook URL (format: `https://hooks.slack.com/services/...`)
3. Paste it as your webhook URL in Linkrunner settings

## Retry Behavior

If your endpoint fails to respond with a 2xx status code, Linkrunner makes up to 3 attempts total with exponential backoff:

| Attempt     | Delay                              |
| ----------- | ---------------------------------- |
| 1st attempt | Immediate                          |
| 2nd attempt | 1 second after the first failure   |
| 3rd attempt | 2 seconds after the second failure |

After 3 failed attempts, the webhook is marked as failed. Ensure your endpoint is reliable to avoid missing events.

## Best Practices

<Steps>

<Step title="Respond quickly">

Return a 2xx status code as fast as possible. Process the webhook data asynchronously to avoid timeouts.

</Step>

<Step title="Implement idempotency">

Store processed webhook events using `event_type` and `lr_install_id`, plus `user_id` when present.

</Step>

<Step title="Validate authentication">

Always verify the `linkrunner-key` header matches your private key before processing.

</Step>

<Step title="Handle failures gracefully">

Log failed webhook processing for debugging and implement alerting for critical failures.

</Step>

</Steps>

## Troubleshooting

**Webhooks not being received?**

- Verify your endpoint URL is correct and publicly accessible
- Check that your server accepts POST requests with JSON body
- Ensure your firewall allows incoming requests from Linkrunner

**Getting 401 errors?**

- Verify the `linkrunner-key` header validation in your code
- Check your private key matches the one in your [dashboard settings](https://dashboard.linkrunner.io/settings)

**Missing data in payload?**

- `name`, `phone`, and `email` require you to pass `user_data` to the SDK's `.signup()` or `.trigger()` methods
- `user_id` requires SDK configuration to be passed
- Device identifiers (`gaid`/`idfa`) depend on user consent and SDK implementation
- `additional_data` requires passing a `data` object to the SDK and contains those custom parameters
- Network-specific detail objects are only populated when that network provided attribution data

**Need help?** Contact <support@linkrunner.io>
