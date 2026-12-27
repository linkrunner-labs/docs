---
title: "Snowflake export: daily Linkrunner tables in your Snowflake account"
description: "Load your raw Linkrunner data into tables in your own Snowflake account every day, connected without a password or key."
---

# Snowflake export: daily Linkrunner tables in your Snowflake account

<p class="vp-lead">Load your raw Linkrunner data into tables in your own Snowflake account every day, connected without a password or key.</p>

**Every day, Linkrunner loads the previous UTC day into one table per dataset in your Snowflake schema**, for example `LINKRUNNER_INSTALLS` and `LINKRUNNER_EVENTS`. Linkrunner creates the tables and adds new columns when they appear. Loads run on your own warehouse.

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project.
- The export is turned on for your project. If the **Snowflake** card in **Integrations → Data Destinations** says **Coming Soon**, contact [support@linkrunner.io](mailto:support@linkrunner.io).
- You can run SQL as `ACCOUNTADMIN` in your Snowflake account, or ask someone who can.
- You know your account identifier, in the form `orgname-accountname`. In Snowflake, open your account menu and copy it.

## How the connection works

Linkrunner never asks for a Snowflake password or key. Instead:

1. You create a Snowflake service user for Linkrunner with **workload identity**. It accepts only sign-in tokens that Linkrunner issues for this destination, and it has no password.
2. The user's role can use one warehouse and create tables and stages in one schema. It cannot see the rest of your account.
3. You put a code unique to this destination in the schema comment. Linkrunner reads it before loading anything, which proves the schema is yours.

To cut access at any time, run `ALTER USER YOUR_USER SET DISABLED = TRUE` or `DROP USER YOUR_USER`. `YOUR_USER` is the user name in your setup script.

## Connect Snowflake

### 1. Add your account in Linkrunner

Go to **Integrations → Data Destinations**, open **Snowflake** and click **Connect Snowflake**. If you already have an account connected, click **Add account** instead.

<Frame>

<img src="/images/snowflake-export/connect.webp" alt="The Connect Snowflake form with the account identifier, database, schema, warehouse, role and user names, and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Account identifier** | For example `acme-xy12345`. A full URL also works. |
| **Database, Schema, Warehouse, Role** | The names the setup script creates. Keep the defaults unless you already use these names. |
| **User** | Optional. Leave it empty and Linkrunner picks a name such as `LINKRUNNER_SYNC_7C2E41D0`. If you enter one, use a name that does not exist in Snowflake yet. Each connection needs its own new user. |
| **Datasets** | The data to load. |

Click **Save and continue**. The destination is saved as **Setup pending**.

### 2. Run the setup script

Linkrunner shows a script filled in with your names, Linkrunner's sign-in details and your verification code. Copy it and run it in a Snowflake worksheet as `ACCOUNTADMIN`.

<Frame>

<img src="/images/snowflake-export/setup-sql.webp" alt="A Snowflake destination in Setup pending with the setup SQL script and a Verify connection button" />

</Frame>

The script:

- creates the `LINKRUNNER_ROLE` role and an X-Small `LINKRUNNER_WH` warehouse that suspends after 60 seconds idle
- creates the database and a managed access schema
- lets the role use the warehouse and create tables and stages in that schema only
- creates a service user that only Linkrunner can sign in as, for this connection only
- lets your `SYSADMIN` role read every table Linkrunner creates in that schema, now and later (`ACCOUNTADMIN` inherits it)
- sets the schema comment to your verification code

### 3. Verify the connection

Click **Verify connection**. Linkrunner signs in as the new user, reads the schema comment, then creates and drops one test table. If all of that works, the destination becomes **Active**.

The first load has the data for the day after you connect, and runs shortly after 02:00 UTC the following day. Earlier days are not loaded.

Until then the destination shows **Waiting for first delivery**, with the day that comes first and when it arrives in your time zone. After that, each destination shows:

- **Last delivered**: the newest day loaded for every dataset, and when it finished.
- **Next**: the next day to load, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be loaded after several tries.

## See your data in Snowflake

### Browse a table

1. In Snowsight, open **Catalog** in the left menu (**Data → Databases** in older accounts).
2. Expand **LINKRUNNER**, then your schema (`RAW` unless you changed it), then **Tables**.
3. Click a table, for example `LINKRUNNER_INSTALLS`, and open the **Preview** tab.

<Frame>

<img src="/images/snowflake-export/snowsight-table-preview.webp" alt="Snowsight Database Explorer with the LINKRUNNER database open, six LINKRUNNER tables listed, and the Preview tab of LINKRUNNER_INSTALLS showing install ids, campaign ids, campaign names and display ids" />

</Frame>

