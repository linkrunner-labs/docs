---
title: "Cloud Storage export: daily data to your Google Cloud Storage bucket"
description: "Send your raw Linkrunner data to your own Google Cloud Storage bucket every day as Parquet files, and connect it without sharing a key."
---

# Cloud Storage export: daily data to your Google Cloud Storage bucket

<p class="vp-lead">Send your raw Linkrunner data to your own Google Cloud Storage bucket every day as Parquet files, and connect it without sharing a key.</p>

**Every day, Linkrunner writes the previous UTC day's data to your bucket.** Each dataset you pick (clicks, installs, in-app events and so on) gets its own folder per day, as Parquet files you can load into BigQuery, Snowflake, Databricks or any tool that reads Parquet.

You keep full control. Linkrunner writes as a service account in your own Google Cloud project, can only create files (never delete or overwrite), and stops the moment you remove its access.

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project. Other roles cannot see or change destinations.
- You have a Google Cloud Storage bucket, and permission to change IAM on it and to create a service account in its project.
- You have the `gcloud` CLI installed and signed in, or you can make the same changes in the Google Cloud console.

## How the connection works

Linkrunner never asks for a key or password. Instead:

1. You create a service account in your Google Cloud project, for example `linkrunner-writer@your-project.iam.gserviceaccount.com`, and give it write access to your bucket.
2. You let Linkrunner's service account act as yours, with the **Service Account Token Creator** role.
3. When it delivers data, Linkrunner asks Google for a token for your service account that lasts one hour, and writes with it.
4. Before the first delivery, Linkrunner reads a small file you put in the bucket, `linkrunner-ownership.txt`, which holds a code unique to this destination. This proves the bucket and service account are yours, so nobody else can point Linkrunner at them.

If you remove either role, the next write fails, the destination shows **Needs attention** with the reason, and Linkrunner stops sending until you fix it.

## Connect a bucket

### 1. Add the bucket in Linkrunner

Go to **Settings → Data Export**, open the **Cloud Storage** tab and click **Add bucket**.

<Frame>

<img src="/images/cloud-storage-export/add-bucket.webp" alt="The Add Google Cloud Storage bucket form with bucket name, an optional folder, the customer's service account email and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Bucket name** | The bucket name only, without `gs://`, for example `acme-linkrunner-data`. |
| **Folder** | Optional. A folder inside the bucket, for example `exports/linkrunner`. Leave it empty to write at the bucket root. |
| **Your service account email** | The service account you created for Linkrunner in your project. |
| **Datasets** | The data to send. You can change this later. |

Click **Save and continue**. The destination is saved as **Setup pending**, and Linkrunner shows the exact commands for your bucket.

### 2. Run the three setup commands

Each command is filled in with your bucket, your service account, Linkrunner's service account and your verification code. Copy them from the dashboard.

<Frame>

<img src="/images/cloud-storage-export/setup-steps.webp" alt="A destination in Setup pending with three numbered gcloud commands and a Verify connection button" />

</Frame>

**Let your service account write to the bucket.** It needs to create files and read them back. It never needs to delete or overwrite.

```bash
gcloud storage buckets add-iam-policy-binding gs://YOUR_BUCKET \
  --member=serviceAccount:YOUR_SERVICE_ACCOUNT --role=roles/storage.objectCreator

gcloud storage buckets add-iam-policy-binding gs://YOUR_BUCKET \
  --member=serviceAccount:YOUR_SERVICE_ACCOUNT --role=roles/storage.objectViewer
```

**Let Linkrunner act as your service account.** Use the Linkrunner service account shown in the dashboard.

```bash
gcloud iam service-accounts add-iam-policy-binding YOUR_SERVICE_ACCOUNT \
  --member=serviceAccount:LINKRUNNER_SERVICE_ACCOUNT \
  --role=roles/iam.serviceAccountTokenCreator
```

**Prove the bucket is yours.** Upload the ownership file with your verification code, inside your folder if you set one.

```bash
echo -n "YOUR_VERIFICATION_CODE" | gcloud storage cp - gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner-ownership.txt
```

<Note>

IAM changes can take a minute or two to apply. If verification fails right after you run the commands, wait and try again.

</Note>

### 3. Verify the connection

Click **Verify connection**. Linkrunner reads `linkrunner-ownership.txt` as your service account, then writes one small check file under `linkrunner/_connection_check/`. If both work, the destination becomes **Active**.

The first delivery has the data for the day after you connect, and arrives shortly after 02:00 UTC the following day. Earlier days are not sent.

Until then the destination shows **Waiting for first delivery**, with the day that comes first and when it arrives in your time zone. After that, each destination shows:

- **Last delivered**: the newest day written for every dataset, and when it finished.
- **Next**: the next day to send, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be sent after several tries.

If verification fails before Linkrunner finds your code, you get one message whatever the cause: a missing ownership file, a wrong code and a missing role look the same, so the message never shows whether a bucket is already connected to Linkrunner. Check every setup step:

- `linkrunner-ownership.txt` is uploaded to the path the dashboard shows (inside your folder, if you set one) and contains only this destination's verification code.
- Your service account has **Storage Object Viewer** and **Storage Object Creator** on the bucket.
- Linkrunner's service account has **Service Account Token Creator** on your service account.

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

The full column list with types is in each folder's `_manifest.json`. Join datasets on `install_instance_id` or `campaign_id`.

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

<img src="/images/cloud-storage-export/destinations-list.webp" alt="The Cloud Storage tab with four destinations: Active, Setup pending, Needs attention with an access error, and Paused" />

</Frame>

- **Pause** stops deliveries. Days while it is paused are not sent later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops deliveries for good. Files already in your bucket stay there.

To cut access from your side at any time, remove the **Service Account Token Creator** role from Linkrunner's service account, or the bucket roles from your service account.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `Could not read this destination's verification code from gs://YOUR_BUCKET/YOUR_FOLDER/linkrunner-ownership.txt` | Linkrunner did not find your code. This one message covers a missing file, a wrong code and a missing role. Check that the file is at that path (inside your folder, if you set one) with the code from the dashboard, since each destination has its own code. Then check that your service account has Storage Object Viewer on the bucket, and that Linkrunner's service account has Service Account Token Creator on yours. |
| `Linkrunner could not write YOUR_FOLDER/linkrunner/_connection_check/CHECK_FILE` | Your code was found, but the check file could not be written. Check that your service account has Storage Object Creator on the bucket. |
| `Could not write YOUR_FOLDER/linkrunner/_connection_check/CHECK_FILE. Try again in a few minutes.` | A temporary error. Wait a few minutes, then click **Verify connection** again. |
| `Checking the connection took too long. Try again in a few minutes.` | The check did not finish within 50 seconds. Wait a few minutes, then click **Verify connection** again. |
| **Needs attention** on an active destination | Access was removed or changed. Fix the roles, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
