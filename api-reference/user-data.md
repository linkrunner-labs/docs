---
title: "User Data API"
description: "Update a user's name, email, phone and analytics IDs from your backend."
---

# User Data API

<p class="vp-lead">Update a user's name, email, phone and analytics IDs from your backend.</p>

This is the server-side version of the SDK's `setUserData` method (for example on [Android](/sdk/android#setting-user-data)). Use it when your backend holds the user's profile, or when a detail changes outside the app, such as an email update in your admin panel.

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

## Set User Data

```
POST: /set-user-data
```

### Request Body

```json
{
  "user_id": "user_12345",
  "user_data": {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+919876543210",
    "mixpanel_distinct_id": "mp_distinct_123"
  }
}
```

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| user_id   | string | **Required**. The user to update. Use the same ID your app passes to `signup` |
| user_data | object | **Required**. The fields to update. Send at least one of the fields below |

`user_data` fields, all optional strings:

| Field                  | Description |
| ---------------------- | ----------- |
| `name`                 | User's name |
| `email`                | User's email |
| `phone`                | User's phone number |
| `mixpanel_distinct_id` | Mixpanel distinct ID |
| `amplitude_device_id`  | Amplitude device ID |
| `posthog_distinct_id`  | PostHog distinct ID |
| `moengage_user_id`     | MoEngage user ID |
| `braze_device_id`      | Braze device ID |
| `ga_app_instance_id`   | Google Analytics 4 app instance ID |
| `ga_session_id`        | Google Analytics 4 session ID |
| `netcore_device_guid`  | Netcore device GUID |
| `id`                   | Leave it out. If you send it, it must equal `user_id` |

- **Only the fields you send change.** A field you leave out keeps its current value. An empty string counts as left out, so you cannot clear a field with this API.
- **User not signed up yet.** If your app has not called `signup` for this `user_id`, the API still returns `200`. Linkrunner holds the data and applies it when that user signs up, or when the first event or payment arrives for them. Held data is kept for up to 30 days.
- **Analytics attribution.** The SDK's `setUserData` also sends the install's attribution (`lr_campaign`, `lr_ad_network`) to the analytics tools whose IDs you pass. This API stores the IDs only and does not send that attribution, because a server call does not identify the install. Call `setUserData` from your app for that.

### Rate limit

Each server key can send up to 10 `set-user-data` requests per second. Every `set-user-data` request, including one rejected with `429`, also counts toward the 30 requests per second your key has across all [Data APIs](/api-reference/data-apis#rate-limit-details). When you get a `429`, wait before retrying, so a bulk profile sync leaves room for your event and payment capture.

### Responses

`200` when the data is saved or held:

```json
{
  "msg": "User data updated successfully!",
  "status": 200,
  "processing_id": "0b7e4d2c-81a5-4f3e-9c6d-5a2f1e8b3d47",
  "data": null
}
```

Quote `processing_id` when you contact support about a request.

| Status | `msg` | Cause |
| ------ | ----- | ----- |
| 400 | `User ID is required!` | `user_id` is missing or blank |
| 400 | `User data is missing!` | `user_data` is missing |
| 400 | `User data has no fields to update!` | `user_data` has none of the fields above |
| 400 | `user_data.id must match user_id!` | `user_data.id` is set to a different value |
| 400 | `Invalid request body` | The body is not valid JSON |
| 401 | `Server key missing!` or `Server key invalid!` | The `linkrunner-key` header is missing or wrong |
| 429 | | More than 10 `set-user-data` requests per second, or more than 30 requests per second across all Data APIs |

### Example

```bash
curl -X POST https://api.linkrunner.io/api/v1/set-user-data \
  -H "Content-Type: application/json" \
  -H "linkrunner-key: YOUR-SERVER-KEY" \
  -d '{
    "user_id": "user_12345",
    "user_data": { "email": "jane@example.com" }
  }'
```

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
