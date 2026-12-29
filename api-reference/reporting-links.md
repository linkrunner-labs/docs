---
title: "Links Reporting API"
description: "Results for one link, or a list by link, when many links share one campaign: clicks, app opens, installs, sign-ups, events and revenue."
---

# Links Reporting API

<p class="vp-lead">Results for one link, or a list by link, when many links share one campaign: clicks, app opens, installs, sign-ups, events and revenue.</p>

Use this API when your links differ by a URL parameter, such as `d` in `https://get.example.com/inv?d=x7Kp2QmR`. It splits your results by the value of that parameter. To create links like these, see [Create short links at scale](/features/short-links-at-scale). For one row per campaign, use the [Reporting API](/api-reference/reporting-campaigns).

It also works with links that carry an ID directly, such as `?invoice_id=INV-2026-004512`. For links from the [Short Links API](/api-reference/short-links), use a parameter of the long link.

## Authentication

Pass your project's server key in the `linkrunner-key` header. Find it under [Settings → Data APIs](https://dashboard.linkrunner.io/settings?s=data-apis):

```
linkrunner-key: YOUR_API_KEY
```

## Rate limit

- **1 request per minute per API key** (`429` with `Retry-After: 60` when exceeded). This limit is separate from the other reporting endpoints. A request that returns an error also counts.
- One request can look up 100 links, or list 5,000.

## Endpoint

```
GET https://api.linkrunner.io/api/v1/reporting/links
```

### Look up one link

Pass the parameter's name and the link's value:

```bash
curl 'https://api.linkrunner.io/api/v1/reporting/links?from=2026-12-01&to=2026-12-28&parameter=d&value=x7Kp2QmR&events=*' \
  -H 'linkrunner-key: YOUR_API_KEY'
```

For several links, repeat `value`: `&value=x7Kp2QmR&value=mN4tRz8L`. URL-encode each value. Links with no activity come last, with zeros.

### List every link

Leave out `value`. Add `display_id` to stay inside one campaign. Without it, links from two campaigns that carry the same value share one row:

```bash
curl 'https://api.linkrunner.io/api/v1/reporting/links?from=2026-12-01&to=2026-12-28&parameter=d&display_id=inv&sort_field=deeplink_opens&limit=1000' \
  -H 'linkrunner-key: YOUR_API_KEY'
```

### Query parameters

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `from`, `to` | string | Required | `YYYY-MM-DD`, inclusive, in your project's timezone. At most 93 days. `start_date` / `end_date` are accepted aliases. |
| `parameter` | string | Required | Name of the URL parameter that is different on each link. Up to 64 letters, digits, `_`, `.`, `~` or `-`. Upper and lower case matter, and `d` never matches `id`. |
| `value` | string | (all) | Return only this link. Repeat it for up to 100 links. Each value can be up to 512 bytes. |
| `display_id` | string | (all) | Return only links of the campaign with this **Display ID**. |
| `events` | string | (none) | Custom events to count, separated by commas (up to 50), or `*` for all. |
| `payment_events` | string | (none) | Payment types to list separately, separated by commas (up to 50), or `*` for all. `revenue` always includes every type. |
| `sort_field` | string | `clicks` | `clicks`, `deeplink_opens`, `installs`, `signups` or `value`. |
| `sort_order` | string | `descending` | `ascending` or `descending`. |
| `page` | number | `1` | Starts at 1. |
| `limit` | number | `100` | At most 5,000. |

`sort_field`, `sort_order`, `page` and `limit` apply only when you list links.

### Response

This is the answer for one link, with `events=*` and `payment_events=*`:

```json
{
    "msg": "Links fetched successfully",
    "status": 200,
    "data": {
        "links": [
            {
                "value": "x7Kp2QmR",
                "clicks": 3,
                "deeplink_opens": 5,
                "installs": 1,
                "signups": 1,
                "revenue": 499,
                "custom_events": { "invoice_viewed": { "count": 2 } },
                "payment_events": { "INVOICE_PAID": { "count": 1, "total": 499 } },
                "after_open": {
                    "signups": 0,
                    "revenue": 1200,
                    "custom_events": { "invoice_viewed": { "count": 4 } },
                    "payment_events": { "INVOICE_PAID": { "count": 1, "total": 1200 } }
                }
            }
        ],
        "totals": { "clicks": 3, "deeplink_opens": 5, "installs": 1, "signups": 1 },
        "without_parameter": null,
        "pagination": { "total": 1, "pages": 1, "page": 1, "limit": 1 },
        "parameter": "d",
        "display_id": null,
        "from": "2026-12-01",
        "to": "2026-12-28",
        "timezone": "Asia/Kolkata",
        "display_currency": "INR"
    }
}
```

