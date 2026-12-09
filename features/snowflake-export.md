---
title: "Snowflake export: daily Linkrunner tables in your Snowflake account"
description: "Load your raw Linkrunner data into tables in your own Snowflake account every day, connected without a password or key."
---

# Snowflake export: daily Linkrunner tables in your Snowflake account

<p class="vp-lead">Load your raw Linkrunner data into tables in your own Snowflake account every day, connected without a password or key.</p>

**Every day, Linkrunner loads the previous UTC day into one table per dataset in your Snowflake schema**, for example `LINKRUNNER_INSTALLS` and `LINKRUNNER_EVENTS`. Linkrunner creates the tables and adds new columns when they appear. Loads run on your own warehouse.

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project.
- You can run SQL as `ACCOUNTADMIN` in your Snowflake account, or ask someone who can.
- You know your account identifier, in the form `orgname-accountname`. In Snowflake, open your account menu and copy it.

## How the connection works

Linkrunner never asks for a Snowflake password or key. Instead:

1. You create a Snowflake service user for Linkrunner with **workload identity**. That user trusts only Linkrunner's Google Cloud service account, so only Linkrunner can sign in as it, and it has no password.
2. The user's role can use one warehouse and create tables and stages in one schema. It cannot see the rest of your account.
3. You put a code unique to this destination in the schema comment. Linkrunner reads it before loading anything, which proves the schema is yours.

To cut access at any time, run `ALTER USER LINKRUNNER_SYNC SET DISABLED = TRUE` or `DROP USER LINKRUNNER_SYNC`.

## Connect Snowflake

### 1. Add your account in Linkrunner

Go to **Settings → Data Export**, open the **Snowflake** tab and click **Connect Snowflake**.

<Frame>

<img src="/images/snowflake-export/connect.webp" alt="The Connect Snowflake form with the account identifier, database, schema, warehouse, role and user names, and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Account identifier** | For example `acme-xy12345`. A full URL also works. |
| **Database, Schema, Warehouse, Role, User** | The names the setup script creates. Keep the defaults unless you already use these names. |
| **Datasets** | The data to load. You can change this later. |

Click **Save and continue**. The destination is saved as **Setup pending**.

### 2. Run the setup script

Linkrunner shows a script filled in with your names, Linkrunner's service account and your verification code. Copy it and run it in a Snowflake worksheet as `ACCOUNTADMIN`.

<Frame>

<img src="/images/snowflake-export/setup-sql.webp" alt="A Snowflake destination in Setup pending with the setup SQL script and a Verify connection button" />

</Frame>

The script:

- creates the `LINKRUNNER_ROLE` role and an X-Small `LINKRUNNER_WH` warehouse that suspends after 60 seconds idle
- creates the database and a managed access schema
- lets the role use the warehouse and create tables and stages in that schema only
- creates the `LINKRUNNER_SYNC` service user with workload identity for Linkrunner's service account
- sets the schema comment to your verification code

### 3. Verify the connection

Click **Verify connection**. Linkrunner signs in as `LINKRUNNER_SYNC`, reads the schema comment, then creates and drops one test table. If all of that works, the destination becomes **Active**.

The first load has the data for the day after you connect, and runs shortly after 02:00 UTC the following day. Earlier days are not loaded.

## What lands in your schema

Each dataset gets one table, named `LINKRUNNER_<DATASET>`. Column names match the [Cloud Storage export](/features/cloud-storage-export) files, in upper case. Linkrunner adds three columns to every table:

| Column | Meaning |
| --- | --- |
| `_LR_DAY` | The UTC day of the load that wrote the row. |
| `_LR_VERSION` | The delivery version of that day. It starts at `1`, and a re-sent day uses the next number. |
| `_LR_LOADED_AT` | When Linkrunner wrote the row (UTC). |

How rows are written depends on the dataset:

| Dataset | How it is loaded |
| --- | --- |
| **Installs**, **Revenue** | One row per id. When a row changes, for example a corrected revenue amount, it is updated in place. These tables declare a primary key, so incremental dynamic tables built on them work. |
| **Clicks**, **Impressions**, **In-app events**, **Re-engagements** | Each day is added once. A re-sent day replaces that day's rows, so you never get duplicates. |

Timestamps are UTC. Daily totals can differ from the dashboard, which uses your project timezone.

To let your analysts read the tables, grant your own role access, for example `GRANT SELECT ON FUTURE TABLES IN SCHEMA LINKRUNNER.RAW TO ROLE ANALYST;`.

## Cost

Loads run on the warehouse in the setup script, in your account, so Snowflake bills those credits to you. A daily load for a typical project takes a few minutes of X-Small time. The warehouse suspends itself 60 seconds after each load.

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/snowflake-export/destinations-list.webp" alt="The Snowflake tab with four destinations: Active, Setup pending, Needs attention with an access error, and Paused" />

</Frame>

- **Pause** stops loads. Days while it is paused are not loaded later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops loads for good. Tables already in your schema stay there.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `was not found, or role LINKRUNNER_ROLE cannot use it` | Run the setup script again, and check the database and schema names match what you entered. |
| `is not this destination's verification code` | Copy the script again from the dashboard and run its last line. Each destination has its own code. |
| `Snowflake denied access` | Check that the `LINKRUNNER_SYNC` user exists, is not disabled, and has the role, and that the role can use the warehouse. |
| **Needs attention** on an active destination | Access was removed or changed. Fix it, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
