---
title: "Auto-pay"
description: "Approve once and pay each invoice automatically, by bank account, UPI or card, up to a monthly limit you set"
---

# Auto-pay

<p class="vp-lead">Approve once and pay each invoice automatically, by bank account, UPI or card, up to a monthly limit you set</p>

Each invoice is charged 3 days after we email it, so you have time to check it or pay it another way. An invoice that would take the month over your limit is never charged automatically.

<Note>

Auto-pay is for **INR invoices**. Project admins and [finance members](/billing/finance-role) can set it up from the [billing page](https://dashboard.linkrunner.io/dashboard/usage). If you do not see **Auto-pay** there, add your company information first. If it is still missing, contact <support@linkrunner.io>.

</Note>

## Choose a payment method

| | Bank account, eNACH (Recommended) | UPI AutoPay | Credit or debit card |
| --- | --- | --- | --- |
| **Best for** | Most businesses, any invoice size | Small invoices | Small invoices |
| **Monthly limit** | ₹1,000 to ₹1 crore | ₹1,000 to ₹15,000 | ₹1,000 to ₹15,000 |
| **How you approve** | Net banking, debit card or Aadhaar, depending on your bank | Your UPI app, with your PIN | Card details and an OTP |
| **Charged at setup** | Nothing | ₹1, refunded | ₹1, refunded |
| **On each invoice** | No OTP | No PIN | No OTP |

**Not sure? Choose your bank account.** It is the only method that covers invoices above ₹15,000. RBI rules need your approval on every UPI or card charge above that amount, so we offer those two for lower limits only.

<Warning>

eNACH works only with a bank account that **one person can approve alone**. If your current account needs two or more signatories, use another account, or keep paying by [bank transfer](/billing/overview#pay-by-bank-transfer).

</Warning>

You may see only **Bank account (eNACH)** when you set up auto-pay. UPI and cards are not available on every account.

## 1. Set up auto-pay

Open your [billing page](https://dashboard.linkrunner.io/dashboard/usage) and click **Set up auto-pay**.

<img src="/images/billing/auto-pay-off.webp" alt="The Auto-pay card on the Usage and Billing page, with the Set up auto-pay button" />

<Steps>

<Step title="Choose a monthly limit">

This is the most auto-pay will charge for invoices dated in one calendar month. We suggest a limit based on your highest invoice so far. To use UPI or a card, choose **Custom** and enter ₹15,000 or less.

</Step>

<Step title="Choose how to pay">

Under **Pay from**, pick a payment method.

<img src="/images/billing/auto-pay-setup-limit.webp" alt="Step 1 of the Set up auto-pay dialog, with the monthly limit, how to pay, the mobile number, and the TDS switch" />

</Step>

<Step title="Add a mobile number and your TDS choice">

Your bank and our payment partner send mandate and charge alerts to this number. Use your finance owner's number.

Turn on **We deduct TDS** if you deduct TDS on our invoices. Each charge is then the invoice minus TDS on its value before GST. The switch shows the rate: the one [saved on your billing account](/billing/overview#pay-after-deducting-tds), or 2% if you have not set one.

</Step>

<Step title="Check and approve">

Review the summary, tick the authorisation, and click **Approve with my bank**. A secure page from our payment partner, Cashfree or Razorpay, opens. Approve there.

<img src="/images/billing/auto-pay-setup-review.webp" alt="Step 2 of the Set up auto-pay dialog, showing the limit, payment method, timing, TDS, mandate ceiling, and the authorisation checkbox" />

</Step>

</Steps>

Your bank shows the **mandate ceiling**, not your monthly limit. It is higher, so you can raise the limit later without approving again: at least ₹5,00,000 for a bank account, and ₹15,000 for UPI and cards. We still never charge more than your monthly limit.

## 2. Wait for the confirmation

The card shows **Waiting for bank approval** until your bank confirms. Banks usually confirm within minutes, and take at most 2 working days. Pay invoices as usual until the card shows **On**.

<img src="/images/billing/auto-pay-waiting.webp" alt="The Auto-pay card showing Waiting for bank approval, with Check again and Manage buttons" />

## 3. How each invoice is paid

Auto-pay starts with your **next invoice**. Invoices issued before you turned it on are not charged automatically.

For an invoice dated 1st January:

| Date | What happens |
| --- | --- |
| 1st January | We email the invoice as usual |
| 2nd January | We email you the amount and the charge date |
| 4th January | Your bank account, UPI or card is charged |

You get the usual payment confirmation and receipt once your bank confirms the payment. Your billing page shows the next charge and how much of your monthly limit is used.

<img src="/images/billing/auto-pay-on.webp" alt="The Auto-pay card turned on, showing the next charge and its date, the monthly limit and how much is used, and the bank account" />

The amount charged is what you still owe:

```
Invoice total - Wallet balance used - TDS (if you deduct it) = Amount charged
```

If you use the [Linkrunner Wallet](/billing/wallet), your balance is used first, and auto-pay only charges the rest.

### Pay an invoice yourself

Click **Pay Now** and pay **before the charge date**. The auto-pay charge for that invoice is then cancelled. A bank transfer cancels it as soon as you submit your UTR, or keeps it on hold until we match the transfer.

<Warning>

Do not pay the same invoice again on its charge date. Your bank may already be processing the auto-pay charge, and it cannot always be stopped. If you do pay twice, contact <support@linkrunner.io> about a refund.

</Warning>

### When an invoice is over your limit

An invoice that would take its month over your limit is never charged automatically, not even after the month ends. The card tells you which invoice it is. Pay it from the invoices table, or click **Raise limit** so the next invoices fit.

<img src="/images/billing/auto-pay-over-limit.webp" alt="The Auto-pay card with a warning that an invoice is above what is left of the monthly limit, and a Raise limit button" />

## 4. Change or turn off auto-pay

Click **Manage** on the Auto-pay card.

- **Change the limit.** Pick a new limit up to your mandate ceiling and click **Save**. It applies to your next invoices. Lowering it may not stop a charge that is already scheduled.
- **Change TDS.** Turn **We deduct TDS** on or off and click **Save**.
- **Change the payment method or go above the ceiling.** Turn auto-pay off and set it up again.
- **Turn off.** Click **Turn off auto-pay**, then **Turn off** to confirm. New charges stop straight away and the mandate is cancelled. A charge your bank is already processing may still go through.

<img src="/images/billing/auto-pay-manage.webp" alt="The Manage auto-pay dialog, with the monthly limit options, the TDS switch, the mandate ceiling, and the Turn off auto-pay button" />

## Troubleshooting

<AccordionGroup>

<Accordion title="My bank rejected the approval">

The most common reasons are an account with more than one signatory, or a bank that does not offer the option you picked. Click **Set up again** and try another way to approve, or another account. If it still fails, pay by [bank transfer](/billing/overview#pay-by-bank-transfer) and contact <support@linkrunner.io>.

</Accordion>

<Accordion title="A charge failed">

We do not retry a failed charge. The invoice stays pending, so pay it from the invoices table as usual. Check that the account has enough balance before the next invoice.

</Accordion>

<Accordion title="The card shows Paused">

Your bank or our payment partner has put the mandate on hold. Pay invoices from the invoices table until the card shows **On** again. If it stays paused, turn auto-pay off and set it up again.

</Accordion>

<Accordion title="I closed the approval page without approving">

Nothing was set up and nothing is charged. Click **Set up again** on the Auto-pay card.

</Accordion>

<Accordion title="An invoice was not charged automatically">

Auto-pay skips an invoice when:

- it was issued before auto-pay was on
- it would take its month over your limit (the card shows this)
- your wallet balance already covered it
- an earlier charge for it failed
- the invoice is more than 7 days old
- it has a credit note, or we sent you a separate payment link for it
- auto-pay is paused, or you already paid it another way

Pay a skipped invoice from the invoices table as usual.

</Accordion>

<Accordion title="Can I use auto-pay for a USD account?">

Not yet. Auto-pay works for INR invoices only. USD invoices are paid from the **Pay Now** dialog. See [Billing Overview](/billing/overview).

</Accordion>

</AccordionGroup>

**Need help?** Contact <support@linkrunner.io>
