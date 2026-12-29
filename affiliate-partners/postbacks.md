---
title: "Postbacks and Macros"
description: "The macros Linkrunner fills into your postback URLs, with examples for each conversion"
---

# Postbacks and Macros

<p class="vp-lead">The macros Linkrunner fills into your postback URLs, with examples for each conversion</p>

## Overview

When a conversion is attributed to your click, Linkrunner sends a server-to-server postback to your endpoint. You give Linkrunner a postback URL that contains macros. Linkrunner replaces each macro with the real value and sends the request.

You provide one URL template per conversion you want to receive (install, signup, in-app event). Linkrunner sends the request as an HTTP `GET`.

## Event mapping

Linkrunner sends these postbacks automatically:

- **Install**, for every install attributed to your click.
- **Signup**, once a signup postback is set up for you.

In-app events (for example a purchase) are sent only after they are mapped. Events without a mapping are not sent to you.

Either side can add a mapping:

- **The advertiser**, from **Integrations →** your network **→ Event Mapping** in their Linkrunner dashboard.
- **You**, from **Event Mapping** in your affiliate dashboard.

Each mapping picks one of the advertiser's events and the name it is sent to you as, for example `purchase` sent as `sale`. It can also turn on **Send Revenue** so the postback includes the event's revenue and currency.

See [Event Mapping](/affiliate-partners/event-mapping) for a walkthrough of the screen, including how to apply a mapping to all your customers or only one.

<Note>

Missing an event you expected? Check that it has a mapping for this advertiser.

</Note>

## Website conversions

When a customer connects you for Web campaigns, sign-ups and purchases on their website from your web links are sent to you too. See [Web Campaigns for affiliate partners](/affiliate-partners/web-campaigns).

