---
title: "Lovable apps"
description: "Add Linkrunner attribution, deep links and referrals to a mobile app built with Lovable, by connecting the Linkrunner MCP server to Lovable's chat."
---

# Lovable apps

<p class="vp-lead">Add Linkrunner attribution, deep links and referrals to a mobile app built with Lovable, by connecting the Linkrunner MCP server to Lovable's chat.</p>

## Quick start

**1. Connect Linkrunner.** In Lovable, open **Connectors** → **Add custom** → **MCP server**. Name it `Linkrunner`, set the URL to `https://mcp.linkrunner.io/mcp`, keep **OAuth**, then select **Add & authorize** and sign in.

**2. Paste this prompt** into your app's chat in Lovable, in **Chat** mode:

```text
Add Linkrunner to my mobile app.

1. Call the Linkrunner connector's get_app_builder_setup tool for my
   Linkrunner project (if I have more than one, ask me which). Pass
   android_package and ios_bundle_id from app.json.
2. Show me the checklist in plain words. For anything I need to change
   in the Linkrunner dashboard, tell me exactly what and where. If the
   referral campaign is missing, offer to create it.
3. Skip the iOS items if the app is Android only. The App Links and
   Universal Links files can come later, they don't block the code.
4. Then plan the changes using the code the tool returns: the SDK,
   deferred deep links, an invite-a-friend screen, and tracking for
   sign-ups, log-ins and purchases. Tell me how to test it on a real phone.
```

**3. Select Implement the plan** (or switch to **Build** mode and say "Go ahead") to add the code.

Lovable checks your Linkrunner project and lists anything to fix. It can create the referral campaign for you; the Play Store link and link files you set in the dashboard. Then it adds tested code with your token and link domain filled in. Changes to your Linkrunner project wait for your OK. The rest of this page covers each step in detail.

## How it works

