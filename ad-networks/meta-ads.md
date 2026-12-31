---
title: "Meta Ads"
description: "Configure your Meta app integration settings to enable proper attribution tracking for your mobile app campaigns"
---

# Meta Ads

<p class="vp-lead">Configure your Meta app integration settings to enable proper attribution tracking for your mobile app campaigns</p>

## Overview

Connect Meta Ads to send installs, registrations, purchases, and custom app events from Linkrunner to Meta. Use this guide to connect your Meta app and ad account, configure Conversions API, and map the events Meta should receive.

To send sign-ups and purchases from your website, see [Send website conversions to Meta](/features/meta-web-conversions).

<iframe width="100%" height="468" src="https://www.youtube.com/embed/rBs69ubSCGk" title="Meta Ads Integration Tutorial" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

### What You'll Get

- **Automatic attribution tracking**: Track installs and conversions from your Meta ad campaigns
- **View-through attribution**: Attribute installs from users who viewed but didn't click your ads ([setup required](#6-enable-meta-view-through-attribution-android))
- **Event mapping**: Map your in-app events to Meta events for postback conversion tracking
- **Revenue tracking**: Share revenue data with Meta to optimize for value
- **Default events included**: App Install events and Sign up events are captured automatically

## Setup Process

Setting up Meta Ads integration involves configuring your Meta app credentials, mapping events, and setting up conversion tracking in Meta Events Manager.

<Note>

Running iOS App Promotion campaigns? Meta measures iOS installs via SKAdNetwork. After completing this guide, follow
the [Meta SKAN Setup](/features/meta-skan-setup) guide.

</Note>

## 1. Configure Meta App Integration

This process connects your app and Meta ad account with Linkrunner.

### Step 1: Get Your Meta App ID

<img src="/images/meta-app-id.png" alt="Meta App ID and Referrer Key" />

