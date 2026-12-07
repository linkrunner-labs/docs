---
title: "WhatsApp Business"
description: "Connect your WhatsApp Business account so Linkrunner reads message cost from Meta and each broadcast link shows its cost, CPI and ROAS."
---

# WhatsApp Business

<p class="vp-lead">Connect your WhatsApp Business account so Linkrunner reads message cost from Meta and each broadcast link shows its cost, CPI and ROAS.</p>

<Note>

Available to selected projects while it rolls out. If you don't see WhatsApp Business under **Integrations**, contact [support@linkrunner.io](mailto:support@linkrunner.io).

</Note>

Cost only comes from Meta. You never type it in, and Linkrunner never estimates it. Until you connect, cost, CPI and ROAS show `-` on your broadcasts. To tag each WhatsApp send with its own link, see [Track WhatsApp broadcasts](/features/whatsapp-broadcasts).

## What Linkrunner reads

Connecting with Meta is read-only. Linkrunner asks for `whatsapp_business_management` and `business_management` access, and never for permission to send messages. It reads:

- Message cost and message counts, by day, pricing category and country.
- Your templates' names, languages, categories and status, and their cost and delivery counts by day.

Linkrunner keeps the Meta login encrypted, and deletes it when you disconnect.

## Before you start

- You have a campaign in a WhatsApp custom channel. If you don't, the setup page links you to [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) to create one. See [Track WhatsApp broadcasts](/features/whatsapp-broadcasts#before-you-start).
- You are a project admin or member. Limited members can't set up WhatsApp cost. An agency needs the **Manage integrations** permission.
- You can sign in to the Meta account that manages your WhatsApp Business Account.

## Turn on template analytics {#turn-on-template-analytics}

Turn on template analytics for your WhatsApp Business Account in [WhatsApp Manager](https://business.facebook.com/wa/manage/home/). Meta explains it in its [template analytics guide](https://developers.facebook.com/docs/whatsapp/business-management-api/analytics). You do this once.

1. In WhatsApp Manager, go to **Message templates** > **Manage templates** (1).
2. On the **Start receiving message template insights** banner, click **Get insights** (2).
3. In **Get advanced insights**, pick the WhatsApp accounts you send broadcasts from and click **Turn on insights**.

Meta clears the old **Messages sent** counts in WhatsApp Manager and starts counting again from that day. Cost data shows up within about an hour.

![WhatsApp Manager templates page with Manage templates marked 1 and Get insights marked 2](/images/whatsapp-broadcasts/16-wa-manager-get-insights.webp)

Without it, Meta reports your total cost but not the cost of each template. Linkrunner can't tell which broadcast a cost belongs to, so all of it goes to **WhatsApp: not linked to a broadcast** instead of to each broadcast.

## Connect WhatsApp Business

<Steps>

<Step title="Open the page">

In the [dashboard](https://dashboard.linkrunner.io/dashboard/integrations), go to **Integrations**, open the **Messaging** category and click **WhatsApp Business**. You land on the **Connection** tab.

</Step>

<Step title="Check the channel">

**Track under channel** (1) starts on your WhatsApp custom channel, or on a new channel named WhatsApp if you don't have one. Change it if your WhatsApp campaigns are in another channel. When some WhatsApp cost isn't linked to a broadcast, Linkrunner adds the campaign **WhatsApp: not linked to a broadcast** in this channel and puts that cost on it.

![WhatsApp Business Connection tab with the channel field marked 1 and Connect with Meta marked 2](/images/whatsapp-broadcasts/09-whatsapp-business-connection.webp)

</Step>

<Step title="Connect with Meta">

Click **Connect with Meta** (2). A Meta window opens. Sign in and allow access to WhatsApp Business. If your login reaches more than one account, pick the **WhatsApp Business Account** to read cost from, and click **Connect account**.

</Step>

</Steps>

When it works, the page shows your account name with a **Connected** badge and **Last synced**. A project connects one WhatsApp Business Account. Connecting another replaces the first, and an admin or member has to do it.

## Keep cost up to date

The **Message cost** tab shows the Meta account cost comes from and when it **Last synced** (1). The first sync imports the last 90 days. After that Linkrunner refreshes the latest days about every 6 hours and re-reads the last 30 days daily, so late corrections from Meta land. Click **Sync now** (2) to refresh it yourself.

![Message cost tab with the Meta account and Last synced marked 1 and Sync now marked 2](/images/whatsapp-broadcasts/10-whatsapp-business-message-cost.webp)

Without a connected account, the tab shows **No cost yet** and a **Connect WhatsApp Business** button.

Meta reports no cost for messages a provider pays Meta for, for example on a provider's credit line. The tab says so, and those broadcasts show cost as `-`.

Meta's cost for a template goes to the broadcast sent with that template that day, or up to 2 days earlier. If no broadcast matches, or two do, the cost goes to **WhatsApp: not linked to a broadcast**. That campaign only shows up when some WhatsApp cost isn't linked to a broadcast, and it keeps your WhatsApp channel's spend complete.

## Reconnect when Meta disconnects {#reconnect}

Meta can stop Linkrunner's access, for example when the login expires or someone removes the permission. The **Connection** tab then shows **Reconnect needed**, and the campaign's **Broadcasts** section says "Meta disconnected Linkrunner from your WhatsApp account." Cost stops updating, and cost already imported stays.

Click **Reconnect** and sign in with a Meta login that can see the same WhatsApp Business Account. If the login can't reach it, Linkrunner says so. Sign in with another login, or disconnect and connect another account.

## Disconnect

Click **Disconnect** on the **Connection** tab. Linkrunner stops importing message cost and deletes its saved Meta login. Cost already imported stays on your broadcasts. To end its access at Meta as well, remove Linkrunner in your Meta business settings.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
