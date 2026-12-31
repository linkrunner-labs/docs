---
title: "Reddit Ads"
description: "Run Reddit Ads with Linkrunner attribution, Reddit click IDs, Conversions API postbacks, and deferred deep linking"
---

# Reddit Ads

<p class="vp-lead">Run Reddit Ads with Linkrunner attribution, Reddit click IDs, Conversions API postbacks, and deferred deep linking</p>

## Overview

Use Reddit Ads with Linkrunner when you want to send Reddit traffic through one Linkrunner campaign link, attribute installs and in-app events, and send server-side conversions back to Reddit through the Reddit Conversions API.

The recommended flow is:

1. Create or prepare your Reddit Ads account.
2. Create a Reddit Pixel and Conversion Access Token in Reddit Events Manager.
3. Add the Reddit Pixel ID and Conversion Access Token in Linkrunner.
4. Create a Linkrunner campaign link for each Reddit ad or destination you want to measure.
5. After the Linkrunner campaign link is created, use it as the destination URL in Reddit Ads Manager.
6. Test the full click, install, first open, and event flow before scaling spend.

<Note>

Linkrunner captures Reddit's `rdt_cid` click ID when a user clicks your Reddit ad. Reddit appends this value to the destination URL, so keep the Linkrunner campaign link intact and do not remove query parameters.

</Note>

## What you need

- A Linkrunner project with the Linkrunner SDK installed in your app
- Android and iOS store URLs configured in Linkrunner
- Deep linking configured if the ad should open a specific in-app screen
- Access to a Reddit Ads account
- A Reddit Pixel ID
- A Reddit Conversion Access Token for Conversions API

<Note>

Linkrunner's Reddit CAPI setup does not require a Reddit Advertiser ID or Ad Account ID. Use the Reddit account only to create the Pixel, generate the Conversion Access Token, and run the ad campaign.

</Note>

## 1. Prepare your Reddit Ads account

