---
title: "Build a remarketing audience"
description: "Choose which past users see your remarketing ads by building an audience on Meta or Google."
---

# Build a remarketing audience

<p class="vp-lead">Choose which past users see your remarketing ads by building an audience on Meta or Google.</p>

Before running [remarketing campaigns](/features/remarketing), you need to create audience segments on your ad platform. An audience segment is a group of users the ad platform can target, and it defines who sees your remarketing ads. There are three ways to create one:

| Method | When to use it |
| --- | --- |
| [Sync a cohort from Linkrunner](#sync-a-cohort) | You want a Google or Meta audience to stay in step with a Linkrunner cohort, so people who stop matching drop out. |
| [Upload a customer list](#upload-a-customer-list) | You want to upload a list of customers directly to the ad platform, for example a segment you built in Linkrunner. |
| [Create an audience from tracked events](#create-an-audience-from-tracked-events) | You want to build an audience from events already being sent to the ad platform, such as `Purchase` or `AddToCart`. |

## Sync a cohort from Linkrunner {#sync-a-cohort}

Map a cohort to an audience once. Each sync recalculates the cohort. On Meta it replaces the
audience, so people who stop matching drop out. On Google it adds to the audience, and people
drop out when their membership ends.

### Before you start {#sync-before-you-start}

<Steps>

<Step title="Connect the ad account">

Connect Google Ads or Meta from **Integrations**.

Google Ads also needs the Data Manager permission, which Linkrunner asks for only when you
set up a sync. If the account was connected earlier, the destination shows **Permission needed**.
Select **Reconnect with Data Manager access** and approve the permission in the Google window.

Meta needs permission to change the ad account, because a sync writes to your audience. A
normal Meta connection is read only. If you add a destination, or run a sync, on an ad account
without that permission, Linkrunner refuses. The form shows a box that says Linkrunner can read
the ad account but not change it, and the destination shows **Change access needed**.

A project admin fixes it with **Reconnect Meta with change access**. Other members see "Ask a
project admin to reconnect Meta with change access." The button opens a dialog titled **Allow AI
apps to make changes in Meta**. The dialog is worded for AI apps because the reconnect is the same
**Allow changes** reconnect that **Integrations → Meta Ads** offers, and it records your
consent for AI apps to ask for changes to your Meta ads. Nothing runs until a person approves it.
Select **Continue to Meta** and tick the ad account in Meta's window. An account you leave
unticked stays read only. You need admin access to the ad account in Meta Business Manager.
When Meta reports back, a message says **Meta reconnected**, and you run the sync again.

You can also click **Allow changes** next to the account in the **AI access** column in
**Integrations → Meta Ads**. The account then shows **Can change**. See
[Connect Meta Ad Account](/ad-networks/meta-ads#step-4-connect-meta-ad-account).

</Step>
<Step title="Create the audience">

Linkrunner writes into an audience you already own. It does not create one for you.

In Google Ads, create a **Customer list** in **Audience manager** and leave it empty. Choose
its upload key type when you create it: **Contact info** or **Mobile device ID**. A list takes
one kind of member, so pick the one that matches the identifiers in your cohort. See
[Match rate](#sync-match-rate).
In Meta, create a **Custom Audience** with **Customer list** as the source.

Use one Meta audience for each cohort. A sync replaces the whole Meta audience, so a second
cohort on the same audience would erase the first, and Linkrunner refuses to add it. Several
cohorts can share one Google list, because Google only adds people.

<Warning>

On Google this must be a **Customer list** that takes **Contact info** or **Mobile device ID**.
Audiences that Google builds from rules (for example "All converters") cannot receive
uploads, and neither can a Customer list that takes customer IDs. Linkrunner refuses to add
either as a destination and tells you to pick a Customer list that takes **Contact info** or
**Mobile device ID**, and a sync pointed at one fails.

</Warning>

</Step>

</Steps>

### Set up the sync {#sync-set-up}

<Steps>

<Step title="Open the cohort">

Go to **Users → Cohorts** and click the cohort.

<img src="/images/audience_sync/cohorts-tab.png" alt="Cohorts tab listing each cohort with its member count" />

</Step>
<Step title="Add a destination">

Scroll to **Ad network sync**, choose the ad network and ad account, then paste the
audience ID.

In Google Ads, go to **Tools → Shared library → Audience manager**, open the segment,
and read **List ID** on its detail page. It also appears in the URL as `userListId`.
In Meta, the **Custom Audience ID** is in the ID column in **Ads Manager → Audiences**.

The ad account and the audience must match. Linkrunner refuses an audience that belongs to a
different ad account than the one you picked.

<img src="/images/audience_sync/google-list-id.png" alt="List ID shown on a segment detail page in Google Ads Audience manager" />

<Note>

The segment above is rule based. It is shown only because **List ID** appears in the
same place on every segment. The ID you paste must belong to a Customer list.

</Note>

Set **Default Country** if your phone numbers are stored without a country code. See
[Match rate](#sync-match-rate). Use a two-letter country code such as `IN` or `GB`. Linkrunner
refuses codes it does not support, and `UK` is not one: use `GB` for the United Kingdom.

When you add a Google destination, a note headed **Good to know about this audience** says
which kind of member the list takes and that members with only the other kind are not sent.

</Step>
<Step title="Run a sync">

Click **Sync now**. The sync starts and the click answers at once with **Sync started**, so
the chip on the destination changes to **Syncing...** and the panel refreshes on its own. When
the sync finishes, the chip shows the result and the lines beneath it explain anyone who was
left out. If a sync is already running for that destination, **Sync now** says so and does not
start another. **Sync now** is off while a destination is **Paused**. Resume it first.

Linkrunner runs one audience sync at a time on each server. If another sync is running, **Sync now** shows **Another sync is running**. Wait a few
minutes and try again. If Linkrunner is restarting, it shows **Linkrunner is restarting**. Try
again in a minute.

<img src="/images/audience_sync/ad-network-sync.png" alt="Ad network sync panel showing a Google Ads destination, its status and the add destination form" />

</Step>

</Steps>

### Status {#sync-status}

| Chip                     | Meaning                                                        |
| ------------------------ | -------------------------------------------------------------- |
| **Never synced**         | Mapped, but nothing has been sent yet                           |
| **Syncing...**           | A sync is running                                               |
| **Up to date**           | The last sync succeeded. Underneath you see either how many members were uploaded or that the cohort was unchanged, so nothing was sent again |
| **Last sync failed**     | The sync failed or was stopped. The reason is shown underneath. See [Troubleshooting](#sync-troubleshooting) |
| **Paused**               | Syncing is off until you resume it                              |
| **Permission needed**    | Google Ads has not granted the Data Manager permission. Select **Reconnect with Data Manager access**, then sync again |
| **Reconnect ad account** | The ad account authorisation expired. Reconnect it from the destination (**Reconnect Google Ads** or **Reconnect Meta**) |
| **Change access needed** | Meta can read the ad account but not change it. Select **Reconnect Meta with change access** |
| **Account disconnected** | The ad account was disconnected or replaced by a reconnect. See [Pausing and removing](#sync-pausing-and-removing) |

**Members uploaded** is the number of members Linkrunner sent, minus the ones the ad platform
reported as rejected. For Google that is the rejected records Google reports when Linkrunner
checks the upload requests. For Meta it is the entries Meta refused as invalid, and the line
under the destination says how many. It is not the number of people the platform matched, so
check the audience size in Google Ads or Meta Ads Manager for that. If Meta refuses more than
half of what it received, the next sync uploads again instead of skipping.

On Meta, an unchanged cohort is skipped only after Linkrunner asks Meta about the audience. If
the audience was deleted, or emptied by hand in Ads Manager, the next sync uploads the whole
cohort again.

### How long it takes to reflect {#sync-how-long}

The sync finishes in seconds. The wait is on the ad platform.

<Tabs>

<Tab title="Google Ads">

Google accepts the upload straight away but applies it in the background. Allow up to
48 hours for membership to appear.

Google also hides audiences that are too small. A list needs roughly 100 matched members
before it can be used for Display, and around 1,000 for Search and YouTube. Below that it
shows a size of 0 even though the upload succeeded, which is the most common reason a
working sync looks like it did nothing.

<Warning>

Set the membership duration deliberately. People leave a Google audience by expiring,
not by being deleted. Each sync refreshes everyone who still matches, so anyone who
stops matching drops out when their membership ends. Left at the 540 day maximum,
nobody is ever removed. Set it close to how often you sync (30 days is a reasonable
default).

</Warning>

</Tab>
<Tab title="Meta">

Meta usually reflects a replaced audience within an hour. It needs roughly 1,000 matched
people before the audience can be targeted.

</Tab>

</Tabs>

### Match rate {#sync-match-rate}

Only people carrying an identifier the ad platform can match are uploaded. The cohort preview
shows how much of the cohort is matchable, split by email, phone, GAID and IDFA.

- Email and phone are hashed with SHA-256 before they leave Linkrunner. Advertising IDs (GAID
and IDFA) are sent unhashed, which is what both platforms require.
- Phone numbers need a country code. A number stored as `9876543210` cannot be matched,
because there is no way to tell which country it belongs to. **Default Country** fixes those.
Linkrunner hashes phone numbers and emails in the form each platform expects, and you do not
need to format anything. Meta takes the phone as digits with the country code and no `+`.
For Google, `gmail.com` and `googlemail.com` addresses are sent without dots and without a
`+tag` in the part before the `@`, which is Google's own rule, so Gmail addresses match better.
Meta gets the address as stored, lowercased.
- Advertising IDs of people who opted out of ad tracking (the all-zero ID) are never uploaded.
- People with no identifier at all are skipped.
- A Google list takes one kind of member. A **Contact info** list gets email and phone. A
**Mobile device ID** list gets GAID and IDFA. Members who have only the other kind are not
sent. After a sync, a line under the destination says how many were not sent because the list
takes only one kind. If no member of the cohort has the kind the list takes, the sync fails and
says so.

<Note>

A Meta destination that was synced before the Meta phone and Google email matching changes uploads
the whole cohort again on its next sync, once. Nothing changes on your side.

</Note>

### Consent {#sync-consent}

Linkrunner does not send a consent value to Google. You are responsible for having the
consent you need for the users you sync to your ad accounts.

### Pausing and removing {#sync-pausing-and-removing}

**Pause** stops syncing and leaves the mapping in place. **Remove** deletes the mapping only.
The audience in the ad platform is left untouched. To start again, add the same cohort and
audience as a destination. The next sync sends the whole cohort.

Deleting a cohort, or the project, stops its syncs and removes its destinations too. The
audiences already in Google and Meta are left untouched.

A sync that is already running checks its destination about every 30 seconds. It stops if you
pause or remove the destination, delete its cohort or project, or disconnect or replace its ad
account. It shows as failed with a reason, nothing more is sent, and the destination is not marked
as failing. A sync
that runs longer than 2 hours is stopped, and the next sync tries again.

Adding, changing (pausing, resuming, audience name, default country) and removing a destination
are recorded in **Settings → Change History**.

If you disconnect an ad account, or reconnect it so that the old connection is replaced, the
destinations on the old connection stop syncing, and the chip shows **Account disconnected**
with a **Remove destination** button. Add the same cohort and audience again with the connected
ad account. That moves the existing destination onto the current account, and the next sync sends
the whole cohort. Removing it first also works. A destination that is flagged **Reconnect ad
account** moves the same way when you pick a different ad account.

### Troubleshooting {#sync-troubleshooting}

<AccordionGroup>

<Accordion title="The audience shows 0 members after a successful sync">

Google applies uploads in the background and hides audiences below roughly 100 matched
members. Wait up to 48 hours, then check the cohort is large enough. See
[How long it takes to reflect](#sync-how-long).

</Accordion>
<Accordion title="The sync fails on a Google audience">

Check the audience is a **Customer list** that takes **Contact info** or **Mobile device
ID**. Audiences Google builds from rules cannot receive uploads, and neither can a list that
takes customer IDs. Create a new list with one of those upload key types and add it as the
destination.

</Accordion>
<Accordion title="The Google sync fails because no member has what the list takes">

The sync says that none of the members in the cohort has what the list takes. A **Contact
info** list needs an email or phone. A **Mobile device ID** list needs a GAID or IDFA. Check
the cohort preview, or point the cohort at a list that takes the other kind.

</Accordion>
<Accordion title="The chip says Change access needed">

Meta can read the ad account but not change it, and a sync replaces the audience. Adding the
destination and **Sync now** refuse with the same message, and a sync that hits it fails with
it. A project admin selects **Reconnect Meta with change access**, continues from the **Allow AI
apps to make changes in Meta** dialog, and ticks the ad account in Meta's window. Then run the
sync again. See [Connect Meta Ad Account](/ad-networks/meta-ads#step-4-connect-meta-ad-account).

</Accordion>
<Accordion title="Sync now says syncing is paused or that another sync is running">

A paused destination does not sync, so resume it first. If **Sync now** shows **Another sync is
running**, wait a few minutes and try again. If it shows **Linkrunner is restarting**, try again in
a minute.

</Accordion>
<Accordion title="The upload to Meta stopped partway">

The chip says **Last sync failed** and the line under it says how many batches Meta accepted
before it stopped. Meta can apply the part of the list it received after about 90 minutes, so
the audience can briefly hold only part of the cohort. Linkrunner holds further syncs of that
Meta audience until then, and **Sync now** says **Meta is still settling an earlier upload**.
Wait about 90 minutes, then run the sync again. The next sync sends the full list.

</Accordion>
<Accordion title="A sync failed, was stopped or was interrupted">

The chip says **Last sync failed** and the line under it gives the reason in plain words. The
usual ones are these.

- The server was restarting. The sync was interrupted, and the next sync runs it again. A sync
  whose process died without recording a result shows as failed with a message that it was
  abandoned.
- The destination or its cohort was paused or removed while the sync ran, or the ad account was
  disconnected, replaced or needs a new sign-in. Nothing more was sent. Fix the cause, then sync
  again.
- The sync ran longer than the time allowed (2 hours). The next sync tries again.
- Google or Meta did not answer in time, or Meta's request limit for Linkrunner as a whole was
  hit. The message says the platform could not process the request right now. Run **Sync now**
  again later.

</Accordion>
<Accordion title="Meta is limiting requests for this ad account">

Meta is limiting requests for the ad account, so the sync stopped without sending. The sync
fails with that message, and the destination is not marked as failing. Run **Sync now** again
later.

</Accordion>
<Accordion title="Meta will not let this ad account fill audiences">

Meta refuses the upload until the ad account accepts Meta's terms. The message names the Custom
Audience terms or the Meta Business Tools terms. In Meta Ads Manager, open **Audiences** and agree
to the Custom Audience terms, or accept the Meta Business Tools terms, then sync again.
Reconnecting Meta does not change this.

</Accordion>
<Accordion title="The Meta user who connected this ad account is not allowed to change its audiences">

The person who connected Meta can read the ad account but has no write access to its audiences.
Ask an admin of the ad account to give that user access to it in Meta Business Settings, then sync
again. This is different from **Change access needed**, which is about the permission Linkrunner
asked for when connecting.

</Accordion>
<Accordion title="Google would not let this connection use that Google Ads account">

The Google user who connected Linkrunner has lost access to the Google Ads account, or the
account is not enabled, is suspended or no longer exists, or the sign-in is dead. Adding the
destination or **Sync now** is refused with that message, and a sync stops with it. Make sure the
Google user who connected the account still has access to it, or reconnect the account. Then sync
again.

</Accordion>
<Accordion title="That audience is already in use">

Another cohort already syncs to that Meta audience. Each sync replaces the whole audience, so
two cohorts would erase each other. Create a separate Custom Audience for this cohort, or
remove the other destination first.

</Accordion>
<Accordion title="That audience is in a different ad account">

The audience ID is not in the ad account you picked. Pick the ad account that owns the
audience, or paste an ID from the account you picked. If you paste a Google list as
`customers/<account ID>/userLists/<list ID>`, the account ID must be the Google Ads account you
picked. Linkrunner keeps only the list ID.

</Accordion>
<Accordion title="The chip says Account disconnected">

Reconnecting or disconnecting an ad account replaces the connection the destination was
using, and the destination stays on the old one. It does not sync. Add the same cohort and
audience again with the current ad account, which moves the destination onto it. You can also
select **Remove destination** first.

</Accordion>
<Accordion title="Most of the cohort is not uploaded">

Open the cohort and read the line under the destination. It breaks the drop down by
reason. Missing country codes on phone numbers are the usual cause, which
**Default Country** fixes.

</Accordion>
<Accordion title="The chip says Permission needed">

The Google Ads account was connected without the Data Manager permission, which is how
Linkrunner sends the audience. Select **Reconnect with Data Manager access**, approve the
permission in the Google window, then run the sync again. A Google window that you close
without approving leaves the chip as it was.

</Accordion>
<Accordion title="The chip says Reconnect ad account">

The stored authorisation expired. For Google Ads, select **Reconnect Google Ads** on the
destination. For Meta, reconnect the account from **Integrations**. Then run the sync again.
If a Google or Meta sign-in expires or is revoked while a sync runs, the sync fails with a
message that says so, and Linkrunner marks the ad account as needing a reconnect. Syncs of its
destinations are then refused until you reconnect. After you reconnect the account, they run
again. On Meta, **Reconnect Meta** opens the same **Allow AI apps to make changes
in Meta** dialog.

</Accordion>
<Accordion title="Nobody is ever removed from the Google audience">

Members leave by expiring. Lower the audience's membership duration in Google Ads so it
is close to how often you sync.

</Accordion>

</AccordionGroup>

## Upload a customer list {#upload-a-customer-list}

Upload a list of customers directly to the ad platform to create a custom audience for remarketing. Use this for a one-off audience, or when you would rather not connect the ad account.

<Note>

A manual upload is a snapshot. It does not update as the cohort changes, and people who stop matching are not removed. Uploading a fresh file only adds to the audience.

</Note>

### Prepare your data {#upload-prepare-your-data}

- Create a segment in Linkrunner from Audience Cohort and download the CSV.

### Upload to Meta Ads {#upload-meta}

#### Open the Audiences dashboard

1. Open Meta Ads Manager.
2. Click the **All Tools** menu (the three horizontal lines or "hamburger" icon) on the left sidebar.
3. Select **Audiences**.

<img src="/images/meta/custom_audience/1.png" alt="Meta Audiences Dashboard" />

#### Create a Custom Audience

1. Click the blue **Create Audience** dropdown button.
2. Select **Custom Audience**.

<img src="/images/meta/custom_audience/2.png" alt="Create Custom Audience" />

#### Choose your source

1. Under "Your sources," select **Customer list** and click **Next**.

<img src="/images/meta/custom_audience/3.png" alt="Select Customer list" />

2. **Upload File**: drag and drop your CSV or TXT file, or click to upload it.

<img src="/images/meta/custom_audience/4.png" alt="Upload file" />

#### Set up your list

1. **Customer Value**: Meta will ask if your list includes a column for customer value. Select **No**, then click **Next**.
2. **Name Your Audience**: give it a clear, descriptive name (for example, "Purchasers - March 2026") and an optional description. Click **Next**.

#### Map your identifiers

Identifiers are the columns Meta uses to match people in your list to Meta accounts, such as email or phone number.

1. Meta will preview your data and try to map your columns to its accepted identifiers.
2. **Action needed**: review the "Mapped" and "Unmapped" tabs. If a column is unmapped, manually select the correct identifier from the dropdown menu, or tell Meta to ignore that column.

<img src="/images/meta/custom_audience/5.png" alt="Map Your Identifiers" />

3. Click **Import and Create** to create the audience.

### Upload to Google Ads {#upload-google}

#### Open Audience manager

1. In your Google Ads account, click the **Tools** icon (the wrench) in the left menu.
2. Under the "Shared library" section, click **Audience manager**.

<img src="/images/google_ads/custom_audience/1.png" alt="Google Ads Audience Manager" />

#### Create a new customer list

1. Click the blue **+** button.

<img src="/images/google_ads/custom_audience/2.png" alt="Click the plus button" />

2. Select **Customer list** from the drop-down menu.

<img src="/images/google_ads/custom_audience/3.png" alt="Select Customer list" />

3. Select "Upload a file manually" and click **Continue**.

<img src="/images/google_ads/custom_audience/4.png" alt="Upload a file manually" />

#### Configure the list

- **Segment Name**: give your audience a clear, recognizable name (for example, "Newsletter Subscribers Q1").
- **Data Type**: choose "Upload emails, phones, and/or mailing addresses".
- **Data to upload**: attach your prepared CSV file.
- **Membership Duration**: choose how long you want a user to stay on this list. You can set a specific number of days or choose "No expiration" (the maximum is 540 days).

<img src="/images/google_ads/custom_audience/5.png" alt="Configure the list" />

Click **"Save and continue"** to create the customer list.

## Create an audience from tracked events {#create-an-audience-from-tracked-events}

Build audience segments from events that are already being sent to the ad platform.

### Meta {#events-meta}

#### Before you start {#events-meta-before-you-start}

- The event source (Pixel, App, or Offline) is already set up in Meta.
- Relevant events are already being sent through Pixel, SDK, or Conversions API. You can send conversion events via [Linkrunner](/ad-networks/meta-ads) or directly.
- You know which event you want to build the audience from, such as `Purchase`, `AddToCart`, `ViewContent`, `Lead`, or a custom event.

Meta allows audiences to be built from website events, app activity, and other data sources. Custom events set up using Pixel code or Conversions API can also be used to build audiences.

#### Steps {#events-meta-steps}

1. Go to **Audiences** in Meta Ads Manager.

<img src="/images/remarketing/audience%20manager%20option%20seelct%20meta.png" />

2. Click **Create Audience** and select **Custom Audience**.

<img src="/images/remarketing/meta%20select%20custom%20audience.png" />

3. Choose the relevant source:
   - **Website** for web events
   - **App activity** for app events
   - **Offline activity** if you are using offline event sets

<img src="/images/remarketing/meta%20custom%20audience%20source.png" />

4. Select the correct data source or app.

5. Choose the event rule for the audience:
   - People who triggered specific events
   - People who triggered a custom event already being sent via Pixel or Conversions API

<img src="/images/remarketing/choose%20from%20capi%20events%20sent.png" />

6. Set the retention window (for example, 7, 30, 60, or 180 days). Users are removed from the audience after this period unless they meet the criteria again. The maximum retention window is 180 days.

7. Add inclusion or exclusion rules if needed.

8. Name the audience clearly.

9. Save the audience and wait for it to populate.

### Google {#events-google}

#### Before you start {#events-google-before-you-start}

- Your app or website is linked to your Google Ads account.
- Relevant conversion events are being sent to Google Ads via [Linkrunner](/ad-networks/google-ads) or directly.

#### Steps {#events-google-steps}

1. In Google Ads, go to **Tools > Shared library > Audience manager**.

<img src="/images/remarketing/google%20audience%20manager.png" />

2. Click the **+** icon and select the source: **App Users** or **Website Users**.

<img src="/images/remarketing/google%20plus%20+%20source.png" />

3. Scroll down to the **Actions** section and pick the event.

<img src="/images/remarketing/google%20select%20conversion%20events.png" />

4. Select **Any action** and enter the number of days to include all app users who have been active in that range. The default is 30 days and the maximum is 540 days.

5. Select **Exclude Action** and choose the action name and number of days as required.

6. Repeat the previous step to exclude additional users who took other actions.

7. Name the segment clearly.

8. Save the audience and wait for it to populate.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
