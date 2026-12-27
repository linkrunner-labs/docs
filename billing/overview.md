---
title: "Billing Overview"
description: "Understand how billing works on Linkrunner"
---

# Billing Overview

<p class="vp-lead">Understand how billing works on Linkrunner</p>

## Pricing Plans

Linkrunner offers three plans based on your stage and scale:

| Plan           | Best For               | Price                                       |
| -------------- | ---------------------- | ------------------------------------------- |
| **Free**       | Testing and evaluation | $0 (up to 25,000 installs)                  |
| **Growth**     | Production apps        | From $0.012/install, decreasing with volume |
| **Enterprise** | High-volume apps       | Custom pricing                              |

<Tip>

You can start on the Free plan and upgrade anytime from your [dashboard billing page](https://dashboard.linkrunner.io/dashboard/billing).

</Tip>

## Billable Installs

Every **attributed** install is billable. An attributed install is one Linkrunner can match to a click or impression on a paid or owned marketing source within the attribution window.

**Organic installs are free.** If there's no matching click or impression, we don't bill for it.

**Reinstalls count if they're attributed.** If a user reinstalls your app from a new ad, it's a new billable install. If they reinstall on their own, it's organic and free.

We never bill the same install twice.

## Retargeting & Reattribution

Retargeting that brings back a user who uninstalled your app is billed exactly like any other install. There's no separate retargeting rate.

**A reattributed user is a billable install.** Reattribution is when a user uninstalls your app, returns through a paid or owned source, and reinstalls within the [reattribution window](/features/remarketing). It counts as one attributed install at your normal per-install tier rate.

**Re-engaging an active user is free.** We only ever count installs. If an existing user taps a retargeting ad without reinstalling, there's no new install, so there's nothing to bill.

We never bill the same install twice. A user counts once per attributed install, whether it's their first install or a reattribution.

<Note>

The reattribution eligibility window (default 90 days) is configurable per project. See [Remarketing & Reattribution](/features/remarketing) for how returns are attributed.

</Note>

## Free Installs

Every new account receives a **one-time pool of 25,000 free installs**. This pool is shared across all projects in your account. It is not per-project.

- Free installs are consumed as your apps receive attributed installs
- Once the pool is exhausted, you'll need to be on a paid plan to continue tracking
- The free pool does not reset monthly

<Note>

If a specific project needs its own dedicated free install allocation, contact support to set up a per-project override.

</Note>

## Volume-Based Pricing

On the Growth plan, your per-install cost decreases as your volume increases. All installs within a billing month are charged at the same tier rate based on your total volume for that month.

Higher volume means a lower rate on **every** install, not just the ones above a threshold. Combined with postpaid billing, this means you never overpay: your rate automatically adjusts to your actual usage each month.

For your exact rate card, for installs, in-app events and web, visit the [billing page](https://dashboard.linkrunner.io/dashboard/billing) in your dashboard. Project admins and finance members see the prices.

## In-app events

Custom events and completed payments your app sends are counted each calendar month.

| Events in a month | Price |
| --- | --- |
| First 2,000,000 | Free |
| Above 2,000,000 | $50 per million (₹5,000 per million on INR billing), charged pro rata |

The free 2,000,000 resets every month. Unlike free installs, it is not a one-time pool. Accounts with a project created before 3rd November 2026 are not charged for in-app events unless their rate card says otherwise; their [billing page](https://dashboard.linkrunner.io/dashboard/billing) shows the count marked **Not charged**.

## Web

Web attribution is priced per monthly active web visitor: $10 per 10,000 visitors (₹1,000 per 10,000 on INR billing), charged pro rata. It is charged only when web attribution is on your rate card.

## Taxes

Prices are exclusive of taxes. Indian accounts get a GST tax invoice that carries Linkrunner's GSTIN.

## Pay After You Use, Not Before

Unlike most attribution platforms that require upfront commitments or annual contracts, Linkrunner billing is **monthly** and **postpaid**. You only pay after the month is over for the installs you actually used.

- No upfront payments or prepaid credits
- No annual contracts or long-term lock-ins
- No minimum spend requirements
- Invoices are generated on the **1st of each month**, covering usage from the prior calendar month

<Tip>

This means you can scale up during a big launch and scale back down the next month. You'll only ever pay for what you used.

</Tip>

## Invoices & Payments

View and pay invoices from your [dashboard billing page](https://dashboard.linkrunner.io/dashboard/billing). Click **Pay Now** on a pending invoice to see every option available to you.

**Supported payment methods:**

- Bank transfer (INR invoices)
- [Linkrunner Wallet](/billing/wallet)
- [Auto-pay](/billing/auto-pay) (INR invoices, up to a monthly limit you set)
- Razorpay (cards, UPI, netbanking)
- Cashfree (cards, UPI, netbanking, for INR invoices)
- Stripe (cards, for USD invoices)
- PayPal

Your project admins and finance members get an email when a new invoice is ready. To give your finance team access to billing without access to anything else, see [Add your finance team](/billing/finance-role).

### Pay by bank transfer

Available for **INR invoices**. The **Pay Now** dialog shows the account name, account number, IFSC, and the exact amount due.

<img src="/images/billing/pay-invoice-bank-transfer.webp" alt="The Pay Now dialog, showing the amount due, the account to transfer to, and the field for your transfer reference" />

<Steps>

<Step title="Transfer the amount due">

Transfer the **full amount shown** from your bank. An invoice is settled in full or not at all, so a partial transfer cannot clear it. If you deduct TDS, [set your rate](#pay-after-deducting-tds) first, so the amount shown is the one after TDS.

</Step>

<Step title="Submit your reference">

Paste the UTR (transaction reference) from your bank into **Transfer reference (UTR)** and click **Submit reference**. Do this straight after transferring. You do not need to wait for the money to arrive.

</Step>

<Step title="We match it and mark the invoice paid">

We check the reference against our bank statement and mark the invoice paid. It stays **Pending** until then, and you get a confirmation email with a receipt once it clears.

</Step>

</Steps>

<Note>

Each reference can be used only once, and one transfer clears one invoice. If you mistype it, submit the correct one after the first is rejected.

</Note>

### Pay by card, UPI, or netbanking

Click the payment link in the **Pay Now** dialog. It opens a hosted payment page, and the invoice is marked paid as soon as the payment succeeds. There is no approval step.

### Pay after deducting TDS

If your company deducts TDS (tax deducted at source) when it pays Linkrunner, set your rate once. **Pay Now** then asks for the amount after TDS, by payment link or bank transfer. This is for accounts billed in **INR**. The default is 0%, which means you pay the full amount.

<Steps>

<Step title="Set your TDS rate">

On your [billing page](https://dashboard.linkrunner.io/dashboard/billing), click **Manage Billing**. Under **TDS you deduct**, pick 1%, 2% or 10%, then click **Save Changes**. Project admins and finance members can change it. If you are already in the **Pay Now** dialog, click **Deducting TDS? Set your rate** to get to the same setting.

If you are not sure which rate applies, ask your accountant. If you deduct a different rate, email <support@linkrunner.io> before you pay.

<img src="/images/billing/tds-rate-setting.webp" alt="The TDS you deduct setting in Manage Billing, with 2% selected" />

</Step>

<Step title="Pay the amount after TDS">

Click **Pay Now** on the invoice. The dialog shows the amount due, the TDS and what you pay.

<img src="/images/billing/pay-invoice-after-tds.webp" alt="The Pay Now dialog, showing the amount due, 2% TDS on the value before GST, and the lower amount to pay" />

- **Payment link:** click the **Pay online** button, which shows the amount after TDS. To send the link to the person who makes the payment, click **Copy link**.
- **Bank transfer:** transfer the amount after TDS, then submit your UTR as usual. Use this if the dialog says online payment after TDS is not available for the invoice.

</Step>

<Step title="Send us your TDS certificate">

Deposit the TDS with the government, then email your TDS certificate (Form 16A) to <support@linkrunner.io> each quarter.

</Step>

</Steps>

TDS is worked out on the value **before GST**. For example, at 2%:

| | Amount |
| --- | --- |
| Value before GST | ₹10,000 |
| GST at 18% | ₹1,800 |
| Invoice total | ₹11,800 |
| TDS, 2% of ₹10,000 | ₹200 |
| **You pay** | **₹11,600** |

Once your payment clears, the invoice is marked paid in full. The invoice PDF still shows the full amount, because deducting TDS does not change the invoice or its GST.

<Note>

- **Changed your rate?** Open **Pay Now** again and send the new link. A link you copied earlier is for the old amount.
- **Using the wallet?** The [Linkrunner Wallet](/billing/wallet) pays invoices in full, without deducting TDS. The exception is an [auto-pay](/billing/auto-pay) charge that failed: if you deduct TDS, the wallet pays the amount after TDS.
- **Paid earlier invoices in full?** To adjust the TDS you missed, email <support@linkrunner.io> before you pay the next invoice.

</Note>

### Pay from your wallet

If your account has the wallet enabled, a pending invoice is settled from your balance automatically. See [Linkrunner Wallet](/billing/wallet).

### Pay automatically

Approve once with your bank, and each invoice is charged 3 days after we email it, up to a monthly limit you set. See [Auto-pay](/billing/auto-pay).

### Download an invoice or receipt

Download links on the billing page are created when the page loads and expire after 15 minutes. If the tab has been open longer, refresh the page and download again. The PDF attached to the invoice email does not expire.

### If an invoice is wrong

If an invoice shows a different rate from your agreement, or the wrong company name, address, GST number or tax type, don't pay it. Email <support@linkrunner.io> with the invoice number and what needs to change, and attach your tax certificate for tax details. We cancel the invoice and issue a corrected one on your billing page.

## What happens when an invoice is overdue?

| Timeline | Action                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------- |
| Day 1    | Invoice generated and payment link sent                                                           |
| Day 5    | Payment reminder sent                                                                             |
| Day 30   | Account access restricted. Dashboard and reporting API stop until the outstanding invoice is paid |

<Note>

Attribution tracking continues uninterrupted while access is restricted. **No data is lost**. Dashboard and reporting API access reactivate automatically as soon as the outstanding invoice is cleared.

</Note>

## Billing Setup

Before your first invoice, you'll need to complete your billing profile:

<Steps>

<Step title="Add company details">

Enter your company name, address, and tax ID (e.g., GST number) in the billing settings.

</Step>

<Step title="Select your currency">

Choose between **USD** and **INR**. This determines the currency for all future invoices. Once set, your billing currency cannot be changed from the dashboard. Contact <support@linkrunner.io> if you need to update it.

If you choose INR and your company deducts TDS, [set your TDS rate](#pay-after-deducting-tds) here too.

</Step>

<Step title="Review your plan">

Confirm your plan selection and verify your rate card on the billing page.

</Step>

</Steps>

Manage all billing settings from your [dashboard](https://dashboard.linkrunner.io/dashboard/billing).

**Need help?** Contact <support@linkrunner.io>
