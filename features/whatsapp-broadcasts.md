---
title: "Track WhatsApp broadcasts"
description: "Give each WhatsApp send its own link, so you see its clicks, installs, sign-ups, revenue and message cost under one campaign."
---

# Track WhatsApp broadcasts

<p class="vp-lead">Give each WhatsApp send its own link, so you see its clicks, installs, sign-ups, revenue and message cost under one campaign.</p>

<Note>

Available to selected projects while it rolls out. If you don't see **Broadcasts** in your campaign, contact [support@linkrunner.io](mailto:support@linkrunner.io).

</Note>

A broadcast link tags one WhatsApp send. Every send gets its own row under your WhatsApp campaign, so you can compare "Diwali sale 1" with "Diwali sale 2" without creating a campaign for each. A broadcast link uses no campaign slot.

## Before you start

- Your app has the Linkrunner SDK. See the [quickstart](/quickstart).
- You have a campaign in a WhatsApp custom channel. In [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns), [create a link](/features/create-trackable-link#4-pick-the-ad-channel) and type `WhatsApp` under **Ad Channel**. Any channel with WhatsApp in its name works.
- The campaign is a plain Linkrunner link. A campaign that belongs to an ad network such as Meta can't take broadcast links.

## Set up message cost

Cost is optional. Without it, each broadcast still shows clicks, installs, sign-ups and revenue. To add cost, open **Integrations → Messaging → WhatsApp Business** and pick the option that matches how you send:

| How you send | What to pick | What you see |
| --- | --- | --- |
| Your business owns its WhatsApp Business account | **My business owns its WhatsApp account**, then **Connect with Meta** | The cost Meta reports for each template, labelled **Synced** |
| A provider such as Gupshup, Interakt or WATI | **Through a provider like Gupshup, Interakt or WATI**, then **Use estimated cost** | Recipients multiplied by Meta's published rate, labelled **Estimated** |

Connecting with Meta is read-only: Linkrunner can read cost and message counts, never send messages. Turn on template analytics for your WhatsApp Business Account in [WhatsApp Manager](https://business.facebook.com/wa/manage/home/) once, so Meta can split cost by template. See [Meta's guide to template analytics](https://developers.facebook.com/docs/whatsapp/business-management-api/analytics) and [Turn on template analytics](/integrations/whatsapp-business#turn-on-template-analytics).

Then set what you pay per message, under **Message cost**. Choose Meta's price, Meta's price plus a markup, or your provider's own price per message. See [WhatsApp Business](/integrations/whatsapp-business) for each step.

## Create the WhatsApp template once

Create one template per campaign with a button that carries the broadcast code. After Meta approves it, you reuse it for every broadcast on that campaign.

<Steps>

<Step title="Copy the Template button URL">

Open the campaign in App Campaigns, find **Broadcasts**, and [create a broadcast link](#create-a-broadcast-link) for your first send. **Broadcast link ready** shows the **Template button URL**. It ends in `lr_bc=` and is the same for every broadcast on this campaign. You can open it again from a row's **Show links**.

</Step>

<Step title="Add the button in WhatsApp">

Create the template in WhatsApp Manager, or in your provider's template editor, and give it a **Visit website** button with a **Dynamic** URL. These are the steps in WhatsApp Manager.

Go to **Message templates** > **Manage templates** (1) and click **Create Template** (2). Pick **Marketing**, then **Default**.

![WhatsApp Manager templates list with Manage templates marked 1 and Create Template marked 2](/images/whatsapp-broadcasts/11-wa-manager-templates.webp)

Under **Buttons**, click **Add button** (3) and choose **Visit website** (4).

![Add button menu with Add button marked 3 and Visit website marked 4](/images/whatsapp-broadcasts/12-wa-manager-add-button.webp)

Set **URL type** to **Dynamic** (5). Paste the Template button URL, which ends in `lr_bc=`, into **Website URL** (6). Meta adds the grey `{{1}}` after it by itself. Leave it there.

![Visit website button with URL type Dynamic marked 5 and the Website URL with the variable Meta adds marked 6](/images/whatsapp-broadcasts/13-wa-manager-dynamic-url.webp)

</Step>

<Step title="Give Meta a sample value">

Meta asks for a sample URL for `{{1}}`. Enter the full Template button URL with a code in place of `{{1}}`, for example `https://yourlink.lrttm.cloud/?c=ABC123&lr_bc=d6duAs`. A code on its own is rejected as not a valid website URL.

Paste the full URL into the box under **Add sample URL** (1).

![Add sample URL box with a full sample URL marked 1](/images/whatsapp-broadcasts/14-wa-manager-sample-url.webp)

</Step>

<Step title="Submit the template">

Meta reviews the template once. Every later broadcast on this campaign uses the same template.

Before you submit, check that the **Template preview** shows the **Visit website** button (1).

![WhatsApp Manager template preview with the Visit website button marked 1](/images/whatsapp-broadcasts/15-wa-manager-template-preview.webp)

</Step>

</Steps>

## Create a broadcast link

Do this for every send.

<Steps>

<Step title="Open the campaign">

In App Campaigns, open your WhatsApp campaign (1) and find **Broadcasts**. Click **Create broadcast link** (2).

![App Campaigns list with the WhatsApp campaign row marked 1](/images/whatsapp-broadcasts/01-campaigns-list.webp)

![Broadcasts section of the campaign with the Create broadcast link button marked 2](/images/whatsapp-broadcasts/02-create-broadcast-button.webp)

</Step>

<Step title="Fill in the send">

| Field | What to enter |
| --- | --- |
| **Name** (1) | Required. A name you recognise, such as `Diwali sale 2`. Up to 120 characters. |
| **Template** (2) | The WhatsApp template you send it with. Linkrunner matches the template's cost to this broadcast by name. If WhatsApp Business is connected with Meta, you can pick from your templates. |
| **Send date** (3) | The day you send it. Defaults to today. Cost is matched to this day. |
| **Recipients (optional)** (3) | How many people you send to. Needed for estimated cost. |

Click **Create link**.

![Create broadcast link dialog with Name marked 1, Template marked 2, and Send date and Recipients marked 3](/images/whatsapp-broadcasts/03-create-broadcast-dialog.webp)

</Step>

<Step title="Send the template">

**Broadcast link ready** shows three values:

| Value | Use it for |
| --- | --- |
| **Template button URL** (1) | The button URL of your template. Same for every broadcast on this campaign. |
| **Button variable {{1}}** (2) | The code for this send. Fill `{{1}}` with it when you send the template. |
| **Link for message body** (3) | The full link for this send. Paste it into the message text when you don't use a button, for example in bot replies, status updates or groups. |

Send your template and fill `{{1}}` with the **Button variable**. Taps on that send count under this broadcast.

![Broadcast link ready dialog with Template button URL marked 1, Button variable marked 2 and Link for message body marked 3](/images/whatsapp-broadcasts/04-broadcast-link-ready.webp)

</Step>

</Steps>

To get these values again, open a row's menu and choose **Show links** (1), **Copy link** or **Copy code**.

![Row menu of a broadcast with Show links marked 1 and Edit cost marked 2](/images/whatsapp-broadcasts/06-row-menu.webp)

## Read the results

Open the campaign and look at **Broadcasts**. It follows the date range of the page, for up to 92 days at a time. Each row (1) is one broadcast, newest first, with these columns:

| Column | What it shows |
| --- | --- |
| **Broadcast** | The name and its code |
| **Template**, **Sent on** | The template and send date you entered |
| **Clicks**, **Installs**, **Sign-ups**, **Revenue** | What came from taps on this broadcast's link |
| **Cost** (3), **CPI**, **ROAS** | Message cost, cost per install, and revenue divided by cost. Shown once cost is set up. |

Below the broadcasts are two more rows:

- **Untagged** (2) counts taps on the campaign's link that carry no broadcast code. A tap with a code Linkrunner doesn't know, such as a typo, lands here too.
- **Total** adds up everything for the campaign in the date range.

![Broadcasts table with a broadcast row marked 1, the Untagged row marked 2 and the Cost column marked 3](/images/whatsapp-broadcasts/05-broadcasts-table.webp)

Click **Download** to get the table as a CSV. Your WhatsApp channel shows the WhatsApp logo on the **Channels** tab, and its spend includes this message cost.

<Note>

Android installs are matched with the Play install referrer. iOS installs from a link tap are matched by IP address, so treat them as estimates. Linkrunner notes this under the table when there are iOS installs.

</Note>

Results show within minutes of the first tap. To read them in your own tools, use the [Broadcasts Reporting API](/api-reference/reporting-broadcasts). To create broadcast links from your own system, use [Create Broadcast Link](/api-reference/campaign-apis#5-create-broadcast-link).

### What the cost labels mean

Each cost has a label that says where it came from. Hover over it to see the same text in the dashboard.

| Label | Meaning |
| --- | --- |
| **Synced** | Meta's own cost for these messages, at your provider's price if you set one. |
| **Estimated** | Messages multiplied by Meta's published rate, at your provider's price if you set one. |
| **Edited** | Typed in by your team. It replaces synced cost for this broadcast. |

**Untagged** and **Total** can mix kinds. They show the least certain label: **Estimated** if any part is an estimate, then **Edited**, then **Synced**.

## Edit a broadcast's cost

If a cost is wrong, for example because two broadcasts used the same template on the same day, set it by hand.

1. Open the broadcast's row menu and choose **Edit cost**, marked 2 in the row menu image above.
2. Enter the **Total cost** for that broadcast in your project's currency.
3. Click **Save cost**.

![Edit cost dialog with Total cost marked 2 and Save cost marked 3, matching steps 2 and 3](/images/whatsapp-broadcasts/07-edit-cost-dialog.webp)

The figure replaces the synced one for this broadcast until you click **Clear edited cost**. It is labelled **Edited**. To change the price for every broadcast instead, set your provider's price under **Message cost** in [WhatsApp Business](/integrations/whatsapp-business#set-what-you-pay-per-message).

## Preview a template

If WhatsApp Business is connected with Meta, click a template name (1) in the table to see the template as WhatsApp shows it: header, body, footer and buttons. Linkrunner reads it from WhatsApp when you open it and doesn't store it. If it can't load, reconnect WhatsApp Business and try again.

![Template preview opened from the template name marked 1](/images/whatsapp-broadcasts/08-template-preview.webp)

## Limits

- A Template button URL belongs to one campaign link. A template you build for one campaign tags that campaign only.
- If `{{1}}` is empty or the code is wrong, the tap counts as **Untagged**.
- A campaign can have up to 500 active broadcast links.
- **Broadcasts** shows your newest 100 broadcasts. Taps on older ones count as **Untagged**.
- The date range is up to 92 days.
- Broadcast links work on plain Linkrunner links, not on campaigns that belong to an ad network.
- Admins and members can create links and edit cost. Limited members can create links but can't edit cost or download the CSV.
- Codes are random. Linkrunner never stores phone numbers or message text.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
