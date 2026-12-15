---
title: "Delete User Data API"
description: "Ask Linkrunner to delete one of your users' data from your backend."
---

# Delete User Data API

Use this API when one of your users asks you to delete their data. Linkrunner deletes it as described in the [privacy policy](https://www.linkrunner.io/privacy-policy) and the [data processing agreement](https://www.linkrunner.io/legal/dpa). Dashboard totals, such as installs per campaign, do not change.

## Base URL

```
https://api.linkrunner.io/api/v1
```

## Authentication

Copy your server key from **Settings → Data Export** in the [dashboard](https://dashboard.linkrunner.io/settings?s=data-apis).

![Settings, Data Export, with the server key under Authentication (linkrunner-key) and the Data APIs tab](/images/api-reference/data-export-server-key.png)

In the request header add the below attribute:

```
linkrunner-key: YOUR-SERVER-KEY
```

Keep the key on your server. Never send it from your app or website.

## Delete User Data

```
POST: /delete-user-data
```

### Request Body

```json
{
  "user_id": "user_12345"
}
```

| Parameter           | Type   | Description |
| ------------------- | ------ | ----------- |
| user_id             | string | The user's ID. Use the same ID your app passes to `signup` |
| install_instance_id | string | The ID of one install of your app, as it appears in [webhooks](/features/webhooks) |
| gaid                | string | The user's Android advertising ID |
| idfa                | string | The user's iOS advertising ID |
| requested_at        | string | Optional. When the user asked you to delete their data, in ISO 8601 |

Send at least one of `user_id`, `install_instance_id`, `gaid` or `idfa`, all for the same user.

### Response

`202 Accepted`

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

Sending the same user again while the request is open returns that request with `200 OK`.

## Check a Request

```
GET: /delete-user-data/{request_id}
```

### Response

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

`status` is `pending`, `processing`, `completed` or `failed`. `completed_at` is `null` until the request completes.

## Errors

| Code | Cause |
| ---- | ----- |
| 400  | No identifier, an empty value, or an all-zero advertising ID |
| 401  | Missing or invalid server key |
| 404  | Unknown `request_id` |
| 429  | Too many requests |

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
