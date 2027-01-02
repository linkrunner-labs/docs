---
title: "Sign-in and security"
description: "Add a passkey, turn on two-step verification, and see and sign out the devices where your Linkrunner account is signed in."
keywords: "passkey, two-step verification, 2FA, two-factor, MFA, authenticator app, backup codes, sessions, devices, sign out, security"
---

# Sign-in and security

<p class="vp-lead">Add a passkey, turn on two-step verification, and see and sign out the devices where your Linkrunner account is signed in.</p>

Everything on this page is in **Settings → Sign-in & security** in the dashboard. Each setting is yours alone: turning on two-step verification or adding a passkey changes how you sign in, not how your teammates sign in.

For how sign-in and invites work, see [Sign in and add teammates](/features/add-teammates). For company-wide sign-in through Okta, Microsoft Entra ID or Google Workspace, see [Set up single sign-on (SSO)](/features/single-sign-on). To use the dashboard in German, see [Dashboard language](/features/dashboard-language).

## Passkeys

A passkey lets you sign in with your device's fingerprint, face or screen lock PIN instead of a Google account or an email link. The passkey is stored on your device or in your password manager. Linkrunner never sees your fingerprint or face.

A passkey sign-in skips two-step verification, because your device already checks that it is you.

### Add a passkey

1. Go to **Settings → Sign-in & security** and click **Add a passkey**.
2. Follow your browser's prompt to confirm with your fingerprint, face or PIN.

The passkey shows in your list with the date you added it. Add one on each device you sign in from.

If the page says **This browser can't create passkeys**, use another browser. If it says **This device already has a passkey for your account**, you can already sign in with a passkey on this device.

### Sign in with a passkey

On the sign-in page for the Linkrunner dashboard or Glaze, click **Sign in with a passkey** and confirm with your fingerprint, face or PIN. The button shows only in browsers that support passkeys.

### Remove a passkey

In **Settings → Sign-in & security**, click remove next to the passkey, then **Remove passkey**. You can no longer sign in with it. Your other sign-in options keep working.

## Two-step verification

With two-step verification on, signing in with Google or an email link also asks for a 6-digit code from an authenticator app on your phone. Someone who gets into your email still cannot sign in to Linkrunner without your phone.

### Turn on two-step verification

1. Go to **Settings → Sign-in & security** and turn on two-step verification.
2. Open an authenticator app, such as Google Authenticator or 1Password.
3. Scan the QR code, or enter the key by hand.
4. Enter the 6-digit code the app shows.

If the code does not work, check that the time on your phone is set automatically, then try the next code.

### Save your backup codes

When two-step verification turns on, Linkrunner shows you a set of backup codes. Save them somewhere safe, such as your password manager. Click **Copy codes** to copy them.

A backup code signs you in when you do not have your phone. Each code works once. Also [add a passkey](#add-a-passkey), so you can still sign in if you lose your phone and your codes.

To get new codes, click **Make new codes**. Your old codes stop working as soon as the new ones are made.

### Sign in with two-step verification on

After you sign in with Google or an email link, Linkrunner asks you to confirm it is you. Choose one:

- Enter the 6-digit code from your authenticator app.
- Enter one of your backup codes.
- Use a passkey, if you added one.

After 10 wrong codes, wait 15 minutes, then sign in again.

### Turn off two-step verification

Go to **Settings → Sign-in & security** and turn off two-step verification. You then sign in with Google or an email link alone, and your backup codes stop working.

### Lost your phone and your backup codes

If you added a passkey, sign in with it. Otherwise, email [support@linkrunner.io](mailto:support@linkrunner.io) from the address you sign in with.

## When Linkrunner asks you to sign in again

Changes to how you sign in need a sign-in from the last 10 minutes. This applies when you add or remove a passkey, turn two-step verification on or off, or make new backup codes.

If your last sign-in was longer ago, the page shows **Sign in again to change this**. Click it, sign in, and Linkrunner brings you back to **Settings → Sign-in & security** to finish the change.

## Your devices

**Settings → Sign-in & security** lists every device where your account is signed in. Each browser counts as its own device. For each one you see:

- The browser and operating system
- The IP address, when one was recorded
- When it was last active and when it signed in
- Which Linkrunner apps it is signed in to, and how it signed in

The device you are using now is marked as this device.

### Sign out a device

Click sign out next to the device. That browser is signed out of Linkrunner.

To sign out the device you are using now, use **Log out** in your profile menu instead.

### Sign out all other devices

Click **Sign out all other devices** to sign out every device except the one you are using. Do this if you lost a laptop or phone, or signed in on a shared computer.

## Sign a teammate out of every device

A project admin can sign a teammate out of every device, for example when someone leaves your company or loses a laptop. The teammate can sign in again afterwards, so also remove them from the project in [Settings → Members](https://dashboard.linkrunner.io/dashboard/settings/members) if they should no longer have access.

This is available only when the teammate works only in your company's projects. You cannot use it to sign out:

- Yourself. Use [Sign out all other devices](#sign-out-all-other-devices) instead.
- A teammate who is also a member of a project on another company's account.
- Linkrunner staff.
- Agency or affiliate partners.

Each sign-out is recorded in **Settings → Change History**.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
