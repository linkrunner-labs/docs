---
title: "Cloud Storage export: daily data to your Google Cloud Storage bucket"
description: "Send your raw Linkrunner data to your own Google Cloud Storage bucket every day as Parquet files, and connect it without sharing a key."
---

# Cloud Storage export: daily data to your Google Cloud Storage bucket

<p class="vp-lead">Send your raw Linkrunner data to your own Google Cloud Storage bucket every day as Parquet files, and connect it without sharing a key.</p>

**Every day, Linkrunner writes the previous UTC day's data to your bucket.** Each dataset you pick (clicks, installs, in-app events and so on) gets its own folder per day, as Parquet files you can load into BigQuery, Snowflake, Databricks or any tool that reads Parquet.

You keep full control. Linkrunner writes as a service account in your own Google Cloud project, can only create files (never delete or overwrite), and stops when you remove its access.

For files in Amazon S3 instead, use the [Amazon S3 export](/features/s3-export). To get BigQuery tables without loading files yourself, use the [BigQuery export](/features/bigquery-export).

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project. Other roles cannot see or change destinations.
- The export is turned on for your project. If the **Google Cloud Storage** card in **Integrations → Data Destinations** says **Coming Soon**, contact [support@linkrunner.io](mailto:support@linkrunner.io).
- You have a Google Cloud Storage bucket, and permission to change IAM on it.
- You have a service account for Linkrunner in your Google Cloud project, for example `linkrunner-writer@your-project.iam.gserviceaccount.com`, or permission to create one.
- In the service account's project, you can turn on APIs, create workload identity pools and change IAM on the service account.
- You have the `gcloud` CLI installed and signed in, or you can make the same changes in the Google Cloud console.

## How the connection works

Linkrunner never asks for a key or password. Instead:

1. You create a service account in your Google Cloud project and give it write access to your bucket.
2. You add Linkrunner to a **workload identity pool**. This lets Google check that a sign-in token really comes from Linkrunner, and only for this destination.
3. When it delivers data, Linkrunner exchanges its token for short-lived access as your service account.
4. Before the first delivery, Linkrunner reads a small file you put in the bucket, `linkrunner-ownership.txt`, which holds a code unique to this destination. This proves the bucket and service account are yours, so nobody else can point Linkrunner at them.

If you remove this access, the next delivery fails, the destination shows **Needs attention** with the reason, and Linkrunner stops sending until you fix it.

## Connect a bucket

### 1. Add the bucket in Linkrunner

Go to **Integrations → Data Destinations**, open **Google Cloud Storage** and click **Add bucket**.

<Frame>

<img src="/images/cloud-storage-export/add-bucket.webp" alt="The Add Google Cloud Storage bucket form with the bucket name, an optional folder, the service account email, project number, pool and provider IDs, and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Bucket name** | The bucket name only, without `gs://`, for example `acme-linkrunner-data`. |
| **Folder** | Optional. A folder inside the bucket, for example `exports/linkrunner`. Leave it empty to write at the bucket root. |
| **Your service account email** | The service account you created for Linkrunner in your project. |
| **Project number** | The number of the project the service account is in. It is on the Google Cloud console's home page. |
| **Pool ID** and **Provider ID** | The names used in step 2. Keep the default pool ID unless you already use it. The provider ID is optional: leave it empty and Linkrunner picks one for this bucket. |
| **Datasets** | The data to send. |

Click **Save and continue**. The destination is saved as **Setup pending**, and Linkrunner shows the exact commands for your bucket.

### 2. Run the setup commands

The dashboard shows three steps, filled in with your values. Copy the commands from there.

<Frame>

<img src="/images/cloud-storage-export/setup-steps.webp" alt="A destination in Setup pending with three numbered steps of gcloud commands and a Verify connection button" />

</Frame>

In the examples on this page, `LINKRUNNER_ISSUER` is Linkrunner's identity address without `https://`, and `YOUR_AUDIENCE` is a value unique to this destination. The dashboard shows both.

**Let your service account write to the bucket.** It needs to create files and read them back. It never needs to delete or overwrite.

```bash
gcloud storage buckets add-iam-policy-binding gs://YOUR_BUCKET \
  --member=serviceAccount:YOUR_SERVICE_ACCOUNT --role=roles/storage.objectCreator

gcloud storage buckets add-iam-policy-binding gs://YOUR_BUCKET \
  --member=serviceAccount:YOUR_SERVICE_ACCOUNT --role=roles/storage.objectViewer
```

**Let Linkrunner use your service account.** Turn on the APIs, create a workload identity pool and add Linkrunner as a provider. Use the provider ID the dashboard shows for `YOUR_PROVIDER_ID`. Then let Linkrunner act as the service account. `YOUR_PROJECT_ID` is the project the service account is in. If the pool already exists, skip the command that creates it.

