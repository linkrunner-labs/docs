---
title: "Reports: send campaign numbers to email, Slack and WhatsApp"
description: "How to schedule a Linkrunner report that arrives as a table and a file by email, Slack or WhatsApp, and what happens when a destination stops working."
---

# Reports: send campaign numbers to email, Slack and WhatsApp

<p class="vp-lead">How to schedule a Linkrunner report that arrives as a table and a file by email, Slack or WhatsApp, and what happens when a destination stops working.</p>

**A report sends the same campaign table you see in the dashboard on a schedule.** Each run builds the table for a period you choose, then sends a short summary of it with the CSV or Excel file to every place you picked. You do not need to open the dashboard to get your numbers.

Open **Reports** in the [dashboard](https://dashboard.linkrunner.io/dashboard/reports) to see every report on the project, create one, or check what was sent.

<Note>

Reports are for project admins and members. Anyone with that access can see a project's reports. The person who made a report, or a project admin, can change, pause, run or delete it.

</Note>

## Create a report

<Steps>

<Step title="Pick a starting point">

Click **New report**. Start from a template, such as **Weekly campaign performance**, or choose **Start from scratch**.

</Step>

<Step title="Choose what the report holds">

Pick **App campaigns** or **Web campaigns**, then choose the columns. Choose **One row per** campaign, channel or day.

To narrow the table, filter by **Ad networks** or paste **Campaign IDs**. You can sort it and set **Up to this many rows**, from 1 to 500. A report can have up to 30 columns.

The preview shows your real numbers for the period you chose. Nothing is sent while you preview.

</Step>

<Step title="Set the schedule">

Choose **Once**, **Daily**, **Weekly** or **Monthly**, then the time and the time zone. Monthly reports run on a day from 1 to 28. The report uses your project's time zone unless you change it.

Choose the **Period** the table covers and the file type, **CSV** or **Excel**. See [Periods](#periods) for the dates each choice covers.

</Step>

<Step title="Pick where it goes">

Add up to 10 destinations: teammates by email, Slack channels, and WhatsApp. See [Where reports go](#where-reports-go).

</Step>

<Step title="Add conditions and a summary (optional)">

Use **Send only if** to skip a run that has nothing worth sending. Turn on **Add a short summary** to get a few plain sentences about the numbers with each send.

Click **Send a test to me** on the report to see what it looks like before the first scheduled run.

</Step>

</Steps>

You can also make a report from Ask AI. Ask for one and say "send this every Monday". These reports show **Made in** Ask AI in the list. You can change their schedule and where they go, but their contents can only be changed in Ask AI.

## Where reports go

| Destination | Who can receive it | What arrives |
| --- | --- | --- |
| Email | Teammates who are members of the project | The table summary with the file attached |
| Slack | Channels in the Slack workspace connected to the project | A short post with the file uploaded to the channel |
| WhatsApp | Your own connected number, or a group approved for the project | A short message, then the file as a document |

Each destination can have its own **Send only if** condition, so one report can go to a leadership channel every week and to a personal chat only when something changes.

### Slack

Slack channels appear in the picker once the Linkrunner Slack app is connected to your project. A channel that Linkrunner cannot post to is shown as unavailable, with the reason.

### WhatsApp

You can send to two kinds of chat:

- **Me on WhatsApp.** This goes only to your own number, and only while it is connected to Linkrunner. Connect it first in **Settings → MCP → WhatsApp**. See [Ask Linkrunner AI on WhatsApp](/features/whatsapp-ask-ai).
- **A group.** The Linkrunner team has to turn on Linkrunner AI for the group and choose the project it answers about. A group that is not approved for this project is shown as unavailable. Ask your Linkrunner contact to approve it.

If the file cannot be attached after the message went out, the message still counts as delivered and the run history says the file was not attached.

## Send only if

A condition lets a run go out only when the table is worth reading. A run that does not meet it is shown as **Not sent: the condition was not met**.

| Condition | What it checks |
| --- | --- |
| **Always send** | Nothing. Every run is sent. |
| **Only if it has enough rows** | The table has at least the number of rows you set. |
| **Only if a number passes a limit** | A column's **Total**, **Smallest**, **Largest** or **First row** is more than, at least, less than or at most a value you set. |

You can set one condition on the whole report and a different one on each destination.

## Periods

Every period is worked out in the report's time zone, from the moment the run is scheduled.

| Period | Dates covered |
| --- | --- |
| **Yesterday** | The day before the run |
| **Last 7 days** | The 7 days ending yesterday |
| **Last 30 days** | The 30 days ending yesterday |
| **Last week (Monday to Sunday)** | The previous Monday to Sunday |
| **Last month** | The whole previous calendar month |
| **This month so far** | The 1st of the month up to yesterday. On the 1st, it covers the whole previous month. |

## Manage a report

Open a report to see where it goes, its next run and its run history. From the report or the **Actions** menu you can:

- **Pause** and **Resume** it.
- **Run now** to send one extra run. You can do this up to 5 times a day for each report.
- **Send a test to me** to get the latest result yourself without sending it to anyone else.
- **Edit** the schedule, destinations and conditions. Editing a paused report keeps it paused.
- **Delete** it.

A **Once** report shows as **Done** after it runs. It cannot be resumed.

Each project can have up to 10 active or paused reports.

### Run history

Each run shows its status, the number of rows and what happened for every destination. If you can manage the report, you can download the file of any run as **CSV** or **Excel**.

| Status | Meaning |
| --- | --- |
| **Sent** | The destination accepted it. |
| **Not sent** | The condition was not met, or the report's creator no longer has access. |
| **Failed** | The destination did not accept it. |
| **Not confirmed** | We handed it over but did not get a clear answer back. |

A **Not confirmed** send is never retried. We cannot tell whether it arrived, so sending it again could deliver it twice. Check the channel or chat before you run the report again.

## Who the report runs as

A report reads your data with the access of the person who made it. Money columns that role cannot see are left empty, never shown as zero.

If that person is removed from the project, or their role changes so they can no longer see project data, the report pauses and nothing is read.

## When something stops working

A problem with one place does not stop the report. Linkrunner pauses that destination, keeps sending to the others, and emails the person who made the report once, with a link to resume it.

| What happened | What Linkrunner does |
| --- | --- |
| A teammate left the project | Pauses their email destination |
| Slack no longer lets Linkrunner post to the channel | Pauses that channel |
| Your WhatsApp number was disconnected, or a group was moved or is no longer approved | Pauses that destination |
| 3 sends in a row to one destination failed | Pauses that destination |
| Every destination is paused | Pauses the report |
| 3 runs in a row failed | Pauses the report |

After you fix the cause, open the report and use **Resume** on the destination. Linkrunner checks it again first, and tells you if it still cannot reach it.

## Troubleshooting

**"Reports are not on for this project yet."**
Reports are turning on project by project. Ask your Linkrunner contact for early access.

**A Slack channel or WhatsApp group is greyed out.**
The reason is shown under its name. For Slack, connect the Linkrunner Slack app and make sure it can post in that channel. For WhatsApp, connect your number, or ask us to approve the group.

**The run says "Not sent: the condition was not met".**
The table did not pass the **Send only if** condition for that run. Open the run to see the table it built, and change the condition if it is too strict.

**The numbers differ from the dashboard.**
Check the **Period** and the report's time zone. A report covers whole days in its own time zone, and **Yesterday** moves with the day it runs.

**The WhatsApp message arrived without the file.**
The message was delivered and the file upload failed. Download the file from the run history.

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io)
