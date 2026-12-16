---
title: "Set up single sign-on (SSO)"
description: "Let your team sign in to Linkrunner through your company's identity provider, such as Okta, Microsoft Entra ID, Google Workspace or any SAML 2.0 provider."
keywords: "SSO, single sign-on, SAML, OIDC, OpenID Connect, Okta, Microsoft Entra ID, Azure AD, Google Workspace, identity provider, IdP, DNS TXT record"
---

# Set up single sign-on (SSO)

<p class="vp-lead">Let your team sign in to Linkrunner through your company's identity provider, such as Okta, Microsoft Entra ID, Google Workspace or any SAML 2.0 provider.</p>

This page is for the person who manages your company's identity provider (IdP). Linkrunner support sets up the connection with you. There is no self-serve setup.

## What SSO does and does not do

With SSO on, anyone on your company's email domain can click **Continue with SSO** on the Linkrunner sign-in page, enter their work email, and sign in through your IdP.

Know these before you start:

- **SSO does not create accounts.** It signs people in to Linkrunner accounts that already exist on your domain. Invite people first.
- **Google and email link sign-in still work.** SSO adds a way to sign in. It does not turn off **Continue with Google** or the email sign-in link for your domain.
- **SSO sign-in skips Linkrunner two-step verification.** Your IdP's multi-factor authentication (MFA) applies instead. People who sign in with Google or an email link still get Linkrunner's [two-step verification](/features/sign-in-security#two-step-verification) if they turned it on.
- **Removing someone in your IdP does not end their Linkrunner sessions.** It stops new SSO sign-ins only. See [Remove someone's access](#remove-access).

## Before you start

You need:

- **A company email domain you control.** You add a DNS TXT record to prove it is yours. Personal mail domains, such as gmail.com or outlook.com, cannot use SSO.
- **Linkrunner accounts on that domain.** Each person needs a Linkrunner account with their work email before SSO can sign them in. [Invite them to your project](/features/add-teammates#add-a-teammate-to-your-project) and have them accept by signing in once with Google or an email link.
- **Admin access to your IdP**, to create an app there.
- **Matching email addresses.** The email your IdP sends for a person must be the same as the email on their Linkrunner account.

## Set up SSO

<Steps>

<Step title="Contact Linkrunner support">

Email [support@linkrunner.io](mailto:support@linkrunner.io) with your company domain, your IdP, and whether you want OIDC or SAML. We reply with your provider ID. The URLs on this page use it in place of `<provider-id>`.

</Step>

<Step title="Create an app in your IdP">

Follow the section for your IdP below: [Okta](#okta), [Microsoft Entra ID](#microsoft-entra-id), [Google Workspace](#google-workspace) or [any SAML 2.0 provider](#any-saml-provider). Assign the app to the people or groups who use Linkrunner.

</Step>

<Step title="Send us the values">

Send support the values your IdP gives you:

| Protocol | What to send |
| --- | --- |
| OIDC | Issuer URL, client ID and client secret |
| SAML | Sign-in URL, IdP entity ID and signing certificate |

</Step>

<Step title="Add the DNS TXT record">

We send you a TXT record for your domain. Add it at your DNS host:

| Field | Value |
| --- | --- |
| Type | `TXT` |
| Name | `_linkrunner-sso-<provider-id>.<your-domain>` |
| Value | `_linkrunner-sso-<provider-id>=<token>` |

Some DNS hosts add your domain to the name for you. In that case, enter only `_linkrunner-sso-<provider-id>` as the name.

The token in the record is valid for 7 days. If it expires before we verify it, ask support for a new one.

</Step>

<Step title="We verify your domain">

Tell support once the record is in place. We check it and turn SSO on for your domain. DNS changes can take a while to show up, so we may ask you to wait and check again.

</Step>

<Step title="Your team signs in with SSO">

On the Linkrunner sign-in page, people click **Continue with SSO**, enter their work email and sign in through your IdP.

</Step>

</Steps>

## Values Linkrunner gives you

Replace `<provider-id>` with the provider ID support sent you.

| Value | Use it for |
| --- | --- |
| `https://dashboard.api.linkrunner.io/api/identity/sso/callback/<provider-id>` | OIDC redirect URI (sign-in redirect URI) |
| `https://dashboard.api.linkrunner.io/api/identity/sso/saml2/sp/acs/<provider-id>` | SAML assertion consumer service (ACS) URL |
| `https://dashboard.api.linkrunner.io/api/identity/sso/saml2/sp/metadata?providerId=<provider-id>` | SAML service provider metadata URL |
| `https://dashboard.api.linkrunner.io/api/identity/sso/saml2/sp/metadata?providerId=<provider-id>` | SAML service provider entity ID (the same as the metadata URL) |

## Okta

Create an OIDC web app:

1. In the Okta admin console, go to **Applications → Applications** and click **Create App Integration**.
2. Choose **OIDC - OpenID Connect**, then **Web Application**.
3. Name it Linkrunner. Keep the **Authorization Code** grant type.
4. Set **Sign-in redirect URIs** to the OIDC redirect URI from [Values Linkrunner gives you](#values-linkrunner-gives-you).
5. Under **Assignments**, choose the people or groups who use Linkrunner, then click **Save**.

Send support:

- **Issuer URL**: your Okta URL, such as `https://your-company.okta.com`
- **Client ID** and **Client secret**, from the app's **General** tab

## Microsoft Entra ID

Microsoft Entra ID was called Azure Active Directory (Azure AD). Create an OIDC app registration:

1. In the Microsoft Entra admin center, go to **App registrations** and click **New registration**.
2. Name it Linkrunner. Under **Supported account types**, choose accounts in this organizational directory only.
3. Under **Redirect URI**, choose **Web** and enter the OIDC redirect URI from [Values Linkrunner gives you](#values-linkrunner-gives-you). Click **Register**.
4. Go to **Certificates & secrets**, click **New client secret**, and copy its **Value**. Entra shows it only once.
5. Go to **Token configuration**, click **Add optional claim**, choose **ID**, and add `email`.
6. To limit who can sign in, open the app in **Enterprise applications**, set **Assignment required** to **Yes** under **Properties**, and assign people or groups under **Users and groups**.

Each person needs an email address in Entra ID that matches their Linkrunner email.

Send support:

- **Issuer URL**: `https://login.microsoftonline.com/<tenant-id>/v2.0`, with your **Directory (tenant) ID** from the app's **Overview**
- **Client ID**: the **Application (client) ID** from the app's **Overview**
- **Client secret**: the value you copied in step 4

## Google Workspace

You can connect Google Workspace with SAML or OIDC. Pick one.

### SAML (custom SAML app)

1. In the Google Admin console, go to **Apps → Web and mobile apps**, click **Add app**, then **Add custom SAML app**.
2. Name it Linkrunner and click **Continue**.
3. Copy the **SSO URL**, **Entity ID** and **Certificate**, then click **Continue**.
4. Set **ACS URL** to the SAML ACS URL and **Entity ID** to the SAML service provider entity ID from [Values Linkrunner gives you](#values-linkrunner-gives-you).
5. Set **Name ID format** to **EMAIL** and **Name ID** to **Basic Information → Primary email**. Click **Continue**, then **Finish**.
6. Open the app's **User access** and turn it **ON** for the organizational units or groups who use Linkrunner.

Send support the SSO URL (sign-in URL), Entity ID and Certificate from step 3.

### OIDC (OAuth client)

1. In the Google Cloud console, use a project that belongs to your Google Workspace organization.
2. Set up the OAuth consent screen with the user type **Internal**, so only people in your organization can use it.
3. Go to **APIs & Services → Credentials**, click **Create credentials → OAuth client ID**, and choose **Web application**.
4. Under **Authorized redirect URIs**, add the OIDC redirect URI from [Values Linkrunner gives you](#values-linkrunner-gives-you). Click **Create**.

Send support:

- **Issuer URL**: `https://accounts.google.com`
- **Client ID** and **Client secret** of the OAuth client

## Any SAML 2.0 provider {#any-saml-provider}

For another IdP, create a SAML 2.0 app with these settings.

What you enter in your IdP, from [Values Linkrunner gives you](#values-linkrunner-gives-you):

- **ACS URL**: the SAML ACS URL
- **Entity ID** (audience): the SAML service provider entity ID
- **Metadata URL**: the SAML service provider metadata URL, if your IdP can read settings from it
- **NameID**: the person's email address, in the `emailAddress` format

What you send support:

- **Sign-in URL**: your IdP's single sign-on URL for the app
- **Entity ID**: your IdP's entity ID (issuer)
- **Signing certificate**: the X.509 certificate your IdP signs with

## Remove someone's access {#remove-access}

Removing a person in your IdP stops their SSO sign-ins. It does not end Linkrunner sessions they already have open, and they can still sign in with Google or an email link. To end their access:

1. Remove them from your projects in [Settings → Members](https://dashboard.linkrunner.io/dashboard/settings/members).
2. Sign them out of every device from Linkrunner settings. See [Sign a teammate out of every device](/features/sign-in-security#sign-a-teammate-out-of-every-device). If that option is not available for them, ask [support@linkrunner.io](mailto:support@linkrunner.io).

To turn SSO off for your domain, contact support.

## Troubleshooting

**The sign-in page says SSO isn't set up for this email's company.**
SSO is not on yet for that domain, the domain is not verified yet, or the email is not on the domain you set up. Check the DNS record and the email the person typed.

**The sign-in page says SSO sign-in didn't work.**
Your IdP did not finish the sign-in, or the person has no Linkrunner account with that email. Check that the app is assigned to them in your IdP, and that their IdP email matches their Linkrunner email. If they have no account yet, [invite them](/features/add-teammates#add-a-teammate-to-your-project).

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
