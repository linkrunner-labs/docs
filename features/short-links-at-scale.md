---
title: "Create short links at scale"
description: "Give every invoice, order or document its own short link, without creating a campaign for each one"
---

# Create short links at scale

<p class="vp-lead">Give every invoice, order or document its own short link, without creating a campaign for each one</p>

Create one campaign, then add a short code to its link for each record:

```text
https://get.example.com/inv?d=x7Kp2QmR
```

`inv` is the campaign. `x7Kp2QmR` is a code you generate and store next to the invoice. You build the link yourself, so there is no API call per link, and all clicks and installs stay under one campaign.

## Choose an approach

| | One campaign, one code per link | One campaign per link |
| --- | --- | --- |
| **Best for** | Invoices, orders, receipts, tickets | Creators, posters, newsletters |
| **Example** | `get.example.com/inv?d=x7Kp2QmR` | `get.example.com/?c=AbCdEf` |
| **How you create each link** | Add the code in your backend | [Create Campaign API](/api-reference/campaign-apis#2-create-campaign) with `is_shortlink: true`, or the dashboard |
| **Dashboard** | One row for all links | One row per link |
| **Results per link** | [Links Reporting API](/api-reference/reporting-links) or MCP | Dashboard |
| **Campaign limit** | Uses one campaign | Every link counts toward it |

If you would rather not generate and store codes, the [Short Links API](/api-reference/short-links) turns a long link into a short one for you. It also uses one campaign for all links.

Use one campaign per link only when you want to compare the links with each other in the dashboard itself. The rest of this page covers the first approach.

## Before you start

- [Set up your link domain](/features/subdomain-setup), such as `get.example.com`.
- [Set up deep linking in your app](/features/deep-linking-setup).

## 1. Create one campaign

In [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns), click **Create Link** and fill in:

| Field | Example | Why |
| --- | --- | --- |
| **Campaign Name** | `Invoice links` | The row you see in the dashboard |
| **Display ID** | `inv` | Becomes part of every link, so keep it short |
| **Deeplink Destination** | `/invoice` on your link domain | The screen your app opens. Turn on **Enable Deferred deeplinking?** first |
| **Desktop URL**, under **Custom Redirection** | `https://www.example.com/invoice` | Where people on a computer see the invoice |

People on a phone without your app go to the app store. To show them the invoice on your website instead, also set **Android URL** and **iOS URL**.

## 2. Generate a code for each record

Create a random code in your backend and save it with the IDs it stands for. This Node.js example makes an 8-character code:

```javascript
import { randomInt } from "node:crypto";

const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const code = Array.from({ length: 8 }, () => characters[randomInt(characters.length)]).join("");
const link = `https://get.example.com/inv?d=${code}`;
```

| Code | Invoice ID | Company ID |
| --- | --- | --- |
| `x7Kp2QmR` | `INV-2026-004512` | `48213` |

Make the code column unique, and generate a new code if one is already taken.

The code is what keeps the link short. With the IDs in the link, the same link is almost twice as long:

```text
https://get.example.com/inv?invoice_id=INV-2026-004512&company_id=48213
```

<Warning>

Anyone who has the link has the code. Before you show an invoice, check on your server that the person is allowed to see it. Keep names, amounts and phone numbers out of the link.

</Warning>

The dashboard shows the campaign link as `https://get.example.com/invoice?c=inv`. `https://get.example.com/inv` is a shorter form of the same link.

<Note>

Name the parameter `d`, or another name of your own. Avoid names Linkrunner or ad networks use for attribution, such as `c`, `referrer`, `campaign_id`, `click_id`, `gclid` and `utm_source`.

</Note>

## 3. Open the right record

Linkrunner passes the code along when it sends someone to your app or website:

| Who taps the link | What they get | Where you read the code |
| --- | --- | --- |
| Has your app | Your app opens | `deeplink` from `handleDeeplink` |
| Installs your app from the link | The app store, then your app | `deeplink` from `getAttributionData()` |
| Is on a computer | Your **Desktop URL** | The page's URL |
| Is on a phone, with **Android URL** or **iOS URL** set | That web page, unless the phone opens your app directly | The page's URL |

In your app, `deeplink` is your destination plus the code:

```text
https://get.example.com/invoice?d=x7Kp2QmR
```

In your app:

1. Pass every link that opens the app to `handleDeeplink`. On the first open after an install, call `getAttributionData()`.
2. Read `d` from the returned `deeplink`. Look for `d` itself, not only the `/invoice` path, because a link opened from inside a social app can arrive as `yourapp://inv?d=x7Kp2QmR`.
3. Ask your backend which record the code belongs to, and open it.
4. If there is no code, or the signed-in person can't see that record, open your home screen. After an install, the click is sometimes matched by network, so the code can be missing or come from someone else on the same network.

For `handleDeeplink` code, see your SDK guide: [Android](/sdk/android#handle-deeplink), [iOS](/sdk/ios#handle-deeplink), [React Native](/sdk/react-native#handle-deeplink), [Flutter](/sdk/flutter#handle-deeplink), [Capacitor](/sdk/capacitor#handle-deeplink), [Cordova](/sdk/cordova#handle-deeplink) or [Unity](/sdk/unity#handle-deeplinks). For `getAttributionData()`, see [Deferred deep linking](/features/deferred-deep-linking#2-handle-in-your-app).

## 4. Test one link

1. Open a link on a computer. You land on your **Desktop URL** with `?d=` and the code at the end.
2. Tap it on a phone that has your app. The right invoice opens.
3. Uninstall the app, tap the link, then install and open the app. The right invoice opens again.
4. Check that the clicks show on your one campaign in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns).

## See results for each link

The dashboard adds up all the links. To see one link, or compare them, use the [Links Reporting API](/api-reference/reporting-links):

```bash
curl 'https://api.linkrunner.io/api/v1/reporting/links?from=2026-12-01&to=2026-12-28&parameter=d&value=x7Kp2QmR&events=*' \
  -H 'linkrunner-key: YOUR_API_KEY'
```

You get the link's browser clicks, app opens, installs, sign-ups, events and revenue. Leave out `value` to list every link.

If you use the [Linkrunner MCP](/features/mcp), ask your AI assistant: "How did the link with `d=x7Kp2QmR` do this month?"

App opens are counted when your app passes the link to `handleDeeplink`, as in [step 3](#_3-open-the-right-record). Links that open the app through its own scheme, such as `yourapp://inv?d=x7Kp2QmR`, are not counted. See [When app opens are missing](/api-reference/reporting-links#when-app-opens-are-missing).

To get one row per click, app open or install, download [Raw data](/features/raw-data) and search the file for the code:

- **Clicks**: the **Link** field. Rows whose **Source** is `deeplink` are app opens.
- **Installs**: the **Click link** field. It is not picked by default, so add it.

## Troubleshooting

**The clicks are not on your campaign.** Check that `inv` in the link matches the campaign's **Display ID** exactly, including upper and lower case. Keep it as the only part of the path: `/inv?d=x7Kp2QmR`, not `/inv/x7Kp2QmR`.

**The code is missing in your app.** Check that the link you sent has the code. If you put the link through another URL shortener, it may have removed the code.

**The app opens the same record every time.** Remove `d` from **Deeplink Destination**. A value set there replaces the one in the link.

**The store opens even though the app is installed.** See [Deep link opens the store](/help/deep-link-opens-store).

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