- They go to your **Event Postback URL**, unless you add a **Web Postback URL** under **Settings → Postback URLs**. See [Postbacks for website conversions](/affiliate-partners/web-campaigns#postbacks-for-website-conversions).
- Only website events with a web mapping are sent. The web mapping sets the name in `{event_name}`, whether revenue is sent, and the currency. See [Web events](/affiliate-partners/event-mapping#web-events).
- `{platform}` is `web`, so one URL can tell website and app conversions apart.

### Macros on website conversions

A website conversion has no app install behind it, so the app-only macros are sent empty.

| Filled in      | Macros                                                                                                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Always         | `{click_id}`, `{tid}`, `{event_name}`, `{event}`, `{timestamp}`, `{event_time}`, `{platform}` (`web`)                                                                                                    |
| Revenue        | `{revenue}`, `{sale_amount}`, `{amount}` and `{currency}` carry the amount when the web mapping has **Send Revenue** on. Otherwise the amount is `0`.                                                     |
| When available | `{ip}` and `{user_agent}`: the visitor's IP address and browser when they converted                                                                                                                      |
| Empty          | `{install_id}`, `{campaign_id}`, `{cc}`, `{gaid}`, `{idfa}`, `{s2}`, `{s3}`, `{s4}`, `{click_time}`, `{install_time}`, `{bundle_id}`, `{app_version}`, `{os_version}`, `{device_model}`, `{device_brand}`, `{is_reinstall}`, `{is_reattribution}`, `{touch_type}` |

If your endpoint needs one of the empty macros, use a separate **Web Postback URL** without it.

## Allowlist Linkrunner postback IPs

If your endpoint restricts incoming traffic by source IP, allowlist all Linkrunner production egress addresses:

<Warning>

Add `4.213.10.200/30` by **14 December 2026**. From that date, Linkrunner sends postbacks only from this range, and a firewall that does not accept it will reject them. Until then, keep `8.234.94.188` and `8.234.80.204` too. The same applies to [webhooks](/features/webhooks#allowlisting-linkrunner-ips).

</Warning>

```
8.234.94.188/32
8.234.80.204/32
4.213.10.200/30
```

`4.213.10.200/30` is one range of four addresses (`4.213.10.200` to `4.213.10.203`). If your firewall only accepts single addresses, add all four.

Postbacks may originate from any of these addresses. Add all of them before testing or activating your integration.

<Note>

These are postback URL macros. They are different from the macros your
platform may use in the click tracking link. Your platform must resolve click
macros before sending traffic to Linkrunner.

</Note>

## Send a test postback

Test your Install Postback URL from [**Settings → Postback URLs**](https://dashboard.linkrunner.io/affiliate/settings?tab=postbacks) in your affiliate dashboard. The test goes to the URL Linkrunner would use for that customer's installs, with the macros filled in.

1. Pick the customer in the project picker at the top of the sidebar.
2. Click **Install Postback URL**.
3. Click **Test**.
4. Choose **With a real click** or **Quick check without a click**.

![Postback URLs in the affiliate dashboard, with the project picker marked 1 and Install Postback URL marked 2](/images/affiliate-partners/test-postback-open-install-url.webp)

![The Install Postback URL window with the Test button marked 3](/images/affiliate-partners/test-postback-test-button.webp)

![The Test your install postback window with both test options marked 4](/images/affiliate-partners/test-postback-choose-test.webp)

### With a real click

**With a real click** sends the install postback for a click you make yourself, so your tracker shows a conversion on your own click.

1. Click **Open** beside one of your tracking links for that customer. It opens in a new tab of the same browser. It is fine if it goes on to the app store.
2. Come back to the dashboard tab. Linkrunner finds your click from the last 10 minutes. If you opened your link just before, pick your click from the list.
3. Click **Send install postback**.

![The Test end to end window with a tracking link's Open button marked 1 and the found click marked 2](/images/affiliate-partners/test-postback-real-click-open-link.webp)

![The chosen click with its click ID, and the Send install postback button marked 3](/images/affiliate-partners/test-postback-real-click-send.webp)

A click from a desktop browser has no platform, so `{platform}` is empty in this test. A click from an Android or iOS phone fills it in.

If Linkrunner only finds clicks from another network, for example when you use a VPN, it asks you to confirm the click is yours before it sends. Only confirm a click you made. A postback for someone else's click records a conversion for them in your tracker.

### Quick check without a click

**Quick check without a click** sends one install postback with a click ID that starts with `lr_test_`, so it cannot match a real click in your tracker.

1. Click **Continue**. Linkrunner sends the postback and shows what your server answered, including the start of its reply.
2. Search your tracker for the click ID shown.

![The Send a test install postback window with the Continue button marked 1](/images/affiliate-partners/test-postback-quick-check-continue.webp)

![A delivered quick check showing the server's 200 OK answer, with the lr_test_ click ID to search for marked 2](/images/affiliate-partners/test-postback-quick-check-result.webp)

### Test an in-app event

1. Open [**Event Mapping**](https://dashboard.linkrunner.io/affiliate/event-mapping) in your affiliate dashboard, with the customer picked in the project picker.
2. Click the paper plane button on the event's row. It runs a quick check for that event. On the install row it offers the same two tests as Settings.

![Event Mapping in the affiliate dashboard, with Event Mapping in the sidebar marked 1 and the paper plane button on the purchase row marked 2](/images/affiliate-partners/event-mapping-test-button.webp)

### Limits

- You can send a few tests every 10 minutes, and there is a daily cap. If you hit a limit, wait and try again.
- Each click can be tested once. If the postback could not be sent, you can try the same click again.

<Note>

A test **With a real click** can count twice. If a real install from the same click comes in later, your tracker can show a second conversion for it. Most trackers count a click once, so check how yours handles it.

</Note>

## Rejected conversions

A customer can run Fraud Control rules that reject conversions attributed to you. To be told about them, add rejection postback URLs in your affiliate dashboard in **Settings → Postback URLs**, under **If we reject an app conversion as fraud**. Click a URL to add it. Rejections apply to app conversions only.

| URL                       | Called for                                        |
| ------------------------- | ------------------------------------------------- |
| **Install Rejection URL** | A rejected install                                |
| **Event Rejection URL**   | A rejected in-app event, signup, or revenue event |

![The If we reject an app conversion as fraud section of Postback URLs, with both rejection URLs marked](/images/affiliate-partners/rejection-postbacks-map.webp)

Both are optional. Leave one empty and you receive none of that kind. You can add them once your application is approved.

A rejection is sent only for a conversion you would otherwise have received, so your event mappings still apply. It is sent once and never retried, whatever your endpoint answers. Treat it as a conversion you must not pay out on. Your usual postback URL is not called for a rejected conversion.

### Rejection macros

A rejection URL can use the macros above, plus three that exist only in a rejection URL:

| Macro                      | Value                                                                     |
| -------------------------- | ------------------------------------------------------------------------- |
| `{click_id}`               | Your click ID for the rejected conversion                                 |
| `{event_name}`             | `install`, or the name you receive the event under                        |
| `{rejection_reason}`       | Reason codes, comma separated, for example `click_injection.ctit_seconds` |
| `{rejection_reason_label}` | The same reasons in plain words, separated by `; `                        |
| `{rejected_at}`            | When Linkrunner rejected the conversion, in Unix seconds                  |

For example, this rejection URL:

```
https://postback.example.com/reject?click_id={click_id}&event={event_name}&reason={rejection_reason}&at={rejected_at}
```

is sent as:

```
https://postback.example.com/reject?click_id=a1b2c3d4e5&event=install&reason=device_farm.manufacturer%2Cclick_injection.ctit_seconds&at=1790353906
```

### Reason codes

Each code is `<rule type>.<property>`: the kind of rule that matched, and the property it matched on. A code can be a rule type alone when the rule did not match on a single property. A conversion can carry several codes, and each code appears once.

A rule type that is not in this list is sent as `custom_rule`, for example `custom_rule.device_model`. New codes can be added, and existing codes do not change meaning, so treat a code you do not recognise as a rejection.

| Rule type                  | Meaning                                 |
| -------------------------- | --------------------------------------- |
| `click_injection`          | Click injection                         |
| `click_flooding`           | Click flooding                          |
| `click_flooding_ip`        | Click flooding from one IP              |
| `click_flooding_device`    | Click flooding from one device          |
| `install_hijacking`        | Install hijacking                       |
| `sdk_spoofing`             | SDK spoofing                            |
| `sdk_spoofing_ip_mismatch` | SDK spoofing with IP mismatch           |
| `flagged_click_install`    | Install from a fraudulent click         |
| `flagged_click_reinstall`  | Reinstall from a fraudulent click       |
| `anonymous_traffic`        | Anonymous traffic                       |
| `datacenter_ip`            | Anonymous traffic from a data center IP |
| `datacenter_reinstall`     | Anonymous traffic reinstall             |
| `datacenter_ip_mismatch`   | Anonymous traffic with IP mismatch      |
| `bots`                     | Bots                                    |
| `bots_user_agent`          | Bots by user agent                      |
| `device_farm`              | Device farm                             |
| `custom_rule`              | Custom rule                             |

| Property                        | Meaning                            |
| ------------------------------- | ---------------------------------- |
| `os_version`                    | OS version                         |
| `app_version`                   | App version                        |
| `package_version`               | SDK version                        |
| `platform`                      | Platform                           |
| `country`                       | Country                            |
| `locale`                        | Locale                             |
| `carrier`                       | Carrier                            |
| `manufacturer`                  | Manufacturer                       |
| `device_model`                  | Device model                       |
| `att_status`                    | ATT status                         |
| `limit_ad_tracking`             | Limit ad tracking                  |
| `gaid`                          | Google advertising ID              |
| `idfa`                          | IDFA                               |
| `ip_address`                    | Server-observed IP                 |
| `device_ip`                     | SDK-reported device IP             |
| `device_ip_matches_server_ip`   | Device IP matches server IP        |
| `attribution_source`            | Attribution source                 |
| `ad_network_id`                 | Ad network                         |
| `campaign_id`                   | Campaign                           |
| `is_reinstall`                  | Is reinstall                       |
| `signature_verification_status` | SDK signature status               |
| `ctit_seconds`                  | Click-to-install time (s)          |
| `install_ref_referrer_click_ts` | Play referrer click timestamp      |
| `install_ref_install_begin_ts`  | Play install-begin timestamp       |
| `click_after_install_begin`     | Click recorded after install began |
| `first_open_at`                 | First open timestamp               |
| `matched_click_is_fraud`        | Matched a flagged click            |
| `matched_click_fraud_reasons`   | Flagged click reasons              |
| `event_name`                    | Event name                         |
| `event_type`                    | Event type                         |
| `amount`                        | Revenue amount                     |
| `currency`                      | Currency                           |
| `revenue_type`                  | Revenue type                       |
| `revenue_status`                | Revenue status                     |
| `days_since_click`              | Days since click                   |
| `user_agent`                    | User agent                         |
| `os`                            | OS                                 |
| `device_type`                   | Device type                        |
| `device_vendor`                 | Device vendor                      |
| `browser_name`                  | Browser                            |
| `referrer_domain`               | Referrer domain                    |
| `device_id`                     | Device ID (GAID or IDFA)           |
| `link`                          | Click URL                          |
| `is_unique`                     | Is unique click                    |

## Click tracking link

The Linkrunner dashboard shows a click tracking link for your campaign. For affiliate campaigns, the click link uses Linkrunner's click parameters:

```
https://track.example.com/?c=OgWmhiSXhG&tid={click_id}&s2={campaign_id}&s3={publisher_id}&gaid={gaid}
```

Your platform resolves the placeholders before redirecting the user to Linkrunner. The actual click should look like this:

```
https://track.example.com/?c=OgWmhiSXhG&tid=a1b2c3d4e5&s2=camp_88&s3=pub_4471&gaid=38400000-8cf0-11bd-b23e-10b96e40000d
```

| Parameter        | Use                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `c`              | Linkrunner campaign identifier. Keep the value from the dashboard.                               |
| `tid`            | Your click ID. Linkrunner returns this in postbacks as `{click_id}` and `{tid}`.                 |
| `s2`, `s3`, `s4` | Optional passthrough values. Linkrunner returns them in postbacks as `{s2}`, `{s3}`, and `{s4}`. |
| `gaid`           | Android Google Advertising ID, when available.                                                   |
| `idfa`           | iOS advertising ID, when available.                                                              |

Use these parameter names in the URL. For example, use `tid={click_id}` instead of `utm_id={click_id}`, and use `s2={campaign_id}` instead of `cc={campaign_id}`.

Do not add postback-only values such as `postbackKey`, `event`, `event_name`, or `crc` to the click tracking link. If your postback endpoint requires a secret key, configure it privately with Linkrunner.

## Macro syntax

Macros are written in lowercase inside curly braces:

```
{macro_name}
```

Rules:

- Linkrunner replaces every macro it recognizes with the conversion's value.
- Values are URL-encoded automatically. Do not encode the macros yourself.
- A macro with no value for a given conversion is replaced with an empty string. For example, `{idfa}` is empty on an Android install.
- Text that is not a recognized macro is left untouched, so static query parameters are safe.
- All timestamps are Unix seconds in UTC.

Any macro on this page can arrive empty when the value is not known for that conversion. Build your endpoint to accept empty values rather than reject the request.

<Warning>

Only use the postback macros listed below in your postback URL template.
Linkrunner leaves unsupported campaign, event, platform, sub, and secret
placeholders unchanged.

</Warning>

## Macro reference

### Identifiers

| Macro           | Description                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `{click_id}`    | The `tid` value you sent on the tracking link. Use this to match the postback to your click.                             |
| `{tid}`         | Same value as `{click_id}`.                                                                                              |
| `{install_id}`  | Linkrunner's unique identifier for the install.                                                                          |
| `{campaign_id}` | Your campaign ID from the click link when you sent one. Otherwise Linkrunner's numeric campaign ID (for example `4471`). |
| `{cc}`          | Same value as `{campaign_id}`.                                                                                           |

### Event

| Macro          | Description                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `{event_name}` | The conversion name: `install`, `signup`, or the mapped in-app event name (for example `purchase`, or your goal name if the mapping renames it). |
| `{event}`      | Same value as `{event_name}`.                                                                                                                    |
| `{timestamp}`  | Time when Linkrunner builds the postback, as a Unix timestamp in seconds.                                                                        |

<Note>

`{timestamp}` is when the postback was sent, not when the conversion happened.
Use `{event_time}` for the time of the event itself.

</Note>

A customer can ask Linkrunner to include one of their event parameters, such as a plan name, in your event postbacks. Linkrunner staff set this up for you; you cannot add it to your postback URL yourself.

To receive all of an event's parameters at once, add `{event_data}` to your postback URL yourself, like any other macro. Put it in the query string, for example `&data={event_data}`; it cannot go in the path. You get the parameters as one JSON object, URL-encoded, so read it by key:

- **In-app events and payments.** The value holds the parameters the app sent with the event. For a payment sent without event parameters, it holds the payment's metadata.
- **Website conversions.** The value holds the parameters the website sent with the event.
- **Installs, signups and rejected conversions.** The value is empty.
- **Revenue fields.** When the postback does not share revenue with you, these fields are left out, at any depth: `value`, `total`, `subtotal`, `tax`, `discount`, `mrp`, `gmv`, `cost`, `currency`, any field whose name contains `amount`, `price` or `revenue`, and any field whose name ends in `_value`. On a website conversion, these fields are also left out when the conversion has no revenue value.
- **Size.** When the encoded value is longer than 4 KB, it is sent empty.

For a `purchase` event sent with `{"plan":"gold","qty":2}`, the template `https://partner.example.com/postback?tid={click_id}&event={event_name}&data={event_data}` sends:

```
https://partner.example.com/postback?tid=a1b2c3d4e5&event=purchase&data=%7B%22plan%22%3A%22gold%22%2C%22qty%22%3A2%7D
```

To receive one parameter as its own value, use `{event_data.<key>}` with the parameter's name, for example `{event_data.loan_id}`. A text value is sent as it is, and a number, list or object as its JSON text, URL-encoded. The same rules apply as for `{event_data}`: it goes in the query string, it is empty on installs, signups and rejected conversions or when the event did not send that parameter, and a revenue field is empty when the postback does not share revenue with you. The parameter name is case-sensitive.

For a `loan_disbursed` event sent with `{"loan_id":"L-123","payment_id":"pay_456"}`, the template `https://partner.example.com/postback?tid={click_id}&event={event_name}&loan={event_data.loan_id}&pay={event_data.payment_id}` sends:

```
https://partner.example.com/postback?tid=a1b2c3d4e5&event=loan_disbursed&loan=L-123&pay=pay_456
```

### Time

All three are Unix timestamps in seconds, UTC.

| Macro            | Description                                                                                 | Example      |
| ---------------- | ------------------------------------------------------------------------------------------- | ------------ |
| `{click_time}`   | Time of the click that the conversion was attributed to.                                    | `1789653202` |
| `{install_time}` | Time of the install, measured as the first app open received by Linkrunner's servers.       | `1789653349` |
| `{event_time}`   | Time the event happened. On an install postback this is the same value as `{install_time}`. | `1789667620` |

<Note>

`{install_time}` is the first app open as received by Linkrunner's servers,
the same definition other MMPs use. It is not the Play Store download or
install-begin time.

</Note>

### App

| Macro           | Description                                    | Example           |
| --------------- | ---------------------------------------------- | ----------------- |
| `{bundle_id}`   | App bundle ID (iOS) or package name (Android). | `com.example.app` |
| `{app_version}` | Version of the app the user is running.        | `15.2.209`        |

### Revenue

| Macro           | Description                                                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{revenue}`     | Revenue amount in major currency units, with two decimal places (for example `9.99`). Populated only on events that carry revenue and whose mapping has **Send Revenue** on. |
| `{sale_amount}` | Same value as `{revenue}`.                                                                                                                                                   |
| `{amount}`      | Same value as `{revenue}`.                                                                                                                                                   |
| `{currency}`    | ISO 4217 currency code (for example `USD`, `INR`).                                                                                                                           |

<Warning>

`{revenue}` is in major currency units, not minor units. `9.99` means 9.99,
not 9.99 cents. Parse it as a decimal amount.

</Warning>

### Device

| Macro            | Description                                                                     | Example                                           |
| ---------------- | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| `{gaid}`         | Google Advertising ID (Android).                                                | `38400000-8cf0-11bd-b23e-10b96e40000d`            |
| `{idfa}`         | iOS Advertising ID (Apple).                                                     | `6D92078A-8246-4BA4-AE5B-76104861E7DC`            |
| `{device_brand}` | Device brand.                                                                   | `POCO`                                            |
| `{device_model}` | Device model. Android sends a readable name, iOS sends the hardware identifier. | `Xiaomi 2302EPCC4I` (Android), `iPhone15,2` (iOS) |
| `{os_version}`   | Operating system version.                                                       | `13`                                              |
| `{platform}`     | `android` or `ios`, or `web` on a website conversion. Always lowercase.         | `android`                                         |

### Network

| Macro          | Description                                                            | Example                                                                                                           |
| -------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `{ip}`         | The device's public IP address at install.                             | `203.0.113.24`                                                                                                    |
| `{user_agent}` | The user agent of the matched click, not of the app's install request. | `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Mobile Safari/537.36` |

`{user_agent}` and `{click_time}` come from the click the conversion was matched to. `{ip}` is the device's public IP at install time.

### Attribution

| Macro                | Description                                                                                                                                                                                                           | Example |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `{is_reinstall}`     | `1` if the user had installed the app before, `0` if this is a first install.                                                                                                                                         | `0`     |
| `{is_reattribution}` | `1` if the install was re-attributed: the user had the app before, reinstalled it, and the reinstall was credited to a new click inside the advertiser's re-engagement window. See the note below for what `0` means. | `0`     |
| `{touch_type}`       | The type of touch the conversion was attributed to: `click`, or `impression` for a view-through install.                                                                                                              | `click` |

<Note>

`{touch_type}` is `impression` only when the install was credited to an
impression you reported through [S2S impressions](/affiliate-partners/s2s-impressions).

</Note>

<Note>

`{is_reinstall}` and `{is_reattribution}` are not the same signal, and they are
not symmetric. `is_reattribution=1` always comes with `is_reinstall=1`, because it
marks a user who had the app before and came back inside the advertiser's
re-engagement window. A reinstall outside that window arrives as `is_reinstall=1`
with `is_reattribution=0`.

Do not read `is_reattribution=0` as "new user". It covers new users, reinstalls
outside the window, and re-engagements attributed through a deeplink rather than a
reinstall. Treat `1` as a positive signal and `0` as "not this specific case".

A user re-engaged through a deeplink keeps their install. Their later events go to
the partner credited with the install, with the install's `{is_reattribution}` value.

For users who installed before this macro was available, event postbacks can send
`{is_reattribution}` empty until their cached attribution is refreshed.

</Note>

### Click passthrough

| Macro  | Description                                   |
| ------ | --------------------------------------------- |
| `{s2}` | The `s2` value you sent on the tracking link. |
| `{s3}` | The `s3` value you sent on the tracking link. |
| `{s4}` | The `s4` value you sent on the tracking link. |

### Static values

If your endpoint needs a fixed query parameter, add it as plain text in the URL template:

```
https://partner.example.com/postback?tid={click_id}&source=linkrunner
```

Do not use `{secret.postbackKey}`. If your endpoint requires a secret key, configure it privately with Linkrunner so it is not shown in dashboard tracking links or public examples.

## Not available

- **Country code.** There is no country macro. Derive it from `{ip}` if you need one.
- **App store ID.** Use `{bundle_id}`. On Android it is the same value as the Play Store listing ID.
- **Deeplink re-engagements.** When a user who already has the app installed comes back through a deeplink, Linkrunner does not send an affiliate postback for the re-engagement. A reinstall credited to your click inside the re-engagement window is a new install: it is sent, with `{is_reattribution}` set to `1`.

## Examples

### Install postback

Your template:

```
https://partner.example.com/postback?tid={click_id}&event={event_name}&gaid={gaid}&s2={s2}&click_time={click_time}&install_time={install_time}&bundle_id={bundle_id}&platform={platform}
```

What Linkrunner sends:

```
https://partner.example.com/postback?tid=a1b2c3d4e5&event=install&gaid=38400000-8cf0-11bd-b23e-10b96e40000d&s2=camp_88&click_time=1789653202&install_time=1789653349&bundle_id=com.example.app&platform=android
```

### Signup postback

```
https://partner.example.com/postback?tid={click_id}&event={event_name}&s2={s2}&event_time={event_time}
```

### Purchase postback with revenue

Your template:

```
https://partner.example.com/postback?tid={click_id}&event={event_name}&amount={revenue}&currency={currency}&event_time={event_time}&ts={timestamp}
```

What Linkrunner sends:

```
https://partner.example.com/postback?tid=a1b2c3d4e5&event=purchase&amount=9.99&currency=USD&event_time=1789667620&ts=1789667623
```

### Device and attribution detail

Your template:

```
https://partner.example.com/postback?tid={click_id}&event={event_name}&brand={device_brand}&model={device_model}&os={os_version}&app_version={app_version}&ip={ip}&reinstall={is_reinstall}&reattribution={is_reattribution}&touch={touch_type}
```

What Linkrunner sends:

```
https://partner.example.com/postback?tid=a1b2c3d4e5&event=install&brand=POCO&model=Xiaomi+2302EPCC4I&os=13&app_version=15.2.209&ip=203.0.113.24&reinstall=0&reattribution=0&touch=click
```

## Deduplication

Linkrunner retries a postback if your endpoint does not respond with a success status. Treat postbacks as at-least-once. Deduplicate on your click ID plus event name, or use a fixed value you send in `s4` on the click link.

## Formatting reference

| Value                                                                        | Format                                     |
| ---------------------------------------------------------------------------- | ------------------------------------------ |
| Timestamps (`{timestamp}`, `{click_time}`, `{install_time}`, `{event_time}`) | Unix seconds, UTC.                         |
| Revenue (`{revenue}`)                                                        | Decimal, two places, major currency units. |
| Currency (`{currency}`)                                                      | ISO 4217 three-letter code.                |
| Platform (`{platform}`)                                                      | Lowercase `android`, `ios` or `web`.       |
| Boolean flags (`{is_reinstall}`, `{is_reattribution}`)                       | `1` or `0`.                                |
| All values                                                                   | URL-encoded.                               |

## Troubleshooting

**A macro arrives empty.**
The value was not available for that conversion. For example, `{idfa}` is empty on Android, and `{revenue}` is `0` on events without revenue. Device advertising IDs depend on the value being present on the click and on user consent.

**A macro arrives as literal text.**
That macro is not supported by the current Linkrunner postback renderer. Use one of the macros listed on this page.

**Settings shows a postback URL as Not live.**
Nothing is sent to that URL yet. Open it from **Settings → Postback URLs** to see why:

| What it says | What to do |
|---|---|
| Switched off | Click **Switch on**. For the Event Postback URL, only the events you map are then sent to you. |
| No `{click_id}` | Add `{click_id}` (or `{tid}`) to the URL and save. It goes live as soon as it can be sent. |
| Uses a secret value we do not have | Contact <support@linkrunner.io> and we will add it. |
| Paused, or set to installs only | Contact <support@linkrunner.io>. |

**You do not receive an in-app event.**
In-app events are sent only after they are mapped. Ask the advertiser to map the event, or add the mapping yourself from **Event Mapping** in your affiliate dashboard. See [Event mapping](#event-mapping).

**You want to check whether a postback reached you.**
Open [Postback Logs](/affiliate-partners/postback-logs) in your affiliate dashboard. It shows every conversion sent to you and what your endpoint answered.

**You receive the same conversion twice.**
Postbacks are at-least-once. Deduplicate on your click ID plus event name, or use a fixed value you send in `s4` on the click link.

**Revenue looks 100x too large or too small.**
`{revenue}` is in major units (`9.99`), not minor units. Do not multiply or divide by 100.

**Need help?** Contact <support@linkrunner.io>
