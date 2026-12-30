---
title: "Approve changes your AI assistant asks for"
description: "Your AI assistant never changes your Linkrunner project by itself. It proposes a change, a person approves it, and only then does Linkrunner apply it."
---

# Approve changes your AI assistant asks for

<p class="vp-lead">Your AI assistant never changes your Linkrunner project by itself. It proposes a change, a person approves it, and only then does Linkrunner apply it.</p>

This applies to every AI app connected through the [Linkrunner MCP server](/features/mcp): Claude, ChatGPT, Codex, Claude Code, and any other client. You can ask for a new campaign, a paused link, a new postback mapping or an invite, and nothing in your project changes until someone approves it. The same goes for changes in your [Meta ad accounts](#changes-in-your-meta-ad-accounts) and [Apple Search Ads accounts](#changes-in-your-apple-search-ads-accounts).

## How it works

<Steps>

<Step title="You ask for a change">

For example: "Create a Meta campaign called Diwali Meta 2026 that opens our sale page."

</Step>

<Step title="The assistant proposes it">

Linkrunner reads your project and builds a preview of the change:

- **What changes:** each field, with its value now and after approval.
- **Also affects:** anything else the change touches, such as a link that stops working or a test event sent to an ad network.
- **Undo:** whether the change can be undone later.
- An approve link, and an expiry 24 hours from now.

The assistant shows you this preview. Nothing has changed yet.

</Step>

<Step title="A person approves or rejects it">

Approve it on the review page in the Linkrunner dashboard, in an approval card if your AI app shows one, or by confirming it in your AI app's chat. See [Approve or reject a change](#approve-or-reject-a-change).

</Step>

<Step title="Linkrunner checks it again and applies it">

Linkrunner rebuilds the preview from your current data. If anything you were shown has changed since, it stops and nothing runs (see [Out of date](#out-of-date-changes)). Otherwise it applies the change as the person who approved it, with that person's project permissions, and records it in [Change History](#change-history).

</Step>

</Steps>

![Review page for a proposed campaign, with the change table, Also affects, the undo note, and the Approve and Reject buttons](/images/mcp/ai-change-review-pending.webp)

<Note>

The assistant cannot approve on its own. A person approves on the review page or in the approval card, or confirms in the chat by saying yes or typing the change's code.

</Note>

## Approve or reject a change

### On the review page

Open the approve link the assistant gives you. It opens the change in the dashboard and switches to its project. Read the preview, then click **Approve** or **Reject**. After you approve, the page shows the result.

![Review page after approval, showing Applied by Riya Mehta](/images/mcp/ai-change-review-applied.webp)

To see every change waiting in a project, open [AI changes](https://dashboard.linkrunner.io/dashboard/changes) in the dashboard, or use the link at the top of the **AI changes** card in **Settings → MCP**. Changes waiting for approval are listed first.

![AI changes list with one change waiting for approval](/images/mcp/ai-changes-list.webp)

### In the approval card

Some AI apps can show an approval card right under the assistant's reply, or a prompt that asks you to approve. The card shows the same preview with **Approve** and **Reject** buttons, and after you click it shows the result. For a delete that cannot be undone, the button says **Delete** and asks you to confirm once more.

![Approval card in an AI app, with the change table and the Approve, Reject and Open in Linkrunner buttons](/images/mcp/ai-change-approval-card.webp)

When Claude shows its built-in approval prompt, review the change and accept it to approve.

The approval card works only for the person who asked, and only on a [sign-in connection](/features/mcp#connect) in an AI app that supports it. Everywhere else, the assistant gives you the approve link, or you [confirm in the chat](#confirm-in-the-chat). The link is always there.

Use one approval method per change. If you approve on a card, ask your assistant to check the result. If you [reconnect Linkrunner](/features/mcp#connect) in Claude Duet, stay in the same conversation and use the review link for any change that was already waiting.

### Confirm in the chat

You can also confirm a change by replying in your AI app's chat. How depends on the change:

| Change | How you confirm it in the chat |
| --- | --- |
| Creating something new: a campaign whose link id Linkrunner picks and that names no Meta or Google campaign id, a funnel, cohort, store listing, or fraud rule (a new fraud rule starts switched off) | The assistant asks, and you say yes. |
| Every other edit or delete in Linkrunner, and edits in an ad account | You type the short code shown with that change, for example `confirm 7Q4K`. Each change has its own code. |
| Team and settings changes: members, partners, agencies, webhooks, domains, SDK keys, project settings, sharing | Never in the AI app. Approve on the review page in Linkrunner. |
| Deletes in a Meta, Google or Apple ad account | Never by a reply. Click **Delete** on the approval card, or approve on the review page. |

Every other create needs the code, including a web campaign, a deep link, a test device and a postback mapping. So does a campaign with a link id you chose or a Meta or Google campaign id, because a deleted campaign may have held that id and its links or ad traffic could move to the new one, and any create that would also change something that already exists.

Confirming in the chat works only when all of these hold:

- You are the person who asked for the change.
- You confirm in the same AI app connection where you asked. Another AI app or script of yours cannot confirm it, and the code is only shown in that connection.
- Your project role lets you make that change in the dashboard (see [Who can approve](#who-can-approve)).
- **Approve in the AI chat** is on for the project (see [Approve in the AI chat](#approve-in-the-ai-chat)).

Otherwise the assistant gives you the approve link. A confirmed change goes through every check an approval does, including the [out-of-date check](#out-of-date-changes), and it runs as you. The review page then says **Confirmed in the AI app's chat**.

![Review page for an applied change, showing Confirmed in the AI app's chat by the person who asked](/images/mcp/ai-change-confirmed-in-chat.webp)

<Warning>

Your AI app passes your yes or your code on to Linkrunner, so Linkrunner cannot see that you typed it yourself. The approve link and the approval card are the most secure way to approve. A project admin who wants every change approved in Linkrunner can turn off **Approve in the AI chat**.

</Warning>

### Withdraw a change

To withdraw a change you asked for, ask the assistant to cancel it, or click **Reject** on the review page. Only the person who asked can cancel a change through the assistant. A change that was already applied cannot be withdrawn. To reverse it, [undo it](#undo-a-change).

## Who can approve

A change can be approved by:

- **The person who asked**, if their project role lets them make the same change in the dashboard. They can approve on the review page or in the approval card, or confirm in the chat. Team and settings changes are approved on the review page only.
- **A project admin**, on the review page.

Only admins and members can approve. Limited members, influencers, finance members, affiliate partners and agencies cannot.

Members can approve most changes they could make themselves in the dashboard, such as creating campaigns, deleting funnels or editing postback mappings. These need an admin:

| Area | Changes that only an admin can approve |
| --- | --- |
| Attribution | Click lookback windows and view-through windows |
| Campaigns | Adding or changing a campaign's landing page |
| Landing pages | Renaming, deleting, fixing, publishing and assigning landing pages |
| Team | Inviting an admin or finance member, changing a role to or from admin or finance, removing a member |
| Partners and agencies | Connecting, disconnecting or changing access for affiliate partners and agencies |
| Settings | Turning on web campaigns, and auto-join for company email domains |
| Integrations | Everflow settings and event mappings |

Two changes can only be approved by the person who asked, because they act for that person alone: requesting a data export by email, and hiding the Get Started checklist. A change asked for in the dashboard's own AI chat can also only be approved by the person who asked.

If your role cannot approve a change, the review page says why and hides **Approve**. Click **Copy review link** and send it to a project admin.

![Review page for a member who cannot approve an admin invite, with the reason and a Copy review link button](/images/mcp/ai-change-review-role-blocked.webp)

## What each status means

| Status | What it means | What to do |
| --- | --- | --- |
| **Waiting for approval** | Proposed, not approved yet. Nothing has changed. | Approve or reject it within 24 hours. |
| **Applying** | Approved, and Linkrunner is applying it now. | Wait a moment. The page shows the result. |
| **Applied** | Approved and done. | Nothing. It shows in Change History. |
| **Dry run** | Approved while AI changes were in test mode, so nothing changed. Changes from your own AI app are only in test mode if Linkrunner pauses AI changes. Changes asked for in the dashboard's own AI chat stay in test mode until Linkrunner turns them on for your project. | Ask again later, or contact [support@linkrunner.io](mailto:support@linkrunner.io). |
| **Rejected** | Someone rejected it. Nothing changed. | Ask again if you still want it. |
| **Cancelled** | The person who asked withdrew it. Nothing changed. | Ask again if you still want it. |
| **Expired** | Nobody approved it within 24 hours. Nothing changed. | Ask again. |
| **Out of date** | Something changed after the preview was made, so the approval was refused. Nothing ran. | Ask the assistant again for a fresh preview. |
| **Failed** | Linkrunner tried to apply it and the change did not go through. The page shows the reason. | Fix the cause and ask again. A failed change is never retried by itself. |
| **Check the result** | Linkrunner cannot tell whether it was applied, for example because applying it was interrupted. | A project admin checks the item and clicks **It applied** or **It did not apply**. Until then, other changes to the same item cannot be approved. |

## Out of date changes

You approve exactly what you were shown. When someone clicks **Approve**, Linkrunner first rebuilds the preview from your current data and compares it with the preview you saw. If anything shown is different, for example a teammate renamed the campaign or changed its deep link in the meantime, Linkrunner refuses the approval and nothing runs. The change ends as **Out of date**, with the fields that changed.

The same happens when the item was replaced by another one, or when another approved change to the same item is being applied at that moment.

Ask the assistant to propose the change again. The new preview uses the current data.

## Turn change types on or off

Changes come in three types. A project admin turns each type on or off for the project in **Settings → MCP → AI changes**.

| Type | What the assistant can ask for | Default |
| --- | --- | --- |
| **Changes** | Create or edit campaigns, links, funnels, cohorts, postback mappings, store listings, fraud rules, landing pages and similar items | On |
| **Deletes** | Delete campaigns, channels, funnels, cohorts, store listings, mappings, fraud rules, landing pages and test devices | Off |
| **Team and settings** | Invite and manage members, partners and agencies, share campaigns, and change webhooks, domains, ad network connections, project settings, SDK keys and Web SDK websites | Off |

![AI changes card in Settings → MCP with the Changes, Deletes, Team and settings, and Approve in the AI chat switches](/images/mcp/ai-changes-settings.webp)

Members can see the switches. Only project admins can change them. When a type is off, the assistant tells you it is switched off for the project.

The [tool reference](/features/mcp-tools) lists the type of every change.

### Approve in the AI chat

The same card has a fourth switch, **Approve in the AI chat**. It is on by default, so people can [confirm changes in the chat](#confirm-in-the-chat). Only project admins can change it. Turn it off to have every change approved on the review page in Linkrunner. The approval card is off too.

### What your connection is allowed to ask for

A change also needs your connection to allow its type:

- **Token connections** choose this when you generate the token in **Settings → MCP**. **Make changes in Linkrunner** allows Changes. **Deletes** and **Team and settings** each need it too. A new token can only read until you tick one. To change a token's permissions, generate a new token. See [Generate a token](/features/mcp#_1-generate-a-token).
- **Sign-in connections** can ask for Changes, and for changes in your connected ad accounts. To ask for other deletes, or team and settings changes, connect with a token that has those permissions.

If you use the API directly, the token scopes are `linkrunner:write` (Changes), `linkrunner:delete` (Deletes), `linkrunner:manage` (Team and settings) and `ads:write` (**Change connected ad accounts**, see [Changes in your Meta ad accounts](#changes-in-your-meta-ad-accounts)).

## Changes in your Meta ad accounts

Your assistant can also ask to change the Meta ad accounts connected to your project. This works from Claude, ChatGPT, Codex and other AI apps, and from Ask AI in the dashboard. Each change follows the same flow as any other: a preview, then a person approves it, then Linkrunner makes the change in Meta.

For example: "Pause the Diwali retargeting ad set" or "Copy the Summer Sale campaign with a ₹5,000 daily budget".

| Kind | What the assistant can ask for | Default |
| --- | --- | --- |
| **Edit live ads** | Turn campaigns, ad sets and ads on or off, and change budgets, bid caps, schedule, targeting, placements, names, or an ad's creative | On |
| **Create** | New campaigns, ad sets, ads, creatives from images or videos, copies of existing ones, and custom and lookalike audiences | On |
| **Delete** | Delete campaigns, ad sets, ads, audiences and automated rules | Off |
| **Account settings** | The ad account's spending limit, and Meta automated rules | Off |

### Set it up

<Steps>

<Step title="Allow changes on the ad account">

In [Integrations → Meta Ads](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=ad_account), the **AI access** column shows **Can change** or **Read only** for each ad account. A new connection is **Read only** unless you choose **Read and allow changes** when you connect.

To allow changes on an account that is already connected, a project admin clicks **Allow changes** and ticks every ad account they want changed in Meta's window. You need admin access to those ad accounts in Meta Business Manager. Accounts left unticked stay read only. See [Connect Meta Ad Account](/ad-networks/meta-ads#step-4-connect-meta-ad-account).

</Step>

<Step title="Check which kinds are on">

**Ad account changes** in **Settings → MCP** is on for every project, with **Edit live ads** and **Create** on. A project admin can turn on **Delete** or **Account settings**, turn kinds off, or turn the whole section off. Members can see the switches but not change them.

</Step>

<Step title="Connect your AI app">

Ask AI in the dashboard works once the two steps above are done. For Claude, ChatGPT, Codex and other AI apps, [connect by signing in](/features/mcp#connect), or [generate a token](/features/mcp#_1-generate-a-token) with **Change connected ad accounts** ticked. If you signed in before 28th December 2026, disconnect Linkrunner in your AI app and connect it again to add ad accounts.

</Step>

</Steps>

### Approve a change in an ad account

| Change | How it is approved |
| --- | --- |
| **Create** (except an automated rule) | The person who asked says yes in the chat, or approves on the card or the review page. |
| **Edit live ads**, **Account settings**, and new automated rules | The person who asked types the change's code in the chat, or approves on the card or the review page. |
| **Delete** | The person who asked clicks **Delete** on the approval card, if their AI app shows one, or anyone who can approve does it on the review page. Never by a reply in the chat. In Ask AI, the assistant gives you the review link. |

Project admins and members can approve. A member can also approve a change a teammate asked for, on the review page. A change asked for in Ask AI can only be approved by the person who asked. If **Approve in the AI chat** is off, every change is approved on the review page.

Things to know before you approve:

- **New campaigns, ad sets, ads and copies appear in Meta as paused items.** They spend nothing until someone turns them on. Unpublished drafts are unavailable through Linkrunner. New automated rules start switched off. Turning an item on through your assistant requires its own approval.
- **Money is in the ad account's currency**, in whole units. A daily budget of 5000 on an INR account is ₹5,000. Linkrunner sets no budget limit of its own, so check the amounts in the preview.
- **Deletes cannot be undone.** Meta cannot bring back a deleted item. If a campaign or ad might be needed again, ask the assistant to pause it instead.
- **The preview is read live from Meta.** If someone changes the item in Ads Manager before you approve, the change ends as [Out of date](#out-of-date-changes) and nothing runs.
- **Some changes can be undone.** The preview says whether a change can be undone. Turning something on or off, a budget change and an automated rule switch usually can. Creates and deletes cannot.
- Before it makes the change, Linkrunner checks with Meta that it may still change the account. If Meta has removed that access, the change fails and nothing changes in Meta.

The [tool reference](/features/mcp-tools#meta-ad-accounts) lists each ad account tool.

## Changes in your Apple Search Ads accounts

Your assistant can also ask to change the Apple Search Ads accounts connected to your project, including building new campaigns from scratch. This works from Ask AI in the dashboard and from Claude, ChatGPT, Codex and other AI apps. Each change follows the same flow as any other: a preview, then a person approves it, then Linkrunner makes the change in Apple Ads.

For example: "Set up a Search results campaign for the US with a daily budget of 100 and add these five keywords", "Pause the keyword *budget planner* in the Brand campaign" or "Delete the old Discovery ad group".

These changes use the same **Ad account changes** switches in **Settings → MCP** as [Meta ad accounts](#changes-in-your-meta-ad-accounts):

| Kind | What the assistant can ask for |
| --- | --- |
| **Edit live ads** | Pause or turn on a campaign, ad group or keyword. Change a campaign's daily budget, an ad group's default max bid or a keyword's bid. Add keywords, which run as soon as their ad group and campaign are on, and negative keywords |
| **Create** | New campaigns, ad groups, creatives and ads |
| **Delete** | Delete a campaign, ad group, keyword or ad, and remove negative keywords |

New campaigns, ad groups and ads are created **paused**, so they spend nothing until someone turns them on. A new campaign promotes your project's iOS app and runs on Search results, Search tab or Product pages. Today tab campaigns are not available. Keywords start running as soon as their ad group and campaign are on.

A new ad needs a creative that Apple has approved. Apple reviews every new creative first, which can take some time, so ask for the creative before the ad.

### Set it up

<Steps>

<Step title="Connect with an Apple Ads role that can make changes">

The Apple ID you connect with needs the **API Campaign Manager** or **API Account Manager** role in Apple Ads. With **API Read Only**, your assistant can still read the account, but every change is refused before it reaches Apple.

If the role changes in Apple Ads, sign in again: in [Integrations → Apple Search Ads](https://dashboard.linkrunner.io/dashboard/integrations/apple-search-ads), click **Add Apple Search Ads Account** and sign in with that Apple ID. Linkrunner stores the new role. Signing in again needs full access to the project. See [Connect your Apple Ads account](/ad-networks/apple-search-ads#_2-connect-your-apple-ads-account).

</Step>

<Step title="Allow changes on the account">

In [Integrations → Apple Search Ads](https://dashboard.linkrunner.io/dashboard/integrations/apple-search-ads), the **AI access** column shows **Can change** or **Read only** for each account. Every account is **Read only** until a project admin allows changes on it.

To allow changes, a project admin clicks **Allow changes** on the account's row, reads what the assistant can then ask for, and clicks **Allow changes** again to confirm. Only that account changes. Your other Apple Search Ads accounts stay read only.

To stop changes, a project admin clicks **Turn off** on the row. The account goes back to **Read only** straight away. Changes already waiting for approval on that account can no longer run.

An account connected with the **API Read Only** role shows **Read only** with no button. Sign in again with a role that can make changes first (step above). Members see the column but can't change it, and the Linkrunner team can turn it off but never on. Every switch is recorded in the project's change history.

Ask your assistant which Apple Search Ads accounts it can change: it says why for each one it can't.

</Step>

<Step title="Check which kinds are on">

**Ad account changes** in **Settings → MCP** is on for every project, with **Edit live ads** and **Create** on. A project admin turns on **Delete** to let the assistant ask for deletes. See [Changes in your Meta ad accounts](#changes-in-your-meta-ad-accounts) for the switches.

</Step>

<Step title="Connect your AI app">

Ask AI in the dashboard works once the steps above are done. For Claude, ChatGPT, Codex and other AI apps, [connect by signing in](/features/mcp#connect), or [generate a token](/features/mcp#_1-generate-a-token) with **Change connected ad accounts** ticked. The Apple tools are in the `ads_write` toolset, which is on by default when your connection allows it. If you signed in before 28th December 2026, disconnect Linkrunner in your AI app and connect it again to add ad accounts.

</Step>

</Steps>

### Approve a change in an Apple Search Ads account

Project admins and members can approve, also when a teammate asked, on the review page. In the chat:

- New campaigns, ad groups, creatives and ads are confirmed with a yes, because they are created paused.
- Keywords, edits and negative keywords need the change's code, because they can change spend right away.
- Deleting a campaign, ad group, keyword or ad is approved on the approval card or the review page, never by a reply. Removing a negative keyword needs the code.

Things to know before you approve:

- **Money is in the account's currency**, for example a daily budget of 200 on a USD account is $200. Linkrunner sets no budget limit of its own, so check the amount in the preview.
- **Deletes cannot be undone.** Deleting a campaign also deletes its ad groups, keywords and ads. Pausing is the reversible choice.
- **Edits cannot be undone by the assistant.** To reverse one, ask for the opposite change, for example turn the keyword back on or set the old budget. The preview shows the value before the change.
- **The preview is read live from Apple Ads.** If someone changes the item in Apple Ads before you approve, the change ends as [Out of date](#out-of-date-changes) and nothing runs.
- Apple still checks the permission on every change. If your role was lowered in Apple Ads after you connected, the change fails and nothing changes in Apple Ads.
- If Apple does not answer a change in time, Linkrunner says so instead of saying nothing changed. Check Apple Ads before asking again, so nothing is created twice.

The [tool reference](/features/mcp-tools#apple-search-ads-accounts) lists each tool.

## Changes in your Google Ads accounts

Your assistant can also ask to change the Google Ads accounts connected to your project, including building new Search campaigns from scratch. This works from Ask AI in the dashboard and from Claude, ChatGPT, Codex and other AI apps. Each change follows the same flow as any other: a preview, then a person approves it, then Linkrunner makes the change in Google Ads.

For example: "Create a Search campaign for India with a daily budget of 1,500 and these ten keywords", "Lower the max CPC on the Brand exact ad group to 12" or "Remove the old Generic campaign".

Only **Search** campaigns can be created, changed or removed. App, Performance Max, Display and other campaign types are refused with a reason, so change those in Google Ads.

These changes use the same **Ad account changes** switches in **Settings → MCP** as [Meta ad accounts](#changes-in-your-meta-ad-accounts):

| Kind | What the assistant can ask for |
| --- | --- |
| **Edit live ads** | Pause or turn on a campaign, ad group, keyword or ad. Change a campaign's name, daily budget or target CPA, and an ad group's or keyword's max CPC. Add keywords, which run as soon as their ad group and campaign are on, and negative keywords |
| **Create** | New Search campaigns, ad groups and responsive search ads |
| **Delete** | Remove a campaign, ad group, keyword, ad or negative keyword |

New campaigns, ad groups and ads are created **paused**, so they spend nothing until someone turns them on. Build a campaign in this order: the campaign, an ad group, its keywords, a responsive search ad, then turn the campaign on.

### Set it up

<Steps>

<Step title="Allow changes on the account">

In [Integrations → Google Ads](https://dashboard.linkrunner.io/dashboard/integrations/google-ads), the **AI access** column shows **Can change** or **Read only** for each account. Every account is **Read only** until a project admin allows changes on it.

To allow changes, a project admin clicks **Allow changes** on the account's row, reads what the assistant can then ask for, and clicks **Allow changes** again to confirm. Only that account changes. Your other Google Ads accounts stay read only.

To stop changes, a project admin clicks **Turn off** on the row. The account goes back to **Read only** straight away. Changes already waiting for approval on that account can no longer run.

A manager account shows **Manager account** with no button, because it has no campaigns of its own: allow changes on the client accounts under it instead. An account that needs a new sign-in shows **Reconnect first**. Members see the column but can't change it, and the Linkrunner team can turn it off but never on. Every switch is recorded in the project's change history.

Ask your assistant which Google Ads accounts it can change: it says why for each one it can't.

</Step>

<Step title="Check which kinds are on">

**Ad account changes** in **Settings → MCP** is on for every project, with **Edit live ads** and **Create** on. A project admin turns on **Delete** to let the assistant ask for removes. See [Changes in your Meta ad accounts](#changes-in-your-meta-ad-accounts) for the switches.

</Step>

<Step title="Connect your AI app">

Ask AI in the dashboard works once the steps above are done. For Claude, ChatGPT, Codex and other AI apps, [connect by signing in](/features/mcp#connect), or [generate a token](/features/mcp#_1-generate-a-token) with **Change connected ad accounts** ticked. The Google tools are in the `ads_write` toolset, which is on by default when your connection allows it. If you signed in before 28th December 2026, disconnect Linkrunner in your AI app and connect it again to add ad accounts.

</Step>

</Steps>

### Approve a change in a Google Ads account

Project admins and members can approve, also when a teammate asked, on the review page. In the chat:

- New campaigns, ad groups and ads are confirmed with a yes, because they are created paused.
- Keywords, edits and negative keywords need the change's code, because they can change spend right away.
- Removing anything is approved on the approval card or the review page, never by a reply.

Things to know before you approve:

- **Money is in the account's currency**, for example a daily budget of 1,500 on an INR account is ₹1,500. Linkrunner sets no budget limit of its own, so check the amount in the preview.
- **Removes cannot be undone.** Google cannot turn a removed item back on, and removing a campaign or ad group stops everything inside it. Pausing is the reversible choice. Past results stay in your reports.
- **Edits cannot be undone by the assistant.** To reverse one, ask for the opposite change, for example turn the keyword back on or set the old budget. The preview shows the value before the change.
- **The preview is read live from Google Ads.** If someone changes the item in Google Ads before you approve, the change ends as [Out of date](#out-of-date-changes) and nothing runs.
- A change that Google refuses says why, and nothing changes in Google Ads. If Google does not answer in time, Linkrunner says so instead of saying nothing changed. Check Google Ads before asking again, so nothing is created twice.

The [tool reference](/features/mcp-tools#google-ads-accounts) lists each tool.

## Undo a change

The preview tells you whether a change can be undone. Many edits and switches can, such as a paused link, a renamed funnel, or a changed attribution window. Deletes, test sends, emails and most creates cannot.

To undo an applied change, ask the assistant, for example "Undo the change to the Diwali Meta link". It proposes the reverse change, which shows **Undoes** on the review page and needs approval like any other change. If the item was deleted or replaced since, the undo is refused.

Undoing a create, such as a new fraud rule or test device, proposes a delete. It needs **Deletes** switched on for the project, and on a token, the **Deletes** permission.

## Change History

Every applied change is recorded in [Settings → Change History](https://dashboard.linkrunner.io/dashboard/settings/change-history). Changes that came from an AI app carry an **AI** badge and say who asked, in which app, and who approved it. A change confirmed in the chat lists the person who confirmed it as the approver. Click **View change** to open its review page, which shows where it was approved, for example **Confirmed in the AI app's chat**.

![Change History row with the AI badge and Requested by Riya Mehta in Claude, approved by Riya Mehta](/images/mcp/ai-change-history.webp)

The assistant can also read this history for you ("What changed in my project this week?").

## Troubleshooting

**The assistant says a type of change is switched off for this project.**
A project admin turns it on in **Settings → MCP → AI changes**. See [Turn change types on or off](#turn-change-types-on-or-off).

**The assistant cannot find a tool for a delete or a team change.**
Your connection does not allow that type. Sign-in connections can ask for Changes and for ad account changes. Generate a token with **Deletes** or **Team and settings** ticked. The assistant also lists only the tools in the toolsets your connection uses. See [Choose which tools your assistant sees](/features/mcp-tools#choose-which-tools-your-assistant-sees).

**I don't see an Approve button.**
The page says why. If your role cannot approve the change, send the review link to a project admin. If only the person who asked can approve it (a data export, hiding Get Started, or a change asked for in the dashboard chat), that person must approve it. Nobody else can, an admin included.

**The assistant says it cannot change a Meta ad account.**
The account shows **Read only** in the **AI access** column of [Integrations → Meta Ads](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=ad_account), or the kind of change is off in **Settings → MCP → Ad account changes**. Hover **Read only** to see Meta's reason. See [Set it up](#set-it-up).

**The assistant gave me a link instead of deleting an ad.**
Deletes in an ad account are never confirmed by a reply. If your AI app shows the approval card, click **Delete** on it. Otherwise open the link, check the preview and click **Approve**. Nothing changes in the ad account until you do.

**The change is Out of date or Expired.**
Ask the assistant to propose it again. It builds a new preview from your current data.

**My AI app shows a link, not an approval card.**
The approval card is only available on sign-in connections in AI apps that support it. Use the link, or confirm in the chat. If you connected before approval cards were available, disconnect Linkrunner in your AI app and connect again.

**The assistant says the change cannot be confirmed in the chat.**
It is a team and settings change, it is no longer waiting, someone else asked for it, you are in a different AI app connection, your role cannot approve it, your connection is not allowed that type of change, or a project admin turned off **Approve in the AI chat**. Open the approve link instead.

**The assistant says the code does not match.**
Type the code shown with this change, for example `confirm 7Q4K`. Each change has its own code, so a code from another change does not work. Nothing changed.

**The assistant said it was done, but nothing changed.**
The change runs only after a person approves it. Ask the assistant for the change's status, or open [AI changes](https://dashboard.linkrunner.io/dashboard/changes) in the dashboard. If the status is **Dry run**, AI changes were in test mode, so nothing changed. See [What each status means](#what-each-status-means).

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
