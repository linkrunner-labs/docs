---
title: "Control Agency Access"
description: "Choose which screens, actions, and data an agency can reach inside your project"
---

# Control Agency Access

<p class="vp-lead">Choose which screens, actions, and data an agency can reach inside your project</p>

An engaged agency starts with every switch off except **Sign-ups**, which starts on. You decide, per agency, which screens they open, which actions they take, and how much of your project they measure. App campaigns and Web campaigns are set separately, so an agency can run your app installs without seeing your website, or the other way round.

The panel comes to you when you connect an agency, and the sliders icon on their row in [**Settings → Members**](https://dashboard.linkrunner.io/dashboard/settings/members) opens it again whenever you want to change your mind.

<Info>

Only project admins can change agency access.

</Info>

## 1. Open the access panel

Open [**Settings → Members**](https://dashboard.linkrunner.io/dashboard/settings/members) with your project selected. Agencies appear underneath your people, marked **Agency**. A badge next to it shows which side they work on: **App**, **Web**, or **App + Web**. No badge means they cannot see any campaigns yet.

![Agency rows in Members, each with an App badge, the sliders icon and the bin icon](/images/agency-partners/members-agency-surface-badges.webp)

Click the sliders icon on the agency's row. The bin next to it ends the engagement. See [Invite an Agency](/agency-partners/invite-an-agency) for that.

The panel also opens by itself the moment you connect an agency from [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies), so a new engagement never waits for someone to come back to it. [Invite an Agency](/agency-partners/invite-an-agency) covers that route.

## 2. Choose their screens and actions

The top of the panel is **Manage integrations** and **Attribution windows**, then a switch between **App campaigns** and **Web campaigns**. Each tab has its own switches and its own data scope. A new engagement has every switch off except **Sign-ups**, which starts on and only shows once **Read** is on for that tab. Agencies you engaged before **Sign-ups** existed have it on too, so nothing changes for them until you turn it off.

| Tab               | When you see it                                     |
| ----------------- | --------------------------------------------------- |
| **App campaigns** | Your project has an app store link.                 |
| **Web campaigns** | Web campaigns are turned on for your project.       |

A project with only one of them shows that side alone, without the switch.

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

1. In [**Settings → Members**](https://dashboard.linkrunner.io/dashboard/settings/members), click the sliders icon on the agency's row.
2. Turn on **Attribution windows**.
3. Click **Save**.

![The agency's row in Members with the sliders icon marked 1](/images/agency-partners/agency-access-open-panel.webp)

![The access panel with the Attribution windows switch turned on and marked 2, and Save marked 3](/images/agency-partners/agency-access-attribution-windows-switch.webp)

See [Attribution Windows](/features/attribution-windows) for what a click window is.

### App campaigns

![The App campaigns tab of the access panel for an example agency, with Read, Overview, Channels and Sign-ups turned on](/images/agency-partners/agency-access-app-tab.webp)

| Switch                     | What it gives them                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **App campaigns · Read**   | The App campaigns table. Everything below depends on this.                                                                          |
| **App campaigns · Edit**   | Creating and changing App campaigns. Turning **Edit** on turns **Read** on.                                                        |
| **Overview**               | The summary strip above the campaigns.                                                                                             |
| **Channels**               | The channel breakdown tab.                                                                                                         |
| **Export data**            | Downloading campaign data as a file.                                                                                               |
| **Sign-ups**               | Sign-ups, Conversion and Cost per sign-up in the campaigns table and drawer, the Overview sign-up tiles, and sign-up figures in Channels. Needs **Read**. Off hides them, and also stops the agency exporting the list of users who signed up through a campaign (that export also needs **Export data**). |
| **Revenue & spend**        | The Revenue tile in Overview, plus the Revenue, Spend, ROAS, Cost per install, and Cost per signup columns in the campaigns table. |

### Web campaigns

![The Web campaigns tab of the access panel for an example agency, with Read and Sign-ups turned on](/images/agency-partners/agency-access-web-tab.webp)

| Switch                     | What it gives them                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------- |
| **Web campaigns · Read**   | The Web campaigns table. Everything below depends on this.                              |
| **Web campaigns · Edit**   | Creating and changing Web campaigns. Turning **Edit** on turns **Read** on.            |
| **Export data**            | Downloading the Web campaigns table as a file. User lists stay with your team.         |
| **Sign-ups**               | Sign-ups, unique users and Conversion for their Web campaigns. Needs **Read**. Off hides sign-up events from their web campaigns, drawer and exports. |
| **Revenue & spend**        | The Revenue, Spend, and ROAS columns for their Web campaigns.                          |

**Sign-ups does not turn Read on.** It only takes effect once **Read** is on for that tab. Postbacks don't change when you turn it off.

![The App campaigns tab with Sign-ups turned off](/images/agency-partners/agency-access-app-signups-off.webp)

<Note>

**Sign-ups** is separate from the affiliate [**Show sign-ups**](/affiliate-partners/hide-sign-ups) switch. A company connected to your project both as an affiliate partner and as an agency has two separate settings. To hide sign-ups from it completely, turn off both.

</Note>

**Read governs the rest of its tab.** With **App campaigns · Read** off, every App switch below it is disabled, and the same goes for **Web campaigns · Read** on the Web tab. Turning one side on does not turn on the other.

## 3. Choose how much data

The bottom of each tab narrows what that side's screens are allowed to show. App and Web keep separate settings, so you can limit one without touching the other.

**Only campaigns they built or that are credited to them.** On, the agency sees and measures the campaigns their own agency created on that side, plus the campaigns credited to their agency, even when your team built them. With **Edit** on, they can change those credited campaigns too. Off, they get every campaign on that side, including ones your team and your other partners built.

**Only certain networks.** On, the agency sees campaigns only on the networks you tick. They still see the campaigns credited to their own agency, and the campaigns they built without crediting a network. They can create campaigns for a network you ticked or for no network, but not for a network you did not tick. This works the same on the App and Web tabs. Pick at least one network, or turn the control off. Linkrunner does not save a restriction with nothing ticked.

![The access panel with a network restriction applied to Meta and Google](/images/agency-partners/agency-access-networks.png)

<Note>

**Channels and a network restriction do not combine.** The channel breakdown cannot be limited to named networks yet, so an agency with both gets an explanation in the Channels tab instead of the breakdown. The panel says so when you pick the combination. Leave **Channels** off, or leave the network restriction off, if the tab matters to them.

</Note>

## 4. Save

Click **Save**. Both tabs are saved together. The change applies straight away, though an agency with the screen already open needs to refresh it, and a change can take up to 30 seconds to reach every Linkrunner server.

## What the agency sees when a switch is off

Nothing is hidden silently. A screen you have not granted tells the agency that the customer has not given them access to it, so they know to ask you. The same holds for a campaign outside the scope you set and for a network you did not tick.

## Troubleshooting

**The sliders icon is missing from the agency's row.**
You need to be an admin on the project.

**The Web campaigns tab is missing.**
Web campaigns are not turned on for your project. The panel only shows the sides your project uses.

**The agency still cannot see a screen you turned on.**
Ask them to refresh. If it persists, check that **Read** is on for the tab that screen belongs to. App and Web each have their own.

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
**Only certain networks** is on with no network ticked, on the App or the Web tab. Tick at least one, or turn the control off.

**Need help?** Contact <support@linkrunner.io>
