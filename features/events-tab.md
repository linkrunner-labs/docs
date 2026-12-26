---
title: "Events"
description: "Build conversion funnels, inspect any raw event your app sent, and audit which events are flowing."
---

# Events

<p class="vp-lead">Build conversion funnels, inspect any raw event your app sent, and audit which events are flowing.</p>

An event is a single action someone takes in your app that your app reports to Linkrunner, such as opening the app, adding an item to a cart, or completing a purchase. Your app decides which actions to report, and each one gets a name like `add_to_cart` or `purchase`. An event can also carry [event parameters](/features/event-parameters), details such as the `plan` that was bought. The sub-tabs below let you see those parameters and filter by them.

The **Events** tab is where you analyze those actions. It has three sub-tabs:

- **Events Funnel** shows how many people make it through a sequence of steps, and where the rest give up.
- **Events Log** lists every single action as it arrived, so you can inspect one in detail.
- **Your Events** lists which action names your app is sending at all.

Open the tab at [dashboard.linkrunner.io/dashboard/events](https://dashboard.linkrunner.io/dashboard/events). The dashboard adds `?p_id=YOUR_PROJECT_ID` to the address for the project you have selected.

<Note>

Everything on this tab comes from what your app reports. If an action is missing here, the gap is in your app's
tracking code rather than in the dashboard. See [Tracking Custom
Events](/sdk/react-native#tracking-custom-events) and [Revenue Tracking](/sdk/react-native#revenue-tracking).

</Note>

## Events Funnel

A funnel measures how many people get through a sequence of steps, and how many drop out along the way. For example: installed the app → signed up → made a purchase. **Events Funnel** is the sub-tab you land on first.

### Building a funnel

Open the editor with the pencil icon next to the funnel name.

<Steps>

<Step title="Define step 1">

Step 1 sets your starting group, the people every later step is measured against. Pick it with **Search
Event**. Step 1 takes **exactly one event**.

Some controls on step 1 apply to the whole funnel rather than only the first step. **During** sets the date
range and **Region** limits the funnel to countries, states or cities. Click **Add filter** to add
**Attribution** (**Organic** or **Attributed** users) or **Campaign**.

**Region** uses the location of each user's app install, not where the event happened. Website funnels do not have it.

</Step>

<Step title="Add the steps that follow">

Click **Add step**, then use **Search Events** to pick one or more. A step holding several events lets through
anyone who triggered **any** of them.

Drag a step by its handle to reorder it, or use the delete icon to remove it.

</Step>

<Step title="Save the funnel">

Enter a **Funnel name**. A funnel needs **at least two steps** before you can save it.

</Step>

</Steps>

<img src="/images/events-tab/funnel-builder.png" alt="The Events Funnel with the Edit funnel panel open, showing step 1 set to App open and step 2 holding both Sign up and Sign in" />

### Reading the chart

Each step shows how many users reached it and what share of your starting group that represents.

<Warning>

Every percentage is measured against step 1, not against the step immediately before it.

</Warning>

In the funnel above, 2.4K users opened the app. 531 of them signed up, which is 22% of that original 2.4K. By step 3 only 261 are left, which is 11% of the same 2.4K.

**Drop-off** is counted the same way. It is everyone from the step 1 group who never reached that step, so it keeps growing as you move down the funnel rather than showing the loss from one step to the next. That is why drop-off reads 52% at step 2 and 89% at step 3.

A step holding more than one event gets a band per event. Step 2 above splits into **Sign up** and **Sign in**, and anyone who did either one gets through.

Any action your app reports can be a step, so a funnel can cover the whole path from install through to purchase.

### Filtering and breaking down by parameters

Each event in a step can be narrowed by its [event parameters](/features/event-parameters). Click **Filter by a parameter** next to the event and add a row such as "where `plan` is gold", so only gold purchases count as reaching that step. Rows after the first start with **and**; click it to switch the whole group to **or**.

On step 1, **+ Break down by a parameter** splits the result by one of that event's parameters; once set, it reads **Break down by** and the key. A table under the chart shows one row per value, with columns for each step and **Overall conversion**. You get the 10 most common values, the rest grouped as **Other**, and **(not set)** for users whose step 1 event did not carry the key. The break down is a view option and is not saved with the funnel. A parameter marked **Filter only** (more than 1,000 different values, such as an ID) cannot be used for a break down.

### Managing saved funnels

- Switch between your saved funnels using the dropdown at the top.
- Change a step directly from the chart, or reopen the editor.
- Use **Save as new** to make a copy of a funnel and change the copy without losing the original.

While you are editing, the chart keeps showing the last set of results, so the funnel stays on screen instead of going blank between changes.

## Events Log

**Events Log** is the record of every action Linkrunner has received, newest first, shown a page at a time. Each row shows **Event Name**, **Timestamp**, **Event Type**, **User**, **SDK Version**, and **Platform**.

The **User** column shows the user's name when your app has shared it. Otherwise it shows one of these:

- **The user ID with "No name or email" under it.** Linkrunner knows who the user is, but your app has not shared their name or contact details yet.
- **Hashed**: the personal details are held back. See [Hashed and identified users](/features/users-tab#hashed-and-identified-users).
- **Anonymous**: no user is attached to the action, so there is no user ID either.

In the **Users** filter, **No name or email** shows both the user ID rows and the **Anonymous** rows.

Filter by **All Channels**, **All Events**, platform, **Select dates**, and **Users**. There is also an **All / Organic / Attributed** toggle, which narrows the log to actions from users who arrived on their own versus users Linkrunner matched to an ad click.

### Filtering by event parameters

After you pick an event in **All Events**, click **Filter** next to it to filter by its [event parameters](/features/event-parameters). Each row reads "where `plan` is gold". The parameter list shows each parameter's type and its most common values, so you can pick a value instead of typing it.

Click **Add filter** for another row, up to 10. Rows after the first start with **and**; click it to switch the whole group to **or**. A row without a value stays on screen but is not applied until you finish it.

### Inspecting a single event

Click a row to expand it and see everything recorded about that action.

<img src="/images/events-tab/events-log-expanded.png" alt="An expanded row in the Events Log showing the full detail grid, including event ID, campaign, event source, device model, and payment fields" />

| Field                         | What it tells you                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| **Event Type**                | Whether this is a custom action, a payment, or another type                           |
| **Event ID**                  | A unique reference for this one action, worth quoting in a support ticket             |
| **Timestamp**                 | When Linkrunner received it                                                           |
| **User ID**                   | Who triggered it                                                                      |
| **SDK Version**               | Which version of the Linkrunner SDK sent it, useful for checking a release rolled out |
| **Platform**, **App Version** | The device type and the version of your app they were running                         |
| **Campaign**                  | The campaign that user came from                                                      |
| **Event Source**              | Which integration delivered the event, such as `Mobile App` for your app's SDK        |
| **Device Model**              | The specific device that sent it                                                      |
| **Referral URL**              | The link that originally brought the user in                                          |
| **User Agent**                | Raw technical details about the device and app, as sent                               |

Below the grid, **Additional Data** lists the event parameters your app sent with the event. Click the funnel icon next to a parameter (**Filter by this value**) to filter the log to that event and value. A custom event with a numeric `amount` parameter also shows it as **Amount**, with **Currency** when the event carried one.

### Payment events

Payments carry four extra fields: **Amount**, **Currency**, **Payment ID**, and **Payment Status**. These show the transaction exactly as Linkrunner received it, so check them first if your revenue numbers look wrong somewhere else.

## Your Events

**Your Events** lists the action names Linkrunner has received for this project. Each row shows the **Event Name**, its **Event Type**, the **Channels** that have sent it, and how many **Parameters** it carries.

Click an event's **Parameters** cell to see each parameter's **Type**, the share of events it was **Sent on**, how many different **Values** it has, and its **Most common values**. Parameters with more than 1,000 different values, such as IDs, are marked **Filter only**. The list covers the last 30 days. Use it to check that your app sends the parameters you expect before you filter a report by them.

There are two ways to read it:

- **Down the event column**: is everything your app is meant to be sending actually arriving? A name that is missing means the action is not being reported, not that the dashboard is behind.
- **Across the channels column**: which ad channels are driving which actions.

If this sub-tab is empty, nothing has arrived yet. The empty state links to the SDK Console, and [SDK Integration Testing](/testing/integration-testing) walks through checking your setup from start to finish.

## What to use this for

**Find where people give up.** A funnel from install to purchase tells you which single step loses the most users, so you can fix that step instead of reworking the whole flow.

**Check a release without asking for logs.** After shipping, filter the Events Log to the action you care about and look at **SDK Version** on the newest rows. This replaces asking an engineer to pull logs for you.

**Confirm an action exists before you rely on it.** Check **Your Events** for the name and its channels before you build a cohort, an ad audience, or a conversion around it.

**Look into a single payment.** Filter to the user, expand the payment, and read the amount, currency, and status.

**See one event by plan, product, or level.** Filter `purchase` by its `plan` parameter in the Events Log, or break a funnel down by it, instead of asking your developers for a new event per plan.

**Compare the same flow across campaigns.** Set the campaign filter on step 1 and read the same funnel one campaign at a time.

## Troubleshooting

<AccordionGroup>

<Accordion title="My event is not in the Events Log">

Linkrunner records events from organic and attributed users. Check that the attribution filter at the top of
the Events Log is set to **All** or **Organic** if the user didn't come from a campaign. Organic events are
available from 13th June 2026. If the event is still missing, check that the device recorded an install
through the SDK with [SDK Integration Testing](/testing/integration-testing).

</Accordion>

<Accordion title="I cannot save my funnel">

A funnel needs at least two steps, and step 1 must have exactly one event. Add a second step, or cut step 1 down
to a single event.

</Accordion>

<Accordion title="An event shows in Your Events but my funnel returns no users">

Check the date range and campaign filters on step 1. They apply to the whole funnel, so a narrow window there
empties every step below it.

</Accordion>

<Accordion title="A parameter I send is not in the parameter list">

The list covers the last 30 days, so a parameter you have not sent in that time is not listed. Only top-level keys are listed, up to 200 per event, and keys longer than 128 characters are left out. Keys are case sensitive, so `Plan` and `plan`
appear separately. See [Value types and limits](/features/event-parameters#value-types-and-limits).

</Accordion>

<Accordion title="Payment fields are empty on a payment event">

The amount, currency, and payment ID come from the payment keys your app sends in `trackEvent` event data. Confirm your app
sends all three. See your platform's SDK guide, for example [React Native](/sdk/react-native).

</Accordion>

</AccordionGroup>

**Need help?** Contact <support@linkrunner.io>
