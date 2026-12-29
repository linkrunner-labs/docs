---
title: "Short Links API"
description: "Turn a long link, such as an invoice link, into a short one from your backend, without creating a campaign for each link"
---

# Short Links API

<p class="vp-lead">Turn a long link, such as an invoice link, into a short one from your backend, without creating a campaign for each link</p>

Send the long link and get a short one back on the same domain:

```text
https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512&company_id=48213
https://get.example.com/s_Ab3dEf7hIj
```

A tap on the short link works like a tap on the long one. Your app gets the long link back, so you don't store codes yourself. Every link counts under the one campaign named in `c`.

For the full setup, from the campaign to your app, see [Create short links at scale](/features/short-links-at-scale). It also covers [using your own codes](/features/short-links-at-scale#use-your-own-codes), for links that must work for more than 180 days.

## Before you start

- Ask [support@linkrunner.io](mailto:support@linkrunner.io) to turn on short links for your project, and tell them how many links you create a day. Until then the API answers `403`.
- [Set up your link domain](/features/subdomain-setup), such as `get.example.com`.
- [Set up deep linking in your app](/features/deep-linking-setup). If your app opens only some paths of your domain, add the paths that start with `/s_`.
- Create one campaign in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) for all the links, with a **Display ID** such as `inv`. Leave **Deeplink Destination** empty. A destination there would open the same screen for every link, so the API refuses the campaign.

## Authentication

Pass your project's server key in the `linkrunner-key` header. Find it under [Settings → Data APIs](https://dashboard.linkrunner.io/settings?s=data-apis). Call the API from your backend only.

## Create one link

```
POST https://api.linkrunner.io/api/v1/shorten-link
```

```bash
curl -X POST 'https://api.linkrunner.io/api/v1/shorten-link' \
  -H 'linkrunner-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512&company_id=48213",
    "expires_in_days": 30
  }'
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `long_link` | string | Yes | A full `https://` link on one of your project's domains, up to 2,048 characters. It must have `c=<Display ID>` of a campaign on that domain. |
| `expires_in_days` | integer | No | How long the short link works, from 1 to 180 days. The default is 30. |

The answer has status `201`:

```json
{
    "msg": "Short link created",
    "status": 201,
    "data": {
        "short_link": "https://get.example.com/s_Ab3dEf7hIj",
        "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512&company_id=48213",
        "expires_at": "2027-01-28T09:30:00.000Z"
    }
}
```

The code after `s_` is 10 random letters and digits. Upper and lower case matter. Each request creates a new short link, even for the same long link, so save the one you send.

## Create up to 500 links

```
POST https://api.linkrunner.io/api/v1/shorten-links
```

Put the same fields in a `links` list:

```bash
curl -X POST 'https://api.linkrunner.io/api/v1/shorten-links' \
  -H 'linkrunner-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "links": [
      { "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512" },
      { "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004513", "expires_in_days": 90 }
    ]
  }'
```

`data.links` has the short links in the order you sent them:

```json
{
    "msg": "Short links created",
    "status": 201,
    "data": {
        "links": [
            {
                "short_link": "https://get.example.com/s_Ab3dEf7hIj",
                "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512",
                "expires_at": "2027-01-28T09:30:00.000Z"
            },
            {
                "short_link": "https://get.example.com/s_Kp8sTu2vWx",
                "long_link": "https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004513",
                "expires_at": "2027-03-29T09:30:00.000Z"
            }
        ]
    }
}
```

All the links are created, or none. If some long links are wrong, `errors` lists them by their position in your list, starting at 0:

```json
{
    "msg": "campaign invoice was not found on get.example.com",
    "status": 400,
    "errors": [{ "index": 1, "msg": "campaign invoice was not found on get.example.com" }]
}
```

## Open the right record in your app

| Who taps the link | Where you read the long link |
| --- | --- |
| Has your app | `deeplink` from `handleDeeplink` |
| Installs your app from the link | `deeplink` from `getAttributionData()` |

When the app is already installed, the phone opens it with the short link. Pass that link to `handleDeeplink`, then route to the `deeplink` it returns. Don't route on the link the phone gave you, because it has only the code.

If `deeplink` has no record in it, open your home screen. This happens when the link has expired.

People on a phone without your app go to the app store, and people on a computer go to the campaign's **Desktop URL**. The app store link keeps `utm_` parameters and leaves out the rest, such as `invoice_id`.

<Warning>

Anyone who has the short link can open the long one. After an install, the click is sometimes matched by network, so the link can also belong to someone else on the same network. Before you show a record, check on your server that the person is allowed to see it.

</Warning>

## Limits

- **30 requests per second** per API key.
- **A daily number of links**, agreed with support. It resets at 00:00 UTC. A request that would pass it creates nothing, and `msg` says how many links are left.

## Results

All links show as one row in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns). For results per link, use the [Links Reporting API](/api-reference/reporting-links) with a parameter of your long link, such as `parameter=invoice_id`.

## Errors

| Status | When |
| --- | --- |
| `400` | A field is missing or invalid, or a long link can't be used. `msg` says why: for example, another domain, no `c`, a campaign that is turned off, or a campaign with its own **Deeplink Destination**. |
| `401` | Missing or invalid `linkrunner-key`. |
| `403` | Short links are not turned on for your project. |
| `429` | Too many requests in a second, or the daily limit is reached. `msg` says which one. |
| `500` | Unexpected server error. Try again. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
