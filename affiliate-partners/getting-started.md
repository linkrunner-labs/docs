---
title: "Getting Started as an Affiliate Partner"
description: "What you get as an affiliate partner on Linkrunner, and what to set up, in order."
---

# Getting Started as an Affiliate Partner

<p class="vp-lead">What you get as an affiliate partner on Linkrunner, and what to set up, in order.</p>

<video src="https://media.assets.linkrunner.io/linkrunner-affiliate-partners-guide.mp4" poster="https://media.assets.linkrunner.io/linkrunner-affiliate-partners-guide-thumbnail.jpg" controls preload="metadata" playsinline style="width: 100%; border-radius: 8px"></video>

Linkrunner is the Mobile Measurement Partner (MMP) for the apps you run traffic to. It records your clicks, credits installs and in-app events to them, and sends you a postback for each conversion.

## What Linkrunner offers you

| Feature                                     | What it does                                                                                                                    | Guide                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Affiliate dashboard**                     | Your own workspace for every advertiser connected to you: campaigns, postback URLs, event mappings and logs.                    | [Create an account](/affiliate-partners/create-account)                    |
| **Tracking links**                          | Campaign links generated with your click ID and passthrough parameters already in the template.                                 | [Create a campaign link](/affiliate-partners/create-campaign-link)         |
| **Server-to-server clicks**                 | Report clicks from your server for placements that send users straight to the store, such as OEM app-store icons. | [S2S clicks](/affiliate-partners/s2s-clicks), [OEM integration](/affiliate-partners/oem-integration) |
| **Server-to-server impressions** (optional) | Report ad impressions so installs from users who saw your ad, but didn't tap it, can be credited to you (view-through).         | [S2S impressions](/affiliate-partners/s2s-impressions)                     |
| **Postbacks**                               | A postback for every install, signup and mapped in-app event credited to you, carrying your click ID and the macros you choose. | [Postbacks and macros](/affiliate-partners/postbacks)                      |
| **Event mapping**                           | Choose which in-app events reach you, rename them to your goal names, and include revenue.                                      | [Event mapping](/affiliate-partners/event-mapping)                         |
| **Postback logs**                           | See every postback Linkrunner sent you and what your endpoint answered.                                                         | [Postback logs](/affiliate-partners/postback-logs)                         |
| **Rejection postbacks**                     | Get told when an advertiser's Fraud Control rejects a conversion, with the reason.                                              | [Rejected conversions](/affiliate-partners/postbacks#rejected-conversions) |
| **Web campaigns**                           | Links to an advertiser's website, with a postback for each mapped sign-up or purchase they bring.                               | [Web Campaigns](/affiliate-partners/web-campaigns)                         |

## What you need to do

<Steps>

<Step title="Create your affiliate account">

Sign up, add your network details and postback URLs, and submit your workspace. Linkrunner emails you once it's approved. See [Create an affiliate account](/affiliate-partners/create-account).

</Step>

<Step title="Get connected to an advertiser">

The advertiser connects your workspace to their app. Their project then appears in your dashboard's project selector. If you're approved but see no project, contact [Linkrunner support](mailto:support@linkrunner.io).

</Step>

<Step title="Create a campaign link">

In the advertiser's project, open **All Campaigns → Create Link** and copy the generated template. Don't build the URL by hand. See [Create a campaign link](/affiliate-partners/create-campaign-link).

If the advertiser connected you for Web campaigns, create web links in **Web Campaigns** too. See [Web Campaigns for affiliate partners](/affiliate-partners/web-campaigns).

</Step>

<Step title="Add the link to your platform">

Your platform must replace every macro, such as `{click_id}`, before the click reaches Linkrunner, and send a unique `tid` on every click. See [Tracking links](/affiliate-partners/tracking-links).

If your placement sends users straight to the store without opening a browser, report the click from your server instead. See [S2S clicks](/affiliate-partners/s2s-clicks).

If your server calls the tracking link instead of the user's browser, pass the user's `ip` and `ua` on it. See [Calling the link from your server](/affiliate-partners/tracking-links#calling-the-link-from-your-server).

Optional: to get credit for users who see your ad but don't tap it, also report impressions. See [S2S impressions](/affiliate-partners/s2s-impressions).

Every S2S click and impression must carry your partner token. Generate it once in [**Settings → S2S Credentials**](https://dashboard.linkrunner.io/affiliate/settings?tab=s2s); it works for every app you're connected to. See [Authenticate your requests](/affiliate-partners/s2s-clicks#authenticate-your-requests).

</Step>

<Step title="Set up your postbacks">

Installs are sent automatically, and signups once a signup postback is set up. In-app events are sent only after they are mapped, so map the ones you want in [Event mapping](/affiliate-partners/event-mapping). Website conversions are sent only for mapped [web events](/affiliate-partners/event-mapping#web-events).

If your endpoint filters incoming traffic, [allowlist Linkrunner's postback IPs](/affiliate-partners/postbacks#allowlist-linkrunner-postback-ips).

</Step>

<Step title="Test, then go live">

Send a test click from a device, then install and open the app on it. In [Postback logs](/affiliate-partners/postback-logs), confirm the install postback reached your endpoint with your click ID.

For a web link, open it in a browser and sign up or buy on the advertiser's website, then check the **Web** side of Postback Logs.

</Step>

</Steps>

For how a click becomes a postback, see [How attribution works](/affiliate-partners/overview).

## Track your setup in the dashboard

**Get Started** in your affiliate dashboard lists these steps with what is done, what is next and what you are waiting on, and the progress for each advertiser connected to you. Steps tick themselves off as Linkrunner sees your links, mappings and postbacks.

You can click **Mark as done** on a step you have finished in a way the dashboard can't see. A step you mark counts toward your progress, but the page says **Setup complete** only once Linkrunner sees each required step done on its own. **Postback URLs added** can't be marked by hand: it is done once your postback URLs are saved.

## Common questions

<AccordionGroup>

<Accordion title="Which conversions do I get by default?" icon="list-check">

Installs. Signups arrive once a signup postback is set up for you. In-app events arrive only after they are mapped, by you or by the advertiser. See [Event mapping](/affiliate-partners/event-mapping).

</Accordion>

<Accordion title="How do I match a postback to my click?" icon="link">

Linkrunner returns the `tid` you sent on the click in the `{click_id}` and `{tid}` macros. See [Postbacks and macros](/affiliate-partners/postbacks).

</Accordion>

<Accordion title="Can I reuse my AppsFlyer templates?" icon="arrows-rotate">

For server-to-server clicks, yes. The S2S click API accepts the AppsFlyer parameter names. You change the host and `c`, and add your partner token. See [Coming from AppsFlyer](/affiliate-partners/s2s-clicks#coming-from-appsflyer).

If your AppsFlyer template calls the attribution link with `af_ip`, `af_ua` and `redirect=false`, the Linkrunner tracking link accepts those names too, once the advertiser turns on S2S clicks for you. See [Calling the link from your server](/affiliate-partners/tracking-links#calling-the-link-from-your-server).

</Accordion>

<Accordion title="Do I need to integrate an SDK?" icon="mobile">

No. The advertiser's app already runs the Linkrunner SDK. You send clicks and receive postbacks.

</Accordion>

</AccordionGroup>

**Need help?** Contact <support@linkrunner.io>
