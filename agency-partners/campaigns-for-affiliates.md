---
title: "Agency Campaigns for Affiliates"
description: "Let your agency create campaigns for your affiliate partners, and see what you, the agency, and the affiliate each see"
---

# Agency Campaigns for Affiliates

<p class="vp-lead">Let your agency create campaigns for your affiliate partners, and see what you, the agency, and the affiliate each see</p>

Your agency can run your affiliate partners for you. The agency creates each tracking link inside your project and picks the affiliate as its ad channel. Installs and events are credited to the affiliate, so their postbacks fire as usual, and the campaign is marked with the agency that built it.

| Who                    | What they do                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| **You (the customer)** | Connect the affiliates and the agency, and let the agency create campaigns.                    |
| **Agency**             | Creates a campaign for each affiliate and shares the link with them.                           |
| **Affiliate**          | Sends traffic to the link and receives postbacks for the installs and events credited to them. |

The examples on this page use **Acme Finance** (the customer), **Brightline Media** (the agency), and **Orbit Ads** and **Nova Rewards** (affiliates). All data is made up.

## 1. Connect your affiliate partners

Open [**Integrations → Affiliate Partners**](https://dashboard.linkrunner.io/dashboard/integrations?category=affiliate-partners). Every affiliate on Linkrunner has a card here. Click **Connect** on each one you work with.

![Nova Rewards and Orbit Ads connected, Zenith Clicks with Connect, under Integrations → Affiliate Partners](/images/agency-partners/affiliates-connected.webp)

A connected card shows **Not configured** until the affiliate maps which of your events they receive. They do this from their own account, see [Event mapping](/affiliate-partners/event-mapping).

<Note>

Your affiliate is not listed? Click **Suggest Affiliate Partner** at the top of the section, or ask them to [create an affiliate account](/affiliate-partners/create-account). Their card appears once Linkrunner approves it.

</Note>

## 2. Engage your agency and let it create campaigns

Scroll down to [**Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies) and click **Connect** on your agency, or **Invite Agency** if they are not on Linkrunner yet. See [Invite an agency](/agency-partners/invite-an-agency).

![Brightline Media connected under Integrations → Agencies, with Configure marked 1](/images/agency-partners/agency-access-open-configure.webp)

The agency's page opens as soon as you connect, and **Configure** (1) opens it again later. Turn on **App campaigns → Edit** so the agency can create campaigns, then click **Save**. See [Control agency access](/agency-partners/control-agency-access) for every switch.

## 3. The agency creates a campaign for the affiliate

The agency does this from their own Linkrunner account. Send them these steps.

<Steps>

<Step title="Open the customer's project">

Sign in to [Linkrunner Dashboard](https://dashboard.linkrunner.io), pick the customer's project from the project picker, open [**All Campaigns**](https://dashboard.linkrunner.io/dashboard/campaigns) and click **Create Link**.

</Step>

<Step title="Name the campaign">

Enter a **Campaign Name** that names the affiliate, so everyone recognises it.

![Campaign name and display ID in the agency's Create Link form](/images/agency-partners/affiliate-campaign-form.webp)

</Step>

<Step title="Pick the affiliate as Ad Channel">

Start typing the affiliate's name under **Ad Channel**, right below deep linking, and pick it. Affiliates appear in the list only once the customer has connected them.

![Ad Channel filtered to a connected affiliate](/images/create-trackable-link/04-ad-channel.webp)

</Step>

<Step title="Create and share the link">

Click **Create Campaign**, then send the link to the affiliate.

![Campaign created for Orbit Ads](/images/agency-partners/affiliate-campaign-created.webp)

</Step>

</Steps>

<Warning>

Pick the affiliate under **Ad Channel**. A campaign with no ad channel is not credited to the affiliate, and they receive no postbacks for it.

</Warning>

## 4. What each of you sees on the campaigns page

Everyone opens the same campaign list (**App Campaigns** in your sidebar, **All Campaigns** for the agency and the affiliate), but each account sees a different slice of it.

### You (the customer)

You see every campaign in your project. A campaign the agency built for an affiliate carries two logos next to its name: the affiliate's and the agency's.

![The customer's campaign list: every campaign, with affiliate and agency logos](/images/agency-partners/campaigns-customer.webp)

Hover over a logo to see what it means. The affiliate's logo reads **Attributed to Orbit Ads**, and the agency's reads **Built by Brightline Media**.

![Hovering the agency's logo shows Built by Brightline Media](/images/agency-partners/campaigns-built-by-tooltip.webp)

### The agency

The agency sees the campaigns it built, each with the affiliate's logo next to its name, and the campaigns credited to it. Spend and revenue columns appear only if you turned on **Revenue & spend** for them.

![The agency's campaign list, limited to the campaigns it built](/images/agency-partners/campaigns-agency.webp)

### The affiliate

The affiliate sees only the campaigns attributed to it, including those the agency built for it, with the agency's logo on them. It never sees your spend or revenue, your other partners' campaigns, or your own campaigns. Whether it sees sign-ups is your choice. See [Show or hide sign-ups for partners](/affiliate-partners/hide-sign-ups).

![The affiliate's campaign list, limited to campaigns attributed to it](/images/agency-partners/campaigns-affiliate.webp)

### Side by side

|                                  | You (customer) | Agency                                                                                                                                | Affiliate                                                                                |
| -------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Campaigns listed                 | All            | Only the ones it built or that are credited to it. You can widen this in [Control agency access](/agency-partners/control-agency-access#3-choose-how-much-data). | Only the ones attributed to it                                                           |
| Clicks, installs, sign-ups       | Yes            | Sign-ups unless you turn off **Sign-ups** for the agency                                                                                                                                | Clicks and installs. Sign-ups only if you [show them](/affiliate-partners/hide-sign-ups) |
| Spend, revenue, ROAS             | Yes            | Only with **Revenue & spend** on                                                                                                      | Never                                                                                    |
| Channels tab and overview totals | Yes            | Only if you turn them on                                                                                                              | No                                                                                       |
| Create campaigns                 | Yes            | With **App campaigns → Edit**                                                                                                         | Its own links only                                                                       |
| Edit campaigns                   | Yes            | With **App campaigns → Edit**. See [Edit a campaign](/agency-partners/edit-campaign).                                                 | Rename only. See [Edit a campaign](/affiliate-partners/edit-campaign).                   |
| Delete campaigns                 | Yes            | No                                                                                                                                    | No                                                                                       |

## Troubleshooting

**The affiliate is missing from the agency's Ad Channel list.**
You have not connected that affiliate, or nobody from the affiliate has joined their Linkrunner account yet. Connect them in [**Integrations → Affiliate Partners**](https://dashboard.linkrunner.io/dashboard/integrations?category=affiliate-partners), and ask the affiliate to accept their invitation.

**"That partner is not connected to this project".**
Same cause as above. The agency can only pick affiliates you have connected.

**The agency has no Create Link button.**
Turn on **App campaigns → Edit** on the agency's page, which you open with **Configure** in [**Integrations → Agencies**](https://dashboard.linkrunner.io/dashboard/integrations?category=agencies). See [Control agency access](/agency-partners/control-agency-access).

**The affiliate cannot see a campaign the agency made.**
The agency left **Ad Channel** empty or picked another channel. The affiliate only sees campaigns attributed to them. Ask the agency to create a new campaign with the affiliate as **Ad Channel**.

**Need help?** Contact <support@linkrunner.io>
