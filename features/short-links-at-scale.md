---
title: "Create short links at scale"
description: "Give every invoice, order or document its own short link, without creating a campaign for each one"
---

# Create short links at scale

<p class="vp-lead">Give every invoice, order or document its own short link, without creating a campaign for each one</p>

Create one campaign. For each record, your backend sends a long link to the [Short Links API](/api-reference/short-links) and gets a short one back:

```text
https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512&company_id=48213
https://get.example.com/s_Ab3dEf7hIj
```

You send people the short link. Your app gets the long one back, with the invoice ID in it. All clicks and installs stay under the one campaign, `inv`.

## Choose an approach

| | Short Links API | Your own codes | One campaign per link |
| --- | --- | --- | --- |
| **Best for** | Invoices, orders, receipts, tickets | The same, when links must work for more than 180 days | Creators, posters, newsletters |
| **Example** | `get.example.com/s_Ab3dEf7hIj` | `get.example.com/inv?d=x7Kp2QmR` | `get.example.com/?c=AbCdEf` |
| **How you create each link** | One API request, for up to 500 links | Add a code in your backend, with no API request | [Create Campaign API](/api-reference/campaign-apis#2-create-campaign) with `is_shortlink: true`, or the dashboard |
| **What your app gets** | The long link, with your IDs | The code, which your backend looks up | The campaign's **Deeplink Destination** |
| **How long links work** | 30 days, or 1 to 180 days if you set it | As long as the campaign is on | As long as the campaign is on |
| **Dashboard** | One row for all links | One row for all links | One row per link |
| **Campaign limit** | Uses one campaign | Uses one campaign | Every link counts toward it |

Use one campaign per link only when you want to compare the links with each other in the dashboard itself.

The steps below use the Short Links API. For the second approach, go to [Use your own codes](#use-your-own-codes).

## Before you start

- Ask [support@linkrunner.io](mailto:support@linkrunner.io) to turn on the Short Links API for your project, and tell them how many links you create a day.
- [Set up your link domain](/features/subdomain-setup), such as `get.example.com`.
- [Set up deep linking in your app](/features/deep-linking-setup). If your app opens only some paths of your domain, add the paths that start with `/s_`.

## 1. Create one campaign

In [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns), click **Create Link** and fill in:

| Field | Example | Why |
| --- | --- | --- |
| **Campaign Name** | `Invoice links` | The row you see in the dashboard |
| **Display ID** | `inv` | Goes in every long link as `c=inv` |
| **Enable Deferred deeplinking?** | Off | Each long link already has its own screen. The API refuses a campaign with a **Deeplink Destination**, because it would open the same screen for every link |
| **Desktop URL**, under **Custom Redirection** | `https://www.example.com/invoice` | Where people on a computer see the invoice |

People on a phone without your app go to the app store. To show them the invoice on your website instead, also set **Android URL** and **iOS URL**.

## 2. Create a short link for each record

Build the long link from three parts:

| Part | Example | What it does |
| --- | --- | --- |
| Your link domain and the screen | `https://get.example.com/invoice` | The path your app opens |
| `c` | `c=inv` | The **Display ID** of your campaign |
| Your own parameters | `invoice_id=INV-2026-004512` | What your app needs to open the right record |

For your own parameters, avoid names Linkrunner or ad networks use for attribution, such as `referrer`, `campaign_id`, `click_id` and `gclid`.

Then ask the API for a short link. This Node.js example runs in your backend, with your server key from [Settings → Data APIs](https://dashboard.linkrunner.io/settings?s=data-apis) in `LINKRUNNER_API_KEY`:

```javascript
async function createInvoiceLink(invoiceId, companyId) {
  const longLink = new URL("https://get.example.com/invoice");
  longLink.search = new URLSearchParams({
    c: "inv",
    invoice_id: invoiceId,
    company_id: companyId,
  });

  const response = await fetch("https://api.linkrunner.io/api/v1/shorten-link", {
    method: "POST",
    headers: {
      "linkrunner-key": process.env.LINKRUNNER_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ long_link: longLink.href, expires_in_days: 90 }),
  });

  const { msg, data } = await response.json();
  if (!response.ok) throw new Error(`Short link not created: ${msg}`);
  return data.short_link; // https://get.example.com/s_Ab3dEf7hIj
}
```

Save the short link with the invoice and send that one again if you need to. Each request creates a new short link, even for the same invoice.

Set `expires_in_days` to how long people need the link, up to 180. Without it, the link works for 30 days.

To create many links at once, send up to 500 in one request. See [Create up to 500 links](/api-reference/short-links#create-up-to-500-links), and the same page for limits and errors.

<Warning>

Anyone who has the short link can open the long one. Before you show an invoice, check on your server that the person is allowed to see it. Keep names, amounts and phone numbers out of the long link.

</Warning>

## 3. Open the right record

Linkrunner passes your parameters along when it sends someone to your app or website:

| Who taps the link | What they get | Where you read `invoice_id` |
| --- | --- | --- |
| Has your app | Your app opens | `deeplink` from `handleDeeplink` |
| Installs your app from the link | The app store, then your app | `deeplink` from `getAttributionData()` |
| Is on a computer | Your **Desktop URL** | The page's URL |
| Is on a phone, with **Android URL** or **iOS URL** set | That web page, unless the phone opens your app directly | The page's URL |

In your app, `deeplink` is the long link:

```text
https://get.example.com/invoice?c=inv&invoice_id=INV-2026-004512&company_id=48213
```

In your app:

1. Pass every link that opens the app to `handleDeeplink`. The phone opens your app with the short link, so use the `deeplink` that `handleDeeplink` returns, not the link from the phone.
2. On the first open after an install, call `getAttributionData()`.
3. Read `invoice_id` from the returned `deeplink`, and open that invoice. Look for `invoice_id` itself, not only the `/invoice` path, because a link opened from inside a social app can arrive as `yourapp://invoice?c=inv&invoice_id=INV-2026-004512`.
4. If there is no `invoice_id`, or the signed-in person can't see that invoice, open your home screen. The ID is missing when the short link has expired. After an install, the click is sometimes matched by network, so the ID can be missing or come from someone else on the same network.

For `handleDeeplink` code, see your SDK guide: [Android](/sdk/android#handle-deeplink), [iOS](/sdk/ios#handle-deeplink), [React Native](/sdk/react-native#handle-deeplink), [Flutter](/sdk/flutter#handle-deeplink), [Capacitor](/sdk/capacitor#handle-deeplink), [Cordova](/sdk/cordova#handle-deeplink) or [Unity](/sdk/unity#handle-deeplinks). For `getAttributionData()`, see [Deferred deep linking](/features/deferred-deep-linking#2-handle-in-your-app).

## 4. Test one link

1. Open a short link on a computer. You land on your **Desktop URL** with `invoice_id` in the address.
2. Tap it on a phone that has your app. The right invoice opens.
3. Uninstall the app, tap the link, then install and open the app. The right invoice opens again.
4. Check that the clicks show on your one campaign in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns).

## See results for each link

The dashboard adds up all the links. To see one link, or compare them, use the [Links Reporting API](/api-reference/reporting-links) with a parameter of your long link:

```bash
curl 'https://api.linkrunner.io/api/v1/reporting/links?from=2026-12-01&to=2026-12-28&parameter=invoice_id&value=INV-2026-004512&events=*' \
  -H 'linkrunner-key: YOUR_API_KEY'
```

You get the link's browser clicks, app opens, installs, sign-ups, events and revenue. Leave out `value` to list every link. If you made two short links for one invoice, they share one row.

If you use the [Linkrunner MCP](/features/mcp), ask your AI assistant: "How did the link with `invoice_id=INV-2026-004512` do this month?"

App opens are counted when your app passes the link to `handleDeeplink`, as in [step 3](#_3-open-the-right-record). Links that open the app through its own scheme, such as `yourapp://invoice?invoice_id=INV-2026-004512`, are not counted. See [When app opens are missing](/api-reference/reporting-links#when-app-opens-are-missing).

To get one row per click, app open or install, download [Raw data](/features/raw-data) and search the file for the invoice ID. It has the long link, not the short one:

- **Clicks**: the **Link** field. Rows whose **Source** is `deeplink` are app opens.
- **Installs**: the **Click link** field. It is not picked by default, so add it.

## Use your own codes

You can also build the short links yourself and keep the codes in your own database. The links don't expire and need no API request, but your backend has to look up each code:

```text
https://get.example.com/inv?d=x7Kp2QmR
```

`inv` is the campaign's **Display ID**. `x7Kp2QmR` is a code you generate.

### Create the campaign

Create one campaign as in [step 1](#_1-create-one-campaign), with one difference: turn on **Enable Deferred deeplinking?** and set **Deeplink Destination** to the screen your app opens, such as `/invoice`. Don't put `d` there, because it would replace the code in the link.

The dashboard shows the campaign link as `https://get.example.com/invoice?c=inv`. `https://get.example.com/inv` is a shorter form of the same link.

### Generate a code for each record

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

<Note>

Name the parameter `d`, or another name of your own. Avoid names Linkrunner or ad networks use for attribution, such as `c`, `referrer`, `campaign_id`, `click_id`, `gclid` and `utm_source`.

</Note>

### Look up the code

Follow [step 3](#_3-open-the-right-record), but read `d` where it says `invoice_id`. The `deeplink` your app gets is your destination plus the code:

```text
https://get.example.com/invoice?d=x7Kp2QmR
```

From inside a social app, the link can arrive as `yourapp://inv?d=x7Kp2QmR`, so look for `d` itself.

Ask your backend which record the code belongs to, check that the signed-in person can see it, and open it. For results per link, use `parameter=d` in the [Links Reporting API](/api-reference/reporting-links).

## Troubleshooting

**The API answers `403`.** Short links are not turned on for your project yet. Contact support.

**The API says the campaign has its own app link.** Use a campaign without a **Deeplink Destination**, as in [step 1](#_1-create-one-campaign).

**The short link does not open the invoice, or your app gets the short link back.** The link has expired, or a letter in it changed. Upper and lower case matter. Create a new one.

**The app opens, but not on the right invoice.** Route on the `deeplink` that `handleDeeplink` returns. The link from the phone has only the code.

**The clicks are not on your campaign.** Check that `c` in the long link matches the campaign's **Display ID** exactly, including upper and lower case. With your own codes, keep the **Display ID** as the only part of the path: `/inv?d=x7Kp2QmR`, not `/inv/x7Kp2QmR`.

**The app opens the same record every time.** With your own codes, remove `d` from **Deeplink Destination**. A value set there replaces the one in the link.

**The store opens even though the app is installed.** See [Deep link opens the store](/help/deep-link-opens-store).

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
