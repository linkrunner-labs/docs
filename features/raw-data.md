---
title: "Raw data: download installs, events, re-engagements and clicks"
description: "How to download one row per install, event, re-engagement or click from Linkrunner as a CSV file, pick its fields, and what the limits are."
---

# Raw data: download installs, events, re-engagements and clicks

<p class="vp-lead">How to download one row per install, event, re-engagement or click from Linkrunner as a CSV file, pick its fields, and what the limits are.</p>

**Raw data gives you one row for each install, event, re-engagement or click on your project, as a file.** You choose the dataset, the dates and the fields. Linkrunner builds the file in the background and emails you when it is ready.

Open **Reports → Raw data** in the [dashboard](https://dashboard.linkrunner.io/dashboard/reports/raw-data).

<Note>

Project admins and members can download raw data. Agency accounts cannot, so ask the project's admin to export it. Device IDs, such as the GAID, are only for admins and are left out by default.

</Note>

## Download a file

<Steps>

<Step title="Pick a dataset">

Choose one of the four datasets.

| Dataset | What each row is |
| --- | --- |
| **Installs** | One install, with its attribution, device and click details. |
| **Events** | One sign-up, payment or custom event, with the user, campaign and device it came from. |
| **Re-engagements** | Retargeting rows: every re-engagement, then every reinstall, in one file. |
| **Clicks** | One tracked link click, with its click IDs, source, link and device. A link your installed app passed to `handleDeeplink` is also here, with **Source** `deeplink`. |

</Step>

<Step title="Choose the dates">

Pick a date range of up to 90 days. It cannot end after today. Days are whole days in your project's time zone, and the first and last day are both included.

</Step>

<Step title="Narrow the rows">

Use **Include** to narrow the rows. For **Installs** the choices are **All installs**, **Attributed** and **Organic**.

</Step>

<Step title="Pick the fields">

The **Fields** list shows how many you picked, for example 22 of 64. A useful set is already picked. Fields are grouped, and for **Installs** the groups are **Attribution**, **Device and user**, **Click IDs**, **Reinstall** and **Fraud**. Click **Pick all** to select every field you can export. Pick at least one field.

</Step>

<Step title="Choose the file and download">

Choose **CSV** or **CSV (zipped)**, then click **Download**. You get an email when the file is ready.

</Step>

</Steps>

## Recent downloads

**Recent downloads** lists your own downloads for this project, newest first. Each row shows what you asked for, such as **Installs · 22 fields**, with its **Period**, **Rows** and **Status**.

| Status | Meaning |
| --- | --- |
| **Preparing** | The file is being built. The list refreshes while a file is preparing. |
| **Ready** | Click **Download** to get the file. |
| **Failed** | The file could not be built. See [Troubleshooting](#troubleshooting). |

Files are kept for 7 days. After that the row leaves the list and you need to download again.

## Limits

| Limit | Value |
| --- | --- |
| Date range | Up to 90 days at a time |
| Rows in one file | 1,000,000 |
| Size of one file | About 450 MB |
| Time to keep a file | 7 days |

A file that goes over a limit fails with a message. Linkrunner also asks you to wait if you request several downloads within a few minutes.

## Troubleshooting

**The Download button is greyed out.**
The page says why under the button. Pick at least one field, and choose 90 days or fewer.

**A download says Failed.**
The file went over the row or size limit, or took too long to build. Choose a shorter date range or fewer fields, then download again.

**A download is Ready but has no file.**
The dates and filters you chose had no rows. Choose different dates or **Include** settings.

**"You've requested several raw data exports in the last few minutes."**
Wait for the time shown, then download again.

**I cannot see device IDs.**
Only project admins can export them. Ask an admin to download the file.

To get campaign numbers on a schedule instead, see [Reports](/features/reports). Exports from **Settings** and from a campaign's drawer are described in [Data Export](/features/data-export).

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
