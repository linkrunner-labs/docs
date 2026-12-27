---
title: "BigQuery export: daily Linkrunner tables in your BigQuery dataset"
description: "Load your raw Linkrunner data into tables in your own BigQuery dataset every day, connected without sharing a key."
---

# BigQuery export: daily Linkrunner tables in your BigQuery dataset

<p class="vp-lead">Load your raw Linkrunner data into tables in your own BigQuery dataset every day, connected without sharing a key.</p>

**Every day, Linkrunner loads the previous UTC day into one table per dataset**, for example `LINKRUNNER_INSTALLS` and `LINKRUNNER_EVENTS`. Linkrunner creates the tables and adds new columns when they appear. Loads run in your Google Cloud project.

To get files instead of tables, use the [Amazon S3 export](/features/s3-export).

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project.
- The export is turned on for your project. If the **BigQuery** card in **Integrations → Data Destinations** says **Coming Soon**, contact [support@linkrunner.io](mailto:support@linkrunner.io).
- You have a Google Cloud project with **billing turned on**. The BigQuery sandbox does not work, because it blocks the statements that update tables.
- In that project, you can create service accounts, workload identity pools and BigQuery datasets, and grant IAM roles.
- You have the `gcloud` and `bq` command-line tools signed in to that project. [Cloud Shell](https://shell.cloud.google.com) has both.

## How the connection works

Linkrunner never asks for a service account key. Instead:

1. You create a service account that can run BigQuery jobs and edit one dataset. It cannot read your other datasets.
2. You add Linkrunner to a **workload identity pool**. This lets Google check that a sign-in token really comes from Linkrunner, and only for this destination.
3. When it loads data, Linkrunner exchanges its token for short-lived access as your service account.
4. You put a code unique to this destination in a label on the dataset. Linkrunner reads it before loading anything, which proves the dataset is yours.

To cut access at any time, disable the service account.

## Connect BigQuery

### 1. Add your dataset in Linkrunner

Go to **Integrations → Data Destinations**, open **BigQuery** and click **Connect BigQuery**.

<Frame>

<img src="/images/bigquery-export/connect.webp" alt="The Connect BigQuery form with the project ID and number, dataset and its location, service account email, pool and provider IDs, and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Project ID** | Your Google Cloud project, for example `acme-analytics`. |
| **Project number** | Shown next to the project ID on the Google Cloud console's home page. |
| **Dataset** | A dataset only for Linkrunner. It starts as `linkrunner_<project ID>_<project name>`, for example `linkrunner_4_bluelearn_demo`. You create it in step 4. Use a different dataset for each Linkrunner project. |
| **Dataset location** | Where BigQuery keeps the data, for example `asia-south1`, `US` or `EU`. You cannot change a dataset's location later. |
| **Service account email** | The service account you create in step 2, for example `linkrunner-sync@acme-analytics.iam.gserviceaccount.com`. |
| **Pool ID** and **Provider ID** | The names used in step 3. Keep the default pool ID unless you already use it. The provider ID is optional: leave it empty and Linkrunner picks one for this destination. |
| **Datasets** | The data to load. |

Click **Save and continue**. The destination is saved as **Setup pending**, and Linkrunner shows the commands below filled in with your values. Copy them from the dashboard.

<Frame>

<img src="/images/bigquery-export/setup-steps.webp" alt="A BigQuery destination in Setup pending, with three numbered steps of gcloud and bq commands and a Verify connection button" />

</Frame>

In the examples on this page, `LINKRUNNER_ISSUER` is Linkrunner's identity address without `https://`, and `YOUR_AUDIENCE` is a value unique to this destination. The dashboard shows both.

### 2. Create the service account

Turn on the APIs, create the service account, and let it run BigQuery jobs in your project:

```bash
gcloud services enable bigquery.googleapis.com iam.googleapis.com \
  cloudresourcemanager.googleapis.com iamcredentials.googleapis.com \
  sts.googleapis.com --project=YOUR_PROJECT_ID

gcloud iam service-accounts create linkrunner-sync --project=YOUR_PROJECT_ID

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:linkrunner-sync@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role=roles/bigquery.jobUser --condition=None
```

### 3. Let Linkrunner use it

Create a workload identity pool and add Linkrunner as a provider. Use the provider ID the dashboard shows (`YOUR_PROVIDER_ID` below). Then let Linkrunner act as the service account:

```bash
gcloud iam workload-identity-pools create linkrunner \
  --project=YOUR_PROJECT_ID --location=global

gcloud iam workload-identity-pools providers create-oidc YOUR_PROVIDER_ID \
  --project=YOUR_PROJECT_ID --location=global \
  --workload-identity-pool=linkrunner \
  --issuer-uri="https://LINKRUNNER_ISSUER" \
  --allowed-audiences="YOUR_AUDIENCE" \
  --attribute-mapping="google.subject=assertion.sub"

gcloud iam service-accounts add-iam-policy-binding \
  linkrunner-sync@YOUR_PROJECT_ID.iam.gserviceaccount.com \
  --project=YOUR_PROJECT_ID \
  --role=roles/iam.workloadIdentityUser \
  --member="principal://iam.googleapis.com/projects/YOUR_PROJECT_NUMBER/locations/global/workloadIdentityPools/linkrunner/subject/destination-sync"
```

Use a pool only for Linkrunner, and keep `--allowed-audiences`. It makes Google refuse a token made for any other Linkrunner destination.

### 4. Create the dataset and prove it is yours

Create the dataset with your verification code as a label. `YOUR_DATASET` is the dataset you entered, for example `linkrunner_4_bluelearn_demo`, and `YOUR_LOCATION` is its location.

```bash
bq --location=YOUR_LOCATION mk --dataset \
  --label=linkrunner_verification:YOUR_VERIFICATION_CODE \
  YOUR_PROJECT_ID:YOUR_DATASET
```

If the dataset already exists, add the label to it instead:

```bash
bq update --set_label linkrunner_verification:YOUR_VERIFICATION_CODE YOUR_PROJECT_ID:YOUR_DATASET
```

Then let the service account edit this dataset only:

```bash
bq query --location=YOUR_LOCATION --nouse_legacy_sql \
  'GRANT `roles/bigquery.dataEditor` ON SCHEMA `YOUR_PROJECT_ID`.YOUR_DATASET
   TO "serviceAccount:linkrunner-sync@YOUR_PROJECT_ID.iam.gserviceaccount.com"'
```

### 5. Verify the connection

Click **Verify connection**. Linkrunner signs in as your service account, reads the dataset's label and location, then creates and drops one test table. If all of that works, the destination becomes **Active**. IAM changes can take a few minutes to apply, so if it fails right after setup, wait and try again.

The first load has the data for the day after you connect, and runs shortly after 02:00 UTC the following day. Earlier days are not loaded.

Until then the destination shows **Waiting for first delivery**. After that, it shows:

- **Last delivered**: the newest day loaded for every dataset, and when it finished.
- **Next**: the next day to load, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be loaded after several tries.

## See your data

In the Google Cloud console, open **BigQuery**, expand your project and your Linkrunner dataset (for example `linkrunner_4_bluelearn_demo`), and click a table. This query counts installs and revenue per campaign:

```sql
WITH rev AS (
  SELECT install_instance_id, SUM(amount) AS amount
  FROM `YOUR_PROJECT_ID.linkrunner_4_bluelearn_demo.LINKRUNNER_REVENUE`
  GROUP BY install_instance_id
)
SELECT i.campaign_name,
       i.campaign_display_id,
       COUNT(*) AS installs,
       COALESCE(SUM(rev.amount), 0) AS revenue
FROM `YOUR_PROJECT_ID.linkrunner_4_bluelearn_demo.LINKRUNNER_INSTALLS` AS i
LEFT JOIN rev ON rev.install_instance_id = i.install_instance_id
WHERE i.campaign_id > 0
GROUP BY i.campaign_name, i.campaign_display_id
ORDER BY installs DESC;
```

It needs the **Installs** and **Revenue** datasets. Revenue stays in the currency each payment was made in, so group by `currency` when payments come in more than one currency.

To let your team or a BI tool read the tables, grant **BigQuery Data Viewer** on the dataset and **BigQuery Job User** on the project. Build views or dbt models in another dataset instead of changing these tables, because Linkrunner rewrites rows on every load.

## What lands in your dataset

Each dataset gets one table, named `LINKRUNNER_<DATASET>`: `LINKRUNNER_CLICKS`, `LINKRUNNER_IMPRESSIONS`, `LINKRUNNER_INSTALLS`, `LINKRUNNER_EVENTS`, `LINKRUNNER_REVENUE` and `LINKRUNNER_REENGAGEMENTS`. Table names are case-sensitive. The columns match the [Amazon S3 export](/features/s3-export#datasets) files. Linkrunner adds three columns to every table:

| Column | Meaning |
| --- | --- |
| `_lr_day` | The UTC day of the load that wrote the row. |
| `_lr_version` | The delivery version of that day. It starts at `1`, and a re-sent day uses the next number. |
| `_lr_loaded_at` | When Linkrunner wrote the row (UTC). |

How rows are written depends on the dataset:

| Dataset | How it is loaded |
| --- | --- |
| **Installs** | One row per `install_instance_id`. When a row changes, it is updated in place. |
| **Revenue** | One row per `payment_id`, `revenue_type`, `revenue_status` and `customer_user_id` together, because a refund or renewal can share a `payment_id` with the original payment. When a row changes, it is updated in place. |
| **Clicks**, **Impressions**, **In-app events**, **Re-engagements** | No key. Each day is added once. A re-sent day replaces that day's rows, so you never get duplicates. |

Timestamps are `TIMESTAMP` in UTC, amounts are `NUMERIC`, and lists such as `fraud_reasons` are repeated columns. Daily totals can differ from the dashboard, which uses your project timezone. To see local time, use `DATETIME(installed_at, 'Asia/Kolkata')`.

Rows with no campaign (organic) have `campaign_id` `0` and empty names. A row keeps the campaign name it had when it was loaded.

## Cost

Google bills your project for storage and for the statements that move each day into your tables, like any other query. Loading the data in is free on BigQuery's shared capacity.

Tables are partitioned by `_lr_day`. To scan less data in your own queries on clicks, impressions, in-app events and re-engagements, filter on it, for example `WHERE _lr_day >= '2026-12-01'`. An install or revenue row moves to a newer `_lr_day` when it is updated, so use `installed_at` or `event_timestamp` to pick a period there.

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/bigquery-export/destinations-list.webp" alt="The BigQuery page with three datasets: one Active with its last and next delivery, one waiting for its first delivery, and one Paused" />

</Frame>

- **Pause** stops loads. Days while it is paused are not loaded later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops loads for good. Tables already in your dataset stay there.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| Linkrunner cannot sign in or find the verification code | Check the project ID, project number, dataset, and pool and provider IDs. Check that the provider has the issuer and audience the dashboard shows, that Linkrunner has **Workload Identity User** on the service account, and that the `linkrunner_verification` label holds this destination's code. |
| Linkrunner finds the code but cannot create the test table | Check that the service account has **BigQuery Data Editor** on the dataset and **BigQuery Job User** on the project. |
| Verification works but loads fail | Check that billing is turned on for the project. The BigQuery sandbox cannot update tables. |
| `ALREADY_EXISTS` when you create the pool | The pool was created before. Skip that command. Each Linkrunner destination gets its own provider ID, so the provider command still works. |
| **Needs attention** on an active destination | Access was removed or changed. Fix it, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
