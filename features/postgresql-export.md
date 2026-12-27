---
title: "PostgreSQL export: daily Linkrunner tables in your PostgreSQL database"
description: "Load your raw Linkrunner data into tables in your own PostgreSQL database every day, through a user that can only use one schema."
---

# PostgreSQL export: daily Linkrunner tables in your PostgreSQL database

<p class="vp-lead">Load your raw Linkrunner data into tables in your own PostgreSQL database every day, through a user that can only use one schema.</p>

**Every day, Linkrunner loads the previous UTC day into one table per dataset**, for example `linkrunner_installs` and `linkrunner_events`. Linkrunner creates the tables and adds new columns when they appear.

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project.
- The export is turned on for your project. If the **PostgreSQL** card in **Integrations → Data Destinations** says **Coming Soon**, contact [support@linkrunner.io](mailto:support@linkrunner.io).
- You can run SQL in the database as its owner or an admin user that can create roles and schemas.
- The database meets these requirements:

| Requirement | Details |
| --- | --- |
| **Version** | PostgreSQL 12 or newer, with UTF8 encoding. |
| **Address** | A public host name, such as `db.example.com`. IP addresses and private hosts are not accepted. |
| **Port** | Between 1024 and 65535. The default is `5432`. |
| **TLS** | Turned on, with a certificate issued for the host name you enter. See [Certificates on Amazon RDS and Cloud SQL](#certificates-on-amazon-rds-and-cloud-sql). |
| **Server** | The primary, not a read replica. |

## How the connection works

1. You create a user for Linkrunner that can only connect to one database and create tables in one schema. It gets no access to your other tables.
2. You enter that user's password in Linkrunner. It is stored encrypted and never shown again.
3. You put a code unique to this destination in the schema comment. Linkrunner reads it before loading anything, which proves the database is yours.

Every connection uses TLS, and Linkrunner checks the server's certificate and host name before it sends the password.

To cut access at any time, run `ALTER ROLE "linkrunner_4_bluelearn_demo_sync" NOLOGIN;`.

## Connect PostgreSQL

### 1. Add your database in Linkrunner

Go to **Integrations → Data Destinations**, open **PostgreSQL** and click **Connect PostgreSQL**.

<Frame>

<img src="/images/postgresql-export/connect.webp" alt="The Connect PostgreSQL form with the host, port, database, schema, user, password, an optional CA certificate and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Host** | The public host name of the primary database. |
| **Port** | The port the database listens on. The default is `5432`. |
| **Database** | The database to load into. It must already exist. |
| **User** | The user the setup script creates. It starts as `linkrunner_<project ID>_<project name>_sync`, for example `linkrunner_4_bluelearn_demo_sync`. You cannot use `postgres` or another admin user. |
| **Password** | A new password for that user, 12 to 256 characters, without single quotes (`'`), tabs or line breaks. |
| **Schema** | A new schema only for Linkrunner. It starts as `linkrunner_<project ID>_<project name>`, for example `linkrunner_4_bluelearn_demo`. You cannot use `public`. |
| **CA certificate** | Only if your provider signs certificates with its own CA. Paste it in PEM format. |
| **Datasets** | The data to load. |

To send several Linkrunner projects to one database, add a destination in each project and give each its own schema and user. The names Linkrunner fills in already include the project ID, so they do not clash. Every table also has a `project_id` column.

Click **Save and continue**. The destination is saved as **Setup pending**, and Linkrunner shows the next two steps filled in with your values.

<Frame>

<img src="/images/postgresql-export/setup-steps.webp" alt="A PostgreSQL destination in Setup pending, with the IP address to allow, the setup script and a Verify connection button" />

</Frame>

### 2. Allow Linkrunner's IP address

Linkrunner connects from a fixed IP address, shown in the setup steps. Allow it to reach your database port in your firewall, security group or provider's network settings. If you manage `pg_hba.conf` yourself, also add a `hostssl` line for the user and that address.

### 3. Run the setup script

Copy the script from the dashboard, replace `YOUR_PASSWORD` with the password you entered, and run it **in the database you entered**, as its owner or an admin. For project 4 "Bluelearn Demo" with the default names it looks like this, shortened. Always run the full script from the dashboard, which has your own names:

```sql
BEGIN;
DO $lr$ BEGIN
-- Creates the user and the schema, and stops if another destination already uses them.
...
    CREATE ROLE "linkrunner_4_bluelearn_demo_sync";
...
    CREATE SCHEMA "linkrunner_4_bluelearn_demo";
    COMMENT ON SCHEMA "linkrunner_4_bluelearn_demo" IS 'YOUR_VERIFICATION_CODE';
...
END $lr$;
ALTER ROLE "linkrunner_4_bluelearn_demo_sync" LOGIN PASSWORD 'YOUR_PASSWORD';
GRANT CONNECT ON DATABASE "YOUR_DATABASE" TO "linkrunner_4_bluelearn_demo_sync";
GRANT USAGE, CREATE ON SCHEMA "linkrunner_4_bluelearn_demo" TO "linkrunner_4_bluelearn_demo_sync";
GRANT "linkrunner_4_bluelearn_demo_sync" TO CURRENT_USER;
COMMIT;
```

The script:

- creates the `linkrunner_4_bluelearn_demo_sync` user and lets it connect to the database
- creates the schema, which you keep owning, and lets the user create tables in it
- lets the user running the script read the tables Linkrunner creates
- sets the schema comment to your verification code

It runs as one transaction, so it either finishes or changes nothing. You can run the same script again.

### 4. Verify the connection

Click **Verify connection**. Linkrunner signs in, reads the schema comment, then creates and drops one test table. If all of that works, the destination becomes **Active**.

The first load has the data for the day after you connect, and runs shortly after 02:00 UTC the following day. Earlier days are not loaded.

Until then the destination shows **Waiting for first delivery**. After that, it shows:

- **Last delivered**: the newest day loaded for every dataset, and when it finished.
- **Next**: the next day to load, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be loaded after several tries.

## Certificates on Amazon RDS and Cloud SQL

Linkrunner accepts certificates from public certificate authorities without extra setup. These two providers sign with their own CA, so paste its certificate in **CA certificate** when you add the destination.

| Provider | What to do |
| --- | --- |
| **Amazon RDS and Aurora** | Use the endpoint as the host. Paste the [certificate bundle for your Region](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html), not the global bundle, which is too long. |
| **Google Cloud SQL** | Use the instance's DNS name as the host, and make sure it resolves to the instance's public IP address. The instance must use the [shared or customer-managed CA mode](https://docs.cloud.google.com/sql/docs/postgres/authorize-ssl). With the per-instance CA, the certificate of a public IP instance has no DNS name, so the check fails. |

Paste only certificates, never a private key.

## See your data

Connect with any PostgreSQL client, as the user that ran the setup script. This query counts installs and revenue per campaign:

```sql
WITH rev AS (
  SELECT install_instance_id, SUM(amount) AS amount
  FROM linkrunner_4_bluelearn_demo.linkrunner_revenue
  GROUP BY 1
)
SELECT i.campaign_name,
       i.campaign_display_id,
       COUNT(*) AS installs,
       COALESCE(SUM(rev.amount), 0) AS revenue
FROM linkrunner_4_bluelearn_demo.linkrunner_installs i
LEFT JOIN rev ON rev.install_instance_id = i.install_instance_id
WHERE i.campaign_id > 0
GROUP BY 1, 2
ORDER BY installs DESC;
```

It needs the **Installs** and **Revenue** datasets. Revenue stays in the currency each payment was made in, so group by `currency` when payments come in more than one currency.

### Let your team read the tables

To let another user or role read the tables, now and later, run this as the user that ran the setup script. Replace `analyst` with the role's name.

```sql
GRANT USAGE ON SCHEMA linkrunner_4_bluelearn_demo TO analyst;
GRANT SELECT ON ALL TABLES IN SCHEMA linkrunner_4_bluelearn_demo TO analyst;
ALTER DEFAULT PRIVILEGES FOR ROLE linkrunner_4_bluelearn_demo_sync IN SCHEMA linkrunner_4_bluelearn_demo
  GRANT SELECT ON TABLES TO analyst;
```

Build views or dbt models in another schema instead of changing these tables, because Linkrunner rewrites rows on every load.

## What lands in your schema

Each dataset gets one table, named `linkrunner_<dataset>`: `linkrunner_clicks`, `linkrunner_impressions`, `linkrunner_installs`, `linkrunner_events`, `linkrunner_revenue` and `linkrunner_reengagements`. The columns match the [Amazon S3 export](/features/s3-export#datasets) files. Linkrunner adds three columns to every table:

| Column | Meaning |
| --- | --- |
| `_lr_day` | The UTC day of the load that wrote the row. |
| `_lr_version` | The delivery version of that day. It starts at `1`, and a re-sent day uses the next number. |
| `_lr_loaded_at` | When Linkrunner wrote the row. |

How rows are written depends on the dataset:

| Dataset | How it is loaded |
| --- | --- |
| **Installs** | One row per `install_instance_id`. When a row changes, it is updated in place. |
| **Revenue** | One row per `payment_id`, `revenue_type`, `revenue_status` and `customer_user_id` together, because a refund or renewal can share a `payment_id` with the original payment. When a row changes, it is updated in place. |
| **Clicks**, **Impressions**, **In-app events**, **Re-engagements** | No key. Each day is added once. A re-sent day replaces that day's rows, so you never get duplicates. |

Timestamps are `timestamptz`, amounts are `numeric`, and lists such as `fraud_reasons` are `jsonb`. Daily totals can differ from the dashboard, which uses your project timezone. To see local time, use `installed_at AT TIME ZONE 'Asia/Kolkata'`.

Rows with no campaign (organic) have `campaign_id` `0` and empty names. A row keeps the campaign name it had when it was loaded.

During a load you may see tables whose names start with `_lr_stage_`. Linkrunner loads each day there first, then moves it into your tables in one transaction, so a half-loaded day never shows up. They are removed when the load finishes. You also see a small table named `_lr_finished`, which records the days that were loaded. Leave it in place.

## Change the password

You cannot edit the password of a saved destination. Replace the destination instead. Your tables and their rows stay.

1. In Linkrunner, delete the destination.
2. In your database, set the new password: `ALTER ROLE "linkrunner_4_bluelearn_demo_sync" PASSWORD 'YOUR_NEW_PASSWORD';`
3. Add the destination again with the same names and the new password.
4. From the new setup script, copy only the `COMMENT ON SCHEMA` line and run it. It has a new verification code. Do not run the whole script: it stops because the user and schema already exist.
5. Click **Verify connection**.

Loads start again with the data for the day after you verify. Days in between are not loaded.

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/postgresql-export/destinations-list.webp" alt="The PostgreSQL page with three databases: one Active with its last and next delivery, one waiting for its first delivery, and one Paused" />

</Frame>

- **Pause** stops loads. Days while it is paused are not loaded later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops loads for good and removes the stored password. Tables already in your schema stay there.

## Troubleshooting

The messages show the names you entered. Example names are used here.

| What you see | What to do |
| --- | --- |
| `Could not connect to db.example.com on port 5432` | Check the host and port, and that your firewall allows Linkrunner's IP address. |
| `db.example.com does not accept TLS connections` | Turn on TLS (SSL) on the server. |
| `The TLS certificate of db.example.com is not trusted or is for another host name` | Use the host name on the certificate. If your provider has its own CA, delete the destination and add it again with the [CA certificate](#certificates-on-amazon-rds-and-cloud-sql). |
| `Could not sign in to database YOUR_DATABASE as linkrunner_4_bluelearn_demo_sync` | Check the database name, and that the password in the script is the one you entered in Linkrunner. If you manage `pg_hba.conf`, check that it lets this user connect. |
| `Could not find this destination's verification code as the comment on schema linkrunner_4_bluelearn_demo` | Run the setup script in the database you entered. If you added the destination again with the same names, run only its `COMMENT ON SCHEMA` line. Each destination has its own code. |
| `User linkrunner_4_bluelearn_demo_sync has more rights than Linkrunner needs` | The user is an admin or belongs to an admin role. Use the user from the setup script. |
| `User linkrunner_4_bluelearn_demo_sync cannot create tables in schema linkrunner_4_bluelearn_demo` | Run the script's `GRANT USAGE, CREATE ON SCHEMA` line again. |
| `db.example.com is read-only` | Use the host name of the primary database, not a replica. |
| `db.example.com is out of disk space` | Free up space or add storage. |
| `Linkrunner needs PostgreSQL 12 or newer` or `Linkrunner needs a database with UTF8 encoding` | Use a database that meets the [requirements](#before-you-start). |
| `Could not check the PostgreSQL database. Try again in a few minutes.` or `Checking the connection took too long. Try again in a few minutes.` | Wait a few minutes, then click **Verify connection** again. |
| `User can only use letters, digits, _, $ and -` | User names with a dot, which some connection poolers use, are not supported. Use the database's direct host and the user from the setup script. |
| `The role already exists` or `The schema already exists` when you run the script | Another destination uses that name, or you added this one again. Choose a new user and schema, or, to keep the same ones, follow [Change the password](#change-the-password). |
| **Needs attention** on an active destination | Access was removed or changed. Fix it, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
