---
title: "All Campaigns: One Table for Both Funnels"
description: "See each campaign's app funnel and web funnel side by side, with spend counted once and one revenue total."
---

# All Campaigns: One Table for Both Funnels

<p class="vp-lead">See each campaign's app funnel and web funnel side by side, with spend counted once and one revenue total.</p>

Open [All Campaigns](https://dashboard.linkrunner.io/dashboard/all-campaigns) in the dashboard sidebar, between **App Campaigns** and **Web Campaigns**. It has one row per campaign. The app columns come from [App Campaigns](/features/campaign-metrics) and the web columns come from [Web Campaigns](/features/web-campaigns-report), so a campaign that sends people to your website first no longer looks weak because half of its funnel is on another page.

The page shows for projects that have both an app and a website with Web Campaigns turned on. App-only and website-only projects do not see it, and nothing on their pages changes.

<Info>

**Nothing is added across the two sides except revenue.** A website visitor is not an app install, and Linkrunner does not link a visitor to an app user. Installs, visitors, sessions and sign-ups stay in their own column groups.

</Info>

## How rows are matched

Each row is one campaign in an ad network. Linkrunner matches the two sides on the **ad-network campaign ID**: the Meta or Google campaign ID. It is the only ID that exists on both sides.

Every campaign is one type, **App** or **Web**:

| Type | Which campaigns | What the other side shows |
| --- | --- | --- |
| **Web** | A Meta or Google campaign that brought website visits in the date range and is not a web-to-app campaign, a campaign you built with a Linkrunner web link, other website traffic, and visits with no campaign ID | The app columns are filled when people from the campaign also installed your app, otherwise `-` |
| **App** | Every other campaign: app campaigns, web-to-app campaigns, campaigns with no website visits in the range, and campaigns from other networks, custom channels and affiliates | The web columns are filled when the campaign also brought website visits, otherwise `-` |

- Web-to-app campaigns are App campaigns, even when they bring website visits.
- A campaign ID is on one row only. When an app campaign and a web-to-app campaign share one Meta campaign ID, they merge into one row and their counts are added.
- The hidden web-to-app campaign that Linkrunner creates for web-only Meta campaigns never appears, so those campaigns are Web campaigns. Their spend comes from the web side.
- The **Organic** row of App Campaigns is not shown here.
- Web links you built in Linkrunner, other networks and traffic with no campaign ID have no ID that exists on both sides, so they stay on their own rows.

## How the numbers are counted

1. **Spend is counted once.** Linkrunner takes spend from the app campaign when there is one, and from the website side only when the campaign has no app campaign. It is never the app spend plus the web spend. When several app campaigns share one ad-network campaign ID, the largest spend among them is used, not their sum.
2. **Total revenue** is app revenue plus web revenue. Web revenue is not converted to your display currency.
3. **ROAS** is Total revenue divided by Spend. It shows `-` when there is no spend.
4. **Visitors, Sessions and Web sign-ups** in the totals row are distinct counts from Web Campaigns, not the sum of the rows. A person who arrives through two campaigns counts in both rows and once in the total.
5. **Installs** in the totals row is the App Campaigns total. It can differ from the sum of the rows, because one install can sit under several campaigns.
6. **App sign-ups** and **Web sign-ups** are different measures. App sign-ups are the sign-ups App Campaigns reports. Web sign-ups are distinct users who fired a sign-up event on your website, and **Web sign-up events** counts the events instead.

The totals row follows the filters. With a filter set, each side's totals cover the campaigns the table lists.

## Columns

Use **Edit columns** to choose what shows. The campaign name and the campaign ID are always on.

| Group | Columns |
| --- | --- |
| Spend and return | **Spend**, **Total revenue**, **ROAS**, **Cost per install**, **Cost per visitor** |
| App | **Clicks**, **Impressions**, **Installs**, **App sign-ups**, **App conversion**, **App revenue** |
| Web | **Visitors**, **Sessions**, **Page views**, **Web sign-ups**, **Web sign-up events**, **Web purchases**, **Web revenue**, **Web conversion** |

Point at a row to see its links, **Open in App Campaigns** and **Open in Web Campaigns**, one for each side the row has. They open everything this page does not show, such as ad sets, creatives and the campaign details panel.

## Filter and sort

- **Date range** applies to both sides.
- **Search** matches the campaign name, the ad-network campaign ID and the link's `utm_id`.
- **Channel** is **Meta**, **Google** or **Other**.
- **Campaign type** is **All campaigns**, **App campaigns** or **Web campaigns**.
- **Last-touch** or **First-touch** applies to the web side only. The app side always uses the Install Attribution view.

The table sorts by **Spend**, largest first. A row with no value for the sorted column goes last in both directions, and ties sort by campaign ID.

Each side is read up to a limit of campaigns. If a project goes past it, the page says so above the table.

### Timezones

App days follow your project's timezone. Web days are always IST. When your project is not on Asia/Kolkata, the page shows a notice under the toolbar.

## Events view

Open the [**Events** tab](https://dashboard.linkrunner.io/dashboard/all-campaigns?tab=events), next to **Campaigns**, to see which events your app and your website send. It has one row per event name.

| Column | What it shows |
| --- | --- |
| **Event** | The event name. An event that either side counts as a payment carries a **Payment** label |
| **Origin** | **App**, **Web** or both, for where the event was sent from in the date range |
| **App events** and **App users** | How many times the app sent the event, and how many distinct identified users sent it |
| **Web events** and **Web users** | The same two numbers for your website |

- **Events are matched by exact name.** The match is case-sensitive, so `purchase` and `Purchase` are two events on two rows.
- **Each side keeps its own numbers, and they are never added.** The same person or event can be sent from both the app and your website, so a total would count it twice. A side that did not send the event in the range shows `-`. The tab has no totals row.
- **App users** is an approximate count of identified users. **Web users** is exact.
- The table sorts by the larger of the two sides' event counts, largest first. You can also sort by **Event**, **App events**, **App users**, **Web events** or **Web users**.

### Which events are listed

- **App:** your custom events and your payment events. An app event with a comma in its name is not listed.
- **Web:** the custom events your website sends, and your website's purchase events, which carry the **Payment** label. Sign-up and login events (`signup`, `sign_up`, `sign in`, `login`, `register` and `o2_sign_up_complete`) are not listed here, because **Web sign-ups** on the **Campaigns** tab already counts them. Page views are not custom events and are not listed.
- Each side lists up to 200 event names. When a side has more, the page says so above the table, and the rest are not listed.

### See the campaigns behind an event

Select the arrow at the start of a row to open that event's campaigns. Each campaign shows the same name and badges as the **Campaigns** tab, with its own **App** count and **Web** count. A side that did not send the event for that campaign shows `-`.

- The list shows the 50 campaigns with the most events, ranked by the larger of the two sides' counts. When more campaigns sent the event, a note under the list says how many.
- Each side is read up to a limit of campaigns. When a side has more, the list says some campaigns may be missing.

### Filter the events

- **Date range** applies to both sides.
- **Search** matches the event name.
- **Channel** is **Meta** or **Google**. There is no **Other**, because neither the app nor the website can total every other channel as one group.
- **Last-touch** or **First-touch** applies to the web side only.

**Campaigns with** and **Edit columns** are not on this tab. App days follow your project's timezone and web days are always IST, as on the **Campaigns** tab.

## Who can see it

- Project admins and members.
- Agencies that your team gave both **Campaigns view** and **Web Campaigns**.
- Not influencers, ad networks, affiliates or finance members.

The **Events** tab follows the same access as the page.

Money columns need the permission for their own side. **Spend** follows the app permission on rows that have an app campaign, and the web permission on rows with no app campaign. **Total revenue** and **ROAS** need both, so with only one of them they are hidden. **App sign-ups** and **Web sign-ups** each follow their own sign-up permission.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
