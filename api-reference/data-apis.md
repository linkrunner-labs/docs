---
title: "Data APIs"
description: "Documentation for Linkrunner Data APIs"
---

# Data APIs

<p class="vp-lead">Documentation for Linkrunner Data APIs</p>

## Base URL

```
https://api.linkrunner.io/api/v1
```

## Authentication

All API requests require authentication. Include your server key in the request headers.

### Error Responses

- **401 Unauthorized**
  - `"Unauthorized access."` - Missing or invalid API key
- **429 Too Many Requests**
  - Message: `"Rate limit exceeded. Please try again later."`
  - Cause: You've exceeded the rate limit of 30 requests per second.

### Rate Limit Details

- Rate: 30 requests per second
- Status code on limit exceeded: 429 (Too Many Requests)

## Authentication

All API requests require authentication using an API key. You must include this key in the header of every request.

### API Key Header

Include the following header in all API requests:

```
linkrunner-key: YOUR_API_KEY
```

Replace `YOUR_API_KEY` with your actual API key. (Refer instructions below)

### Obtaining Your API Key

You can find your API key on the Linkrunner settings page:

1. Go to <https://dashboard.linkrunner.io/settings?s=data-apis>
2. Locate your Server key on this page
3. Use this key in the `linkrunner-key` header for all API requests

Keep your API key confidential. Do not share it or expose it in client-side code. Always make API requests from a secure server-side environment.

## Endpoints

### 1. List Campaigns

Retrieve a paginated list of campaigns with optional filtering by status or specific link.

#### Request

```
GET /campaigns
```

#### Query Parameters

| Parameter | Type   | Required | Description                                                                                                                                                                                                                                        |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| filter    | string | No       | Filter campaigns by status. Options: `ACTIVE`, `INACTIVE`, `ALL` (default: `ALL`)                                                                                                                                                                  |
| channel   | string | No       | Filter campaigns by advertising channel/network. Options: `GOOGLE`, `META`, `TIKTOK`, `APPLE_SEARCH_ADS`, or any affiliate name (case-insensitive). For affiliates, use underscores for spaces (e.g., `AFFILIATE_EXAMPLE` for "affiliate example") |
| domain    | string | No       | Filter campaigns by domain name (e.g., `app.example.com`). Only returns campaigns associated with the specified domain.                                                                                                                            |
| link      | string | No       | Filter campaigns by a specific link URL. The system will extract the campaign from the provided link.                                                                                                                                              |
| page      | number | No       | The page number to retrieve. Must be a positive integer. (default: `1`)                                                                                                                                                                            |
| limit     | number | No       | The number of campaigns to return per page. Must be between 1 and 1000. (default: `100`, max: `1000`)                                                                                                                                              |

#### Channel Filter Behavior

| Value               | Behavior                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `GOOGLE`            | Returns campaigns where `google = true`                                                              |
| `META`              | Returns campaigns where `meta = true`                                                                |
| `TIKTOK`            | Returns campaigns linked to a TikTok ad network                                                      |
| `APPLE_SEARCH_ADS`  | Returns campaigns linked to Apple Search Ads ad network                                              |
| `AFFILIATE_EXAMPLE` | Returns campaigns linked to an affiliate named "affiliate example". Replace spaces with underscores. |
| *(empty/invalid)*   | No channel filter applied (returns all channels)                                                     |

**Affiliate Channel Naming**:

- Affiliate names should use underscores instead of spaces
- Example: If the affiliate is named "affiliate example", use `channel=AFFILIATE_EXAMPLE`
- Channel names are case-insensitive

#### Pagination

Pagination is automatically applied to all requests with the following defaults:

- **Default page**: 1
- **Default limit**: 100 campaigns per page
- **Maximum limit**: 1000 campaigns per page

#### Example Requests

1. **Basic Request** (returns first 100 campaigns):

```
GET /campaigns
```

2. **Filter Active Campaigns with Pagination**:

```
GET /campaigns?filter=ACTIVE&page=2&limit=50
```

3. **Get Campaign by Link**:

```
GET /campaigns?link=https://yourdomain.com?c=XYZ123
```

4. **All Campaigns with Custom Limit**:

```
GET /campaigns?filter=ALL&limit=200
```

5. **Filter by Channel (Google)**:

```
GET /campaigns?channel=GOOGLE
```

6. **Filter by Channel (Meta)**:

```
GET /campaigns?channel=META
```

7. **Filter by Channel (TikTok)**:

```
GET /campaigns?channel=TIKTOK
```

8. **Combine Channel with Other Filters**:

```
GET /campaigns?channel=google&filter=ACTIVE&page=1&limit=50
```

#### Response

**Standard Response (no channel filter):**