```bash
gcloud services enable iam.googleapis.com \
  iamcredentials.googleapis.com sts.googleapis.com --project=YOUR_PROJECT_ID

gcloud iam workload-identity-pools create linkrunner \
  --project=YOUR_PROJECT_ID --location=global

gcloud iam workload-identity-pools providers create-oidc YOUR_PROVIDER_ID \
  --project=YOUR_PROJECT_ID --location=global \
  --workload-identity-pool=linkrunner \
  --issuer-uri="https://LINKRUNNER_ISSUER" \
  --allowed-audiences="YOUR_AUDIENCE" \
  --attribute-mapping="google.subject=assertion.sub"

gcloud iam service-accounts add-iam-policy-binding \
  YOUR_SERVICE_ACCOUNT \
  --project=YOUR_PROJECT_ID \
  --role=roles/iam.workloadIdentityUser \
  --member="principal://iam.googleapis.com/projects/YOUR_PROJECT_NUMBER/locations/global/workloadIdentityPools/linkrunner/subject/destination-sync"
```

Use a pool only for Linkrunner, and keep `--allowed-audiences`. It makes Google refuse a token made for any other Linkrunner destination.

**Prove the bucket is yours.** Upload the ownership file with your verification code, inside your folder if you set one.

```bash
echo -n "YOUR_VERIFICATION_CODE" | gcloud storage cp - gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner-ownership.txt
```

<Note>

IAM changes can take a few minutes to apply. If verification fails right after you run the commands, wait and try again.

</Note>

### 3. Verify the connection

Click **Verify connection**. Linkrunner reads `linkrunner-ownership.txt` as your service account, then writes one small check file under `linkrunner/_connection_check/`. If both work, the destination becomes **Active**.

The first delivery has the data for the day after you connect, and arrives shortly after 02:00 UTC the following day. Earlier days are not sent.

Until then the destination shows **Waiting for first delivery**, with the day that comes first and when it arrives in your time zone. After that, each destination shows:

- **Last delivered**: the newest day written for every dataset, and when it finished.
- **Next**: the next day to send, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be sent after several tries.

If verification fails before Linkrunner finds your code, you get one message whatever the cause: a missing ownership file, a wrong code and a sign-in or role problem look the same, so the message never shows whether a bucket is already connected to Linkrunner. Check every setup step:

- `linkrunner-ownership.txt` is uploaded to the path the dashboard shows (inside your folder, if you set one) and contains only this destination's verification code.
- Your service account has **Storage Object Viewer** and **Storage Object Creator** on the bucket.
- The project number, pool ID and provider ID match the ones you entered in Linkrunner.
- The provider has the issuer and audience the dashboard shows.
- Linkrunner has **Workload Identity User** on your service account.

