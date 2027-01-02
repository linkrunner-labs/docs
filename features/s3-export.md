---
title: "Amazon S3 export: daily data to your S3 bucket"
description: "Send your raw Linkrunner data to your own Amazon S3 bucket every day as Parquet files, and connect it without sharing an access key."
---

# Amazon S3 export: daily data to your S3 bucket

<p class="vp-lead">Send your raw Linkrunner data to your own Amazon S3 bucket every day as Parquet files, and connect it without sharing an access key.</p>

**Every day, Linkrunner writes the previous UTC day's data to your bucket.** Each dataset you pick gets its own folder per day, as Parquet files you can read with Athena, Redshift, Databricks, Snowflake or any tool that reads Parquet.

## Before you start

- You are an **Admin**, **Owner** or **Manager** on the Linkrunner project.
- The export is turned on for your project. If the **Amazon S3** card in **Integrations → Data Destinations** says **Coming Soon**, contact [support@linkrunner.io](mailto:support@linkrunner.io).
- You have an S3 bucket. We recommend one made only for Linkrunner data.
- You can create an IAM identity provider and an IAM role in the AWS account that owns the bucket.
- You have the AWS CLI installed and signed in to that account, or you can make the same changes in the AWS console.

## How the connection works

Linkrunner never asks for an AWS access key. Instead:

1. You add Linkrunner as an **OpenID Connect identity provider** in your AWS account. This lets AWS check that a sign-in token really comes from Linkrunner.
2. You create an IAM role that only this Linkrunner destination can use, and that can only read and write Linkrunner's files.
3. When it delivers data, Linkrunner exchanges its token for temporary AWS credentials for that role.
4. Before the first delivery, Linkrunner reads a small file you put in the bucket, `linkrunner-ownership.txt`, which holds a code unique to this destination. This proves the bucket is yours.

Linkrunner never deletes or overwrites a file. To cut access at any time, delete the role.

## Connect a bucket

### 1. Add the bucket in Linkrunner

Go to **Integrations → Data Destinations**, open **Amazon S3** and click **Add bucket**.

<Frame>

<img src="/images/s3-export/connect.webp" alt="The Add Amazon S3 bucket form with the bucket name, Region, an optional folder, the IAM role ARN and a list of datasets" />

</Frame>

| Field | What to enter |
| --- | --- |
| **Bucket name** | The bucket name only, without `s3://`, for example `acme-linkrunner-data`. |
| **Region** | The bucket's AWS Region, for example `ap-south-1`. |
| **Folder** | Optional. A folder inside the bucket. It starts as `linkrunner_<project ID>_<project name>`, for example `linkrunner_4_bluelearn_demo`. Leave it empty to write at the bucket root. Use a different folder for each Linkrunner project. |
| **IAM role ARN** | The role you create in step 3, for example `arn:aws:iam::123456789012:role/linkrunner-writer`. It must be in the account that owns the bucket. |
| **Datasets** | The data to send. |

Click **Save and continue**. The destination is saved as **Setup pending**, and Linkrunner shows the commands below filled in with your values. Copy them from the dashboard.

<Frame>

<img src="/images/s3-export/setup-steps.webp" alt="An Amazon S3 destination in Setup pending, with the first setup step and its AWS commands to copy" />

</Frame>

In the examples on this page, `LINKRUNNER_ISSUER` is Linkrunner's identity address without `https://`, and `YOUR_AUDIENCE` is a value unique to this destination. The dashboard shows both.

### 2. Add Linkrunner as an identity provider

```bash
aws iam create-open-id-connect-provider \
  --url https://LINKRUNNER_ISSUER \
  --client-id-list YOUR_AUDIENCE
```

You do this once per AWS account. If you already added Linkrunner for another destination, add the new audience to the same provider instead:

```bash
aws iam add-client-id-to-open-id-connect-provider \
  --open-id-connect-provider-arn arn:aws:iam::YOUR_ACCOUNT_ID:oidc-provider/LINKRUNNER_ISSUER \
  --client-id YOUR_AUDIENCE
```

### 3. Create the role

Save this as `trust-policy.json`. It lets only Linkrunner, and only for this destination, use the role. Keep both conditions.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::YOUR_ACCOUNT_ID:oidc-provider/LINKRUNNER_ISSUER"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "LINKRUNNER_ISSUER:aud": "YOUR_AUDIENCE",
          "LINKRUNNER_ISSUER:sub": "destination-sync"
        }
      }
    }
  ]
}
```

Save this as `permissions.json`. If you did not set a folder, remove `YOUR_FOLDER/`.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::YOUR_BUCKET/YOUR_FOLDER/linkrunner*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::YOUR_BUCKET"
    }
  ]
}
```

`s3:ListBucket` lets Linkrunner tell a missing file from a denied one. It shows file names in the bucket, not their contents.

Then create the role with both files:

```bash
aws iam create-role --role-name linkrunner-writer \
  --assume-role-policy-document file://trust-policy.json

aws iam put-role-policy --role-name linkrunner-writer \
  --policy-name linkrunner-s3 \
  --policy-document file://permissions.json
```

<Note>

If the bucket encrypts files with your own KMS key (SSE-KMS), also allow the role `kms:GenerateDataKey` and `kms:Decrypt` on that key.

</Note>

### 4. Prove the bucket is yours

Upload the ownership file with your verification code, inside your folder if you set one:

```bash
printf '%s' "YOUR_VERIFICATION_CODE" | aws s3 cp - s3://YOUR_BUCKET/YOUR_FOLDER/linkrunner-ownership.txt
```