```json
{
    "msg": "Successfully retrieved 10 campaigns (all campaigns). Showing page 1 of 4.",
    "status": 200,
    "data": {
        "total_campaigns": 10,
        "campaigns": [
            {
                "display_id": "XYZ123",
                "name": "Summer_Promo_2024",
                "created_at": "2024-09-30T09:37:06.989Z",
                "update_at": "2024-09-30T09:37:06.989Z",
                "google": false,
                "meta": true,
                "meta_campaign_id": "987654321098765432",
                "meta_web_to_app": false,
                "active": true,
                "default_link": true,
                "attributed_users": 491,
                "link": "https://yourdomain.com?c=XYZ123",
                "shareable_link": "https://yourdomain.com/XYZ123",
                "domain": "yourdomain.com",
                "store_listings": [
                    {
                        "store_listing_id": "ios-store-v1",
                        "name": "iOS Main Listing",
                        "platform": "IOS"
                    },
                    {
                        "store_listing_id": "android-promo-v2",
                        "name": "Android Promo Listing",
                        "platform": "ANDROID"
                    }
                ]
            }
            // ... more campaigns
        ],
        "pagination": {
            "total": 35,
            "pages": 4,
            "page": 1,
            "limit": 10
        }
    }
}
```

#### Error Responses

| Status Code | Error Message                                                      | Description                                                       |
| ----------- | ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| 400         | "Invalid request parameters."                                      | Invalid link, domain not found, or campaign not found             |
| 400         | "Invalid domain '{domain}'. Domain not found for this project."    | Specified domain does not exist or doesn't belong to your project |
| 400         | "Invalid channel '{channel}'. Channel not found."                  | Specified channel/ad network does not exist                       |
| 401         | "Unauthorized access."                                             | Missing or invalid API key                                        |
| 422         | "Invalid page number '{page}'. Page must be a positive integer..." | Page parameter is not a positive integer                          |
| 422         | "Invalid limit '{limit}'. Limit must be between 1 and 1000..."     | Limit parameter is not between 1 and 1000                         |
| 422         | "Limit {limit} exceeds maximum allowed value of 1000..."           | Limit exceeds 1000                                                |

#### TypeScript Types

```tsx
interface StoreListing {
    store_listing_id: string;
    name: string;
    platform: "IOS" | "ANDROID";
}

interface Campaign {
    display_id: string;
    name: string;
    created_at: string;
    update_at: string;
    google: boolean;
    meta: boolean;
    meta_campaign_id: string | null;
    meta_web_to_app: boolean;
    active: boolean;
    default_link: boolean;
    attributed_users: number;
    link: string;
    shareable_link: string;
    website: string | null;
    domain: string | null;
    store_listings: StoreListing[];
    network_account: NetworkAccount | null;
}

interface NetworkAccount {
    id: number;
    name: string | null;
    status: string;
    capi_configured: boolean;
}

interface PaginationInfo {
    total: number;
    pages: number;
    page: number;
    limit: number;
}

interface CampaignsResponse {
    msg: string;
    status: number;
    data: {
        total_campaigns: number;
        campaigns: Campaign[];
        pagination: PaginationInfo;
    };
}
```

### 2. Get Attributed Users

Retrieve a paginated list of users attributed to a specific campaign with optional time range filtering.

