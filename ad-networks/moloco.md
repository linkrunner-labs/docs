---
title: "Moloco"
description: "Attribute Moloco app installs with Linkrunner, by channel, campaign, ad group and creative"
---

# Moloco

<p class="vp-lead">Attribute Moloco app installs with Linkrunner, by channel, campaign, ad group and creative</p>

## Overview

There are two ways Linkrunner credits an install to Moloco:

| Your Moloco ads open              | What you see in Linkrunner                                             | Setup                                                     |
| --------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------- |
| A Linkrunner campaign link        | Clicks and installs by campaign, plus the ad group and creative (Android and iOS) | [Create a campaign link](#1-create-a-moloco-campaign-link) |
| The Play Store directly           | Installs under one **Moloco** campaign (Android only)                  | None, if your store link carries a [Moloco referrer](#ads-that-open-the-play-store-directly) |

Use a Linkrunner campaign link when you can. It is the only way to see clicks, iOS installs and campaign names.

<Warning>

Linkrunner does not send installs or in-app events back to Moloco yet, does not import Moloco spend, and does not attribute Moloco views. If your Moloco campaigns optimize for installs or in-app events, keep the setup that sends Moloco those events today.

</Warning>

## What you need

- The Linkrunner SDK installed in your app
- Your Play Store or App Store URL configured in Linkrunner
- Access to your Moloco Ads account
- Your Moloco account manager's confirmation that your ad account accepts a Linkrunner tracking link. Moloco checks tracking links when you register them.

## 1. Create a Moloco campaign link

1. Go to **All Campaigns** in Linkrunner and click **Create Link**.
2. Enter a campaign name.
3. Under **Ad Channel**, select **Moloco**.
4. Click **Create Campaign**.

Copy the full campaign link. It already carries the Moloco macros:

```text
https://app.example.com/?c=AbCdEf&ad={{creative.title}}&tid={{mtid}}&gaid={{device.gaid}}&idfa={{device.idfa}}&ad_id={{creative.cr_id}}&adset={{adgroup.title}}&site_id={{publisher.bundle}}&adset_id={{adgroup.id}}&partner_campaign_id={{campaign.id}}
```

<Note>

Create one Linkrunner campaign for each Moloco campaign you want reported separately.

</Note>

## 2. Add the link in Moloco

Register the link as the click-through tracking link for your app in Moloco, then select it in your campaign. Paste it unchanged. Moloco replaces each `{{...}}` macro when someone clicks the ad.

## 3. Check that it works

Open **All Campaigns** and filter by **Moloco**. Clicks show on the campaign first, then installs as people open the app.

To test on your own device before launch:

1. Uninstall your app from a test device.
2. Open your campaign link on that device with test values in place of the macros, for example `tid=test-1&adset_id=test-group`.
3. Install the app from the store and open it.
4. Check that the campaign in Linkrunner shows one more install.

## Link parameters

You can use Linkrunner's parameter names or AppsFlyer's. If a link has both, Linkrunner's name is used.

| Linkrunner            | AppsFlyer     | Moloco macro           | What it is                                                      |
| --------------------- | ------------- | ---------------------- | --------------------------------------------------------------- |
| `tid`                 | `clickid`     | `{{mtid}}`             | Moloco's click ID                                               |
| `partner_campaign_id` | `af_c_id`     | `{{campaign.id}}`      | Moloco campaign ID                                              |
| `adset`               | `af_adset`    | `{{adgroup.title}}`    | Ad group name                                                   |
| `adset_id`            | `af_adset_id` | `{{adgroup.id}}`       | Ad group ID                                                     |
| `ad`                  | `af_ad`       | `{{creative.title}}`   | Creative name                                                   |
| `ad_id`               | `af_ad_id`    | `{{creative.cr_id}}`   | Creative ID                                                     |
| `site_id`             | `af_siteid`   | `{{publisher.bundle}}` | App that showed the ad                                          |
| `gaid`                |               | `{{device.gaid}}`      | Android advertising ID, used to match the install               |
| `idfa`                |               | `{{device.idfa}}`      | iOS advertising ID, used to match the install                   |

The ad group and creative are saved on each install as the ad set and ad. You get them in [Data Export](https://dashboard.linkrunner.io/dashboard/settings/data-export) as **Ad set ID**, **Ad set name**, **Ad ID** and **Ad name**. The remaining values stay on the click link, which is the **Click link** field in the same export.

A value Moloco did not replace, such as `{{adgroup.id}}`, is ignored.

### Move from an AppsFlyer link

Start from the link Linkrunner creates, not from your AppsFlyer link:

- `c` is your Linkrunner campaign code. AppsFlyer uses `c` for the campaign name, so an AppsFlyer value in `c` does not match any campaign.
- `pid` and `af_click_lookback` are not needed.

## Ads that open the Play Store directly

Some Moloco setups send people to the Play Store without a tracking link. Linkrunner then reads the referrer that Google Play passes to your app, and credits the install to Moloco when the referrer has one of these forms:

| Play Store `referrer`                                         | Where the install shows                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------- |
| `moloco_<click id>`                                           | A campaign named **Moloco**                                   |
| `utm_source=moloco`                                           | A campaign named **Moloco**                                   |
| `pid=moloco_int&af_c_id=<campaign id>&c=<campaign name>`      | One campaign for each Moloco campaign ID, with that name      |

An install is credited when the person installs within 7 days of tapping the ad. Linkrunner creates these campaigns on the first install. You can also add `af_adset`, `af_adset_id`, `af_ad` and `af_ad_id` to any of these forms.

- This works on Android only. The App Store does not pass a referrer.
- There are no clicks to show, because the ad never reached Linkrunner.
- Installs from before Linkrunner supported Moloco stay organic.

## Frequently asked questions

<AccordionGroup>

<Accordion title="Why do my Moloco installs show as organic?">

The ad opens the store without a Linkrunner link, and without a Moloco referrer. Use a Linkrunner campaign link in Moloco. On iOS, a Linkrunner link is the only option.

</Accordion>

<Accordion title="Why is every install under one campaign named Moloco?">

Your ads open the Play Store directly and the referrer has no campaign ID. Use a Linkrunner campaign link for each Moloco campaign.

</Accordion>

<Accordion title="Why are clicks missing for my Moloco campaign?">

Clicks are recorded only when the ad opens a Linkrunner link. Installs credited from the Play Store referrer have no click.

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

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
