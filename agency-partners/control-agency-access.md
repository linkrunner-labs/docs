---
title: "Control Agency Access"
description: "Choose which screens, actions, and data an agency can reach inside your project"
---

# Control Agency Access

<p class="vp-lead">Choose which screens, actions, and data an agency can reach inside your project</p>

A new agency starts with every switch off, **Sign-ups** included. You decide, per agency, which screens they open, which actions they take, and how much of your project they measure. App campaigns and Web campaigns are set separately, so an agency can run your app installs without seeing your website, or the other way round.

Each agency has its own page under [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies). It opens when you connect the agency, and **Configure** on its card opens it again. To change one switch for every agency at once, see [Change one switch for all agencies](#change-one-switch-for-all-agencies).

<Info>

Only project admins and managers can change agency access.

</Info>

## 1. Open the agency page

Open [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies) with your project selected and click **Configure** on the agency's card.

![Configure marked 1 on a connected agency's card](/images/agency-partners/agency-access-open-configure.webp)

You can also start from [**Settings → Members**](https://dashboard.linkrunner.io/dashboard/settings/members), where agencies appear underneath your people, marked **Agency**. The sliders icon on the agency's row opens the same page. Use this route for an agency you invited by email that has no card yet.

A badge on the row shows which side the agency works on: **App**, **Web**, or **App + Web**. No badge means they cannot see any campaigns yet.

![Agency rows in Members, each with an App badge, the sliders icon and the bin icon](/images/agency-partners/members-agency-surface-badges.webp)

To end the engagement, see [Invite an Agency](/agency-partners/invite-an-agency#end-an-engagement).

## 2. Choose their screens and actions

The top of the page has **Manage integrations** and **Attribution windows**, then tabs for **App campaigns** and **Web campaigns**. Each tab has its own switches and its own data scope. A new engagement has every switch off, **Sign-ups** included. Agencies you engaged earlier keep the switches they already have, so nothing changes for them until you change it.

| Tab               | When you see it                                     |
| ----------------- | --------------------------------------------------- |
| **App campaigns** | Your project has an app store link.                 |
| **Web campaigns** | Web campaigns are turned on for your project.       |

A project with only one of them shows that side alone, without the tabs.

### Manage integrations

**Manage integrations** sits above both tabs because ad accounts are shared between App and Web campaigns. It shows the agency the Integrations tab and lets them connect and disconnect ad accounts. Replacing the credentials of an account that is already connected stays with your admins.

It does not need **Read** on either side.

### Attribution windows

**Attribution windows** lets the agency see and change the click windows of paid networks, such as Meta and Google. It is off by default. It is one switch for App and Web campaigns, and it only works on a side where **Read** is on.

- **Which networks.** Paid networks only. With **Only certain networks** on, only the networks you ticked on that side. With it off, every paid network on that side.
- **What they can change.** The click window of each of those networks, from [**Attribution Windows**](https://dashboard.linkrunner.io/dashboard/settings/attribution-windows) in their sidebar. They confirm each change the way you do.
- **What stays with you.** The agency cannot see or change the windows of affiliate partners or agencies, or view-through attribution.
- **With the switch off.** The agency does not see **Attribution Windows** at all.

<Note>

A window applies to every campaign on that network, yours included, so a change moves how installs are credited across your project.

</Note>

To turn it on:

1. In [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies), click **Configure** on the agency's card.
2. Turn on **Attribution windows**.
3. Click **Save**.

![The agency's page with the Attribution windows switch turned on and marked 2, and Save marked 3](/images/agency-partners/agency-access-attribution-windows-switch.webp)

See [Attribution Windows](/features/attribution-windows) for what a click window is.

### App campaigns

![The App campaigns tab on an example agency's page, with Read, Overview, Channels and Sign-ups turned on](/images/agency-partners/agency-access-app-tab.webp)

| Switch                     | What it gives them                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **App campaigns · Read**   | The App campaigns table. Everything below depends on this.                                                                          |
| **App campaigns · Edit**   | Creating and changing App campaigns. Turning **Edit** on turns **Read** on.                                                        |
| **Overview**               | The summary strip above the campaigns.                                                                                             |
| **Channels**               | The channel breakdown tab.                                                                                                         |
| **Export data**            | Downloading campaign data as a file. With **User lists** on, user files too.                                                       |
| **User lists**             | The **Users** tab, and the user rows in a campaign's drawer, for people who signed up through their campaigns. Needs **Read** and **Sign-ups**. |
| **Include device IDs**     | GAID and IDFA in the user files they download from a drawer. Greyed out until **User lists** is on, and turning **User lists** off turns it off. |
| **Sign-ups**               | Sign-ups, Conversion and Cost per sign-up in the campaigns table and drawer, the Overview sign-up tiles, and sign-up figures in Channels. Needs **Read**. Off hides them, and the user lists too, since they need **Sign-ups** on. |
| **Revenue & spend**        | The Revenue tile in Overview, plus the Revenue, Spend, ROAS, Cost per install, and Cost per signup columns in the campaigns table. |

### Web campaigns

![The Web campaigns tab on an example agency's page, with Read and Sign-ups turned on](/images/agency-partners/agency-access-web-tab.webp)

| Switch                     | What it gives them                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------- |
| **Web campaigns · Read**   | The Web campaigns table. Everything below depends on this.                              |
| **Web campaigns · Edit**   | Creating and changing Web campaigns. Turning **Edit** on turns **Read** on.            |
| **Overview**               | The summary strip above the Web campaigns.                                             |
| **Channels**               | The channel breakdown tab.                                                             |
| **Export data**            | Downloading the Web campaigns table as a file. With **User lists** on, user files too. |
| **User lists**             | The **Users** tab for web users whose first visit came through their Web campaigns. Needs **Read** and **Sign-ups**. |
| **Sign-ups**               | Sign-ups, unique users and Conversion for their Web campaigns. Needs **Read**. Off hides sign-up events from their web campaigns, drawer and exports, and the user list too, since it needs **Sign-ups** on. |
| **Revenue & spend**        | The Revenue, Spend, and ROAS columns for their Web campaigns.                          |

**Sign-ups does not turn Read on.** It only takes effect once **Read** is on for that tab. Postbacks don't change when you turn it off.

![The App campaigns tab with Sign-ups turned off](/images/agency-partners/agency-access-app-signups-off.webp)

<Note>

**Sign-ups** is separate from the affiliate [**Show sign-ups**](/affiliate-partners/hide-sign-ups) switch. A company connected to your project both as an affiliate partner and as an agency has two separate settings. To hide sign-ups from it completely, turn off both.

</Note>

**Read governs the rest of its tab.** With **App campaigns · Read** off, every App switch below it is disabled, and the same goes for **Web campaigns · Read** on the Web tab. Turning one side on does not turn on the other.

### User lists and user files

**User lists** gives the agency a **Users** tab in its sidebar. It lists your users who came through campaigns the agency can see, so **Only campaigns they built** and **Only certain networks** limit it too. App users are the people who signed up through those campaigns. Web users are the people whose first visit came through them. Each row shows the user's details, such as ID, name, email and phone. The agency can filter by date and, on the App side, by campaign. It has no search, no channel column, no user detail page and no cohorts.

A side's list shows only when **Read**, **User lists** and that side's **Sign-ups** are all on. Turning **Sign-ups** off keeps **User lists** on, but the list stops showing.

**User files** are the **Export** button on the **Users** tab and, on the App side, the download menu in a campaign, ad set or creative drawer (**All Onboarded Users** and **Paying Users**). They need **Export data** on the same side as well. **Export data** alone only downloads the campaigns table.

- **Include device IDs** adds GAID and IDFA to the files from a drawer. Without it they are left out.
- **Paying Users**, and the revenue columns in the other drawer files, need **Revenue & spend**.

<Note>

User lists and user files include your users' names, emails and phone numbers, so turn them on only for agencies you trust with that.

</Note>

## 3. Choose how much data

The bottom of each tab narrows what that side's screens are allowed to show. App and Web keep separate settings, so you can limit one without touching the other.

**Only campaigns they built or that are credited to them.** On, the agency sees and measures the campaigns their own agency created on that side, plus the campaigns credited to their agency, even when your team built them. With **Edit** on, they can change those credited campaigns too. Off, they get every campaign on that side, including ones your team and your other partners built.

**Only certain networks.** On, the agency sees campaigns only on the networks you tick. They still see the campaigns credited to their own agency, and the campaigns they built without crediting a network. They can create campaigns for a network you ticked or for no network, but not for a network you did not tick. This works the same on the App and Web tabs. Pick at least one network, or turn the control off. Linkrunner does not save a restriction with nothing ticked.

![The agency's page with a network restriction applied to Meta and Google](/images/agency-partners/agency-access-networks.webp)

<Note>

**Channels and a network restriction do not combine.** The channel breakdown cannot be limited to named networks yet, so an agency with both gets an explanation in the Channels tab instead of the breakdown. The page says so when you pick the combination. Leave **Channels** off, or leave the network restriction off, if the tab matters to them.

</Note>

## 4. Save

Click **Save** at the bottom of the page. Both tabs are saved together. **Discard changes** puts every switch back to what is saved, and leaving the page with unsaved changes asks you first.

The change applies straight away, though an agency with the screen already open needs to refresh it, and a change can take up to 30 seconds to reach every Linkrunner server.

## Share events with an agency

An agency you connect sees none of your events until you share them. Each event you share becomes a column in the agency's campaign tables, with how many times it happened on the campaigns they can open.

An agency that was already connected before you could share events still sees all your events, as before, and its button reads **Shared events (all)**. They keep the event columns they chose in **Edit Columns**. When you save a list for them, they see only the events on it. An event you create later is added only when you share it.

1. On the agency's page, click **Share events**, marked 1 below and next to **Disconnect**. Once some events are shared, the button reads **Shared events** with a count. For an agency that still sees all your events, every event starts ticked.

   ![Shared events marked 1 at the top of an example agency's page, next to Disconnect](/images/agency-partners/agency-share-events-button.webp)

2. Pick the events. When your project has web events, the list is grouped into **App events** and **Web events**. **App and web events** holds the names you send from both.

   ![The list of events to share, grouped into App events and Web events](/images/agency-partners/agency-share-events-picker.webp)

3. Click **Save** in the dialog. A message says **Shared events updated**. It saves on its own, separately from the switches on the page.

The agency sees the columns the next time they load the page, without opening **Edit Columns**:

| Event          | Where the agency sees it                                        |
| -------------- | --------------------------------------------------------------- |
| **App events** | App campaigns, and the App **Channels** tab if you turned it on |
| **Web events** | Web campaigns, and the Web **Channels** tab if you turned it on |

- **Read comes first.** The agency sees an event only on a side where **Read** is on.
- **Payment amounts need Revenue & spend.** Without it, a payment event shows how many payments there were and no amount. App and Web each have their own **Revenue & spend** switch.
- **Files too.** With **Export data** on, the campaigns table they download includes the events you share.
- **They can hide a column.** The agency can switch a shared event off in **Edit Columns**. You still share it.

To stop sharing an event, open **Shared events**, clear it and click **Save**. Its column goes away the next time the agency loads the page. If you disconnect the agency and connect them again later, the events you shared come back with them.

## What the agency sees when a switch is off

Nothing is hidden silently. A screen you have not granted tells the agency that the customer has not given them access to it, so they know to ask you. The same holds for a campaign outside the scope you set and for a network you did not tick.

## Change one switch for all agencies

To set the same switch for every agency at once, open [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies) and click **Access for all agencies**, next to **Invite Agency**. Only project admins see it, and only once your project has at least one agency.

1. Open the list that says **Choose a switch** and pick one. When your project has App and Web campaigns, the list is grouped under **App** and **Web**. **Include device IDs**, **Manage integrations** and **Attribution windows** are not in it, because you set those for each agency on its own.
2. Choose **On** or **Off**. **Off** is selected to start with.
3. Read the preview. Nothing is saved yet. It lists the agencies that gain or lose the switch, then the ones that are **Skipped**, each with its reason. An agency that is still being invited, is suspended, or that you disconnected carries a tag: **Invited**, **Suspended**, or **Disconnected**.
4. Click the button at the bottom, which names what it will do, such as **Turn Sign-ups off for 5 agencies**. While nothing would change it reads **Apply** and stays greyed out.

When it saves, the dialog closes and a message says how many agencies changed and how many were left as they are. Agencies see the change on their next page load. To change one agency, click **Configure** on its card.

What the preview tells you:

- **On never turns another switch on.** An agency that needs one first is skipped, and the reason names it, such as "Needs Campaigns on first." **Campaigns** is this list's name for App **Read**, and **Web campaigns** is its name for Web **Read**. A note also says when the switch will not show yet, such as "Needs Sign-ups on to show." for **User lists**.
- **Off also turns off the switches that depend on it.** The note under an agency names them, such as "Also turns off Overview and Channels." Turning **Sign-ups** off leaves **User lists** on, and the note says the user lists stop too.
- **On reaches connected agencies only.** Agencies you disconnected are skipped.
- **Off reaches disconnected agencies too.** The switch stays off if you reconnect them, and the note says so.

<Warning>

Turning a switch off takes effect right away. Tell the agencies first if they rely on it.

</Warning>

## Troubleshooting

**The page says only admins and managers can change agency access.**
Ask a project admin to change it, or to change your role.

**The sliders icon is missing from the agency's row in Members.**
You need to be an admin on the project. Managers can use **Configure** on the agency's card.

**The agency has no card under Integrations → Agencies.**
They have not finished setting up their workspace, or Linkrunner is still reviewing it or has suspended it. Open their page from the sliders icon in **Settings → Members**.

**The Web campaigns tab is missing.**
Web campaigns are not turned on for your project. The page only shows the sides your project uses.

**The agency still cannot see a screen you turned on.**
Ask them to refresh. If it persists, check that **Read** is on for the tab that screen belongs to. App and Web each have their own.

**The Access for all agencies button is missing.**
You need to be an admin on the project, and the project needs at least one agency.

**An agency is listed under Skipped.**
The reason names why. For **On**, the agency needs another switch first, or you disconnected it. Change that agency from its own page.

**The agency has no Users tab.**
Check **Read**, **User lists** and **Sign-ups** for that side. All three need to be on.

**The agency has a Users tab but no Export button.**
**Export data** is off for that side. The button is also greyed out while the list is empty.

**A drawer file has no GAID or IDFA, or there is no Paying Users option.**
Turn on **Include device IDs** for GAID and IDFA, and **Revenue & spend** for **Paying Users**.

**The agency cannot see an event you shared.**
Ask them to refresh, then check that **Read** is on for that side and that the event is on in their **Edit Columns**. On Web campaigns, a sign-up event also needs **Sign-ups** on.

**An event is missing from the list of events to share.**
It shows there once your app or website has sent it at least once.

**The agency sees a payment event but no amount.**
**Revenue & spend** is off for that side. Turn it on if they should see amounts.

**The agency cannot see Attribution Windows.**
**Attribution windows** is off, or **Read** is off on both tabs. Turn on **Attribution windows**, and **Read** on at least one tab.

**Attribution Windows is empty for the agency.**
**Read** is off on that side, or **Only certain networks** has no paid network ticked there. Turn **Read** on, or tick a paid network.

**The agency can see App campaigns but not Web campaigns.**
**Web campaigns · Read** is off. Open the **Web campaigns** tab and turn it on.

**The agency's Channels tab is empty, with an explanation.**
**Only certain networks** is on for App campaigns. The channel breakdown is not shown while access is limited to named networks.

**The agency sees campaigns your team built.**
**Only campaigns they built or that are credited to them** is off on that tab, or your team credited those campaigns to the agency. Turn the switch on to limit them to the campaigns they built and the ones credited to them.

**Save is greyed out.**
You have not changed anything yet, or **Only certain networks** is on with no network ticked, on the App or the Web tab. Tick at least one, or turn the control off.

**Need help?** Contact <support@linkrunner.io>