By default this endpoint returns app users only. To list people who signed up on your website from a web campaign, send `source=web`. Web requests take different parameters and return different fields. See [Web users](#web-users).

#### Request

```
GET /attributed-users
```

#### Query Parameters

| Parameter        | Type   | Required | Description                                                                                                             |
| ---------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| display_id      | string | Yes      | The display ID of the campaign to retrieve attributed users for                                                         |
| start_timestamp | string | No       | Start time in RFC 3339 format with a UTC or offset suffix (e.g., `2025-06-23T10:29:26Z` or `2025-06-23T10:29:26+05:30`) |
| end_timestamp   | string | No       | End time in RFC 3339 format with a UTC or offset suffix (e.g., `2025-06-24T10:29:26Z` or `2025-06-24T10:29:26+05:30`)   |
| page             | number | No       | The page number to retrieve. Must be a positive integer. (default: `1`)                                                 |
| limit            | number | No       | The number of users to return per page. Must be between 1 and 1000. (default: `50`, max: `1000`)                        |
| sort_by         | string | No       | Order of the users, newest first: `attributed_at` or `onboarded_at`. (default: `attributed_at`, or `onboarded_at` with `view=retargeting`) |
| filter_by       | string | No       | The time `start_timestamp` and `end_timestamp` filter on: `attributed_at` or `onboarded_at`. (default: `attributed_at`, or `onboarded_at` with `view=retargeting`) |
| view            | string | No       | Which users to return: `user_acquisition` or `retargeting`. See [Views and attribution type](#views-and-attribution-type). (default: `user_acquisition`) |

#### Pagination

Pagination is automatically applied to all requests with the following defaults:

- **Default page**: 1
- **Default limit**: 50 users per page
- **Maximum limit**: 1000 users per page

#### Time Format Details

- **RFC 3339 Format**: Use `YYYY-MM-DDThh:mm:ssZ` for UTC (e.g., `2025-06-23T10:29:26Z`) or include an explicit UTC offset (e.g., `2025-06-23T10:29:26+05:30`)
- **Offset is required**: Timestamps without a `Z` or offset suffix are rejected with a `400` error
- **Timezone handling**: Express your local time window through the offset. For example, June 23 midnight to June 24 midnight IST is `2025-06-23T00:00:00+05:30` to `2025-06-24T00:00:00+05:30`
- **Time Range**: Both start and end timestamps are optional; you can filter by start time only, end time only, or both
- **Filtered field**: The time range filters on `attributed_at`, the user's install attribution time, unless you pass `filter_by=onboarded_at`. In the `retargeting` view it filters on `onboarded_at` unless you pass `filter_by=attributed_at`

#### Views and attribution type

`view` selects which users you get. It takes the same values as the [reporting API](/api-reference/reporting-campaigns):

| `view` | Users returned |
| --- | --- |
| `user_acquisition` (default) | Everyone who signed up after an install from this campaign. This includes reinstalls |
| `retargeting` | Returning users only, listed under the campaign that brought them back |

`attribution_type` tells you how each user arrived:

| `attribution_type` | Meaning |
| --- | --- |
| `install` | A new install |
| `reinstall` | The user had your app before and installed it again through the campaign |
| `reengagement` | The user already had your app and opened it through a campaign's deep link |

<Warning>

The two views overlap, because most returning users are also in the default view. Do not add their totals together.

In the default view, `attribution_type` describes how the user signed up, not the campaign they are listed under. A `reengagement` user there is listed under the campaign they first installed from.

</Warning>

In the `retargeting` view, a `reengagement` user has the ad set and creative IDs of the ad that brought them back. Its `ad_set_name`, `ad_creative_name`, `publisher_platform`, `platform_position` and `store_click_at` are `null`, and its `link` is empty.

A re-engaged user keeps the `attributed_at` and `installed_at` of their first install. That is why the `retargeting` view filters and sorts on `onboarded_at` by default: a range on `attributed_at` would leave out users who installed before it and came back during it. `onboarded_at` is the user's first sign-up in your project, so a returning user who signs up again during the range but first signed up before it is left out. This is rare.

#### Ad account, location and device IDs

- `ad_account`: the ad account the campaign belongs to. It is `null` when the campaign has no ad account
- `country` and `state`: the user's location, from their IP address. They are `null` when the location is unknown
- `gaid` and `idfa`: the user's advertising ID on Android or iOS. They are `null` when the device did not share one
- `user_data.device_data.device_id`: on Android, the Android ID. From Android SDK 5.7.0 the SDK only sends it when it could not read a GAID, so it is empty for users with a GAID

Ad account and location can differ. A campaign in your India ad account can bring a user whose IP address is in another country.

#### Sorting and sign-up time

Each user has two times:

- `attributed_at`: when the user's install was attributed to the campaign
- `onboarded_at`: when the user first signed up in your project, on any campaign. A user who signed up more than once gets the earliest sign-up

A user who installs on one day and signs up days later has a different `attributed_at` and `onboarded_at`. By default, the time range filters on `attributed_at` and users are sorted by `attributed_at`, newest first. Two parameters change this, and you can use either or both:

- `filter_by=onboarded_at`: the time range keeps the users whose `onboarded_at` falls in it, whenever they installed. Use this to list the users who signed up in a period. `total` and the number of pages count those users. Without `start_timestamp` or `end_timestamp`, `filter_by` has no effect
- `sort_by=onboarded_at`: sorts the users by `onboarded_at`, newest first. The users returned, `total` and the number of pages stay the same

<Note>

The legacy `timezone` query parameter is accepted for backward compatibility
but has no effect. Use an explicit offset in the timestamps instead.

</Note>

#### Example Requests

1. **Basic Request** (returns first 50 users):

```
GET /attributed-users?display_id=XYZ123
```

2. **With Time Range** (UTC):

```
GET /attributed-users?display_id=XYZ123&start_timestamp=2025-06-23T10:29:26Z&end_timestamp=2025-06-24T10:29:26Z
```

3. **With Pagination**:

```
GET /attributed-users?display_id=XYZ123&page=2&limit=100
```

4. **With All Parameters** (timestamps in IST, URL-encode `+` as `%2B`):

```
GET /attributed-users?display_id=XYZ123&start_timestamp=2025-06-23T00:00:00%2B05:30&end_timestamp=2025-06-24T00:00:00%2B05:30&page=3&limit=200
```

5. **Sorted by sign-up time**:

```
GET /attributed-users?display_id=XYZ123&sort_by=onboarded_at
```

6. **Users who signed up in a week** (timestamps in IST), sorted by sign-up time:

```
GET /attributed-users?display_id=XYZ123&filter_by=onboarded_at&start_timestamp=2025-06-23T00:00:00%2B05:30&end_timestamp=2025-06-29T23:59:59%2B05:30&sort_by=onboarded_at
```

7. **Returning users who signed up in a week**:

```
GET /attributed-users?display_id=XYZ123&view=retargeting&filter_by=onboarded_at&start_timestamp=2025-06-23T00:00:00%2B05:30&end_timestamp=2025-06-29T23:59:59%2B05:30
```

#### Response

```json
{
    "msg": "Successfully retrieved 123 attributed users for campaign XYZ123. Showing page 1 of 3.",
    "status": 200,
    "processing_id": "0b6f6d0e-6a2c-4f0e-9d0b-3f1f6f1c2a47",
    "data": {
        "total_users": 50,
        "users": [
            {
                "attributed_at": "2024-09-23T08:13:34.417Z",
                "ad_channel": "META",
                "campaign_display_id": "XYZ123",
                "campaign_name": "Summer_Promo_2024",
                "link": null,
                "installed_at": "2024-08-12T20:59:03.000Z",
                "store_click_at": "2024-08-12T20:58:25.000Z",
                "onboarded_at": "2024-09-23T08:14:02.000Z",
                "meta_ad_id": "138726495012847390",
                "ad_creative_id": "138726495084763210",
                "ad_creative_name": "Variation_8",
                "ad_set_id": "138726384957162840",
                "ad_set_name": "Engagement",
                "publisher_platform": "instagram",
                "platform_position": null,
                "attribution_type": "install",
                "ad_account": {
                    "id": 123,
                    "name": "India"
                },
                "country": "India",
                "state": "Karnataka",
                "gaid": "38400000-8cf0-11bd-b23e-10b96e40000d",
                "idfa": null,
                "user_data": {
                    "id": "user123456789",
                    "name": "John Smith",
                    "email": "john.smith@example.com",
                    "phone": "+1234567890",
                    "device_data": {
                        "brand": "Samsung",
                        "base_os": "",
                        "version": "0.7.6",
                        "build_id": "XYZ123.456",
                        "api_level": 33,
                        "bundle_id": "com.example.app",
                        "device_id": "DEVICE123456",
                        "android_id": "ANDROID987654",
                        "device_name": "Galaxy S21",
                        "device_type": "user",
                        "build_number": "2219",
                        "connectivity": "Wi-Fi",
                        "manufacturer": "Samsung",
                        "application_name": "ExampleApp"
                    }
                }
            }
            // ... more users
        ],
        "pagination": {
            "total": 123,
            "pages": 3,
            "page": 1,
            "limit": 50
        }
    }
}
```

#### Error Responses

| Status Code | Error Message                                                                           | Description                                                 |
| ----------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 400         | "Invalid timestamp format."                                                             | Timestamp is not RFC 3339 or is missing a `Z`/offset suffix |
| 401         | "Authentication failed."                                                                | Invalid or missing API key                                  |
| 404         | "Resource not found."                                                                   | Campaign does not exist in the project                      |
| 422         | "Required parameter missing."                                                           | Missing required display_id parameter                      |
| 422         | "Invalid page number '{page}'. Page must be a positive integer..."                      | Page parameter is not a positive integer                    |
| 422         | "Invalid limit '{limit}'. Limit must be between 1 and 1000..."                          | Limit parameter is not between 1 and 1000                   |
| 422         | "Limit {limit} exceeds maximum allowed value of 1000..."                                | Limit exceeds 1000                                          |
| 422         | "Invalid sort_by '{sort_by}'. sort_by must be attributed_at or onboarded_at."       | `sort_by` is not `attributed_at` or `onboarded_at`          |
| 422         | "Invalid filter_by '{filter_by}'. filter_by must be attributed_at or onboarded_at." | `filter_by` is not `attributed_at` or `onboarded_at`        |
| 422         | "Invalid view '{view}'. view must be user_acquisition or retargeting." | `view` is not `user_acquisition` or `retargeting` |

#### TypeScript Types

```tsx
interface DeviceData {
    brand: string;
    base_os: string;
    version: string;
    build_id: string;
    api_level: number;
    bundle_id: string;
    device_id: string;
    android_id: string;
    device_name: string;
    device_type: string;
    build_number: string;
    connectivity: string;
    manufacturer: string;
    application_name: string;
}

interface UserData {
    id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
    device_data: DeviceData;
    // Additional user data fields may be included
    [key: string]: any;
}

interface AttributedUser {
    attributed_at: string;
    ad_channel: "GOOGLE" | "META" | "TIKTOK" | null;
    campaign_display_id: string;
    campaign_name: string;
    link: string | null;
    installed_at: string | null;
    store_click_at: string | null;
    onboarded_at: string | null;
    meta_ad_id: string;
    ad_creative_id: string;
    ad_creative_name: string;
    ad_set_id: string;
    ad_set_name: string;
    publisher_platform: string | null;
    platform_position: string | null;
    attribution_type: "install" | "reinstall" | "reengagement";
    ad_account: { id: number; name: string | null } | null;
    country: string | null;
    state: string | null;
    gaid: string | null;
    idfa: string | null;
    user_data: UserData;
}

interface PaginationInfo {
    total: number;
    pages: number;
    page: number;
    limit: number;
}

interface AttributedUsersResponse {
    msg: string;
    status: number;
    processing_id: string;
    data: {
        total_users: number;
        users: AttributedUser[];
        pagination: PaginationInfo;
    };
}
```

#### Web users

Send `source=web` to list the people who signed up on your website from one web campaign. They are the users that **Unique Users** counts for that campaign on the [Web Campaigns](/features/web-campaigns-report) page.

Your project needs **Web Campaigns** turned on. Otherwise the request returns `403`.

```bash
curl -G 'https://api.linkrunner.io/api/v1/attributed-users' \
  -H 'linkrunner-key: YOUR_API_KEY' \
  --data-urlencode 'source=web' \
  --data-urlencode 'campaign_id=120210000000000999' \
  --data-urlencode 'from=2026-12-01' \
  --data-urlencode 'to=2026-12-07'
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| source | string | Yes | `web` |
| campaign_id | string | Yes | The **Campaign ID** shown on the Web Campaigns page: the `utm_id`, or the Meta or Google campaign ID for ad traffic. A campaign with no ID is listed by its `utm_campaign`. Send it exactly as shown |
| from | string | Yes | First sign-up day, as `YYYY-MM-DD` |
| to | string | No | Last sign-up day, as `YYYY-MM-DD`, inclusive. The range can cover at most 92 days. (default: today) |
| attribution | string | No | `last_touch` or `first_touch`. (default: `last_touch`) |
| page | number | No | The page number to retrieve. (default: `1`, max: `10000`) |
| limit | number | No | The number of users to return per page. (default: `50`, max: `1000`) |

Days are counted in India Standard Time (`Asia/Kolkata`), whatever your project timezone.

Keep web requests to 60 per minute and 2 at a time per API key.

The app parameters `display_id`, `start_timestamp`, `end_timestamp`, `sort_by`, `filter_by` and `view` return `422` with `source=web`.

```json
{
    "msg": "Web attributed users fetched successfully",
    "status": 200,
    "processing_id": "0b6f6d0e-6a2c-4f0e-9d0b-3f1f6f1c2a47",
    "data": {
        "total_users": 1,
        "users": [
            {
                "onboarded_at": "2026-12-03T08:14:02.000Z",
                "ad_channel": "META",
                "channel": "paid_social",
                "campaign_id": "120210000000000999",
                "campaign_name": "Summer Sale",
                "link": null,
                "ad_set_id": "120210000000000001",
                "ad_set_name": "Engagement",
                "ad_creative_id": "120210000000000555",
                "ad_creative_name": "Variation 8",
                "utm_source": "facebook",
                "utm_medium": "paid",
                "utm_campaign": "120210000000000999",
                "utm_id": "120210000000000001_v2_s04",
                "utm_content": "120210000000000555",
                "utm_term": "120210000000000001",
                "user_data": {
                    "id": "user123",
                    "name": "John Smith",
                    "email": "john@example.com",
                    "phone": "+1234567890"
                }
            }
        ],
        "pagination": {
            "total": 1,
            "pages": 1,
            "page": 1,
            "limit": 50
        },
        "attribution": "last_touch",
        "from": "2026-12-01",
        "to": "2026-12-07"
    }
}
```

- `onboarded_at` is the user's first website sign-up in your project, in UTC, from any date and any campaign. Logins do not count, so it is `null` for a user who has only logged in
- `from` and `to` choose the same users as **Unique Users**, which counts sign-up and login events in the date range. So a returning user can be listed, and their `onboarded_at` can be before `from`
- Users are sorted by their first sign-up in the date range, newest first. For a returning user this can differ from `onboarded_at`
- To read every page without repeated or missed users, set `to` to yesterday or earlier. While the range includes today, new sign-ups are added at the top and move other users to later pages
- `ad_channel` is `META` or `GOOGLE` for traffic from those ads, and `null` for all other traffic. `channel` is the traffic type, such as `paid_social`
- `ad_set_id` and `ad_creative_id` are the Meta ad set and ad, or the Google ad group and ad. They are `null` when the link did not carry a real ID, for example when `utm_content` is a text label
- `total_users` is the number of users on this page. `pagination.total` is the number across all pages
- Every field except `user_data.id` is `null` when the value is unknown
- Only users your website identified with a user ID are listed

| Status Code | When |
| --- | --- |
| 400 | `attribution` is not `last_touch` or `first_touch`, or a parameter is sent more than once |
| 401 | Invalid or missing API key |
| 402 | Billing account suspended. The body includes `payment_link` |
| 403 | Web Campaigns is not enabled for this project |
| 422 | `campaign_id` or `from` is missing, a date is not `YYYY-MM-DD`, `from` is after `to`, the range is longer than 92 days, `page` or `limit` is out of range, or an app parameter was sent |
| 429 | Too many requests. Wait for the number of seconds in the `Retry-After` header |
| 504 | The request took too long. Use a shorter date range or a smaller `limit` |

A campaign with no sign-ups in the range, or a `campaign_id` that does not exist, returns `200` with an empty `users` list.

```ts
interface WebAttributedUser {
    onboarded_at: string | null;
    ad_channel: "META" | "GOOGLE" | null;
    channel: string | null;
    campaign_id: string | null;
    campaign_name: string | null;
    link: string | null;
    ad_set_id: string | null;
    ad_set_name: string | null;
    ad_creative_id: string | null;
    ad_creative_name: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_id: string | null;
    utm_content: string | null;
    utm_term: string | null;
    user_data: {
        id: string;
        name: string | null;
        email: string | null;
        phone: string | null;
    };
}
```

## Campaign Domain and Store Listings

### Domain Field

Each campaign response now includes a `domain` field that indicates which domain is being used for the campaign links:

- **Type**: `string | null`
- **Description**: The domain name used to generate campaign links
- **Behavior**: If the campaign has a specific domain assigned, it will be shown. Otherwise, it falls back to the project's primary domain.
- **Example**: `"yourdomain.com"` or `"promo.example.com"`

### Store Listings Array

Campaigns can now include multiple store listings in the response. Each store listing represents a different App Store or Play Store configuration.

**Store Listing Object Structure**:

| Field              | Type               | Description                                         |
| ------------------ | ------------------ | --------------------------------------------------- |
| `store_listing_id` | string             | Unique identifier for the store listing             |
| `name`             | string             | Display name of the store listing                   |
| `platform`         | "IOS" \| "ANDROID" | Platform this store listing is for (iOS or Android) |

**Managing Store Listings**:

- Create and manage store listings in your [Dashboard Settings](https://dashboard.linkrunner.io/dashboard/settings/store-listings)
- Each store listing has a unique `store_listing_id` that you use when creating campaigns
- Store listings allow you to configure different App Store/Play Store parameters per campaign

### 3. Get Attribution Result

Retrieve attribution data for a specific user or device. This endpoint returns campaign and ad network information for attributed installs.

#### Request

```
GET /get-attribution-result
```

#### Query Parameters

| Parameter          | Type   | Required    | Description                                                                                                                                                                            |
| ------------------ | ------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| device_identifier | string | Conditional | The unique device ID to look up. For Android, this is the GAID (Google Advertising ID). For iOS, this is the IDFA (Identifier for Advertisers). Required if `user_id` is not provided. |
| user_id           | string | Conditional | The user ID to look up. Required if `device_identifier` is not provided.                                                                                                               |

**Note**: At least one of `device_identifier` or `user_id` must be provided. If both are provided and they match different installs, the `user_id` based result will be returned as it's more reliable.

#### Example Requests

1. **Get Attribution by Device Identifier**:

```
GET /get-attribution-result?device_identifier=550e8400-e29b-41d4-a716-446655440000
```

2. **Get Attribution by User ID**:

```
GET /get-attribution-result?user_id=user123456
```

3. **Get Attribution with Both Identifiers**:

```
GET /get-attribution-result?device_identifier=550e8400-e29b-41d4-a716-446655440000&user_id=user123456
```

#### Response

**Success Response (200)**:

```json
{
    "msg": "Attribution result retrieved successfully.",
    "status": 200,
    "data": {
        "campaign_name": "Summer Sale 2024",
        "display_id": "XYZ123",
        "ad_network_campaign_id": "120214682829390250",
        "deeplink": "https://app.domain.com/promo/summer",
        "domain_name": "app.domain.com",
        "ad_set_id": "138726384957162840",
        "ad_set_name": "Engagement Campaign",
        "ad_creative_id": "138726495084763210",
        "ad_creative_name": "Creative Variation 1",
        "keyword_id": "",
        "keyword_name": "",
        "ad_network": "META",
        "attribution_type": "INORGANIC"
    }
}
```

**No Attribution Data (204)**:

If no attribution data is found for the provided identifier, the API returns a `204 No Content` status with an empty response body.

#### Response Properties

| Property                 | Type                   | Description                                                                                                                 |
| ------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `campaign_name`          | string\|null           | The name of the campaign that the user was attributed to                                                                    |
| `display_id`             | string\|null           | The campaign's display identifier                                                                                           |
| `ad_network_campaign_id` | string\|null           | The ad-network campaign ID (resolves to the Google campaign ID, else Meta campaign ID, else generic ad-network campaign ID) |
| `deeplink`               | string\|null           | The deeplink URL associated with the campaign                                                                               |
| `domain_name`            | string\|null           | The domain name used for the campaign                                                                                       |
| `ad_set_id`              | string\|null           | The ad set ID from the advertising platform (e.g., Meta Ad Set ID)                                                          |
| `ad_set_name`            | string\|null           | The ad set name from the advertising platform                                                                               |
| `ad_creative_id`         | string\|null           | The ad creative ID from the advertising platform                                                                            |
| `ad_creative_name`       | string\|null           | The ad creative name from the advertising platform                                                                          |
| `keyword_id`             | string\|null           | The keyword ID (primarily for Apple Search Ads campaigns)                                                                   |
| `keyword_name`           | string\|null           | The keyword name (primarily for Apple Search Ads campaigns)                                                                 |
| `ad_network`             | string\|null           | The advertising network. Can be `GOOGLE`, `META`, `TIKTOK`, `APPLE_SEARCH_ADS`, or other network codes                      |
| `attribution_type`       | "ORGANIC"\|"INORGANIC" | Whether the install was matched to a paid or owned source (`INORGANIC`) or not (`ORGANIC`)                                  |
| `user_id`                | string\|null           | Your identifier for the user, as sent to `signup`                                                                           |
| `gaid`                   | string\|null           | Google Advertising ID (Android)                                                                                             |
| `idfa`                   | string\|null           | Identifier for Advertisers (iOS)                                                                                            |
| `store_click_at`         | string\|null           | When the store click was recorded (ISO 8601 UTC)                                                                            |
| `installed_at`           | string\|null           | When the install was recorded (ISO 8601 UTC)                                                                                |

#### Error Responses

| Status Code | Error Message                                        | Description                                           |
| ----------- | ---------------------------------------------------- | ----------------------------------------------------- |
| 400         | "Either device_identifier or user_id is required." | Neither device_identifier nor user_id was provided  |
| 401         | "Unauthorized access."                               | Missing or invalid API key                            |
| 204         | No Content                                           | No attribution data found for the provided identifier |

#### TypeScript Types

```tsx
type AdNetwork = "GOOGLE" | "META" | "TIKTOK" | "APPLE_SEARCH_ADS" | string;
type AttributionType = "ORGANIC" | "INORGANIC";

interface AttributionResult {
    campaign_name: string | null;
    display_id: string | null;
    ad_network_campaign_id: string | null;
    deeplink: string | null;
    domain_name: string | null;
    ad_set_id: string | null;
    ad_set_name: string | null;
    ad_creative_id: string | null;
    ad_creative_name: string | null;
    keyword_id: string | null;
    keyword_name: string | null;
    ad_network: AdNetwork | null;
    attribution_type: AttributionType;
    user_id: string | null;
    gaid: string | null;
    idfa: string | null;
    store_click_at: string | null;
    installed_at: string | null;
}

interface AttributionResultResponse {
    msg: string;
    status: number;
    data: AttributionResult;
}
```

### 4. Get Paying Users

Retrieve a paginated list of the users who made a completed payment in a time range. Each user appears once, with their revenue split by currency.

#### Request

```
GET /paying-users
```

#### Query Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| start_timestamp | string | Yes | Start of the payment time range, in RFC 3339 format with a UTC or offset suffix (e.g., `2025-06-01T00:00:00+05:30`) |
| end_timestamp | string | Yes | End of the payment time range, in the same format. At most 3 calendar months after `start_timestamp`. From a month end, the limit is the end of the target month: from 30 November, 28 February |
| display_id | string | No | The display ID of one campaign. Leave it out to get paying users from every campaign in the project |
| view | string | No | `user_acquisition` or `retargeting`, as in [Get Attributed Users](#views-and-attribution-type). (default: `user_acquisition`) |
| page | number | No | The page number to retrieve. Must be a positive integer. (default: `1`) |
| limit | number | No | The number of users to return per page. Must be between 1 and 1000. (default: `50`, max: `1000`) |

Users are sorted by their first payment in the range, oldest first. A user who pays again while you page through the results keeps their place, and new payers are added on the last page. A payment that is recorded late, or that later moves to another campaign, can still shift the pages. If you page through a range that is still receiving payments, remove duplicates on `user_id` and pull the most recent days again later.

#### What is counted

- The time range filters on **payment time**, not on install or sign-up time. A user who installed months ago and paid in the range is included
- Only payments attributed to a campaign are counted. Organic users, failed payments and refunded payments are left out
- A user who paid through several campaigns appears once, under the campaign of their **latest payment** in the range. To match one campaign's numbers on the dashboard, pass its `display_id` instead of grouping a project-wide list by campaign
- As with attributed users, the two views overlap. Do not add their totals together

#### Example Requests

1. **Everyone who paid in June** (timestamps in IST, URL-encode `+` as `%2B`):

```
GET /paying-users?start_timestamp=2025-06-01T00:00:00%2B05:30&end_timestamp=2025-06-30T23:59:59%2B05:30&limit=1000
```

2. **One campaign, returning users only**:

```
GET /paying-users?display_id=XYZ123&view=retargeting&start_timestamp=2025-06-01T00:00:00%2B05:30&end_timestamp=2025-06-30T23:59:59%2B05:30
```

#### Response

```json
{
    "msg": "Paying users retrieved successfully.",
    "status": 200,
    "processing_id": "5d0c9a3e-1b7f-4c55-8a53-0c2f3a6d9e18",
    "data": {
        "total_users": 1,
        "users": [
            {
                "user_id": "user123456789",
                "gaid": "38400000-8cf0-11bd-b23e-10b96e40000d",
                "idfa": null,
                "installed_at": "2025-05-28T09:12:44.000Z",
                "onboarded_at": "2025-05-28T09:15:02.000Z",
                "ad_channel": "GOOGLE",
                "campaign_display_id": "XYZ123",
                "campaign_name": "Summer_Promo_2025",
                "ad_account": {
                    "id": 123,
                    "name": "India"
                },
                "country": "India",
                "state": "Karnataka",
                "payment_count": 3,
                "first_payment_at": "2025-06-02T11:20:10.000Z",
                "last_payment_at": "2025-06-21T18:04:37.000Z",
                "revenue": [
                    { "currency": "AED", "amount": 120.5, "payment_count": 1 },
                    { "currency": "INR", "amount": 900, "payment_count": 2 }
                ]
            }
        ],
        "pagination": {
            "total": 1,
            "pages": 1,
            "page": 1,
            "limit": 50
        }
    }
}
```

#### Response Properties

| Property | Type | Description |
| --- | --- | --- |
| `user_id` | string | Your identifier for the user |
| `gaid`, `idfa` | string\|null | The user's advertising ID on Android or iOS |
| `installed_at` | string\|null | When the user installed the app, for the install behind their latest payment |
| `onboarded_at` | string\|null | When the user first signed up in your project, on any campaign |
| `ad_channel` | string\|null | The ad channel of the campaign: `GOOGLE`, `META`, `TIKTOK` or `SNAPCHAT` |
| `campaign_display_id`, `campaign_name` | string | The campaign of the user's latest payment in the range |
| `ad_account` | object\|null | The `id` and `name` of the campaign's ad account |
| `country`, `state` | string\|null | The user's location, from their IP address |
| `payment_count` | number | Completed payments in the range, across all currencies |
| `first_payment_at`, `last_payment_at` | string | The user's first and latest payment in the range |
| `revenue` | array | One entry per currency, with `currency`, `amount` and `payment_count`. Amounts are not converted, so do not add entries in different currencies. Payments sent without a currency are counted in your project's base currency, or under `null` if the project has none |

#### Error Responses

| Status Code | Error Message | Description |
| --- | --- | --- |
| 400 | "Invalid timestamp format." | A timestamp is not RFC 3339 or is missing a `Z`/offset suffix |
| 401 | "Unauthorized access." | Missing, invalid or deactivated API key |
| 404 | "Resource not found." | The campaign does not exist in the project |
| 422 | "start_timestamp and end_timestamp are required." | One or both timestamps are missing |
| 422 | "end_timestamp must not be before start_timestamp." | The time range is reversed |
| 422 | "The time range must not be longer than 3 months." | The time range is too long. Split it into shorter requests |
| 422 | "Invalid view '{view}'. view must be user_acquisition or retargeting." | `view` has another value |

`page` and `limit` return the same `422` errors as [Get Attributed Users](#2-get-attributed-users).

#### TypeScript Types

```tsx
interface PayingUser {
    user_id: string;
    gaid: string | null;
    idfa: string | null;
    installed_at: string | null;
    onboarded_at: string | null;
    ad_channel: "GOOGLE" | "META" | "TIKTOK" | "SNAPCHAT" | null;
    campaign_display_id: string;
    campaign_name: string;
    ad_account: { id: number; name: string | null } | null;
    country: string | null;
    state: string | null;
    payment_count: number;
    first_payment_at: string;
    last_payment_at: string;
    revenue: {
        currency: string | null;
        amount: number;
        payment_count: number;
    }[];
}

interface PayingUsersResponse {
    msg: string;
    status: number;
    processing_id: string;
    data: {
        total_users: number;
        users: PayingUser[];
        pagination: PaginationInfo;
    };
}
```

## Notes

- Request timestamps use RFC 3339 format with a `Z` or offset suffix; response timestamps are returned in ISO 8601 UTC.
- The `device_data` object contains detailed information about the user's device.
- The `active` field in the campaign data indicates whether the campaign is currently active.
- The `attributed_users` field in the campaign data shows the number of users attributed to that campaign.
- User data provided in this documentation is randomized for privacy reasons. Actual API responses will contain real user data.
- The TypeScript types provided are based on the example responses
- The `domain` field shows which domain is being used for campaign link generation
- The `store_listings` array contains store listing configurations associated with the campaign
- Store listings can be created and managed in the [Dashboard Settings](https://dashboard.linkrunner.io/dashboard/settings/store-listings)
- The `get-attribution-result` endpoint returns a 204 status code with no body when no attribution data is found

For any help please reach out to <support@linkrunner.io>
