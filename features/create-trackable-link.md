---
title: "Create a Trackable Link"
description: "Create a link in the dashboard, choose its ad channel, in-app screen and preview, and share it or its QR code."
---

# Create a Trackable Link

<p class="vp-lead">Create a link in the dashboard, choose its ad channel, in-app screen and preview, and share it or its QR code.</p>

<video src="https://media.assets.linkrunner.io/linkrunner-create-trackable-link.mp4" poster="https://media.assets.linkrunner.io/linkrunner-create-trackable-link-poster.jpg" controls preload="metadata" playsinline style="width: 100%; border-radius: 8px"></video>

Give every place you share your app its own Linkrunner link. Each link counts its own clicks, installs, sign-ups and revenue, opens the right screen in your app, and works as a QR code.

## Where to use a link

Create one link for each place, so you can compare them.

| Place                                            | Example link ID  |
| ------------------------------------------------ | ---------------- |
| A creator's post or bio                          | `mia-creator`    |
| An affiliate partner's site or app               | `partner-promo`  |
| A QR code on a poster, in a store or at an event | `store-poster`   |
| Packaging inserts and labels                     | `box-insert`     |
| An email or newsletter                           | `newsletter-oct` |
| SMS and WhatsApp messages                        | `sms-offer`      |
| A "Get the app" banner on your website           | `site-banner`    |
| Podcast show notes and video descriptions        | `podcast-ep12`   |

<Warning>

