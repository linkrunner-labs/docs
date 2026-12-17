---
title: "Auto-pay"
description: "Approve once with your bank and pay each invoice automatically, up to a monthly limit you set"
---

# Auto-pay

<p class="vp-lead">Approve once with your bank and pay each invoice automatically, up to a monthly limit you set</p>

With auto-pay on, each invoice is charged 3 days after we email it, to the bank account, UPI or card you approved. You still get the invoice email first, so you have time to check it or pay it another way. An invoice that would take the month over your limit is never charged automatically.

<Note>

Auto-pay is for **INR invoices**. It is being rolled out account by account. If you do not see **Auto-pay** on your [billing page](https://dashboard.linkrunner.io/dashboard/usage), contact <support@linkrunner.io>. Project admins and [finance members](/billing/finance-role) can set it up.

</Note>

<img src="/images/billing/auto-pay-off.webp" alt="The Auto-pay card on the Usage and Billing page, with the Set up auto-pay button" />

## 1. Set up auto-pay

Open your [billing page](https://dashboard.linkrunner.io/dashboard/usage) and click **Set up auto-pay**. Nothing is charged during setup. UPI and cards may show a ₹1 check that is refunded.

<Steps>

<Step title="Choose a monthly limit">

This is the most auto-pay will charge for invoices dated in one calendar month. We suggest a limit based on your highest invoice so far, or you can enter your own, from ₹1,000 up to ₹1 crore.

</Step>

<Step title="Choose how to pay">

| Method | Limit |
| --- | --- |
| **Bank account (eNACH)**, recommended | Up to ₹1 crore |
| **UPI AutoPay** | Up to ₹15,000 |
| **Credit or debit card** | Up to ₹15,000 |

A bank account needs no OTP on any charge. You approve it once with net banking or a debit card.

RBI rules require your approval on every UPI or card charge above ₹15,000, so those methods are only offered for lower limits.

</Step>

<Step title="Add a mobile number and your TDS choice">

Cashfree and your bank use it for mandate and charge alerts. Use your finance owner's number.

Turn on **We deduct TDS** if you deduct TDS on our invoices. Each charge is then the invoice minus 2% TDS on its value before GST. Share the TDS certificate with us each quarter.

</Step>

<Step title="Check and approve with your bank">

Review the summary, tick the authorisation, and click **Approve with my bank**. A secure page from our payment partner, Cashfree, opens. Pick your bank and approve.

</Step>

</Steps>

<img src="/images/billing/auto-pay-setup-limit.webp" alt="Step 1 of the Set up auto-pay dialog, with the monthly limit, how to pay, the mobile number, and the TDS switch" />

The summary also shows the **mandate ceiling**. This is the amount your bank approves. For a bank account it is at least ₹5,00,000, so you can raise the limit later without approving again. For UPI and cards it is ₹15,000.

<img src="/images/billing/auto-pay-setup-review.webp" alt="Step 2 of the Set up auto-pay dialog, showing the limit, payment method, timing, TDS, mandate ceiling, and the authorisation checkbox" />

## 2. Wait for your bank to confirm

After you approve, the card shows **Waiting for bank approval**. Banks usually confirm within minutes, and take at most 2 working days for a bank account. The card updates on its own. Pay invoices as usual until then.

<img src="/images/billing/auto-pay-waiting.webp" alt="The Auto-pay card showing Waiting for bank approval, with Check again and Manage buttons" />

## 3. How invoices are charged

Auto-pay starts with your **next invoice**. Invoices issued before you turned it on are not charged automatically.

Once the card shows **On**, it lists the next charge, how much of your monthly limit is used, and the account you are paying from.

<img src="/images/billing/auto-pay-on.webp" alt="The Auto-pay card turned on, showing the next charge and its date, the monthly limit and how much is used, and the bank account" />

For each new invoice:

1. We email the invoice as usual.
2. Your billing page shows when it will be charged.
3. Three days after the invoice email, the amount is debited, and you get the usual payment confirmation and receipt.

<img src="/images/billing/auto-pay-invoice-banner.webp" alt="A banner on the billing page saying the November 2026 invoice will be auto-paid on 19th December 2026" />

The amount charged is what you still owe:

```
Invoice total - Wallet balance used - TDS (if you deduct it) = Amount charged
```

If you use the [Linkrunner Wallet](/billing/wallet), your balance is used first, and auto-pay only charges the rest.

<Tip>

Want to pay an invoice yourself? Click **Pay Now** and pay by card, UPI, or netbanking before the charge date. The scheduled auto-pay charge for that invoice is cancelled, so you are not charged twice. A bank transfer cancels it only once we match your transfer, so leave at least 2 working days.

</Tip>

### When an invoice is over your limit

If an invoice would take its month over your limit, it is never charged automatically, not even after the month ends. The card tells you which invoice it is. Pay it from the invoices table, or click **Raise limit** so the next invoices fit.

<img src="/images/billing/auto-pay-over-limit.webp" alt="The Auto-pay card with a warning that an invoice is above what is left of the monthly limit, and a Raise limit button" />

## 4. Change the limit or turn off auto-pay

Click **Manage** on the Auto-pay card.

- **Change the limit.** Pick a new limit up to your mandate ceiling and click **Save**. It applies from the next charge. A limit above the ceiling needs a new mandate: turn auto-pay off and set it up again.
- **Change TDS.** Turn **We deduct TDS** on or off and click **Save**.
- **Turn off.** Click **Turn off auto-pay**, then **Turn off** to confirm. New charges stop straight away and the bank mandate is cancelled. A charge your bank is already processing may still go through.

<img src="/images/billing/auto-pay-manage.webp" alt="The Manage auto-pay dialog, with the monthly limit options, the TDS switch, the mandate ceiling, and the Turn off auto-pay button" />

## Troubleshooting

<AccordionGroup>

<Accordion title="A charge failed">

Linkrunner does not retry a failed charge. The invoice stays pending, so pay it from the invoices table as usual. Check that the account has enough balance before the next invoice. If your bank declined the mandate itself, the card shows **Set up again**.

</Accordion>

<Accordion title="The card shows Paused">

Your bank or Cashfree has put the mandate on hold, so nothing is charged. Pay invoices from the invoices table until it is active again, or contact <support@linkrunner.io>.

</Accordion>

<Accordion title="I closed the bank page without approving">

Nothing was set up and nothing is charged. Click **Set up again** on the Auto-pay card.

</Accordion>

<Accordion title="An invoice was not charged automatically">

Auto-pay skips an invoice when:

- it was issued before auto-pay was on
- it would take its month over your limit (the card shows this)
- your wallet balance already covered it
- an earlier charge for it failed
- the invoice is more than 7 days old
- auto-pay is paused, or you already paid it another way

Pay a skipped invoice from the invoices table as usual.

</Accordion>

<Accordion title="Can I use auto-pay for a USD account?">

Not yet. Auto-pay works for INR invoices only. USD invoices are paid from the **Pay Now** dialog. See [Billing Overview](/billing/overview).

</Accordion>

<Accordion title="Does auto-pay change what I am billed?">

No. You are billed for attributed installs at your normal rate. Auto-pay only changes how the invoice is paid.

</Accordion>

</AccordionGroup>

**Need help?** Contact <support@linkrunner.io>