Counts and amounts are JSON numbers. Amounts are in `display_currency`.

| Field | What it counts |
| --- | --- |
| `clicks` | Taps that opened the link in a browser. |
| `deeplink_opens` | Times the link opened your app because it was already installed. |
| `installs` | Installs credited to the link. |
| `signups`, `custom_events`, `payment_events`, `revenue` | What the people who **installed** from the link did. |
| `revenue_unconverted` | Only present, as `true`, when part of the revenue has no currency or exchange rate. That part is added without converting it. |
| `after_open` | What people did in your app after **opening** the link with the app already installed. |
| `totals` | All matching links together, not only this page. |
| `without_parameter` | The campaign's activity on links without the parameter. `null` unless you list one campaign's links. |
| `pagination.total` | The number of links with activity in the date range, or the number of values you asked for. |

## How activity is credited

- **Clicks and opens are separate.** A tap is a click when it opens a browser, and an app open when the phone opens your app directly. The first open after an install also counts as an app open if your app passes that link to `handleDeeplink`.
- **`after_open` goes to the last link.** Each event is credited to the last Linkrunner link the person opened before it, however long ago that was. A booking made after opening another link counts for that other link.
- **Do not add `after_open` to the other numbers.** Someone can install from one link and later open another. Their next event counts for the first link, and in `after_open` for the second.
- **Each number uses its own date.** Installs count on the day of the install, and events on the day of the event. A link sent last month can show events this month.
- **Links add up to the campaign.** For a campaign you share yourself, the links plus `without_parameter` match its `clicks`, `installs`, `sign-ups` and `revenue` in the [Reporting API](/api-reference/reporting-campaigns). There, `clicks` is clicks and app opens together, and large counts are estimates that can differ by a fraction of a percent. For ad network campaigns, the Reporting API also includes clicks and installs that the network reports. Those have no link, so they are not here.

If a link has the parameter twice, the first one counts.

## When app opens are missing

`deeplink_opens` and `after_open` stay at zero, or are lower than you expect, in these cases:

| Cause | What to do |
| --- | --- |
| Your app does not pass the link to `handleDeeplink`. | Call it for every link that opens the app. See [Set up deep linking](/features/deep-linking-setup). |
| **Remarketing** is turned off for your project. | Turn it on in **Settings → Remarketing**. |
| The app was opened with its own scheme, such as `yourapp://inv?d=x7Kp2QmR`, for example from inside a social app. | Nothing. These opens are not counted. The tap is usually in `clicks` instead. |
| The link has no campaign, such as `https://get.example.com/booking?d=x7Kp2QmR` on your bare domain. | Opens are counted, but not `after_open`. Use a link that belongs to a campaign. |
| The link was opened within 5 minutes of installing from the same campaign. | Nothing. The open is counted, and the activity stays with the install. |

## Get every link

For a full export, sort by `value` so that new clicks do not move links between pages, and increase `page` until you reach `pagination.pages`:

```
?from=2026-12-28&to=2026-12-28&parameter=d&display_id=inv&sort_field=value&sort_order=ascending&limit=5000&page=1
```

Wait a minute between pages. If you have lakhs of links, export one day at a time: only links with activity that day are listed. Pages stop after 10 lakh links.

## Errors

| Status | When |
| --- | --- |
| `401` | Missing or invalid `linkrunner-key`. |
| `402` | Billing account suspended. The body includes `payment_link`. |
| `404` | No campaign has that `display_id`. |
| `422` | A parameter is missing, misspelled or invalid. `msg` says which one. |
| `429` | Rate limit exceeded. Wait 60 seconds. |
| `500` | Unexpected server error. Try again after a minute. |
| `503` | Too much link traffic to read at once. Use a shorter date range, one campaign, a smaller `limit` or fewer events. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