A link you give to an affiliate partner must be assigned to that partner. Without it, Linkrunner still credits installs to the link but sends the partner no postbacks, so they cannot see or pay out on your conversions. Pick the partner under **Ad Channel** when you [create the link](#4-pick-the-ad-channel), or [assign one later](#assign-a-partner-to-a-link).

</Warning>

<Note>

Running ads on Meta, Google or another ad network? Those campaigns come in through the network's integration, not a link you create here. See [Ad networks](/ad-networks/meta-ads).

Sharing one link with both phone and computer users? See [Track your app and website with one link](#track-your-app-and-website-with-one-link).

Sending people to your website instead of your app? See [Create a web link for your own channels](/features/web-campaign-link), or [Create a web link for a partner](/features/web-partner-link) for an affiliate.

</Note>

## Before you start

- [Set up your link domain](/features/subdomain-setup): a Linkrunner sub-domain, or a Branded sub-domain such as `get.yourapp.com`.
- To open a specific screen in your app, [set up deep linking](/features/deep-linking-setup) first.

## 1. Open Create Link

In the dashboard, go to [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) and click **Create Link**.

![App Campaigns page with the Create Link button](/images/create-trackable-link/01-app-campaigns.webp)

## 2. Name the link

Enter a **Campaign Name**. This is the only required field.

**Display ID** is optional. It is the ID at the end of your link (`?c=mia-creator`), and the full link shows right under it. Use letters, numbers, `-`, `_` and `.`. Leave it empty and Linkrunner creates a random 6-character ID.

![Campaign Name and Display ID filled in, with the full link shown below](/images/create-trackable-link/02-name.webp)

## 3. Open a screen in your app (optional)

Turn on **Enable Deferred deeplinking?** and enter the page in **Deeplink Destination**. Use a link on your Linkrunner domain, for example `https://get.yourapp.com/product/sneakers`.

People land on that page, even if they install your app first. Your app reads it from `getAttributionData()`. See [Deferred deep linking](/features/deferred-deep-linking).

![Deferred deep linking turned on with a destination page](/images/create-trackable-link/03-deferred-deep-linking.webp)

## 4. Pick the ad channel

**Ad Channel** sits right below deep linking. It decides who gets credit for the link.

- **For an affiliate partner**, start typing the partner's name and pick it. Linkrunner then sends the partner postbacks for installs from this link. Only partners you have connected are listed.
- **For your own channels**, type a new name, such as `Influencers`, to group links together on the dashboard.
- **Otherwise**, leave it empty.

![Ad Channel below deep linking, filtered to a connected partner](/images/create-trackable-link/04-ad-channel.webp)

## 5. Set the link preview (optional)

Open **Link Preview** to set the card people see when the link is shared on WhatsApp, Slack, iMessage or LinkedIn.

| Field           | Limit                                                        |
| --------------- | ------------------------------------------------------------ |
| **Title**       | 60 characters                                                |
| **Description** | 155 characters                                               |
| **Image**       | JPG or PNG, 1200 × 630, under 600 KB. Paste a URL or upload. |

Anything you leave empty comes from your website's own preview.

![Link Preview with a title, description and the live preview card](/images/create-trackable-link/04-link-preview.webp)

## 6. Choose where people go (optional)

Open **Custom Redirection** to send people to a web page of your choice.

| Field           | Who it applies to                        |
| --------------- | ---------------------------------------- |
| **Desktop URL** | People who open the link on a computer   |
| **Android URL** | Android users, instead of the Play Store |
| **iOS URL**     | iPhone users, instead of the App Store   |

Leave a field empty to keep the normal route. See [Link redirection](/features/link-redirection).

![Custom Redirection with a Desktop URL set](/images/create-trackable-link/05-custom-redirection.webp)

## 7. Advanced options, then create

Open **Advanced Options**:

- **Shorten link**. Serves the link in its short form.
- **Open in app**. Shows a small page that opens your app, or the store if it is not installed. This helps inside Instagram, Facebook and other in-app browsers. See [Social media intermediary page](/features/social-media-intermediary-page).
- **Landing page**. If your project uses custom landing pages, pick the one this link shows. See [Custom landing page](/features/custom-landing-page).
- **Domain**. The link domain to use, if you have more than one.
- **Store listing override**. Send this link to a custom store page. See [Custom store listing](/features/custom-store-listing).
- **Track impressions**. Gives you an Impression URL that a publisher calls each time your banner is shown, so installs after a view are credited to this link. Only for links with no ad network partner. See [Track impressions on your links](/features/track-impressions).

Click **Create Campaign**.

![Advanced Options with the landing page, domain and the Create Campaign button](/images/create-trackable-link/07-advanced-options.webp)

## 8. Share the link or QR code

Copy the **Campaign link**, or click **Download QR Code** for posters, packaging and events. The QR code has your app's logo in the middle.

Your link now has its own row in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) with its clicks, installs, sign-ups and revenue.

## What happens when someone taps it

1. Linkrunner saves the click and sends the person to the right place: your app, the app store, the open-app page, or your website. See [Link redirection](/features/link-redirection).
2. When they install and open your app, Linkrunner credits the install to your link.
3. If you set a deep link, your app opens on that page. If the app is already installed, it opens there straight away.

## Track your app and website with one link

Use this for a link that people open on both phones and computers, such as one in a YouTube video description. Linkrunner creates an app campaign and a web campaign that share one link.

| Opened on | Goes to                     | Tracked in                                                            |
| --------- | --------------------------- | --------------------------------------------------------------------- |
| Phone     | The App Store or Play Store | [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns)  |
| Computer  | A page on your website      | [Web Campaigns](https://dashboard.linkrunner.io/dashboard/web-events) |

Phones follow the same route as any other link, including your **Android URL** and **iOS URL** if you set them. See [Link redirection](/features/link-redirection).

### What you need

- An App Store or Play Store link and a link domain on your project.
- **Web Campaigns** turned on. See [Track your website in an app project](/features/website-projects#track-your-website-in-an-app-project).
- The [Web SDK](/sdk/web) on the page where computer visitors land.

Your own team can create these links. Agencies and partners can't.

### Create the link

1. In [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns), click **Create Link** and enter a **Campaign Name**.
2. Turn on **Track app and website with one link**. It sits below **Ad Channel**.
3. Under **Landing page**, pick your website and enter the page, such as `/sale`. Leave the path empty to open the home page.
4. Pick or type a **UTM Source**, such as `youtube`. It is required. **UTM Medium** and **UTM Campaign** are optional, and the medium [decides the channel](/features/web-campaign-link#pick-the-medium-that-matches-the-channel) on Web Campaigns.
5. Click **Create Campaign**, then copy the **Campaign link**.

![Track app and website with one link turned on, with the landing page set to /sale and the UTM source set to youtube](/images/create-trackable-link/08-app-and-website.webp)

You can also start from [Web Campaigns](https://dashboard.linkrunner.io/dashboard/web-events). Click **Create Campaign**, turn on the same switch, pick the **Link domain**, and enter a **UTM Source**.

To check the link, open it on a computer and on a phone. The computer opens your landing page with your UTM values in the address. A phone without your app opens the store.

### Read the results

[All Campaigns](https://dashboard.linkrunner.io/dashboard/all-campaigns) shows the link as one row, with its app and web numbers together. App Campaigns and Web Campaigns each keep their own row for it.

**Clicks** on the app side include people who opened the link on a computer. To count those people, use the visitors on Web Campaigns.

### Change, pause or delete it

You can make these changes from App Campaigns or Web Campaigns. Each one applies to both campaigns:

- **Rename.** The new name shows on both.
- **Pause or reactivate.** When you pause from Web Campaigns, the link keeps opening your website and the app store, but new visits and installs are not credited to it. App Campaigns also lets you [send taps to your base link](/features/deactivate-campaign-link#choose-how-to-deactivate) instead.
- **Delete.** Both campaigns and the link are deleted.

The **Desktop URL** is locked, because it carries your website tracking. To send computer visitors to another page, create a new link.

### What it doesn't support

- **Ad networks and affiliate partners.** The switch disappears when you pick one. Your own channel names, such as `Influencers`, still work.
- **Existing campaigns.** You can't join two campaigns or turn the switch on later. Create a new link.
- **The Campaign API.** Create these links in the dashboard.

## Change an existing link

Open the link in [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) and click **Edit**. The link URL stays the same, and your changes apply as soon as you save.

- **Group links under your own channel.** Open **Advanced Options** and pick or type a name under **Custom channel**, such as `Influencers`. Pick **None** to take a link out of its channel. Do this on each link you want in the group. Ad network and partner campaigns (Meta, Google, affiliates and others) keep their network and have no custom channel.
- **You can also change** the name, the deep link destination, the link preview, Custom Redirection, Shorten link, Open in app, the landing page, the store listing override and Track impressions.
- **Fixed after creation:** the **Ad Channel** you picked at step 4 and the **Domain**. Changing the domain would break every copy of the link already shared. To give links to an affiliate partner, create a new link for that partner. A link that already gets the partner's clicks can be assigned from the notice on App Campaigns, see [Assign a partner to a link](#assign-a-partner-to-a-link).

You can also ask Ask AI in the dashboard to do it, for example "move my three Instagram links into an Influencers channel". It shows each change on a card for you to approve.

## Assign a partner to a link

When a link gets clicks from a partner's tracking platform (a click ID such as `tid` or `click_id` on the click) but has no partner, [App Campaigns](https://dashboard.linkrunner.io/dashboard/campaigns) shows a notice above the campaign list. Click **Review links** to see each link, with its clicks and the installs that sent no postback.

![The notice on App Campaigns listing two links that get partner traffic but have no partner](/images/campaigns/unassigned-partner-links-notice.webp)

1. Click **Assign** next to a link, or **Details** to see what happened on it first.
2. Check the partner. Linkrunner suggests one from the link name, because the click ID does not say which partner sent the click. Pick another partner if the suggestion is wrong.
3. Click **Assign**.

![The Assign a partner to this link window, with the suggested partner selected](/images/campaigns/assign-partner-modal.webp)

Postbacks start with the next install. Installs already on the link are not sent to the partner.

Only partners you have connected are listed. Account admins and members see the notice.

## Troubleshooting

**The Display ID is already taken.** Display IDs are unique within a project. Pick another one, or leave it empty for a random ID.

**The link opens the store even though the app is installed.** Finish [deep linking setup](/features/deep-linking-setup) for your domain. For in-app browsers such as Instagram, turn on **Open in app**.

**You can't see "Track app and website with one link".** Check [what you need](#what-you-need), and clear any ad network or partner you picked. If the switch is there but you can't turn it on, the text under it says what to add.

**The link is refused because of its website.** A new project with a Linkrunner sub-domain can only send people to its own website. See the [link domain FAQ](/features/subdomain-setup#faq).

**You reached the campaign limit.** Contact <support@linkrunner.io> to raise it.

**Your partner says they get no postbacks.** The link their offer points at is probably not assigned to them. Check for the notice on App Campaigns and [assign the partner](#assign-a-partner-to-a-link).

**An install is not credited to the link.** Install the app from the link on a test device, then check [Testing attribution](/testing/testing-attribution-troubleshooting).

**Need help?** Contact <support@linkrunner.io>