[Lovable](https://lovable.dev) builds Expo (React Native) apps that publish to the App Store and Play Store. Connect Linkrunner to Lovable's chat once, and Lovable's agent can check your Linkrunner project and get tested setup code with your own token and link domain already filled in.

You get:

- **Install attribution:** which ad, influencer or link brought each install.
- **Deferred deep links:** a new user who taps a link, installs and opens the app lands on the right screen.
- **Referrals:** a personal invite link per user, with the inviter saved at sign-up.
- **Sign-up, event and purchase tracking** for each campaign.

The code is the same [Expo SDK](/sdk/expo) setup that runs in any Expo app. The connector gives it to Lovable in the form its agent needs.

## Requirements

- A Lovable app that targets Android, iOS or both
- A Linkrunner project for the app. Create one in the [dashboard](https://dashboard.linkrunner.io) or [from a chat with Claude](/features/mcp#set-up-a-new-app-from-a-chat)
- Admin or member access to the Linkrunner project, to approve fixes
- A real Android or iOS phone for testing

## 1. Add the Linkrunner connector

In Lovable, open **Connectors**, select **Add custom** at the bottom left, then choose **MCP server**.

![Lovable's Connectors window with the Add custom menu open, showing Custom connector, MCP server and MCP registry](/images/lovable/add-custom-mcp-server.webp)

Fill in the form:

| Field          | Value                           |
| -------------- | ------------------------------- |
| Server name    | `Linkrunner`                    |
| Server URL     | `https://mcp.linkrunner.io/mcp` |
| Authentication | **OAuth (default)**             |
| Sharing        | **Only me**                     |

![The Add MCP server form with Linkrunner as the name, https://mcp.linkrunner.io/mcp as the URL, OAuth selected and Only me selected](/images/lovable/add-mcp-server-form.webp)

Select **Add & authorize**. A window opens at `auth.linkrunner.io`. Sign in with the account that has access to your Linkrunner project, review the consent page, and approve. The window closes and Lovable shows Linkrunner as **Connected**.

![The Linkrunner connector in Lovable marked Connected, with 76 read-only tools set to Always allow and 3 write tools set to Ask each time](/images/lovable/linkrunner-connected.webp)

Lovable's defaults are the right ones:

- **Read-only tools** run without asking. They read your projects, campaigns and setup.
- **Write/delete tools** ask each time. Linkrunner also holds every change until you confirm or approve it. See [Approve AI changes](/features/mcp-changes).

<Note>

With **Share setup with workspace**, other members see the connector in their catalog and sign in with their own Linkrunner account. Nobody shares your access.

</Note>

## 2. Check your project

Open your app in Lovable, switch the chat to **Chat** mode, and send:

> Use the Linkrunner connector's get_app_builder_setup tool for my Linkrunner project. Pass android_package and ios_bundle_id from app.json. Show me the checklist and don't change any code yet.

Lovable calls `get_app_builder_setup` and shows a checklist for your project.

![Lovable chat showing the get_app_builder_setup tool call and a project checklist with one item to fix](/images/lovable/setup-checklist.webp)

The checklist covers:

| Item                       | What it checks                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| SDK project token          | The project has an app token. It goes into the app code; it is safe to ship.                 |
| Link domain                | The domain your campaign links use.                                                           |
| Android package            | The Play Store link saved in Linkrunner matches `android.package` in the app.                 |
| App Store link             | Saved for iOS apps.                                                                           |
| Referral campaign          | A campaign with the custom link ID `invite`, which every invite link goes through.           |
| Android App Links file     | `assetlinks.json` on your link domain, so links open the installed app instead of a browser. |
| iOS Universal Links file   | `apple-app-site-association` on your link domain, for the same reason on iOS.                |

If you have more than one Linkrunner project, name the project in your message.

## 3. Fix what the checklist flags

Each missing item comes with the change that fixes it.

- **Android package missing or mismatched.** Lovable picks its own package name, such as `app.p0a1b2c3…`, and that is the one Linkrunner needs. Set the Play Store link in [Settings → Project Details](https://dashboard.linkrunner.io/dashboard/settings/project-details) to `https://play.google.com/store/apps/details?id=<your package>`; the checklist gives you the exact link. You can save it before the app is published. Lovable can't change project details over its connection.
- **Referral campaign missing.** Ask Lovable to create it, or create a campaign named "Referral invites" with the custom link ID `invite` on your link domain yourself. See [Create a trackable link](/features/create-trackable-link). If the ID is taken, a deleted campaign holds it: pick another ID and ask Lovable to use it in the invite link.
- **App Links or Universal Links file missing.** Save these in [Settings → Deeplinks](https://dashboard.linkrunner.io/dashboard/settings/deeplinks). Lovable can't change them for you, because a sign-in connection can't ask for settings changes. The Android file needs the SHA-256 from **Play Console → Test and release → App integrity → App signing key certificate**, and the iOS file needs your Apple Team ID. See [Deep linking setup](/features/deep-linking-setup#step-2-save-verification-config-in-linkrunner).

The referral campaign is the one fix Lovable can make for you. When Lovable asks for a change, Linkrunner doesn't apply it straight away. You confirm it in the chat by typing the short code shown with the change, or approve it on the review page. You need to be an admin or member of the project. See [Approve AI changes](/features/mcp-changes#who-can-approve).

Run the check again after the fixes. The iOS items don't apply to an Android-only app, and the link files can wait until the app is in the Play Console or App Store Connect; neither blocks the code.

## 4. Add the code

Switch the chat back to **Build** mode and ask:

> Add Linkrunner to the app using the code from get_app_builder_setup. Add the invite-a-friend screen and track sign-ups and purchases.

The tool returns tested code with your token and link domain filled in. Lovable adds:

| Part                               | What it does                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| `rn-linkrunner`, `expo-linkrunner` | The SDK and its Expo config plugin, version 4.3.3 or a later 4.x. Also `@react-native-async-storage/async-storage` and `expo-linking` if the app lacks them. |
| `app.json`                         | The plugin, plus link settings for your domain (`associatedDomains`, `intentFilters`).             |
| `lib/linkrunner.ts`, `lib/linkrunner-sdk.ts` | The only files that touch the SDK. Every call does nothing in Lovable's web preview, so the preview keeps working. |
| `components/linkrunner-links.tsx`  | Starts the SDK, opens the deferred deep link once after a fresh install, and handles links that open the installed app. |
| `lib/referrals.ts`                 | Builds each user's invite link and sends the inviter with the sign-up.                            |
| Events                             | Sign-up and log-in, key actions as snake_case events, and one payment call per successful purchase. |

<Warning>

The SDK is native code. It does nothing in Lovable's web preview and doesn't appear there. Test it in a real build.

</Warning>

### Referral links

Each user's invite link looks like this:

```
https://<your link domain>/invite?referrer=<user id>
```

A friend who taps it, installs and signs up is attributed to the "Referral invites" campaign, and the sign-up carries the inviter's ID. Store who invited whom in your app's own database to give rewards. Linkrunner attributes the install; it does not pay out rewards. See [Referral codes](/features/referral-codes).

### Influencer and ad links

Create one campaign per influencer or ad, with a link to a screen in your app, such as `https://<your link domain>/item/3`. A person without the app goes to the store, and after installing, the app opens that screen once. See [Deferred deep linking](/features/deferred-deep-linking).

## 5. Test on a real phone

1. Build the Android app in Lovable and install it on a real Android phone.
2. Turn off Wi-Fi and use mobile data. Don't use office Wi-Fi, a VPN or a cloud emulator: fraud checks block datacenter and VPN addresses, and those installs get no campaign credit.
3. Uninstall the app, tap a campaign link on the phone, install, then open the app. It should open the link's screen.
4. Sign up in the app. Then ask Lovable or Claude: "Use lookup_attribution for user `<the app's user id>`." It shows the campaign that got credit.

The install also appears on the campaign in the [dashboard](https://dashboard.linkrunner.io). For a fuller checklist, see [Integration testing](/testing/integration-testing).

## Lovable credits

Checking the project in **Chat** mode uses a small part of Lovable's free chat allowance (about 4% in our test). Adding the code in **Build** mode uses Lovable credits like any other build change. Linkrunner charges nothing extra for connector use.

## Troubleshooting

**The sign-in window stays open after Approve.** Close it, then open the Linkrunner connector under **Connectors** and check whether it shows **Connected**. If not, select **Disconnect** and add it again.

**Lovable says it can't find the tool.** Check that Linkrunner shows **Connected** under **Connectors**, then send the message again in **Chat** mode.

**No SDK token in the checklist.** The project may be set up for a website only. Check the **Project token** in [Settings → Project Details](https://dashboard.linkrunner.io/dashboard/settings/project-details).

**The app won't install or crashes on an Android emulator.** The build we tested was made for real phones (arm64) only. Use a real phone, which you need for attribution testing anyway.

**The install shows as organic.** The test ran over Wi-Fi, a VPN or an emulator, or the link was tapped after the app was installed. Uninstall and repeat step 5 on mobile data.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
