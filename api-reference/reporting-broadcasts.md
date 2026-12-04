---
title: "Broadcasts Reporting API"
description: "Programmatic access to one campaign's WhatsApp broadcasts: clicks, installs, sign-ups, revenue, message cost, CPI and ROAS for each broadcast."
---

# Broadcasts Reporting API

<p class="vp-lead">Programmatic access to one campaign's WhatsApp broadcasts: clicks, installs, sign-ups, revenue, message cost, CPI and ROAS for each broadcast.</p>

This API returns the numbers in the **Broadcasts** section of a campaign in the Linkrunner dashboard. To set up broadcast links first, see [Track WhatsApp broadcasts](/features/whatsapp-broadcasts). To create a broadcast link from your own system, see [Create Broadcast Link](/api-reference/campaign-apis#5-create-broadcast-link).

<Note>

Available to selected projects while it rolls out. Until your project has it, every request returns `404`.

</Note>

## Base URL

```
https://api.linkrunner.io/api/v1
```

## Authentication

Pass your project's server key in the `linkrunner-key` header. This is the same key the [Reporting API](/api-reference/reporting-campaigns) and other `/api/v1` endpoints use. Find it under [Settings → Data APIs](https://dashboard.linkrunner.io/settings?s=data-apis):

```
linkrunner-key: YOUR_API_KEY
```

## Postman collection

[Download the Postman collection](https://docs.linkrunner.io/api-reference/reporting-broadcasts.postman_collection.json). Import it into Postman, set the `linkrunner_key` collection variable to your key, and run any request.

## Rate limit and freshness

- **10 requests per minute per API key** (`429` with `Retry-After: 60` when exceeded). This limit is separate from the other reporting endpoints, so you can pull broadcasts and campaigns in the same minute.
- A request that can only fail does not use a call: a missing or invalid key, a campaign that isn't found, or an invalid parameter.
- 30 req/sec per source IP (shared across all `/api/v1` endpoints).
- Each request answers for one campaign. Cache responses for at least 60 seconds.

## Endpoint

```
GET https://api.linkrunner.io/api/v1/reporting/broadcasts
```

<Warning>

Do not call the docs page URL (`/api-reference/reporting-broadcasts`) as the API endpoint. The API path is `/api/v1/reporting/broadcasts`.

</Warning>

### Example request

<Tabs>

<Tab title="cURL">

```bash
curl 'https://api.linkrunner.io/api/v1/reporting/broadcasts?display_id=wa-promo&from=2026-12-01&to=2026-12-07' \
  -H 'linkrunner-key: YOUR_API_KEY'
```

</Tab>

<Tab title="Google Apps Script">

```js
const response = UrlFetchApp.fetch(
    "https://api.linkrunner.io/api/v1/reporting/broadcasts?display_id=wa-promo&from=2026-12-01&to=2026-12-07",
    {
        method: "get",
        headers: {
            "linkrunner-key": "YOUR_API_KEY",
        },
    }
);

const data = JSON.parse(response.getContentText());
```

</Tab>

</Tabs>

### Query parameters

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `display_id` | string | (required) | The campaign's display ID, the `c` value in its link. Letters, numbers, `-`, `_` and `.`, up to 100 characters. |
| `from`, `to` | string | last 30 days | `YYYY-MM-DD`, inclusive, in your project's timezone. `start_date` / `end_date` are accepted aliases. Send only `to` to get the 30 days up to it. The range can be at most 92 days. |

### Response

```json
{
    "msg": "Broadcasts fetched successfully",
    "status": 200,
    "data": {
        "campaign": { "display_id": "wa-promo", "name": "WhatsApp promos" },
        "from": "2026-12-01",
        "to": "2026-12-07",
        "currency": "INR",
        "truncated": false,
        "broadcasts": [
            {
                "code": "kR4mT9",
                "name": "Diwali sale 2",
                "template_name": "diwali_offer_v2",
                "template_language": "en",
                "sent_on": "2026-12-05",
                "recipients": 40000,
                "country": "IN",
                "archived": false,
                "created_at": "2026-12-05T09:30:00.000Z",
                "link": "https://get.yourapp.com/?c=wa-promo&lr_bc=kR4mT9",
                "cost_edited": false,
                "clicks": 1840,
                "installs": 212,
                "ios_installs": 64,
                "signups": 150,
                "revenue": 48200.5,
                "cost": 31384.0,
                "cost_bases": ["ACTUAL"],
                "cpi": 148.04,
                "roas": 1.54
            }
        ],
        "untagged": {
            "clicks": 96,
            "installs": 11,
            "ios_installs": 3,
            "signups": 7,
            "revenue": 1200.0,
            "cost": 0,
            "cost_bases": [],
            "cpi": null,
            "roas": null
        },
        "totals": {
            "clicks": 1936,
            "installs": 223,
            "ios_installs": 67,
            "signups": 157,
            "revenue": 49400.5,
            "cost": 31384.0,
            "cost_bases": ["ACTUAL"],
            "cpi": 140.74,
            "roas": 1.57
        }
    }
}
```

Unlike the [Reporting API](/api-reference/reporting-campaigns), numbers come back as plain numbers, not formatted strings. Money is in `currency`, your project's display currency, rounded to 2 decimals.

| Field | Description |
| --- | --- |
| `campaign` | The campaign's `display_id` and `name`. |
| `from`, `to` | The window the numbers cover, in your project's timezone. |
| `currency` | The currency of `revenue`, `cost` and `cpi`. |
| `truncated` | `true` when the campaign has more than 100 broadcasts. Only the newest 100 are listed, and taps on older ones count in `untagged`. |
| `broadcasts` | One entry per broadcast, newest first. |
| `untagged` | Taps on the campaign's link that carry no broadcast code, or a code that isn't listed. |
| `totals` | Everything for the campaign in the window. |

Each entry in `broadcasts` has these fields:

| Field | Description |
| --- | --- |
| `code` | The broadcast's code, the value of `lr_bc` in its link. |
| `name`, `template_name`, `template_language`, `sent_on`, `recipients`, `country` | What you entered when you created the broadcast. `null` when empty. |
| `archived` | `true` for an archived broadcast. |
| `created_at` | ISO 8601 timestamp. |
| `link` | The full link for the message body, or `null` when the campaign has no domain. |
| `cost_edited` | `true` when a person typed in this broadcast's cost. |

The numbers are the same in `broadcasts`, `untagged` and `totals`:

| Field | Description |
| --- | --- |
| `clicks` | Taps on the link. |
| `installs` | Installs from those taps. |
| `ios_installs` | iOS installs from those taps. They are matched by IP address, so they are estimates. |
| `signups` | Sign-ups from those installs. |
| `revenue` | Revenue from those users. |
| `cost` | Message cost. `null` while the project has no WhatsApp cost set up and no cost was typed in. |
| `cost_bases` | Where `cost` came from: `ACTUAL` is synced from Meta, `ESTIMATED` is estimated from Meta's rates, `OVERRIDE` is typed in. A list, because `untagged` and `totals` can mix kinds. Empty when `cost` is `null`. |
| `cpi` | `cost` divided by `installs`. `null` without cost or installs. |
| `roas` | `revenue` divided by `cost`. `null` without cost. |

### Errors

| Status | When |
| --- | --- |
| `400` | The URL has query parameters but no `?` before them. |
| `401` | Missing or invalid `linkrunner-key`. |
| `402` | Billing account suspended. Body includes `payment_link`. |
| `404` | Broadcasts aren't on for your project yet, or `display_id` isn't a campaign in your project. |
| `422` | `display_id` is missing or invalid. Or `from` or `to` isn't a real date as `YYYY-MM-DD`, `from` is after `to`, or the range is more than 92 days. |
| `429` | Rate limit exceeded. |
| `500` | Unexpected server error. Retry after a short backoff. |
| `503` | The results could not be read, or aren't ready yet. Retry after a short backoff. |

## Troubleshooting

<AccordionGroup>

<Accordion title="404 for a campaign that exists">

Broadcasts are on for selected projects while they roll out. Contact [support@linkrunner.io](mailto:support@linkrunner.io) if your project should have them. Also check that `display_id` is the campaign's ID, not its name.

</Accordion>

<Accordion title="422 when I ask for 6 months">

The range is up to 92 days. Split the period into windows of 92 days or less and make one call each.

</Accordion>

<Accordion title="cost is null">

Cost is `null` until you set it up under **Integrations → WhatsApp Business**, or type a cost into a broadcast. See [WhatsApp Business](/integrations/whatsapp-business).

</Accordion>

<Accordion title="Broadcast taps show under untagged">

The tap carried no `lr_bc` value, or a value that isn't one of this campaign's broadcast codes. Check that `{{1}}` in your WhatsApp template was filled with the broadcast's code. See [Track WhatsApp broadcasts](/features/whatsapp-broadcasts#limits).

</Accordion>

</AccordionGroup>

## TypeScript types

```ts
export interface ReportingBroadcastsResponse {
    msg: string;
    status: number;
    data: {
        campaign: { display_id: string; name: string };
        from: string; // YYYY-MM-DD, project timezone
        to: string;
        currency: string | null;
        truncated: boolean;
        broadcasts: Broadcast[];
        untagged: BroadcastMetrics;
        totals: BroadcastMetrics;
    };
}

export interface BroadcastMetrics {
    clicks: number;
    installs: number;
    ios_installs: number;
    signups: number;
    revenue: number;
    cost: number | null;
    cost_bases: ("ACTUAL" | "ESTIMATED" | "OVERRIDE")[];
    cpi: number | null;
    roas: number | null;
}

export interface Broadcast extends BroadcastMetrics {
    code: string;
    name: string;
    template_name: string | null;
    template_language: string | null;
    sent_on: string | null; // YYYY-MM-DD
    recipients: number | null;
    country: string | null; // ISO 3166-1 alpha-2
    archived: boolean;
    created_at: string;
    link: string | null;
    cost_edited: boolean;
}
```

**Need help?** Contact <support@linkrunner.io>