Use a role that can read the tables, such as `ACCOUNTADMIN` or `SYSADMIN`. If the preview says **Insufficient privileges**, see [Troubleshooting](#troubleshooting).

### Query it in a worksheet

Open **Workspaces** in the left menu (**Projects → Worksheets** in older accounts), create a SQL file, pick your warehouse, and run a query. This one counts installs and revenue per campaign:

```sql
WITH rev AS (
  SELECT INSTALL_INSTANCE_ID, SUM(AMOUNT) AS AMOUNT
  FROM LINKRUNNER.RAW.LINKRUNNER_REVENUE
  GROUP BY 1
)
SELECT i.CAMPAIGN_NAME,
       i.CAMPAIGN_DISPLAY_ID,
       COUNT(*) AS INSTALLS,
       COALESCE(SUM(rev.AMOUNT), 0) AS REVENUE
FROM LINKRUNNER.RAW.LINKRUNNER_INSTALLS i
LEFT JOIN rev ON rev.INSTALL_INSTANCE_ID = i.INSTALL_INSTANCE_ID
WHERE i.CAMPAIGN_ID > 0
GROUP BY 1, 2
ORDER BY INSTALLS DESC;
```

<Frame>

<img src="/images/snowflake-export/snowsight-query.webp" alt="Worksheet results with one row per campaign: campaign name, display id, installs and revenue" />

</Frame>

Revenue stays in the currency each payment was made in, so group by `CURRENCY` when payments come in more than one currency.

### Let your team read the tables

The setup script gives `SYSADMIN` read access. To let another role read them, run this once as `ACCOUNTADMIN`:

```sql
GRANT USAGE ON DATABASE LINKRUNNER TO ROLE ANALYST;
GRANT USAGE ON SCHEMA LINKRUNNER.RAW TO ROLE ANALYST;
GRANT SELECT ON ALL TABLES IN SCHEMA LINKRUNNER.RAW TO ROLE ANALYST;
GRANT SELECT ON FUTURE TABLES IN SCHEMA LINKRUNNER.RAW TO ROLE ANALYST;
```

BI tools such as Looker, Tableau, Power BI and Metabase can then connect with that role and read the tables directly. Build views, dbt models or dynamic tables on top of them instead of changing them, because Linkrunner rewrites rows on every load.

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
| **Installs** | One row per `INSTALL_INSTANCE_ID`. When a row changes, it is updated in place. |
| **Revenue** | One row per `PAYMENT_ID`, `REVENUE_TYPE`, `REVENUE_STATUS` and `CUSTOMER_USER_ID` together, because a refund or renewal can share a `PAYMENT_ID` with the original payment. When a row changes, for example a corrected amount, it is updated in place. |
| **Clicks**, **Impressions**, **In-app events**, **Re-engagements** | No key. Each day is added once. A re-sent day replaces that day's rows, so you never get duplicates. |

The Installs and Revenue tables declare a primary key on `PROJECT_ID` and the columns above, so incremental dynamic tables built on them work.

Timestamps are UTC (`TIMESTAMP_NTZ`). Daily totals can differ from the dashboard, which uses your project timezone. To see local time, use `CONVERT_TIMEZONE('UTC', 'Asia/Kolkata', INSTALLED_AT)`.

Join tables on `INSTALL_INSTANCE_ID` (installs to events, revenue and re-engagements) or on `CAMPAIGN_ID`. Every table has `CAMPAIGN_NAME` and `CAMPAIGN_DISPLAY_ID` next to `CAMPAIGN_ID`, the same name and display id the dashboard and CSV exports show. This covers Linkrunner links and ad network campaigns from Meta, Google and other networks. Rows with no campaign (organic) have `CAMPAIGN_ID` `0` and empty names. A row keeps the campaign name it had when it was loaded.

## Cost

Loads run on the warehouse in the setup script, in your account, so Snowflake bills those credits to you. A daily load for a typical project takes a few minutes of X-Small time. The warehouse suspends itself 60 seconds after each load.

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/snowflake-export/destinations-list.webp" alt="The Snowflake page with two accounts: one Active with its last and next load, and one waiting for its first load" />

</Frame>

- **Pause** stops loads. Days while it is paused are not loaded later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops loads for good. Tables already in your schema stay there.

## Troubleshooting

The messages show the names you entered. The default names are used here, and `YOUR_USER` is the user name in your setup script.

| What you see | What to do |
| --- | --- |
| `Could not sign in as YOUR_USER with role LINKRUNNER_ROLE and find this destination's verification code as the comment on schema LINKRUNNER.RAW` | Linkrunner did not find your code. Until it does, every problem gets this one message, so check each setup step: you ran the setup script from the dashboard as `ACCOUNTADMIN` without changing it, so the user, role, warehouse, database and schema names match the ones you entered in Linkrunner, and the schema comment is this destination's verification code (each destination has its own, so copy the script again if unsure). If the user was there before you ran the script, the script did not change it. Add the destination again with a new user name. |
| `Snowflake denied access while checking LINKRUNNER.RAW` | Your code was found, but Snowflake refused a later step. Check that the role can use the warehouse and create tables and stages in the schema. Running the setup script again restores these grants. |
| `Could not check LINKRUNNER.RAW. Try again in a few minutes.` or `Could not check the connection. Try again in a few minutes.` | A temporary error. Wait a few minutes, then click **Verify connection** again. |
| `Checking the connection took too long. Try again in a few minutes.` | The check did not finish within 50 seconds. Wait a few minutes, then click **Verify connection** again. |
| **Needs attention** on an active destination | Access was removed or changed. Fix it, then click **Verify connection**. |
| `Insufficient privileges to operate on table` when you open a table | Your role cannot read the tables yet. Run the grants in [Let your team read the tables](#let-your-team-read-the-tables) for that role. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