Go to [Reddit Ads](https://ads.reddit.com) and sign in to the advertiser account that will run the campaign. If this is your first Reddit campaign, complete the business, billing, and advertiser setup required by Reddit.

![Reddit Ads account registration](/images/reddit-ads/reddit-ads-register.png)

In Reddit Ads Manager, keep these values ready:

- **Pixel ID** - this identifies the Reddit Pixel that should receive conversions.
- **Conversion Access Token** - this authorizes Linkrunner to send Reddit Conversions API events.

You can create or manage these from Reddit Events Manager.

## 2. Add Reddit CAPI credentials in Linkrunner

Open your Linkrunner project and go to **Dashboard > Integrations > Reddit Ads**.

Complete the Linkrunner setup in this order:

1. Open **Pixel Management**.
2. Add the Reddit Pixel ID and Conversion Access Token.
3. Open **Event Mapping** after the credentials are saved.

Paste the Reddit Pixel ID and Conversion Access Token from Reddit Events Manager, then click **Save Configuration**.

![Add Reddit CAPI credentials in Linkrunner](/images/reddit-ads/linkrunner-add-reddit-capi-credentials.png)

After the credentials are saved, Linkrunner shows the Reddit Pixel row on **Pixel Management** with a configured CAPI status.

![Linkrunner Reddit CAPI credentials page](/images/reddit-ads/linkrunner-reddit-capi-credentials.png)

After saving, Linkrunner uses these credentials to send Reddit Conversions API events for attributed installs and mapped in-app events.

<Warning>

Use the Pixel ID and Conversion Access Token from the same Reddit advertiser account. A mismatched Pixel or token can prevent Reddit from accepting or matching events.

</Warning>

## 3. Map events for Reddit

Open the **Event Mapping** tab inside the Reddit Ads integration page. This tab becomes available after the Reddit Pixel ID and Conversion Access Token are saved.

![Reddit event mapping table in Linkrunner](/images/reddit-ads/linkrunner-reddit-event-mapping.png)

Click **Add Mapping** for each app event you want Reddit to optimize or report on.

![Add a Reddit event mapping in Linkrunner](/images/reddit-ads/linkrunner-add-reddit-event-mapping.png)

Create or review your mappings:

1. Review the default install mapping. Linkrunner sends installs and first opens to Reddit as a custom event named `Install`.
2. In **Your Events**, choose the Linkrunner event captured by your SDK, such as `registration`, `purchase`, `search`, or `add_to_cart`.
3. In **Reddit Ads Event**, choose the matching Reddit event key, such as `SIGN_UP`, `PURCHASE`, `SEARCH`, or `ADD_TO_CART`.
4. For purchase or revenue events, enable **Send Revenue** and choose the currency that should be sent to Reddit.
5. Save the mapping.
6. Use Reddit Events Manager's test flow or Linkrunner's test-event action to confirm the mapped event reaches Reddit before increasing spend.

Linkrunner sends install and first-open defaults as a Reddit custom event named `Install`. Signup and registration defaults use Reddit's `SIGN_UP` event. For purchase and other post-install events, create explicit mappings so Linkrunner knows which Reddit event to send.

Recommended starting mappings:

| Linkrunner event            | Reddit event key             |
| --------------------------- | ---------------------------- |
| Install or first open       | Custom event named `Install` |
| Registration or signup      | `SIGN_UP`                    |
| Purchase                    | `PURCHASE`                   |
| Search                      | `SEARCH`                     |
| Add to cart                 | `ADD_TO_CART`                |
| Lead form or qualified lead | `LEAD`                       |
| Custom app event            | Custom Reddit event name     |

<Tip>

Start with the default install/signup behavior and a purchase mapping. Add search, add-to-cart, lead, or custom mappings after your first campaign is sending clean traffic and Reddit Events Manager shows successful event delivery.

</Tip>

### Send a mapping only when parameters match

Use **Only when** to send a mapping only for events with certain [event parameters](/features/event-parameters). For example, send `PURCHASE` to Reddit only for `purchase` events where `plan` is gold, so Reddit optimizes toward gold buyers, without adding a `purchase_gold` event to your app.

1. On a mapping row, click the filter icon **Only when** next to **Your Events**.
2. Pick a parameter, then its value. The row under the mapping reads, for example, `Only when plan is gold`.
3. To add another condition, click **+ Filter**. Click the **and** between two conditions to switch it to **or**.
4. Click **Save condition**, or **Cancel** to discard the change. On a new mapping, the condition is saved with the mapping.

Every mapping whose condition matches is sent, and a mapping without a condition is sent for every event. With the two mappings below, a gold purchase sends both `PURCHASE` and `LEAD` to Reddit, and a silver purchase sends only `PURCHASE`.

| Your Events                          | Reddit Ads Event |
| ------------------------------------ | ---------------- |
| `purchase`                           | `PURCHASE`       |
| `purchase`, only when `plan is gold` | `LEAD`           |

- Conditions use the same filters as the Events Log, such as **is**, **contains**, and **is greater than**. See [value types and limits](/features/event-parameters#value-types-and-limits). **is not** also matches events that do not send the parameter.
- One event can have several mappings, one per condition. The same event with the same condition is refused as a duplicate.
- If two mappings of one event match and send the same Reddit event, Reddit receives it once. Two different events mapped to the same Reddit event can still count one conversion twice.
- Linkrunner's test-event action does not check the condition. To test a condition, trigger the event in your app with and without the parameter, then check Reddit Events Manager.
- Only the project's **Admin** and **Member** roles can add, change, or see conditions.

## 4. Create a Linkrunner campaign link

Before you create the Reddit ad, create the Linkrunner campaign link that Reddit will send users to.

1. Go to **App Campaigns** in Linkrunner.
2. Click **Create Link**.
3. Enter a clear campaign name and destination setup.
4. Add the app route or deferred deep link if the ad should open a specific in-app screen after install.
5. Under **Ad Channel**, select **Reddit Ads**.
6. Create the campaign and copy the shareable Linkrunner campaign link.

![Create Campaign with Reddit selected under Ad Channel](/images/reddit-ads/linkrunner-create-campaign.png)

Use **Advanced Options** for the link domain, short links and any other settings you need.

![Linkrunner campaign advanced options](/images/create-trackable-link/07-advanced-options.webp)

<Note>

Create a new Linkrunner campaign for every new Reddit destination link that should be valid and measured independently. For example, use different Linkrunner campaign links for different creatives, landing destinations, audiences, or experiments.

</Note>

<Tip>

Create different links for different ad creatives to track creative-level metrics. You can easily duplicate campaigns once created for every ad creative, making it faster to create multiple campaigns with different tracking links.

</Tip>

<Warning>

Do not paste the App Store or Play Store URL directly into Reddit Ads if you want Linkrunner attribution, deferred deep linking, or Reddit CAPI postbacks. Reddit should send the user to the Linkrunner campaign link first.

</Warning>

## 5. Create the Reddit campaign

After the Linkrunner campaign link is created, go to [Reddit Ads Manager](https://ads.reddit.com) and create the campaign that will use that link.

### Step 1: Open Ads Manager

Go to [Reddit Ads Manager](https://ads.reddit.com) and select the ad account that owns the Pixel you configured in Linkrunner.

![Reddit Ads Manager dashboard](/images/reddit-ads/reddit-ads-manager-dashboard.png)

Click **Create Campaign**.

### Step 2: Use Advanced Create

If Reddit asks how you want to create the campaign, choose **Advanced Create**. This gives you access to objective, audience, bidding, conversion goal, and destination URL controls.

![Reddit campaign creation start screen](/images/reddit-ads/reddit-create-campaign-start.png)

### Step 3: Configure campaign details

Enter a clear campaign name. Choose the objective based on how you want Reddit to optimize delivery:

- **Conversions** - recommended when your Reddit Pixel and Linkrunner CAPI events are ready, and you want Reddit to optimize toward mapped events like Sign Up, Lead, or Purchase.
- **Traffic** - useful for an early click-through test before event optimization.

![Reddit campaign details and objective](/images/reddit-ads/reddit-campaign-details-objective.png)

For most Linkrunner CAPI setups, select **Conversions**.

![Create a Reddit Conversions campaign](/images/reddit-ads/reddit-create-conversions-campaign.png)

Set the campaign budget, schedule, and bidding strategy. Keep the budget low while testing the first campaign.

### Step 4: Configure the ad group

In the ad group, configure the audience and delivery settings:

1. Add an ad group name.
2. Choose audience suggestions such as keywords, communities, custom audiences, and locations.
3. Choose placements. **Auto placements** is a good default for the first test.
4. Set the ad group budget and schedule.
5. In **Bidding & optimization**, select the conversion goal that matches the Reddit event you mapped in Linkrunner.
6. Choose the conversion optimization window, such as 7-day click and 1-day view, unless your team has a stricter attribution policy.

![Reddit ad group setup](/images/reddit-ads/reddit-ad-group-setup.png)

<Tip>

The conversion goal should match the event you want Reddit to optimize for. For example, if Linkrunner maps registration to Reddit **Sign Up**, choose that Sign Up conversion goal in Reddit when it is available.

</Tip>

### Step 5: Create the ad

On the ad setup screen, add the creative that Reddit users will see:

1. Enter the ad name.
2. Add the headline, media, body copy, and call to action.
3. In the destination URL field, paste the **Linkrunner campaign link** you created earlier.
4. Keep all URL parameters intact.
5. Preview the ad.

![Paste the Linkrunner campaign link in Reddit Ads Manager](/images/reddit-ads/reddit-paste-linkrunner-url.png)

<Warning>

Do not replace the Linkrunner campaign link with the App Store URL, Play Store URL, or your website URL. Reddit must send the click to Linkrunner first so Linkrunner can capture `rdt_cid`, redirect the user, attribute the install, and send Reddit CAPI postbacks.

</Warning>

### Step 6: Review and publish

Review the campaign, ad group, and ad before publishing.

1. Confirm the ad account owns the same Reddit Pixel configured in Linkrunner.
2. Confirm the Pixel and conversion goal match the Pixel configured in Linkrunner.
3. Confirm the destination URL is the Linkrunner campaign link.
4. Confirm the budget is intentionally low for the first test.
5. Publish the campaign when everything is correct.

<Tip>

If you create multiple Reddit ads in the same ad group, create a separate Linkrunner campaign link for each ad when you want ad-level reporting in Linkrunner.

</Tip>

## Website conversions

Linkrunner also sends conversions from your **website** to the Reddit Conversions API with `action_source` set to `WEBSITE`, matched to the ad click with the `rdt_cid` click ID the Web SDK captured when the visitor landed.

Capturing `rdt_cid` needs **Web SDK 0.1.24 or later**. Sites on the hosted `v1` script already have it; a pinned or self-hosted copy needs updating, or Reddit has no click ID to match and nothing is sent.

1. On this integration, switch to **Web** at the top and open the **Web Event Mapping** tab.
2. Mapping is only available once the account has credentials. If the tab asks for them, click **Add Reddit Pixel** and add your Reddit Pixel ID and Conversions API access token.

   ![The Web Event Mapping tab asking for Reddit CAPI credentials before events can be mapped](/images/reddit-ads/web-event-mapping.webp)

3. Click **Add Mapping**.
4. Under **Your Web Events**, pick your website event, such as `purchase`.
5. Under **Reddit Ads Event**, pick the closest match, such as **Purchase**, **Sign Up**, **Add to Cart** or **Lead**.
6. For purchases, turn on **Send Revenue** and pick the **Currency** your website sends.

For each mapped event Reddit receives the event name, the time, the click ID as `click_id`, the page when it is available, and the value and currency when **Send Revenue** is on.

- **Only visits from a Reddit ad click are sent.** A conversion without `rdt_cid` is recorded in Postback Logs and not sent.
- **Website mappings have no test send.** These rows carry no paper plane icon, unlike Meta and Google Ads, because a Reddit test builds an app-shaped postback. Confirm delivery from a real conversion in Postback Logs instead.
- Don't see your event in the list? Your website hasn't sent it yet. See [Track sign-ups and purchases on your website](/features/web-events-tracking).

## How attribution and CAPI work

When a Reddit user clicks your ad, Reddit appends `rdt_cid` to the destination URL. Linkrunner captures that click ID on the campaign link click and carries it through install attribution.

For attributed installs and mapped in-app events, Linkrunner sends a Reddit Conversions API event that includes:

- The Reddit click ID (`rdt_cid`)
- The mapped Reddit event name
- Event time
- Deduplication ID
- Hashed user identifiers when available
- Value, currency, item count, and other event metadata when available

This lets Reddit match the server-side conversion back to the ad click while Linkrunner continues to show attribution and campaign performance in your dashboard.

## Frequently Asked Questions

<AccordionGroup>

<Accordion title="Why are my Reddit campaigns not showing up on Linkrunner?">

Unlike Meta campaigns, Reddit campaigns do not appear automatically on the Linkrunner dashboard. They show up after users click the Linkrunner campaign links you set as destination URLs in your Reddit ads.

To fix this, confirm each Reddit ad uses a Linkrunner campaign link, the ad is active and receiving traffic, and your app is live with the Linkrunner SDK installed.

</Accordion>

<Accordion title="Why are my Reddit events not appearing in Reddit Events Manager?">

Confirm the Pixel ID and Conversion Access Token are from the same Reddit advertiser account. Then verify that the Reddit ad sends users to the Linkrunner campaign link and that the click URL preserves `rdt_cid`.

Reddit Events Manager may show Linkrunner events under **CAPI Direct**. Pixel source events appear only when you also install Reddit's browser Pixel on your website; Linkrunner's server-side postbacks do not require that browser Pixel source.

</Accordion>

<Accordion title="Do Reddit campaigns appear automatically like Meta campaigns?">

No. Reddit uses a web-to-app flow where the Linkrunner campaign link acts as the tracking mechanism. Campaigns appear on the dashboard when users click through these links.

</Accordion>

<Accordion title="What is rdt_cid and why is it important?">

`rdt_cid` is Reddit's click ID. Reddit appends it to the destination URL when a user clicks an ad, and Linkrunner captures it from the campaign link click for attribution and Reddit CAPI postbacks.

Keep the Linkrunner campaign link intact and do not remove URL parameters. Without `rdt_cid`, Linkrunner cannot match the install or event back to the Reddit ad click.

</Accordion>

<Accordion title="Can I use the same campaign link for multiple Reddit ads?">

You can, but it is not recommended when you want creative-level reporting. Create separate Linkrunner campaign links for each Reddit ad, creative, destination, or experiment you want to split in reporting. Update each Reddit ad destination URL with the correct Linkrunner campaign link.

You can quickly duplicate campaigns in Linkrunner to create multiple links for different ad creatives.

</Accordion>

<Accordion title="The ad click opens the wrong destination">

Check the Linkrunner campaign's store URLs, platform routing, and deferred deep link configuration. If you changed the campaign after publishing the Reddit ad, click the Reddit ad again to test the current redirect behavior.

</Accordion>

<Accordion title="Can I track revenue and purchase events from Reddit campaigns?">

Yes. Linkrunner can send mapped purchase and revenue events to Reddit when your app sends revenue events through the Linkrunner SDK and the event is mapped to Reddit's `PURCHASE` event.

For purchase or revenue events, enable **Send Revenue** in the Reddit event mapping and choose the currency that should be sent to Reddit.

</Accordion>

<Accordion title="How do I verify Linkrunner is sending events to Reddit?">

First check that installs and events reach Linkrunner: [audit your Android build](/testing/sdk-health), or run the [click → install → signup test](/testing/integration-testing#test-flow-click-→-install-→-signup) on iOS. Then use [Reddit's event verification workflow for test events](https://ads-api.reddit.com/docs/v3/capi-verify-events) to confirm events are reaching Reddit Events Manager.

</Accordion>

</AccordionGroup>

## Related setup

<CardGroup :cols="2">

<Card title="Deep Linking Setup" icon="link" href="/features/deep-linking-setup">

Configure Android App Links and iOS Universal Links.

</Card>

<Card title="Deferred Deep Linking" icon="route" href="/features/deferred-deep-linking">

Read deferred deep link data after first app open.

</Card>

</CardGroup>

**Need help?** Contact <support@linkrunner.io>