### 5. Clean up unfinished uploads

Large files are uploaded in parts. If an upload is interrupted, S3 keeps the parts and bills you for them, and Linkrunner has no permission to delete anything. Add a lifecycle rule that removes them after 7 days.

<Warning>

This command replaces every lifecycle rule on the bucket. If the bucket already has rules, add this one in the S3 console instead, under **Management → Lifecycle rules**.

</Warning>

```bash
aws s3api put-bucket-lifecycle-configuration --bucket YOUR_BUCKET \
  --lifecycle-configuration '{
    "Rules": [{
      "ID": "linkrunner-unfinished-uploads",
      "Status": "Enabled",
      "Filter": { "Prefix": "YOUR_FOLDER/linkrunner/" },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }]
  }'
```

### 6. Verify the connection

Click **Verify connection**. Linkrunner reads `linkrunner-ownership.txt` with your role, then writes one small check file under `linkrunner/_connection_check/`. If both work, the destination becomes **Active**. IAM changes can take a few minutes to apply, so if it fails right after setup, wait and try again.

The first delivery has the data for the day after you connect, and arrives shortly after 02:00 UTC the following day. Earlier days are not sent.

Until then the destination shows **Waiting for first delivery**. After that, it shows:

- **Last delivered**: the newest day written for every dataset, and when it finished.
- **Next**: the next day to send, and roughly when.
- A yellow note when a day is delayed and Linkrunner is retrying it, or a red note if a day could not be sent after several tries.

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
| `project=` | Your Linkrunner project id. |
| `table=` | The dataset: `clicks`, `impressions`, `installs`, `events`, `revenue` or `reengagements`. |
| `dt=` | The UTC day the data reached Linkrunner. Re-engagements are filed by the re-engagement time. |
| `v=` | The delivery version. It starts at `1`. If a day is re-sent, the new files go in `v=2` next to `v=1`. |
| `part-*.parquet` | The rows. Each row is in exactly one part. |
| `_manifest.json` | The column names, the total row count, and each file's row count. |
| `_SUCCESS` | Written last. The folder is complete once this file exists. |

**Read a folder only after `_SUCCESS` exists.** For each day, use the highest `v=` that has a `_SUCCESS` file.

Installs and revenue rows can change after the day they arrived. A changed row is sent again in a later day's folder, so keep the row from the newest `dt` for each key:

| Dataset | Key |
| --- | --- |
| **Installs** | `install_instance_id` |
| **Revenue** | `payment_id`, `revenue_type`, `revenue_status` and `customer_user_id` together |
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

Every column name is in each folder's `_manifest.json`. Join datasets on `install_instance_id` or `campaign_id`.

## Query the files with Athena

Create a table over one dataset's folder. `_manifest.json` lists every column name, and the Parquet files hold the types. Add the columns you need. Athena skips `_manifest.json` and `_SUCCESS`, because their names start with an underscore.

```sql
CREATE EXTERNAL TABLE linkrunner_installs (
  install_instance_id string,
  campaign_name string,
  campaign_display_id string
)
PARTITIONED BY (dt string, v int)
STORED AS PARQUET
LOCATION 's3://YOUR_BUCKET/YOUR_FOLDER/linkrunner/v1/project=1234/table=installs/';
```

Add each day's folder once its `_SUCCESS` file is there. Use the folder's own `dt` and `v` values:

```sql
ALTER TABLE linkrunner_installs ADD IF NOT EXISTS
PARTITION (dt = '2026-12-08', v = 1)
LOCATION 's3://YOUR_BUCKET/YOUR_FOLDER/linkrunner/v1/project=1234/table=installs/dt=2026-12-08/v=1/';
```

Athena cannot see `_SUCCESS`, so `MSCK REPAIR TABLE` would also add a folder Linkrunner is still writing. Adding only finished folders keeps every version in the table complete.

Then count one day's installs per campaign, using that day's newest version:

```sql
SELECT campaign_name, COUNT(*) AS installs
FROM linkrunner_installs
WHERE dt = '2026-12-08'
  AND v = (SELECT MAX(v) FROM linkrunner_installs WHERE dt = '2026-12-08')
GROUP BY campaign_name
ORDER BY installs DESC;
```

## Pause, resume or delete

Open the **⋮** menu on a destination.

<Frame>

<img src="/images/s3-export/destinations-list.webp" alt="The Amazon S3 tab with three buckets: one Active with its last and next delivery, one waiting for its first delivery, and one Paused" />

</Frame>

- **Pause** stops deliveries. Days while it is paused are not sent later.
- **Resume** starts again from the next day.
- **Check connection** runs the same check as **Verify connection** on an active destination.
- **Delete** stops deliveries for good. Files already in your bucket stay there.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| Linkrunner cannot read the verification code | Check that `linkrunner-ownership.txt` is in the right folder and holds only this destination's code. Then check the role ARN, the bucket's Region, and that the trust policy has the issuer, audience and subject the dashboard shows. |
| Linkrunner finds the code but cannot write the check file | Check that the role has `s3:PutObject` on the path in `permissions.json`, that no bucket policy denies it, and that the role can use your KMS key if you have one. |
| `EntityAlreadyExists` when you add the identity provider | Linkrunner is already a provider in this account. Run the `add-client-id-to-open-id-connect-provider` command from [step 2](#2-add-linkrunner-as-an-identity-provider). |
| **Needs attention** on an active destination | Access was removed or changed. Fix the role or bucket, then click **Verify connection**. |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