1. Open [Meta App Integration](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=integration) in Linkrunner. If you already connected your Meta ad account, Linkrunner looks for your Meta app, fills in the **App ID** when it matches your store listing, and links to the app's settings
2. If no app is shown, go to [Meta for Developers](https://developers.facebook.com/), choose your app and open **App settings** → **Basic**
3. Copy your **App ID**

### Step 2: Get Your Referrer Decryption Key

<img src="/images/referrer_key.png" alt="Meta App ID and Referrer Key" />

1. In the same page, **App settings** → **Basic**, scroll down to the **Android** section
2. If there is no Android section, click **Add platform**, choose **Android**, then **Google Play**. Enter your package name and class name, and save. The class name is your app's main activity, often your package name followed by `.MainActivity`. Your developer can confirm it
3. Copy the **Install Referrer Decryption Key**. It has 64 characters. The App Secret and the Key Hash are different values

<Note>

Android installs from Meta ads show as organic without this key. iOS apps do not need it.

</Note>

If someone else manages your Meta app, click **Copy steps for your developer** in Linkrunner and send them the message. It has the link to your app's settings, your package name, and where to paste the key.

### Step 3: Configure in Linkrunner Dashboard

1. Go to [Meta App Integration](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=integration)
2. Enter your **App ID** in the designated field
3. Enter your **Referrer Decryption Key**
4. Click **Save**

<img src="/images/meta/app-integration.png" alt="Meta App Integration tab in Linkrunner" />

### Step 4: Connect Meta Ad Account

Linkrunner connects through your Meta business portfolio. Do this step with a Meta account that has full control of the business portfolio that owns the ad account.

1. Go to [Ad Account Integration](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=ad_account)
2. Click **Add Meta Account**
3. Choose what AI apps may do with the account:
   - **Read only** (default): dashboards, reports, Ask AI, Claude and ChatGPT can read your ads. Nothing in Meta can be changed.
   - **Read and allow changes**: AI apps can also ask to edit, create or delete ads. Each change runs only after an admin or member approves it. Only project admins see this option.
4. Log in with Meta and connect your ad account. If you chose **Read and allow changes**, tick every ad account you want changed in Meta's window. The rest stay read only.

<img src="/images/meta/ad-account-integration.png" alt="Meta Ad Account Integration tab in Linkrunner" />

The **AI access** column shows **Can change** or **Read only** for each account. To allow changes later, a project admin clicks **Allow changes** next to the account. You need admin access to the ad account in Meta Business Manager. To choose which kinds of change AI apps can ask for, open **Ad account changes** in **Settings → MCP**. See [Changes in your Meta ad accounts](/features/mcp-changes#changes-in-your-meta-ad-accounts).

If Meta stops the login with **The following business assets were not granted the requested permissions**, see [Meta login fails](/ad-networks/meta-ads-discrepancies#q-meta-login-fails-business-assets-were-not-granted-the-requested-permissions) in the FAQ.

### Step 5: Configure CAPI

If your app's page in Meta Events Manager shows **Link to dataset**, [link a dataset to your app](#link-a-dataset-to-your-app) first.

1. Click **Configure Now** for the connected ad account
2. Under **Send events with**, keep **Your connected Meta login**. You do not need an access token
3. Under **Dataset**, check the dataset Linkrunner filled in. It is the one linked to your Meta app, marked **Linked to your app**. If none is filled in, choose one from the list
4. Click **Save**. Linkrunner first checks with Meta that your login can send to this dataset. No test event is sent

If your dataset is not in the list, click **Enter a Dataset ID instead** and paste its ID from Events Manager. An App ID is not a Dataset ID. If the save is refused, see [CAPI dataset errors](#capi-dataset-access-errors).

<img src="/images/meta/configure-capi-meta-login.png" alt="Conversions API window sending events with the connected Meta login, with the app's dataset selected" />

To use an access token instead, click **Use a token instead**. In Meta Events Manager, open the dataset that should receive your events, go to **Settings → Conversions API**, generate an access token, and paste it into **CAPI access token**. The dataset your token was created for is marked **Matches your token**. Accounts that already have a token keep using it.

After you save, the **Conversions API** column for the ad account shows **Waiting for first event**. It changes to **Sending** once Meta accepts your next conversion event. If it shows **Paused**, see [CAPI delivery paused](#capi-delivery-paused).

## 2. Set Up Event Mapping

Map your app events to Meta events so Linkrunner can send postback conversions.

<Note>

Linkrunner maps **MobileAppInstall** and **CompleteRegistration** by default. The app SDK's `signup` call triggers the registration postback for an eligible new user.

If registration ends when a user completes their profile, wait until then to call `signup`. If you already know their user ID after phone verification, use `setCustomerUserId` at that point to identify them without reporting a registration. See the [React Native example](/sdk/react-native#user-identification-required).

</Note>

1. Go to [Meta Ads Event Mapping](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=event_mapping)
2. Click **Add Mapping**
3. Select your event under **Your Events**
4. Select the matching **Meta Ads Event**
5. Turn on **Send Revenue** only for revenue events, then choose the **Currency**
6. Click **Save**
7. Click the paper plane **Send event to ad network** icon to fire a test event

<img src="/images/meta/event-mapping.png" alt="Meta Ads event mapping table in Linkrunner" />

<Note>

After Linkrunner fires an event, it can take up to 1 hour to appear in Meta Events Manager.

</Note>

<Tip>

If you cannot see **MobileAppInstall** or **CompleteRegistration** in Meta Events Manager, click the paper plane
**Send event to ad network** icon for that event.

</Tip>

### Send a mapping only when parameters match

Use **Only when** to send a mapping only for events with certain [event parameters](/features/event-parameters). For example, send `Subscribe_Gold` to Meta only for `purchase` events where `plan` is gold, without adding a `purchase_gold` event to your app.

1. On a mapping row, click the filter icon **Only when** next to **Your Events**.
2. Pick a parameter, then its value. The row under the mapping reads, for example, `Only when plan is gold`.
3. To add another condition, click **+ Filter**. Click the **and** between two conditions to switch it to **or**.
4. Click **Save condition**, or **Cancel** to discard the change. On a new mapping, the condition is saved with the mapping.

Every mapping whose condition matches is sent, and a mapping without a condition is sent for every event. With the two mappings below, a gold purchase sends both `Purchase` and `Subscribe_Gold` to Meta, and a silver purchase sends only `Purchase`.

| Your Events                          | Meta Ads Event   |
| ------------------------------------ | ---------------- |
| `purchase`                           | `Purchase`       |
| `purchase`, only when `plan is gold` | `Subscribe_Gold` |

- Conditions use the same filters as the Events Log, such as **is**, **contains**, and **is greater than**. See [value types and limits](/features/event-parameters#value-types-and-limits). **is not** also matches events that do not send the parameter.
- One event can have several mappings, one per condition. The same event with the same condition is refused as a duplicate.
- If two mappings of one event match and send the same Meta event, Meta receives it once. Two different events mapped to the same Meta event can still count one conversion twice.
- For SKAN, Linkrunner reads only mappings without a condition. Keep one for each event in your [SKAN schema](/features/meta-skan-setup).
- The paper plane test event does not check the condition. To test a condition, trigger the event in your app with and without the parameter, then check Meta Events Manager.
- Only the project's **Admin** and **Member** roles can add, change, or see conditions.

## 3. Configure Events in Meta Events Manager

Use Meta Events Manager to verify that Meta receives events from Linkrunner.

1. Go to [Meta Ads Dashboard](https://business.facebook.com/)
2. Open **Events Manager** → **Datasets**
3. Select your app's dataset. If your app has none yet, see [Link a dataset to your app](#link-a-dataset-to-your-app)
4. Go to **Settings** → **Conversions API** and confirm the dataset can receive Conversions API events
5. Open the **Events** tab to view events from Linkrunner
6. Create custom conversion events for the events you want to optimize campaigns on

<Note>

If events do not appear in Meta Events Manager after 1 hour, verify your App ID and Referrer Decryption Key are
correct.

</Note>

## 4. Create Your First Campaign

With the integration configured, launch an App Promotion campaign in Meta Ads Manager. No tracking links are needed. On Android, Linkrunner attributes each install through the Meta install referrer. On iOS, App promotion results come at campaign level through SKAdNetwork, and the installs show as organic at user level. See [How Android and iOS attribution differs](/ad-networks/meta-ads-discrepancies#q-how-android-and-ios-attribution-differs). Campaigns appear in Linkrunner automatically as installs come in.

<Note>

Your app must be registered in [Meta for Developers](https://developers.facebook.com/) with its store listing URL,
and linked to the ad account you run campaigns from. Running website campaigns that send users to your app through a
landing page? Follow [Meta Web to App](/ad-networks/meta-web-to-app) instead.

</Note>

### Step 1: Start a New Campaign

1. Open [Meta Ads Manager](https://business.facebook.com/adsmanager) and select the ad account you connected to Linkrunner
2. Click **+ Create**

![Meta Ads Manager Campaigns tab with the Create button highlighted](/images/meta/first-campaign/create-button.png)

3. Keep the buying type as **Auction**, select the **App promotion** objective, and click **Continue**

![Create new campaign dialog with the App promotion objective selected](/images/meta/first-campaign/objective-app-promotion.png)

4. Enter a campaign name and click **Next**

<Note>

Meta enables **Advantage+** by default, which automates audience and placements. You can switch to a manual setup
during configuration. Linkrunner attributes both the same way.

</Note>

### Step 2: Configure the Ad Set

1. Under **App promotion**, select your **Mobile app store** (**Google Play Store** or **App Store**) and search for your app under **App name**

![Ad set editor with the Mobile app store dropdown and App name field highlighted](/images/meta/first-campaign/ad-set-app-store.png)

2. Set your **Budget & schedule**. Keep the budget low for the first campaign.
3. Define your **Audience** (locations, age, interests)
4. Leave **Advantage+ placements** on unless you have a reason not to
5. Click **Next**

<Note>

If your app is not listed under **App name**, it is not registered with Meta or not linked to this ad account.

</Note>

### Step 3: Create the Ad

1. Choose the Facebook Page and Instagram account for the ad's **Identity**
2. Upload your creative and write the primary text and headline
3. In **Destination**, keep **Main destination** as **App**
4. To open a specific screen after install, add your link in **Deferred deep link**. See [Deferred Deep Linking](#5-deferred-deep-linking) below.

![Ad editor Destination section with the Deferred deep link field highlighted](/images/meta/first-campaign/ad-destination-deferred-deep-link.png)

5. Click **Publish**

### Step 4: Verify the Campaign in Linkrunner

Campaigns and spend sync automatically from your connected ad account. Attribution rows appear after the campaign receives its first install.

1. Open the [**Campaigns** section](https://dashboard.linkrunner.io/dashboard) in your Linkrunner dashboard
2. Click **All Channels** and select **Meta** to filter your campaigns
3. Open the campaign to view installs, events, and revenue attributed to it, broken down by ad set and ad creative

![Linkrunner Campaigns section with the channel filter open and Meta selected](/images/meta/first-campaign/linkrunner-campaigns-meta-filter.png)

<Note>

Campaign, ad set, and ad creative rows appear after they receive at least one install, not immediately at launch.
New campaigns can also take a few hours to exit Meta's review and start delivering.

</Note>

## 5. Deferred Deep Linking

Use deferred deep links when a Meta install should open a specific screen after first app open. Linkrunner returns the selected URL in the SDK `getAttributionData()` response.

<Note>

Campaign, ad set, and ad creative rows appear in Linkrunner after they receive at least one install.

</Note>

### Meta App Promotion Deep Links

For Meta App Promotion campaigns, add the destination in Meta Ads Manager at the ad level. Linkrunner reads the ad creative `app_link` from Meta and returns it from `getAttributionData()`.

1. Open the campaign in [Meta Ads Manager](https://business.facebook.com/adsmanager)
2. Edit the **Ad** inside your App Promotion ad set
3. In **Destination**, choose **App**
4. Add your Linkrunner or app-link URL in **Deferred deep link**
5. Leave **Custom store listing** empty unless you want Meta to send users to a specific store listing
6. Publish the ad

<img src="/images/meta/meta-app-promotion-destination.png" alt="Meta App Promotion Destination section with Deferred deep link and Custom store listing fields" />

The fresh Meta sync runs every 30 minutes for the last 2 days of active clicks and spend. When an active ad has an `app_link`, Linkrunner stores it on the matching ad creative. If you update or remove the app link in Meta, Linkrunner updates the auto-synced value on the next fresh sync that sees that ad.

<Note>

Meta app links can use a Linkrunner domain, another app-link domain, an MMP link, or a custom scheme. If Linkrunner imports the link from Meta, the domain does not need to be added in Linkrunner.

</Note>

<Info>

Linkrunner syncs **Deferred deep link**. It does not currently sync Meta's **Custom store listing** value. That field controls the store page Meta opens when the app is not installed and is separate from the deep link returned by `getAttributionData()`.

</Info>

<Warning>

Do not use a Play Store or App Store URL as the app link. Meta exposes store destinations separately, and Linkrunner only returns the app link.

</Warning>

### Priority Order

Linkrunner uses manual ad entity values before auto-synced Meta values:

1. **Manual Ad Creative Level**: Used first
2. **Manual Ad Set Level**: Used when the ad creative has no manual deep link
3. **Meta App Promotion App Link**: Used when Meta returns an ad creative `app_link`
4. **Campaign Level**: Used as the fallback

### Campaign-Level Deep Links

Use this when every ad in the campaign should open the same destination.

1. Navigate to the **Campaigns** section in your [Linkrunner Dashboard](https://dashboard.linkrunner.io)
2. Find your Meta campaign in the list
3. Click the **Edit** button on the campaign row
4. In the campaign settings, locate the **Deferred Deep Link** field
5. Enter your deep link URL, such as `https://myapp.com/product/12345`
6. Click **Save** to apply the changes

### Ad Set-Level Deep Links

Use this when an ad set should open a different destination from the campaign default. Manual ad set links use your Linkrunner project domain and override auto-synced Meta app links.

1. Navigate to the **Campaigns** section in your [Linkrunner Dashboard](https://dashboard.linkrunner.io)
2. Find your Meta campaign in the list
3. Click on the **ad set name** to open the ad set details
4. In the ad set configuration, locate the **Deferred Deep Link** field
5. Enter your deep link URL, such as `https://myapp.com/category/electronics`
6. Click **Update** to apply the changes

<img src="/images/meta/ad-set-deeplink-modal.png" alt="Edit ad set deep link modal" />

If no ad set deep link is set, Linkrunner uses the campaign deep link.

### Ad Creative-Level Deep Links

Use this when one ad should open a specific product, offer, or screen. Manual ad creative links use your Linkrunner project domain and override auto-synced Meta app links.

1. Navigate to the **Campaigns** section in your [Linkrunner Dashboard](https://dashboard.linkrunner.io)
2. Find your Meta campaign in the list
3. Click on the **ad creative name** (or ad name) to open the ad creative details
4. In the ad creative configuration, locate the **Deferred Deep Link** field
5. Enter your deep link URL, such as `https://myapp.com/product/12345?promo=summer`
6. Click **Update** to apply the changes

<img src="/images/meta/ad-creative-deeplink-modal.png" alt="Edit ad creative deep link modal" />

If no ad creative deep link is set, Linkrunner checks the ad set, then the campaign.

## 6. Enable Meta View-Through Attribution (Android)

By default, Linkrunner attributes installs from Meta ads using click-based attribution. To also attribute installs from users who **viewed** your ad but didn't click on it (view-through conversions), you need to enable Meta Install Referrer support.

Meta Install Referrer allows Linkrunner to receive ad campaign metadata directly from the Facebook or Instagram app installed on the user's device. This enables view-through conversion tracking, giving you a more complete picture of your Meta campaign performance.

### How It Works

1. A user views your Meta ad but doesn't click on it
2. The user later installs your app organically
3. The Linkrunner SDK retrieves campaign metadata stored by the Facebook/Instagram app on the device
4. Linkrunner attributes the install back to the original Meta ad view

### Setup

To enable this, you need to make your Facebook App ID available to the Linkrunner SDK in your Android app's `AndroidManifest.xml`.

<Tabs>

<Tab title="Without Facebook SDK">

Add the following to your `AndroidManifest.xml`:

```xml
<meta-data android:name="com.linkrunner.FacebookApplicationId" android:value="@string/facebook_application_id" />
```

And add your App ID to `strings.xml`:

```xml
<string name="facebook_application_id" translatable="false">YOUR_FACEBOOK_APP_ID</string>
```

</Tab>

<Tab title="With Facebook SDK">

If you already have the Facebook SDK integrated, the Linkrunner SDK will automatically read the Facebook App ID from the existing `meta-data` tag. No additional configuration is needed.

</Tab>

</Tabs>

### Requirements

- **Android SDK** version 3.5.2 or higher
- **Flutter SDK** version 3.6.2 or higher
- **React Native SDK** version 2.6.2 or higher
- Users must have **Facebook app** version 428.x.x+ or **Instagram app** version 296.x.x+ installed on their device

<Note>

View-through attribution requires the Facebook or Instagram app to be installed on the user's device. If neither app is present, only click-based attribution will be available.

</Note>

For more details, see the [Meta Install Referrer](/features/meta-install-referrer) documentation.

Test the complete preview, install, and first attribution response with [Meta Android attribution testing](/testing/meta-android-attribution-testing).

## 7. Send the Meta Anonymous ID (apps with the Meta SDK)

If your app also has the Meta (Facebook) SDK, Meta credits far fewer of the in-app events Linkrunner sends it, because Meta matches those events against the anonymous ID its own SDK created on the device and Linkrunner had no way to send it.

From the SDK versions below, Linkrunner reads that ID automatically and sends it with your events, and the backend passes it to Meta as `anon_id`. There is no code to write and no new dependency: apps without the Meta SDK are unaffected.

| SDK | Version |
| -- | -- |
| [Android](/sdk/android#meta-anonymous-id) | 5.2.0 |
| [iOS](/sdk/ios#meta-anonymous-id) | 5.2.0 |
| [React Native](/sdk/react-native#meta-anonymous-id) | 4.2.0 |
| [Expo](/sdk/expo#meta-anonymous-id) | 4.2.0 |
| [Flutter](/sdk/flutter#meta-anonymous-id) | 5.2.0 |
| [Capacitor](/sdk/capacitor#meta-anonymous-id) | 3.2.0 |
| [Cordova](/sdk/cordova#meta-anonymous-id) | 2.2.0 |
| [Unity](/sdk/unity#meta-anonymous-id) | 3.1.0 |

<Note>

Finish the setup by removing your own Meta `logEvent` calls for the events you already send through Linkrunner, so each event reaches Meta from one source instead of two.

</Note>

Your SDK page also covers how to turn the collection off, and what the ID is for a privacy review.

## FAQ and Discrepancies

For answers to common questions and an explanation of why numbers in Meta Ads Manager may not exactly match Linkrunner, see [Meta Ads FAQ and Discrepancies](/ad-networks/meta-ads-discrepancies).

## Troubleshooting

### Link a dataset to your app

Linkrunner sends your events to a dataset linked to your Meta app. If the app's page in Events Manager shows **Link to dataset**, create one:

1. In [Events Manager](https://business.facebook.com/events_manager2), open the account menu at the top left and choose the **business portfolio** that owns your app, not an ad account. The page URL should show `business_id=`, not `act=`
2. Under **Datasets**, open your app and click **Link to dataset**
3. Choose **Create new** to make a dataset for the app, or **Create from a pixel ID** to reuse a website pixel, then follow Meta's steps
4. Copy the new **Dataset ID** and continue with [Configure CAPI](#step-5-configure-capi)

If **Create new** is greyed out, or **Create from a pixel ID** shows **No results found**, you are usually still in the ad account view, which only lists that ad account's datasets. Switch to the business portfolio as in step 1. If it is still greyed out, check in [Business Settings](https://business.facebook.com/settings):

- **Accounts → Apps** lists your app. If not, add it with its App ID. If another business (for example your developer or agency) owns the app, create the dataset from that business
- You have **full control** of the business portfolio. With partial access you may not be able to create a dataset

### CAPI dataset access errors

If the modal refuses the configuration, nothing was saved.

- **This is your Meta App ID:** the Dataset ID you chose or saved is your app's ID, not a dataset. Click the suggested dataset, or choose the dataset that should receive your events. You do not need a new token.
- **Your Meta login can't send events to this dataset:** choose a dataset your login can access, or paste an access token generated from this dataset in Events Manager.
- **Your Meta login has expired:** click **Reconnect** in the ad account's **Auth Status** column, then configure CAPI again.
- **This token belongs to another dataset:** your token was created for a different dataset in your ad accounts than the one you chose or entered. Use the suggested dataset, or generate a token from the dataset you want in Events Manager.
- **Meta rejected this token or it has expired:** generate a new token for the same dataset in Events Manager under **Settings → Conversions API**, then replace it in Linkrunner.
- **Meta unavailable, rate limited, or unexpected response:** your saved configuration is unchanged. Wait and retry.
- **Save could not be confirmed:** click **Reload configuration** and review the saved values before retrying.
- **Configuration changed during the check:** reopen the configuration and try again.

Two notes can appear without blocking the save:

- **Your token was created for a different dataset:** Meta lists another of your datasets for this token. You can save, but Meta may reject events sent to this dataset. Pick the suggested dataset unless you are sure.
- **Meta doesn't say which dataset this token belongs to:** some tokens do not report their dataset. You can save, and the setup is confirmed when Meta accepts the first live event.

If your datasets do not load, your Meta login may not have access to them. Enter the Dataset ID from Events Manager instead, or reconnect the ad account with a login that can see the dataset. If the form says it couldn't list every dataset, one of your ad accounts did not answer; enter the ID if yours is not shown.

**Conversions API is set up** means your Meta login can send to the dataset, or your token matches it. Delivery is confirmed only when Meta accepts a live event, so continue with [event mapping](#2-set-up-event-mapping) and check **Test Events** or **Overview** in Meta Events Manager.

If the error persists, contact <support@linkrunner.io> with the dataset ID, ad account ID, exact error, and a screenshot with the token masked. Never send access tokens, app secrets, or referrer decryption keys in WhatsApp, email, or screenshots.

### CAPI delivery paused

If Meta rejects the events we send to a dataset because of its access token or the dataset itself, Linkrunner stops sending to that dataset and marks it **Paused**. Other datasets, ad accounts and ad networks keep sending as usual.

In [Meta Ads → Ad Account Integration](https://dashboard.linkrunner.io/dashboard/integrations/meta-ads?tab=ad_account), an alert above your ad accounts shows which dataset is paused, why, and since when. The **Conversions API** column shows the status of every ad account.

<img src="/images/meta/capi-delivery-status.png" alt="Meta ad accounts table with a paused-dataset alert and Conversions API statuses: Sending, Paused, Waiting for first event, Turned off and Retrying" />

To fix a paused dataset:

1. Read the reason in the alert:
   - **Meta says the access token is invalid or has expired:** generate a new token in Meta Events Manager under **Settings → Conversions API** for the same dataset.
   - **Meta can't find this dataset, or the token no longer has access to it:** check that the dataset still exists in Events Manager and that the token was generated from it. If the dataset moved to another business, generate a token from the dataset you now use.
2. Click **Update token** in the alert, paste the token, choose the dataset and click **Save**. Project admins and members see this button.
3. The status changes to **Waiting for first event**, then to **Sending** when Meta accepts your next conversion event.

If the ad account sends events with your connected Meta login, click **Reconnect** in the **Auth Status** column and sign in with a Meta account that can access the dataset. If it uses an access token, reconnecting does not help. Only a new token or dataset does.

<Warning>

Events are not sent to Meta while a dataset is paused, and they are not resent after it is fixed. Fix a paused dataset as soon as you see it.

</Warning>

Other statuses:

- **Retrying:** 30 minutes after a pause, Linkrunner starts sending your conversion events again. If Meta accepts one, the dataset goes back to **Sending**. If Meta rejects them for the same reason, it is paused again and retried 30 minutes later.
- **Turned off:** Linkrunner support turned off delivery to this dataset. Email <support@linkrunner.io> to turn it back on.

Click **View history** in the alert, or **Delivery history** in the ad account's ⋮ menu, to see every status change with the date and reason.

<img src="/images/meta/capi-delivery-paused-history.png" alt="Delivery history of a paused dataset, showing when it started sending and when it was paused" />

### Events Not Showing Up in Meta

- Verify your Referrer Decryption Key is correct
- Check that your dataset is configured to receive Conversions API events
- Wait up to 1 hour for events to appear in Meta Events Manager
- Test your event mappings using the paper plane **Send event to ad network** icon in Linkrunner

### Campaigns Not Appearing in Dashboard

Campaigns will only appear in the Linkrunner dashboard after the first install comes through that campaign, not immediately when the campaign is launched.

**Before troubleshooting, verify:**

- **App is live with Linkrunner SDK**: Ensure your app is deployed with the Linkrunner SDK integrated and has 100% rollout to users
- **Meta decryption key is configured**: Verify the [Install Referrer Decryption Key](#step-2-get-your-referrer-decryption-key) is correctly added in your Linkrunner dashboard settings
- **Campaigns are running**: Confirm your Meta ad campaigns are active and serving impressions
- **First install received**: Campaigns appear only after the first user installs your app via that campaign

<Warning>

Campaigns do not appear immediately after launch. You must wait for at least one install to come through the
campaign before it will show up in your dashboard.

</Warning>

### Revenue Data Not Tracking

- Confirm "Send Revenue" is enabled in your event mapping
- Verify the correct currency is selected
- Ensure your app is sending revenue values with events

---

**Need help?** Contact <support@linkrunner.io>.