See [Troubleshooting](#troubleshooting) for each message.

## What lands in your bucket

Each dataset and day is one folder:

```text
YOUR_FOLDER/linkrunner/v1/
  project=1234/
    table=installs/dt=2026-12-03/v=1/
      part-00000.parquet
      part-00001.parquet
      _manifest.json
      _SUCCESS
```

| Part | Meaning |
| --- | --- |
| `v1` | The folder layout version. It only changes if Linkrunner changes this layout. |
| `project=` | Your Linkrunner project id. |
| `table=` | The dataset. |
| `dt=` | The UTC day the data reached Linkrunner. An event from 20 November that arrives on 3 December is in the `dt=2026-12-03` folder. Re-engagements are filed by the re-engagement time. |
| `v=` | The delivery version. It starts at `1`. If a day is ever re-sent, the new files go in `v=2` next to `v=1`, so files you already read are never replaced. |
| `part-*.parquet` | The rows. A large day is split into several files, and each row is in exactly one of them. |
| `_manifest.json` | The columns, the total row count, and each file's row count and checksum. |
| `_SUCCESS` | Written last. The folder is complete once this file exists. |

**Read a folder only after `_SUCCESS` exists.** For each day, use the highest `v=` that has a `_SUCCESS` file.

Installs and revenue rows can be updated after the day they arrived, for example when revenue is corrected. An updated row is sent again in the folder for the day the update arrived. When you load the files, keep the row from the newest `dt` for each key:

| Dataset | Key |
| --- | --- |
| **Installs** | `install_instance_id` |
| **Revenue** | `payment_id`, `revenue_type`, `revenue_status` and `customer_user_id` together. A refund or renewal can share a `payment_id` with the original payment. |
| **Clicks**, **Impressions**, **In-app events**, **Re-engagements** | No key. These rows are not sent again after their day. |

## Datasets

| Dataset | One row per |
| --- | --- |
| **Clicks** | Click on a Linkrunner link |
| **Impressions** | Ad impression Linkrunner recorded for your campaigns |
| **Installs** | Install Linkrunner tracked, organic or attributed |
| **In-app events** | Event your app sent through the SDK |
| **Revenue** | Payment your app sent through the SDK |
| **Re-engagements** | Re-engagement of an existing user |

Every dataset has `campaign_id`, `campaign_name` and `campaign_display_id`. The name and display id are the same ones the dashboard and CSV exports show, for Linkrunner links and for Meta, Google and other ad network campaigns. Organic rows have `campaign_id` `0` and empty names. Timestamps are UTC.

| Dataset | Main columns |
| --- | --- |
| **Clicks** | `click_instance_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_set_id`, `ad_creative_id`, `ad_network_id`, `link`, `received_at`, `platform`, `os_version`, `device_model`, `country`, `city`, `gaid`, `idfa`, `gclid`, `ttclid`, `is_unique`, `is_fraud` |
| **Impressions** | `impression_instance_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_network_id`, `impression_at`, `platform`, `device_model`, `country`, `gaid`, `idfa` |
| **Installs** | `install_instance_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_set_id`, `ad_set_name`, `ad_creative_id`, `ad_creative_name`, `ad_network_id`, `attribution_type`, `attribution_source`, `click_instance_id`, `clicked_at`, `installed_at`, `platform`, `country`, `app_version`, `gaid`, `idfa`, `idfv`, `is_reinstall`, `is_fraud` |
| **In-app events** | `event_id`, `event_name`, `install_instance_id`, `customer_user_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_set_name`, `ad_creative_name`, `event_timestamp`, `event_data`, `amount`, `currency`, `platform`, `country` |
| **Revenue** | `payment_id`, `install_instance_id`, `customer_user_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_set_name`, `ad_creative_name`, `amount`, `currency`, `revenue_type`, `revenue_status`, `event_timestamp`, `days_since_click` |
| **Re-engagements** | `reengagement_id`, `install_instance_id`, `campaign_id`, `campaign_name`, `campaign_display_id`, `ad_network_id`, `reengagement_event`, `reengaged_at`, `platform`, `country` |

The full list of column names is in each folder's `_manifest.json`, and the types are in the Parquet files. Join datasets on `install_instance_id` or `campaign_id`.

## See your files

List what Linkrunner has delivered, then read a day once its `_SUCCESS` file exists:

```bash
gcloud storage ls "gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner/v1/project=*/table=installs/**"
```

To query the files in BigQuery, create an external table over a dataset's folders:

```sql
CREATE EXTERNAL TABLE `your_project.linkrunner.installs`
WITH PARTITION COLUMNS
OPTIONS (
  format = 'PARQUET',
  uris = ['gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner/v1/project=1234/table=installs/*.parquet'],
  hive_partition_uri_prefix = 'gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner/v1/project=1234/table=installs'
);
```

The `dt` and `v` folder names become columns, so you can filter on `dt` and keep the highest `v` per day:

```sql
SELECT campaign_name, COUNT(*) AS installs
FROM `your_project.linkrunner.installs`
WHERE dt = '2026-12-08'
GROUP BY campaign_name
ORDER BY installs DESC;
```

Keep `*.parquet` in the path, so BigQuery skips the `_manifest.json` and `_SUCCESS` files. You can also open the bucket in the Google Cloud console under **Cloud Storage → Buckets** and browse the same folders.

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/cloud-storage-export/destinations-list.webp" alt="The Google Cloud Storage page with three buckets: one Active with its last and next delivery, one waiting for its first delivery, and one Paused" />

</Frame>

- **Pause** stops deliveries. Days while it is paused are not sent later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops deliveries for good. Files already in your bucket stay there.

To cut access from your side at any time, disable the service account, or remove its roles on the bucket.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `Could not read this destination's verification code from gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner-ownership.txt` | Linkrunner did not find your code. This one message covers a missing file, a wrong code and a sign-in or role problem. Check that the file is at that path (inside your folder, if you set one) with the code from the dashboard, since each destination has its own code. Then check that your service account has Storage Object Viewer on the bucket, that Linkrunner has Workload Identity User on your service account, and that the provider has the issuer and audience the dashboard shows. |
| `Linkrunner could not write YOUR_FOLDER/linkrunner/_connection_check/CHECK_FILE` | Your code was found, but the check file could not be written. Check that your service account has Storage Object Creator and Storage Object Viewer on the bucket. |
| `Could not check the connection. Try again in a few minutes.` | A temporary error, not a problem with your setup. Wait a few minutes, then click **Verify connection** again. |
| `Could not write YOUR_FOLDER/linkrunner/_connection_check/CHECK_FILE. Try again in a few minutes.` | A temporary error. Wait a few minutes, then click **Verify connection** again. |
| `Checking the connection took too long. Try again in a few minutes.` | The check did not finish within 50 seconds. Wait a few minutes, then click **Verify connection** again. |
| `ALREADY_EXISTS` when you create the pool | The pool was created before. Skip that command. For another Linkrunner destination, create another provider in the same pool with a different provider ID. |
| **Needs attention** on an active destination | Access was removed or changed. Fix it, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
