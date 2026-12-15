---
title: "Delete User Data API"
description: "Ask Linkrunner to erase one of your users' data when they request deletion."
---

# Delete User Data API

Use this API when one of your users asks you to delete their data, for example under GDPR or India's DPDP Act. You are the controller of your users' data and Linkrunner processes it for you, so you pass the request on to us from your backend. Linkrunner erases the user within 30 days of receiving the request and gives you a status you can keep as a record.

## Before you start

- **Turn the API on for your project.** Write to [support@linkrunner.io](mailto:support@linkrunner.io) with your project name. Until then, both endpoints answer `404`.
- **Stop tracking the user in your app first.** If the app keeps sending events for the user after the request, Linkrunner records them again.

## Base URL

```
https://api.linkrunner.io/api/v1
```

## Authentication

Generate your server key from [https://dashboard.linkrunner.io/settings?s=data-apis](https://dashboard.linkrunner.io/settings?s=data-apis)

In the request header add the below attribute:

```
linkrunner-key: YOUR-SERVER-KEY
```

Keep the key on your server. Never send it from your app or website.

## Request a deletion

```
POST: /delete-user-data
```

### Request Body

```json
{
  "user_id": "user_12345",
  "requested_at": "2026-12-14T10:00:00Z"
}
```

| Parameter           | Type   | Description |
| ------------------- | ------ | ----------- |
| user_id             | string | The user's ID. Use the same ID your app passes to `signup` |
| install_instance_id | string | The ID of one install of your app, as it appears in [webhooks](/features/webhooks) and data exports |
| gaid                | string | The user's Android advertising ID, in UUID format |
| idfa                | string | The user's iOS advertising ID, in UUID format |
| requested_at        | string | Optional. When the user asked you to delete their data, in ISO 8601. Your legal deadline starts then, so sending it lets Linkrunner prioritise the request. Cannot be in the future or more than one year ago |

Send at least one of `user_id`, `install_instance_id`, `gaid` or `idfa`. Text values can be up to 256 characters. Each request covers one person, so every identifier in it must belong to the same user. When you send `user_id`, Linkrunner erases every install that user signed in on.

An all-zero advertising ID (`00000000-0000-0000-0000-000000000000`) is rejected. Devices report it when the user limits ad tracking, so it does not identify one person.

### Response

`202 Accepted` when the request is new:

```json
{
  "data": {
    "request_id": "dr_k3v9x2m7q8w1z5r4t6y0",
    "status": "pending",
    "received_at": "2026-12-15T09:30:00.000Z"
  },
  "error": null,
  "meta": null
}
```

Save the `request_id`. You need it to check the request later.

If you send the same identifiers again while an earlier request is still `pending` or `processing`, you get `200 OK` with that earlier request. Retrying a failed call is safe. Once a request is `completed`, sending the same user again creates a new request.

## Check a deletion

```
GET: /delete-user-data/{request_id}
```

### Response

While the request waits, `status` is `pending` and `completed_at` is `null`. A completed request looks like this:

```json
{
  "data": {
    "request_id": "dr_k3v9x2m7q8w1z5r4t6y0",
    "status": "completed",
    "received_at": "2026-12-15T09:30:00.000Z",
    "completed_at": "2026-12-16T21:05:00.000Z"
  },
  "error": null,
  "meta": null
}
```

| Status       | Meaning |
| ------------ | ------- |
| `pending`    | Received and waiting for the next deletion run |
| `processing` | The user's data is being erased |
| `completed`  | The user's data is erased from Linkrunner's live systems |
| `failed`     | The deletion could not finish. Contact support with the `request_id` |

The response never includes the identifiers you sent.

## What is erased

- The user's installs, clicks, impressions, sessions, in-app events, revenue events and profile details (name, email, phone).
- Advertising IDs, IP addresses and user agents stored with those records.

Dashboard totals, such as installs per campaign, do not change. Linkrunner keeps them as counts that are not linked to any user.

## What this API does not cover

- **Backups.** Copies in backups expire with the backup retention period. A backup is never restored into live systems without the deletions applied again.
- **Data you sent to partners.** Events already sent to ad networks or analytics tools through postbacks and integrations stay with those companies. Contact them if your user's request covers them.

## Errors

| Code | Cause |
| ---- | ----- |
| 400  | No identifier, an empty or too long value, an advertising ID that is not a UUID or is all zeros, an unknown field, or an invalid `requested_at` |
| 401  | Missing or invalid server key |
| 404  | The API is not enabled for your project yet, or the `request_id` does not exist in your project |
| 429  | More than 30 requests per second from one IP address or one server key, or more than 1,000 new requests in a day for your project |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
