---
title: "S2S Click API"
description: "Report affiliate clicks server-to-server"
---

# S2S Click API

<p class="vp-lead">Report affiliate clicks server-to-server</p>

Affiliate partners use this endpoint to report a click from their server when the user never opens a Linkrunner tracking link. For the setup guide, see [Server-to-Server Clicks](/affiliate-partners/s2s-clicks).

## Endpoint

```
GET https://s2s.linkrunner.io/v1/click/{app_id}
GET https://s2s.linkrunner.io/v1/click?app_id={app_id}
GET https://s2s.linkrunner.io/v1/click?d={domain}
```

The advertiser is identified by the app ID (or the tracking link's domain) and the campaign by `c`. The campaign must belong to your partner account, and the advertiser must have turned on S2S clicks for you.

## Authentication

Every request must carry your partner token. Send it in a header:

```
X-Linkrunner-Token: <your_token>
```

If your ad server can only fire URLs, send it as the `lr_token` query parameter instead: `&lr_token=<your_token>`. Linkrunner removes `lr_token` before it stores the click, so it never appears in reports or postbacks.

Generate the token in your affiliate dashboard under [**Settings → S2S Credentials**](https://dashboard.linkrunner.io/affiliate/settings?tab=s2s). It is shown once, so store it as a secret. One token covers every app you're connected to, for both S2S clicks and impressions. A request without a valid token is rejected with `401`. For rotation and revocation, see [Authenticate your requests](/affiliate-partners/s2s-clicks#authenticate-your-requests).

## Parameters

Send all parameters as URL-encoded query parameters. Each value is limited to 256 characters.

| Parameter    | Alias            | Required                | Description                                                                                                                                              |
| ------------ | ---------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app_id`     | path             | One of `app_id` or `d`  | The app's Android package name (`com.example.app`) or App Store ID (`id1234567890` or `1234567890`). Can also be sent in the path: `/v1/click/{app_id}`. |
| `d`          |                  | One of `app_id` or `d`  | Domain of your Linkrunner tracking link, for example `app.example.com`. Wins over `app_id` when both are sent.                                           |
| `c`          |                  | Yes                     | Campaign code, the `c` value of your tracking link. Must match a campaign of that app or domain exactly.                                                 |
| `lr_token`   |                  | Only without the header | Your partner token, for ad servers that can't set the `X-Linkrunner-Token` header. Removed before the request is stored.                                 |
| `tid`        | `clickid`        | Yes                     | Your unique click ID. Returned in the `{click_id}` and `{tid}` postback macros.                                                                          |
| `gaid`       | `advertising_id` | See below               | Google Advertising ID, as a UUID.                                                                                                                        |
| `idfa`       |                  | See below               | Apple IDFA, as a UUID.                                                                                                                                   |
| `oaid`       |                  | See below               | Open Anonymous Device Identifier, for Android phones without Google Play services. Hex, with or without dashes. A value that isn't a valid OAID, or is all zeros, is dropped and the click is still recorded. |
| `ip`         | `af_ip`          | See below               | The user's device IP. Only public addresses are used.                                                                                                    |
| `ua`         | `af_ua`          | No                      | The user's device user agent. Not used to match installs. Returned in the `{user_agent}` postback macro.                                                 |
| `s2`         | `af_sub1`        | No                      | Passthrough value, returned in `{s2}`.                                                                                                                   |
| `s3`         | `af_sub2`        | No                      | Passthrough value, returned in `{s3}`.                                                                                                                   |
| `s4`         | `af_sub3`        | No                      | Passthrough value, returned in `{s4}`.                                                                                                                   |
| `click_time` |                  | No                      | Unix timestamp of the click, in milliseconds or seconds. Defaults to the time of the request. Returned in `{click_time}`.                                |

Every click needs at least one of `gaid`, `idfa`, `oaid` or a public `ip`. Send the GAID or IDFA whenever you have one: it matches the install exactly, on every store. The other fields are fallbacks, tried in this order only when the device ID finds nothing: the `lr_ia_id` store referrer, then `oaid`, then `ip`. An IP alone matches probabilistically.

If both a name and its alias are sent, the name wins. `redirect`, `pid`, `af_siteid` and `af_lang` are ignored, so an AppsFlyer S2S template works once the host and `c` are changed and your token is added.

Linkrunner never uses the IP address or user agent of the request itself, because those belong to your server.

## Responses

The response is always JSON, never a redirect.

::: code-group

```json [200 Accepted]
{
  "status": "accepted",
  "click_id": "42c0d258-11c3-5692-a85f-b87931249e82"
}
```

```json [400 Rejected]
{
  "status": "rejected",
  "reason": "missing_device_id"
}
```

```json [401 Unauthorized]
{
  "status": "rejected",
  "reason": "invalid_token"
}
```

:::

`click_id` is Linkrunner's ID for the click. It is the same for every retry of the same `tid` on the same campaign. To match an Android install exactly without a device ID, open the store with `referrer=lr_ia_id%3D<click_id>`. This works for Google Play, and with Android SDK 5.7.0 or later also for Xiaomi GetApps, Samsung Galaxy Store, Huawei AppGallery and Vivo App Store.

### Status codes

| Status | Reason                     | Meaning                                                                                                                                                            | Retry                    |
| ------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| 200    |                            | Click recorded.                                                                                                                                                    |                          |
| 400    | `missing_app`              | Neither `app_id` nor `d` was sent.                                                                                                                                 | No                       |
| 400    | `missing_c`, `missing_tid` | A required parameter is missing or empty.                                                                                                                          | No                       |
| 400    | `missing_device_id`        | No `gaid`, no `idfa`, no `oaid`, and no public `ip`. An all-zero ID counts as missing.                                                                             | No                       |
| 400    | `invalid_device_id`        | `gaid` or `idfa` is not a UUID, for example `null` or `unknown`.                                                                                                   | No                       |
| 400    | `unreplaced_macro`         | A value still contains a macro, such as `{click_id}` or `%7Bgaid%7D`.                                                                                              | No                       |
| 400    | `value_too_long`           | A value is longer than 256 characters.                                                                                                                             | No                       |
| 400    | `invalid_click_time`       | `click_time` is not a Unix timestamp.                                                                                                                              | No                       |
| 400    | `click_too_old`            | `click_time` is more than 24 hours ago. A time in the future is treated as now.                                                                                    | No                       |
| 400    | `unknown_app`              | No Linkrunner project has this app ID.                                                                                                                             | No                       |
| 400    | `ambiguous_app`            | More than one of the advertiser's projects with S2S on for you has this app ID and campaign code (for example test and live). Send `d` instead.                    | No                       |
| 400    | `unknown_domain`           | `d` is not a Linkrunner click domain.                                                                                                                              | No                       |
| 400    | `unknown_campaign`         | `c` does not match a campaign of that app or domain.                                                                                                               | No                       |
| 401    | `missing_token`            | No `X-Linkrunner-Token` header and no `lr_token` parameter.                                                                                                        | No                       |
| 401    | `invalid_token`            | The token is wrong, revoked, or was rotated more than 24 hours ago, or your partner account is suspended.                                                          | No                       |
| 403    | `partner_not_enabled`      | The advertiser hasn't turned on S2S clicks for the partner that owns campaign `c`. See [Turn on S2S clicks for a partner](/affiliate-partners/turn-on-s2s-clicks). | No                       |
| 404    | `s2s_disabled`             | The S2S click API is turned off.                                                                                                                                   | No                       |
| 429    | `rate_limited`             | Too many clicks for this campaign.                                                                                                                                 | Yes, after `Retry-After` |
| 503    | `unavailable`              | A temporary error.                                                                                                                                                 | Yes, after `Retry-After` |

## Examples

The examples read your token from the `LINKRUNNER_S2S_TOKEN` environment variable.

::: code-group

```bash [cURL]
curl -G "https://s2s.linkrunner.io/v1/click/com.example.app" \
  -H "X-Linkrunner-Token: $LINKRUNNER_S2S_TOKEN" \
  --data-urlencode "c=OgWmhiSXhG" \
  --data-urlencode "tid=a1b2c3d4e5" \
  --data-urlencode "gaid=38400000-8cf0-11bd-b23e-10b96e40000d" \
  --data-urlencode "ip=49.36.10.20" \
  --data-urlencode "s2=xiaomi" \
  --data-urlencode "click_time=1790242900596"
```

```javascript [Node.js]
const params = new URLSearchParams({
  c: "OgWmhiSXhG",
  tid: clickId,
  gaid: advertisingId,
  ip: deviceIp,
  s2: "xiaomi",
  click_time: String(Date.now()),
});

const res = await fetch(`https://s2s.linkrunner.io/v1/click/com.example.app?${params}`, {
  headers: { "X-Linkrunner-Token": process.env.LINKRUNNER_S2S_TOKEN },
});
const body = await res.json(); // { status: "accepted", click_id: "..." }
```

```python [Python]
import os, time, requests

res = requests.get("https://s2s.linkrunner.io/v1/click/com.example.app", params={
    "c": "OgWmhiSXhG",
    "tid": click_id,
    "gaid": advertising_id,
    "ip": device_ip,
    "s2": "xiaomi",
    "click_time": int(time.time() * 1000),
}, headers={"X-Linkrunner-Token": os.environ["LINKRUNNER_S2S_TOKEN"]}, timeout=5)
body = res.json()  # {"status": "accepted", "click_id": "..."}
```

:::

An IP-only click, with no device ID:

```http
GET https://s2s.linkrunner.io/v1/click/com.example.app?c=OgWmhiSXhG&tid=a1b2c3d4e6&ip=49.36.10.20&ua=Mozilla%2F5.0%20(Linux%3B%20Android%2014)
X-Linkrunner-Token: <your_token>
```

## Retries and deduplication

The same `tid` on the same campaign always maps to the same `click_id`, and the click is stored once, so it is safe to retry. Retry only `429` and `503`, after the delay in the `Retry-After` header. Keep `tid` unique per campaign for good: a reused `tid` is treated as a retry of the earlier click, so the new click is not recorded.

**Need help?** Contact <support@linkrunner.io>.
