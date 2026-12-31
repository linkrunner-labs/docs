---
title: "Home dashboard"
description: "Pick the dates Home shows, switch a chart between bars and a line, add or hide widgets, and share a dashboard with your team."
---

# Home dashboard

<p class="vp-lead">Pick the dates Home shows, switch a chart between bars and a line, add or hide widgets, and share a dashboard with your team.</p>

[Home](https://dashboard.linkrunner.io/dashboard/home) is a page of widgets: number cards, charts, top lists and breakdowns. One date range and one channel filter at the top apply to the page. Each widget then has its own controls.

![The date range row on Home above an Installs chart, with the chart's three-dot menu open on Widget type, which offers Area and Stacked bar](/images/home/date-range-and-widget-type.webp)

## Show only the dates you want {#dates}

The date row is at the top of the page, next to the channel filter.

- **A quick range:** click **Today**, **Yesterday**, **7d**, **30d** or **90d**.
- **Any other range, such as the last 5 days:** click the calendar icon at the left of the row, then pick the first and last day. A range can cover up to a year.

Every widget follows this range, except **App Rating**, which is always lifetime. Each day runs in your project's time zone, and today keeps counting until the day ends.

Home starts on the last 30 days and then remembers the last range you picked. Dates you pick in the calendar stay fixed: next week, Home still shows the same five days. **7d**, **30d** and **90d** move forward every day. **Clear** goes back to the last 30 days.

The **Daily**, **Weekly** and **Monthly** choice on a chart is different. It sets how the chart groups the dates, not which dates it shows. To see five separate days, pick a five-day range and keep the chart on **Daily**.

## Switch a chart between bars and a line {#chart-type}

1. Click the three dots (**⋮**) at the top right of the widget.
2. Open **Widget type** and pick one.

| Widget | Types you can pick |
| :-- | :-- |
| Charts over time, such as **Installs** or **Active users** by channel | **Area** (a line with the space under it filled), **Stacked bar** |
| Number cards, such as **Installs** or **Active users** | **Stat** (the number only), **Hybrid** (the number and a line), **Bar chart** |
| Top campaigns, ad sets and ad creatives | **Table**, **Horizontal bar** |
| Breakdowns, such as **Channel** or **Manufacturer** | **Donut**, **Horizontal bar**, **Table** |
| **Classic retention overview** and **Time to recover cost** | **Table**, **Curves** |

**Installs vs Uninstalls**, **Installs by country** and **App Rating** have one type each. The same menu has **Download CSV** and **Hide widget**.

## See daily active users {#active-users}

There are two ways to show active users:

- **The active users card** is on Home by default. Click its title to count **All**, **Attributed** or **Organic** active users. It starts on **Attributed**, which leaves out people who came without a campaign, so switch it to **All Active users** for the whole app.
- **A chart over time:** on any chart that has a measure and a **By** choice, such as **Installs By All Channels**, click the measure and pick **Active users**. Keep the **Daily**, **Weekly** or **Monthly** choice on **Daily** for one point per day.

### How repeat visits are counted

An active user is a device that opened your app. The same person on two phones is two active users.

| Number | How a device that comes back is counted |
| :-- | :-- |
| One day on a **Daily** chart | Once, however many times it opens the app that day |
| One week or month on a **Weekly** or **Monthly** chart | Once in that week or month |
| The large number on the card or chart | Once in the whole date range |

So the large number is not the sum of the days, and it can be much lower. A device that opens the app on Monday and on Tuesday adds one to each day, and one to the total.

## Show, hide and arrange widgets {#personalize}

Some widgets are hidden at first, such as **Clicks**, **Revenue**, **ROAS**, **Impressions** and **Active users by channel**.

1. Click **Personalize** at the top right. Hidden widgets appear, marked **Hidden**.
2. Click the eye icon on a widget to show or hide it.
3. Drag a widget by its handle to move it, or drag a corner to resize it.
4. Click **Done**.

The icon beside **Done** is **Reset full layout**. It puts every widget, filter and chart back to the default.

On a saved dashboard, also click **Save changes**. **Done** only closes this mode.

To compare two versions of one chart, such as **Installs By** Meta and **Installs By** Google, open its three-dot menu, click **Duplicate widget**, and pick another channel after **By** on the copy. **Web** widgets cannot be duplicated.

<Note>

**Personalize** needs a window at least 1280 pixels wide. Your own Home is saved in your browser for this project, so your teammates and your other devices do not get it. To keep a layout or give it to your team, save it as a dashboard.

</Note>

## Save and share a dashboard {#dashboards}

Saved dashboards are the tabs next to **Home**. Each one keeps its own widgets, for everyone who can open it.

- **Start a new one:** click **+** next to the tabs, name it, and choose who can see it: everyone in the project, or only you.
- **Turn your Home into one:** click **Share** while you are on **Home**.
- **Rename, copy, share, delete or set as default:** right-click the tab.

Only the person who made a dashboard and your admins can change it. Everyone sees only the data their own role allows. Agency, ad network and affiliate users don't see shared dashboards.

## Follow one event {#one-event}

Home has no widget for a single custom event, such as `onboarding_completed`. Use one of these instead:

- **Per campaign:** add the event as a column in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns). Click the sliders icon (**Edit columns**), and click the people icon next to the event to count unique users. See [event columns](/features/campaign-metrics#event-payment-and-formula-columns).
- **Per day, in a table or by email:** build a [report](/features/reports) with **One row per** set to **Day**, and add the event.
- **Every time it happened:** open [Events → Events Log](/features/events-tab#events-log), then filter by the event and date range.
- **As a chart:** open [Ask AI](https://dashboard.linkrunner.io/dashboard/agent) and ask for a chart of the event per day.

## See your website's numbers {#web}

If your project tracks a website, switch **App** to **Web** at the top right. Web has its own widgets, such as **Visitors**, **Sessions** and **Page views**, and its own saved layout.

## Common questions

<AccordionGroup>

<Accordion title="The active users card is much lower than I expect">

It opens on **Attributed Active users**, which counts only people a campaign brought in. Click the title and pick **All Active users**.

</Accordion>

<Accordion title="Home is empty and says every widget is hidden">

Click **Customize** in the empty-page message. It opens the same mode as **Personalize**. Then click the eye icon on the widgets you want back.

</Accordion>

<Accordion title="The Personalize button is greyed out">

Your window is narrower than 1280 pixels. Make it wider, or zoom out in your browser.

</Accordion>

<Accordion title="Spends or ROAS shows nothing">

Spend comes from your ad accounts. Connect them in [Integrations](https://dashboard.linkrunner.io/dashboard/integrations).

</Accordion>

</AccordionGroup>

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
