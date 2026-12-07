---
title: "WhatsApp Business"
description: "Connect your WhatsApp Business account, or estimate message cost from Meta's rates, so each broadcast link shows its cost, CPI and ROAS."
---

# WhatsApp Business

<p class="vp-lead">Connect your WhatsApp Business account, or estimate message cost from Meta's rates, so each broadcast link shows its cost, CPI and ROAS.</p>

<Note>

Available to selected projects while it rolls out. If you don't see WhatsApp Business under **Integrations**, contact [support@linkrunner.io](mailto:support@linkrunner.io).

</Note>

This page sets up where message cost comes from. To tag each WhatsApp send with its own link, see [Track WhatsApp broadcasts](/features/whatsapp-broadcasts).

## What Linkrunner reads

Connecting with Meta is read-only. Linkrunner asks for `whatsapp_business_management` and `business_management` access, and never for permission to send messages. It reads:

- Message cost and message counts, by day, pricing category and country.
- Your templates' names, languages, categories and status, and their cost and delivery counts by day.

Linkrunner keeps the Meta login encrypted, and deletes it when you disconnect.

## Before you start

- You have a campaign in a WhatsApp custom channel. If you don't, the setup page links you to [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) to create one. See [Track WhatsApp broadcasts](/features/whatsapp-broadcasts#before-you-start).
- You are a project admin or member. Limited members can't set up WhatsApp cost. An agency needs the **Manage integrations** permission.
- To connect with Meta, you can sign in to the Meta account that manages your WhatsApp Business Account.

## Turn on template analytics {#turn-on-template-analytics}

Skip this if you use the estimate. If you connect with Meta, turn on template analytics for your WhatsApp Business Account in [WhatsApp Manager](https://business.facebook.com/wa/manage/home/). Meta explains it in its [template analytics guide](https://developers.facebook.com/docs/whatsapp/business-management-api/analytics). You do this once.

1. In WhatsApp Manager, go to **Message templates** > **Manage templates** (1).
2. On the **Start receiving message template insights** banner, click **Get insights** (2).
3. In **Get advanced insights**, pick the WhatsApp accounts you send broadcasts from and click **Turn on insights**.

Meta clears the old **Messages sent** counts in WhatsApp Manager and starts counting again from that day. Cost data shows up within about an hour.

![WhatsApp Manager templates page with Manage templates marked 1 and Get insights marked 2](/images/whatsapp-broadcasts/16-wa-manager-get-insights.webp)

Without it, Meta reports your total cost but not the cost of each template. Linkrunner can't tell which broadcast a cost belongs to, so all of it goes to the campaign you pick as **Channel cost goes to** instead of to each broadcast.

## Connect WhatsApp Business

<Steps>

<Step title="Open the page">

In the [dashboard](https://dashboard.linkrunner.io/dashboard/integrations), go to **Integrations**, open the **Messaging** category and click **WhatsApp Business**. You land on the **Connection** tab.

</Step>

<Step title="Say how you send">

Under **How do you send WhatsApp messages?** (2), pick one:

- **My business owns its WhatsApp account** (recommended). Linkrunner imports the cost Meta reports for each template.
- **Through a provider like Gupshup, Interakt or WATI**. Linkrunner estimates cost from Meta's rates. Skip to [estimate cost](#estimate-cost-without-meta).

![WhatsApp Business Connection tab with the two sending options marked 2, the channel and campaign fields marked 3 and Connect with Meta marked 4](/images/whatsapp-broadcasts/09-whatsapp-business-connection.webp)

</Step>

<Step title="Pick where cost goes">

Set both fields (3).

- **Track under channel**: the custom channel your WhatsApp campaigns are in.
- **Channel cost goes to**: the campaign that gets the cost no broadcast claims. Pick the campaign you use most for WhatsApp.

</Step>

<Step title="Connect with Meta">

Click **Connect with Meta** (4). A Meta window opens. Sign in and allow access to WhatsApp Business. If your login reaches more than one account, pick the **WhatsApp Business Account** to read cost from, and click **Connect account**.

</Step>

</Steps>

When it works, the page shows your account name with a **Connected** badge and **Last synced**. A project connects one WhatsApp Business Account. Connecting another replaces the first, and an admin or member has to do it.

## Estimate cost without Meta {#estimate-cost-without-meta}

If you send through a provider, pick **Through a provider like Gupshup, Interakt or WATI**, choose the channel and campaign, and click **Use estimated cost**.

Each broadcast's cost is its **Recipients** multiplied by Meta's published rate for a marketing message, on its **Send date**, and it is labelled **Estimated**. A broadcast without recipients has no estimate. A broadcast with no country is priced at India's rate. The **Message cost** tab shows the rate card in use and the date it started, with a link to [Meta's rates](https://developers.facebook.com/docs/whatsapp/pricing).

Providers bill Meta's price plus their own markup, so set [what you pay per message](#set-what-you-pay-per-message) too.

## Set what you pay per message {#set-what-you-pay-per-message}

Meta's cost, and Meta's rates, are Meta's price. If a provider charges you more, tell Linkrunner once and it applies to every broadcast. Open the **Message cost** tab and answer **What do you pay per message?** (1):

| Option | What happens |
| --- | --- |
| **Meta's price** | Cost is Meta's price. This is the default. |
| **Meta's price plus a markup** | Enter a **Markup** percentage, up to 500. Meta's price goes up by that percentage. |
| **My provider's price per message** | Enter your provider's price for **Marketing**, **Utility** and **Authentication**, in your WhatsApp account's currency. |

![Message cost tab with the three price options marked 1 and Save price marked 2](/images/whatsapp-broadcasts/10-whatsapp-business-message-cost.webp)

Service messages stay free, and international authentication keeps Meta's price. Click **Save price** (2). The new price also re-prices cost already shown. A cost you typed in with **Edit cost** never changes. Only a project admin or member can change the price.

## Keep cost up to date

The **Message cost** tab shows where cost comes from and when it **Last synced**. The first sync imports the last 90 days. After that Linkrunner refreshes the latest days about every 6 hours and re-reads the last 30 days daily, so late corrections from Meta land. Click **Sync now** to refresh it yourself.

Meta's cost for a template goes to the broadcast sent with that template that day, or up to 2 days earlier. If no broadcast matches, or two do, the cost goes to the campaign you picked as **Channel cost goes to**. To set one by hand, use **Edit cost** on the broadcast.

## Reconnect when Meta disconnects {#reconnect}

Meta can stop Linkrunner's access, for example when the login expires or someone removes the permission. The **Connection** tab then shows **Reconnect needed**, and the campaign's **Broadcasts** section says "Meta disconnected Linkrunner from your WhatsApp account." Cost stops updating, and cost already imported stays.

Click **Reconnect** and sign in with a Meta login that can see the same WhatsApp Business Account. If the login can't reach it, Linkrunner says so. Sign in with another login, or disconnect and connect another account.

## Disconnect

Click **Disconnect** on the **Connection** tab. Linkrunner stops importing message cost and deletes its saved Meta login. Cost already imported stays on your broadcasts. To end its access at Meta as well, remove Linkrunner in your Meta business settings.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
