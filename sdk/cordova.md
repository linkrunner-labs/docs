---
title: "Cordova SDK"
description: "Linkrunner MMP SDK for Apache Cordova: install attribution, deferred deep linking, in-app events and revenue tracking."
---

# Cordova SDK

<p class="vp-lead">Linkrunner MMP SDK for Apache Cordova: install attribution, deferred deep linking, in-app events and revenue tracking.</p>

<Note>

**Prefer to let your AI coding agent do this?** Install the Linkrunner skill and Claude Code, Cursor, GitHub Copilot, or Windsurf will wire up the SDK and deep links for you:

```bash
npx @linkrunner/skills add cordova
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

<Warning>

**Deprecated:** `capturePayment` and `removePayment` are deprecated. Track payments with `trackEvent` and payment keys (`amount`, `paymentId`, `currency`, `userId`); see [Track payments](/sdk/track-payments) and [Migrate to trackEvent](/sdk/migrate-to-track-event).

</Warning>

## Installation

### Step 1: Add Prerequisites to config.xml

Before adding platforms or installing the plugin, add the following preferences to your app's `config.xml`:

```xml
<widget id="com.your.app" ...>
    <!-- Required: iOS minimum deployment target (Linkrunner requires iOS 15+) -->
    <preference name="deployment-target" value="15.0" />

    <!-- Required: Enable Kotlin support for Android -->
    <preference name="GradlePluginKotlinEnabled" value="true" />
    <preference name="GradlePluginKotlinCodeStyle" value="official" />
</widget>
```

<Note>

These preferences **must** be set before running `cordova platform add ios` or `cordova platform add android`. If you've already added platforms, remove and re-add them after updating `config.xml`:

```bash
cordova platform remove ios android
cordova platform add ios android
```

</Note>

### Step 2: Install the Plugin

```bash
cordova plugin add cordova-linkrunner@2.3.2
```

This single command handles everything automatically:

- Downloads the package from npm
- Copies native Swift/Kotlin bridge code into your project
- Adds the iOS SDK (LinkrunnerKit): as a Swift package on cordova-ios 8, or as a pod from our GitHub tag on cordova-ios 6 and 7
- Adds Android gradle dependency (Linkrunner android-sdk)
- Injects iOS Info.plist entries (SKAN endpoints, tracking description)
- Registers the JS module globally as `window.linkrunner`

### What the plugin auto-configures

The `cordova plugin add` command automatically configures the following native settings via `plugin.xml`. No manual editing of `Info.plist` or `build.gradle` is required.

**iOS (auto-injected into Info.plist):**

```xml
<key>NSUserTrackingUsageDescription</key>
<string>This identifier will be used to deliver personalized ads to you.</string>

<key>NSAdvertisingAttributionReportEndpoint</key>
<string>https://linkrunner-skan.com</string>

<key>AttributionCopyEndpoint</key>
<string>https://linkrunner-skan.com</string>
```

- LinkrunnerKit iOS SDK (iOS 15+), fetched from GitHub, not CocoaPods trunk

**Android (auto-injected into build.gradle and AndroidManifest.xml):**

- Linkrunner SDK gradle dependency
- Kotlin stdlib and coroutines dependencies
- `android.permission.INTERNET` and `android.permission.ACCESS_NETWORK_STATE` permissions
- Backup rules exclusion for SharedPreferences

For complete SKAdNetwork integration details, see the [SKAdNetwork Integration Guide](/features/skadnetwork-integration).

For detailed Android backup configuration instructions, refer to the [Android SDK Backup Configuration](/sdk/android#backup-configuration).

<Note>

**Google Integrated Conversion Measurement (ICM):** `cordova-linkrunner` 2.3.2 uses LinkrunnerKit 5.3.2 and `io.linkrunner:android-sdk:5.3.0`. On iOS, the SDK reads Google's `odm_info` value when your app links Google's On-Device Measurement SDK (see the [iOS SDK](/sdk/ios#google-integrated-conversion-measurement-optional) for the package to add). The plugin does not expose `setConsent`. See [Google ICM](/features/google-icm) for what it does.

</Note>

## Initialization (Required)

To initialize the Linkrunner SDK, add this code inside the `deviceready` event. No import or require is needed. `linkrunner` is globally available after plugin installation.

You can find your project token [here](https://dashboard.linkrunner.io/dashboard/settings/project-details).

Note: The initialization method doesn't return any value. To get attribution data and deeplink information, use the `getAttributionData` method.

```javascript
document.addEventListener('deviceready', function () {

    linkrunner.init({
        token: "YOUR_PROJECT_TOKEN",
        secretKey: "YOUR_SECRET_KEY", // Optional: Required for SDK signing
        keyId: "YOUR_KEY_ID", // Optional: Required for SDK signing
        disableIdfa: false, // Optional: Set to true to disable IDFA collection for iOS (defaults to false)
        debug: true // Optional: Enable debug mode for development (defaults to false)
    }).then(function () {
        console.log("Linkrunner initialized");
    }).catch(function (error) {
        console.error("Linkrunner init failed:", error);
    });

}, false);
```

## SDK Signing Parameters (Optional)

For enhanced security, the Linkrunner SDK accepts the following signing parameters during initialization:

- **`secretKey`**: A unique secret key used for request signing and authentication
- **`keyId`**: A unique identifier for the key pair used in the signing process

You can find your project token, secret key, and key ID [here](https://dashboard.linkrunner.io/settings?s=sdk-signing).

## Setting the Customer User ID

Use `setCustomerUserId` to attach your own user identifier to the device **right after `init`**. Once set, the identifier is stored securely on-device and automatically included in every event you track, so you never have to pass it on each `trackEvent` call.

Call it as early as the user's ID is available. This guarantees every event carries a `user_id` from the very first event, and is especially useful for existing users who were already onboarded before this feature shipped.

<Note>

Available from **Cordova SDK v1.1.0**.

</Note>

<Note>

**Best practice:** set the Customer User ID as early as possible. The `user_id` is only attached to events tracked **after** it's set, and is not applied retroactively. Use a stable, unique identifier from your own system (for example your internal user ID or a UUID) rather than an email address or other PII.

</Note>

```javascript
linkrunner
    .setCustomerUserId("f47ac10b-58cc-4372-a567-0e02b2c3d479") // Your unique customer user ID (e.g. a UUID)
    .then(function () {
        console.log("Customer user id set");
    })
    .catch(function (error) {
        console.error("Error setting customer user id:", error);
    });
```

<Note>

The identifier is stored securely on-device and persists across app restarts. Calling `setCustomerUserId` again with a **different** identifier updates the stored value; passing the same identifier is a no-op. `signup()`, and `setUserData()` called with an `id`, also update it.

</Note>

## User Identification (Required)

Call the `signup` method as soon as the user is identified, whether through signup or login. This is the moment Linkrunner ties the install (and any future events) to a user identifier.

It is strongly recommended to use the integrated platform's identify function to set a persistent user_id once it becomes available (typically after signup or login).

- [Mixpanel - ID Management & User Identification](https://docs.mixpanel.com/docs/tracking-methods/id-management/identifying-users-simplified)
- [PostHog - How User Identification Works](https://posthog.com/docs/product-analytics/identify#how-identify-works)
- [Amplitude - Identify Users Documentation](https://amplitude.com/docs/get-started/identify-users)

If the platform's identifier function is not called, you must provide a user identifier for Mixpanel, PostHog, and Amplitude integration.

- mixpanel_distinct_id for Mixpanel
- posthog_distinct_id for PostHog
- amplitude_device_id for Amplitude

```javascript
linkrunner.signup({
    user_data: {
        id: "123", // Required: User ID
        name: "John Doe", // Optional
        phone: "9876543210", // Optional
        email: "user@example.com", // Optional
        // These properties are used to track reinstalls
        user_created_at: "2024-01-01T00:00:00Z", // Optional
        is_first_time_user: true, // Optional
        mixpanel_distinct_id: "mixpanel_distinct_id", // Optional - Mixpanel Distinct ID
        amplitude_device_id: "amplitude_device_id", // Optional - Amplitude User ID
        posthog_distinct_id: "posthog_distinct_id", // Optional - PostHog Distinct ID
        braze_device_id: "braze_device_id", // Optional - Braze Device ID
        ga_app_instance_id: "ga_app_instance_id", // Optional - Google Analytics App Instance ID
        ga_session_id: "ga_session_id", // Optional - Google Analytics Session ID
        netcore_device_guid: "netcore_device_guid" // Optional - Netcore Device GUID
    },
    data: {} // Optional: Any additional data
}).then(function () {
    console.log("Signup successful");
}).catch(function (error) {
    console.error("Error during signup:", error);
});
```

## Handle Deeplink

To enable [remarketing and reattribution](/features/remarketing), you need to capture deep links and pass them to the Linkrunner SDK. This allows Linkrunner to detect returning users who open the app via a deep link.

`handleDeeplink` is for links that open an app that is already installed. Pass it every URL your app receives, including the one that launched it. It does not return deferred deep links: for the first open after install, read `deeplink` from [`getAttributionData`](#getting-attribution-data).

For custom URL schemes, Cordova passes the URL to `window.handleOpenURL`. If you use a universal links plugin, call `handleDeeplink` from its callback in the same way.

```javascript
// Initialize SDK first
document.addEventListener('deviceready', function () {
    linkrunner.init({ token: "YOUR_PROJECT_TOKEN" });
}, false);

// Handle deeplinks that open the app
window.handleOpenURL = function (url) {
    linkrunner.handleDeeplink(url).then(function (result) {
        if (result && result.data && result.data.deeplink) {
            navigate(result.data.deeplink); // your app's router
        }
    }).catch(function (error) {
        console.error("Deeplink handling failed:", error);
    });
};
```

`handleDeeplink` resolves to `{ msg, status, data }`, and rejects for an empty URL or before `init`. `data` holds:

- `deeplink`: the URL to route to. For a Linkrunner link it is the resolved destination, so route on it instead of the tracking URL.
- `is_linkrunner`: whether the URL is a Linkrunner link.
- `processing`: `true` while Linkrunner records the re-engagement in the background. The `deeplink` is already final, so there is nothing to wait for.

## Getting Attribution Data

To get attribution data and deeplink information for the current installation, use the `getAttributionData` function.

This is how you read a deferred deep link, the link a user clicked before installing the app. Call `getAttributionData` after `init` resolves, and route on `deeplink` when it is present. If `deeplink` is empty on the first open, the install may be organic or its attribution may not be processed yet; calling `getAttributionData` again later in the session can return the attributed result.

```javascript
linkrunner.getAttributionData().then(function (attributionData) {
    console.log("Attribution data:", JSON.stringify(attributionData));
}).catch(function (error) {
    console.error("Error getting attribution data:", error);
});
```

The `getAttributionData` function returns:

```javascript
{
    data: {
        deeplink: "https://..." | null,
        campaignData: {
            id: "string",
            name: "string",
            type: "string", // "ORGANIC" | "INORGANIC"
            adNetwork: "string" | null, // "META" | "GOOGLE" | "APPLE_SEARCH_ADS" | "TIKTOK" | "SNAPCHAT" | null
            installedAt: "string",
            storeClickAt: "string" | null,
            groupName: "string",
            assetName: "string",
            assetGroupName: "string",
            adNetworkCampaignId: "string", // Ad network campaign ID
            adSetId: "string", // Ad set ID
            adSetName: "string", // Ad set name
            adCreativeId: "string", // Ad creative ID
            adCreativeName: "string" // Ad creative name
        },
        gaid: "string" | null, // Android only
        idfa: "string" | null // iOS only, null when ATT is not authorized
    }
}
```

`gaid` is set on Android and `idfa` on iOS. Each one is `null` when it is not available, for example on the other platform, when the user has not allowed tracking (ATT), or when limited ad tracking is on. Requires `cordova-linkrunner` 1.3.0 or later.

**Example response:**

```json
{
    "data": {
        "deeplink": "https://app.yourdomain.com/product/123",
        "campaignData": {
            "id": "camp_123",
            "name": "Summer Sale 2024",
            "type": "INORGANIC",
            "adNetwork": "META",
            "installedAt": "2024-03-20T10:30:00Z",
            "storeClickAt": "2024-03-20T10:29:45Z",
            "groupName": "Summer Sale Group",
            "assetName": "Banner Ad 1",
            "assetGroupName": "Product Catalog",
            "adNetworkCampaignId": "120214682829390250",
            "adSetId": "120214682829640250",
            "adSetName": "Productivity",
            "adCreativeId": "120214682926100250",
            "adCreativeName": "Static_2"
        },
        "gaid": "38400000-8cf0-11bd-b23e-10b96e40000d",
        "idfa": null
    }
}
```

## Setting User Data

Call `setUserData` to send user details and the IDs your product analytics tools use for this user. You can call it right after `init`, before the user logs in: `id` is optional for `setUserData`. Pass `id` once the user is logged in.

When you pass a tool's ID and that integration is configured in Linkrunner, Linkrunner sends this install's attribution to that tool for this user, the same attribution it sends after `signup` (for example, `lr_campaign` and `lr_ad_network` on the Mixpanel profile). This applies to installs attributed to a campaign. If the install is not attributed yet, Linkrunner sends the properties once attribution completes. Supported IDs:

| Tool               | Field                                    |
| ------------------ | ---------------------------------------- |
| Mixpanel           | `mixpanel_distinct_id`                   |
| Amplitude          | `amplitude_device_id`                    |
| PostHog            | `posthog_distinct_id`                    |
| MoEngage           | `moengage_user_id`                       |
| Braze              | `braze_device_id`                        |
| Google Analytics 4 | `ga_app_instance_id` and `ga_session_id` |
| Netcore            | `netcore_device_guid`                    |

<Note>

**`setUserData` is not a replacement for `signup`.** Call `signup` as soon as the user is identified (signup or login). `signup` still requires `id`.

</Note>

<Note>

Calling `setUserData` without `id` requires Cordova SDK 1.4.0 or later. On earlier versions `id` is required.

</Note>

Right after `init`, before the user logs in:

```javascript
function setAnalyticsIds(mixpanelDistinctId) {
    return linkrunner.setUserData({
        mixpanel_distinct_id: mixpanelDistinctId
    });
}
```

After the user logs in:

```javascript
linkrunner.setUserData({
    id: '123',                          // Your customer user ID
    name: 'John Doe',                   // Optional
    email: 'user@example.com',          // Optional
    mixpanel_distinct_id: 'mixpanel_distinct_id' // Optional
}).then(function() {
    console.log('User data set');
}).catch(function(error) {
    console.error('Failed to set user data:', error);
});
```

## Setting CleverTap ID

Use the `setAdditionalData` method to set CleverTap ID:

```javascript
linkrunner.setAdditionalData({
    clevertapId: "YOUR_CLEVERTAP_USER_ID" // CleverTap user identifier
}).then(function () {
    console.log("Additional data set successfully");
});
```

### Parameters for `linkrunner.setAdditionalData`

- `clevertapId`: string (optional) - CleverTap user identifier

This method allows you to connect user identities across different analytics and marketing platforms.

## Meta Anonymous ID

If your app also has the Meta (Facebook) SDK, update to `cordova-linkrunner` 2.2.0. Linkrunner reads the Meta SDK's anonymous ID automatically and sends it with your events, and the Linkrunner backend passes it to Meta as `anon_id`. Meta then matches those events to the same device it already knows from its own SDK. There is no code for you to write.

No set-up order is required. Linkrunner and the Meta SDK can start in either order, and if the Meta SDK only starts later, for example after a consent prompt, the ID is picked up on the next event. In apps without the Meta SDK nothing is read and nothing extra is sent.

<Note>

Finish the setup by removing your own Meta `logEvent` calls for the events you already send through Linkrunner, so each event reaches Meta from one source instead of two.

</Note>

**For a privacy review:** Linkrunner reads a single value, the Meta SDK's anonymous app ID. The Meta SDK creates it on the device, it is scoped to your app, and Linkrunner sends it only to Meta. Linkrunner creates no ID of its own and never writes to the Meta SDK's storage. Supported on Android and iOS.

### Turning it off

Cordova regenerates the native projects, so declare the flags in `config.xml` rather than editing them by hand:

```xml
<platform name="android">
    <config-file target="AndroidManifest.xml" parent="/manifest/application">
        <meta-data
            android:name="io.linkrunner.sdk.MetaAnonymousIdCollectionEnabled"
            android:value="false" />
    </config-file>
</platform>

<platform name="ios">
    <config-file target="*-Info.plist" parent="LinkrunnerMetaAnonymousIdCollectionEnabled">
        <false/>
    </config-file>
</platform>
```

With the flag set, the SDK makes no lookup and sends no `meta_anonymous_id`.

## Revenue Tracking

<Note>

Revenue is stored for all users, including organic ones. Payments from users with no matching click are stored without campaign attribution. Pass your user ID as `userId` so each payment is linked to the user who paid. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page.

</Note>

### Tracking Payments

A payment is an in-app event with revenue. Send it with `trackEvent`, and put `amount`, `paymentId`, and `currency` in `eventData`. The event name becomes the payment type in reports and mappings, so you can use any name, such as `purchase` or `SUBSCRIPTION_RENEWED`. Requires `cordova-linkrunner` 2.0.0 or later. For examples for every case and how payments reach ad networks, see the full [Track payments](/sdk/track-payments) guide.

This example sends every payment key. `amount`, `paymentId`, `currency`, and `userId` are required for a payment.

```javascript
// linkrunner is a global after the deviceready event, so no import is needed
linkrunner.trackEvent(
    "purchase", // Payment name, stored as the payment type in reports and mappings
    {
        amount: 1499,                            // Required for a payment: total the user paid, a finite number >= 0
        paymentId: "order_123",                  // Required for a payment: your order or transaction ID, used to deduplicate
        currency: "INR",                         // Required for a payment: 3-letter ISO 4217 code
        userId: "user_123",                      // Required for a payment: your user ID. "" uses the user saved by signup or setUserData
        status: linkrunner.PaymentStatus.PAYMENT_COMPLETED, // Optional: defaults to PAYMENT_COMPLETED (see statuses below)
        // Optional: any other keys stay as event data. Meta and Google read these product fields
        content_ids: ["sku_1", "sku_2"],
        contents: [
          { id: "sku_1", quantity: 1, item_price: 999 },
          { id: "sku_2", quantity: 1, item_price: 500 },
        ],
        content_type: "product",
        num_items: 2,
        order_id: "order_123",
    },
    "evt_order_123" // Optional: your own ID for this event
).catch(function (error) {
    // On Android an invalid payment rejects here, and nothing is sent
    console.error("Error tracking payment:", error);
});
```

#### Payment keys in `eventData`

| Key | Type | Required | Description |
| --- | ---- | -------- | ----------- |
| `amount` | `number` | Yes | Total the user paid. Must be a finite number, 0 or greater. This is the revenue value. |
| `paymentId` | `string` | Yes | Your order or transaction ID. Must not be blank. Used to recognize the same payment when it arrives again. |
| `currency` | `string` | Yes | 3-letter ISO 4217 currency code, such as `INR` or `USD`. Case-insensitive, sent in uppercase. |
| `userId` | `string` | Yes | Your ID for the user who paid. If you pass an empty string, the SDK uses the user saved by `signup` or `setUserData`. |
| `status` | `string` | No | `PAYMENT_INITIATED`, `PAYMENT_COMPLETED` (default), `PAYMENT_FAILED`, or `PAYMENT_CANCELLED`. |
| Any other key | Any | No | Stays in the event data, such as product details for [ecommerce events](#ecommerce-events). |

How `trackEvent` decides:

- **`amount`, `paymentId`, and `currency` are all in `eventData`:** the event is a payment. The SDK checks the payment keys and sends them as payment fields.
- **None of them, or `amount` or `currency` without `paymentId`:** the event is a normal custom event, exactly as before. An `amount` or `currency` key on its own is ordinary event data.
- **`paymentId` with `amount` or `currency` missing:** The promise returned by `trackEvent` rejects with `amount, paymentId and currency must be sent together`, and nothing is sent. On iOS the payment is dropped instead and debug builds log the reason.
- **A negative or non-numeric `amount`, a blank `paymentId`, a currency that is not 3 letters, or an unknown `status`:** The promise returned by `trackEvent` rejects, and nothing is sent. On iOS the payment is dropped instead and debug builds log the reason.

#### Payment status

The plugin exposes `PaymentStatus` on the `linkrunner` global as an object of string values, such as `linkrunner.PaymentStatus.PAYMENT_CANCELLED`. Plain strings also work.

| Status | Use it when | Effect |
| ------ | ----------- | ------ |
| `PAYMENT_INITIATED` | The user started paying, such as opening the checkout or payment sheet. | Stored for reports and analytics. Not added to revenue and not sent to ad networks. |
| `PAYMENT_COMPLETED` (default) | The charge succeeded. | Added to revenue and paying users. Sent to ad networks when the event name is mapped. |
| `PAYMENT_FAILED` | The charge was declined or errored. | Stored for reports and analytics. Not added to revenue and not sent to ad networks. |
| `PAYMENT_CANCELLED` | The user backed out before paying, or you refunded it. Send it with the same event name, `paymentId`, `amount`, and `currency` as the completed payment. | Stored for reports and analytics. The payment no longer counts as revenue and nothing is sent to ad networks. |

Linkrunner keeps one payment per `paymentId`, event name, and status, so a retry with the same values is recorded once. See [Payment status](/sdk/track-payments#payment-status) for a full lifecycle example.

<Note>

The event name is stored exactly as you send it. If you used one of the old payment types, pass it in uppercase exactly as before, such as `FIRST_PAYMENT` or `DEFAULT`, so your existing mappings and reports keep working. A different spelling such as `first_payment` is a new payment type. Any other name, such as `purchase`, is also stored as sent, and you need to add a mapping for it in the dashboard before it reaches ad networks.

</Note>

<Note>

`capturePayment` and `removePayment` are deprecated. They still work in 2.0.0 and show a deprecation warning, and they will be removed in a future major version. Use `trackEvent` with the payment keys instead. Apps on `cordova-linkrunner` 1.x keep working unchanged. To move, see [Migrate payments to in-app events](/sdk/migrate-to-track-event).

</Note>

## Ecommerce Events

If you are tracking Ecommerce events to sync with Meta Catalog Sales, you must format your `eventData` to include Meta's required fields. **You also need to map your custom event to the standard commerce event in the Linkrunner Dashboard.**

For detailed explanations of the required fields like `content_ids`, `contents`, and `value`, refer to our [Meta Commerce Manager documentation](/ecommerce-manager/meta-commerce-manager#understanding-event_data).

### Add To Cart Example

Use the `trackEvent` method to send an `AddToCart` event:

```javascript
linkrunner.trackEvent(
    "add_to_cart", // Map this custom event to "AddToCart" in the Linkrunner Dashboard
    {
        content_ids: ["product_123"],
        contents: [
            {
                id: "product_123",
                quantity: 1,
                item_price: 49.99
            }
        ],
        content_type: "product",
        currency: "USD",
        value: 49.99,
        num_items: 1
    }
).then(function () {
    console.log("Add To Cart event tracked successfully");
}).catch(function (error) {
    console.error("Error tracking Add To Cart event:", error);
});
```

### View Content Example

Use the `trackEvent` method to send a `ViewContent` event:

```javascript
linkrunner.trackEvent(
    "view_item", // Map this custom event to "ViewContent" in the Linkrunner Dashboard
    {
        content_ids: ["product_123"],
        contents: [
            {
                id: "product_123",
                quantity: 1,
                item_price: 49.99
            }
        ],
        content_type: "product",
        currency: "USD",
        value: 49.99,
        num_items: 1
    }
).then(function () {
    console.log("View Content event tracked successfully");
}).catch(function (error) {
    console.error("Error tracking View Content event:", error);
});
```

### Payment / Purchase Example

Use `trackEvent` with the [payment keys](#tracking-payments) and the ecommerce fields in `eventData` to send a `Purchase` event:

```javascript
linkrunner.trackEvent("purchase", { // Map this event to "Purchase" (Meta) or "ecommerce_purchase" (Google) in the Linkrunner Dashboard
    amount: 49.99, // Order total, sent to ad networks as the value
    paymentId: "payment_456",
    currency: "USD",
    userId: "user_123",
    status: "PAYMENT_COMPLETED", // Optional, the default
    content_ids: ["product_123"],
    contents: [{ id: "product_123", quantity: 1, item_price: 49.99 }],
    content_type: "product",
    num_items: 1,
    order_id: "order_abc123", // Required for Purchase events
}).catch(function (error) {
    console.error("Error tracking payment:", error);
});
```

> **Note:** For more information on testing and verifying your ecommerce events, please see our [Testing Ecommerce Events](/ecommerce-manager/meta-commerce-manager#testing-ecommerce-events) guide.

## Tracking Custom Events

<Note>

From **Cordova SDK v1.1.0**, custom events automatically include the `user_id` you set during `signup()` / `setUserData()`. The SDK stores this identifier securely on-device and attaches it to every `trackEvent` call, so you no longer need to pass it manually. Events tracked before signup are sent without a `user_id`.

</Note>

<Note>

Events are stored for all users, including organic ones. Events from users with no matching click are stored without campaign attribution. Call [`.signup`](#user-identification-required) so events are linked to a user. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page. To record revenue, add the [payment keys](#tracking-payments) to `eventData`.

</Note>

Track custom events in your app:

```javascript
linkrunner.trackEvent(
    "purchase_initiated", // Event name
    { product_id: "12345", category: "electronics" }, // Optional: event parameters
    "order_12345" // Optional: Your own unique event identifier (string or number)
).then(function () {
    console.log("Event tracked");
});
```

#### Parameters for `linkrunner.trackEvent`

- `eventName`: string (required) - Name of the event to track
- `eventData`: object (optional) - [Event parameters](/features/event-parameters): key-value pairs that describe the event, including the Meta and Google ecommerce keys. Add `amount`, `paymentId`, `currency`, and `userId` to make it a payment. See [Tracking Payments](#tracking-payments).
- `eventId`: string | number (optional) - Your own unique identifier for the event, useful for deduplication and correlating with your backend

### Event parameters

Put details that change from one event to the next, such as a plan or a product category, in `eventData` instead of creating one event per variant. Track `purchase` with a `plan` parameter, not `purchase_gold` and `purchase_silver`. You can then filter and break down the event by each parameter in the dashboard. See [Event parameters](/features/event-parameters) for value types, limits, and reserved keys.

```javascript
linkrunner.trackEvent("purchase", {
    plan: "gold",
    billing_period: "yearly",
    is_trial: false,
});
```

### Revenue Sharing with Ad Networks

Send revenue to ad networks such as Google Ads and Meta as a [payment](#tracking-payments). Meta and Google receive the value and currency from the payment `amount` and `currency`, so send the order total as `amount`. Linkrunner does not add up item prices.

Put the payment keys and the product details in `eventData`. Meta receives `content_ids`, `contents`, `content_type`, `num_items`, and `order_id`. Google receives `content_ids` as item IDs.

```javascript
linkrunner.trackEvent("purchase", {
    amount: 149.99, // Order total, sent to ad networks as the value
    paymentId: "order_12345",
    currency: "USD",
    userId: "user_123",
    content_ids: ["product_123"],
    num_items: 1,
    order_id: "order_12345",
}).catch(function (error) {
    console.error("Error tracking payment:", error);
});
```

An `amount` in `eventData` is revenue only when `paymentId` and `currency` are there too. On its own it is ordinary event data. Revenue is shared only when **Send Revenue** is turned on for the event's mapping in the dashboard. See [Meta Ads](/ad-networks/meta-ads) and [Google Ads](/ad-networks/google-ads).

## Enhanced Privacy Controls

The SDK offers options to enhance user privacy:

```javascript
// Enable PII (Personally Identifiable Information) hashing
linkrunner.enablePIIHashing(true);
```

When PII hashing is enabled, sensitive user data like name, email, and phone number are hashed using SHA-256 before being sent to Linkrunner servers.

## Privacy mode

Use privacy mode for apps directed at children. It stops the native SDKs from collecting any device-level identifier. On Android: no Google Advertising ID, App Set ID or Android ID, no local IP address, no carrier name and no Meta install referrer. On iOS: no IDFA, no ATT prompt, no IDFV, no Google on-device conversion value, no user-assigned device name and no SKAdNetwork conversion values. Only the SDK's install instance ID identifies the install.

It needs native Android SDK 5.1.0 and iOS SDK 5.1.0. Use `cordova-linkrunner` 2.1.0 or later.

Set `privacyMode: true` in the `init` options:

```javascript
document.addEventListener('deviceready', function () {
    linkrunner.init({
        token: "YOUR_PROJECT_TOKEN",
        privacyMode: true
    });
}, false);
```

The SDK saves the setting. `true` stays on across launches until you call `init` with `privacyMode: false`. If you leave `privacyMode` out, the SDK keeps the saved value.

The plugin still adds `NSUserTrackingUsageDescription` and the SKAdNetwork keys to `Info.plist` (see [What the plugin auto-configures](#what-the-plugin-auto-configures)). In privacy mode the SDK never shows the ATT prompt and sets no SKAdNetwork conversion values. On Android, [remove the `AD_ID` permission](/sdk/android#removing-ad_id-permission) from your manifest, because the SDK still declares it.

For everything privacy mode removes, what is still sent, and how it changes your store privacy answers, see [Privacy mode](/sdk/data-collection#privacy-mode).

## Privacy manifest (iOS)

`cordova-linkrunner` 2.3.2 and later include it. See [Privacy manifest](/sdk/data-collection#privacy-manifest).

## Preload attribution

For apps that ship preloaded on Android phones. Call `setPreinstallAttribution` before `init` in the build you give one preload partner, never in your Google Play build. The partner is required, the campaign and site ID are optional. The SDK also reads preload markers that a phone maker sets on the device by itself, with no code. Requires `cordova-linkrunner` 2.4.0 or later. Android only. On iOS the call does nothing.

```javascript
document.addEventListener("deviceready", function () {
    linkrunner.setPreinstallAttribution("xiaomi", "diwali_2026", "redmi_note_15");
    linkrunner.init({ token: "YOUR_PROJECT_TOKEN" });
});
```

The last two arguments are optional. An empty partner rejects the returned promise. For the markers, how they are credited and how to turn it on for your project, see [Preload attribution](/affiliate-partners/preload-attribution).

## Uninstall Tracking

### Before you begin

Here's what you need to know before getting started:

**Requirements:**

- A Cordova push notification plugin (e.g., `cordova-plugin-push`)
- [Firebase in your Cordova project (Android)](https://firebase.google.com/docs/cloud-messaging)
- [Registering your app with APNs (iOS)](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns)

### Android

Connect Firebase Cloud Messaging (FCM) with Linkrunner

<AccordionGroup>

<Accordion title="FCM HTTP v1 API">

To configure FCM HTTP V1 for uninstalls:

**Enable the FCM API:**

1. Go to the [FCM console](https://console.firebase.google.com).
2. Select a project.
3. Go to **Project Overview** > **Project settings**.
4. Copy the Project ID. This will be required in a later step.
   ![Project ID](/images/firebase-project-id.png)
5. Go to the **Cloud Messaging** tab.
6. Make sure that Firebase Cloud Messaging API (V1) is set to Enabled.

**Create a custom role for Linkrunner Uninstall:**

1. Go to the **Service accounts** tab.
2. Click **Manage service account permissions**.
3. A new browser tab opens in Google Cloud Platform.
4. In the side menu, select **Roles**.
5. Click **+ Create role**.
6. Enter the following details:
   - **Title**: Linkrunner Uninstalls
   - **ID**: lr_uninstalls
   - **Role launch stage**: General availability
7. Click **+ Add permissions**.
8. In **Enter property name or value** field, enter `cloudmessaging.messages.create` and select it from the search results.
   ![Google Cloud Permission](/images/google-cloud-permission.png)
9. Check the **cloudmessaging.messages.create** option and click **Add**.
10. Click **Create**.

**Assign Linkrunner the FCM uninstall role:**

1. In the side menu, select **IAM**.
2. Open the **View by Principals** tab.
3. Click **Grant Access**.
4. In **Add Principals** -> **New principals** field, enter `lr-uninstalls-tracking@lr-uninstalls-tracking.iam.gserviceaccount.com`
5. In **Assign Roles** -> **Select a role** field, enter `Linkrunner Uninstalls` and select it from the search results.
6. Click **Save**.

The Linkrunner service account has been assigned the role of Linkrunner Uninstalls.

</Accordion>

<Accordion title="Linkrunner Dashboard">

1. In Linkrunner, go to **Settings** > **Uninstall Tracking**.
2. Under the **Android** tab, enter the Firebase Project ID that you copied initially and click **Save**.

![Uninstall Tracking](/images/uninstall-tracking-dashboard-android.png)

</Accordion>

<Accordion title="Integrate with Linkrunner SDK">

Follow these instructions to integrate FCM with the Linkrunner SDK:

1. **Set up Push Notifications:**

Install a push notification plugin for Cordova. For example, using `cordova-plugin-push`:

```bash
cordova plugin add cordova-plugin-push
```

2. Configure your app to provide the device's push token to the Linkrunner SDK.

```javascript
var push = PushNotification.init({
    android: {},
    ios: {
        alert: true,
        badge: true,
        sound: true
    }
});

// Send push token to Linkrunner
push.on('registration', function (data) {
    linkrunner.setPushToken(data.registrationId).then(function () {
        console.log("Push token set successfully");
    });
});

// Filter out Linkrunner silent notifications
push.on('notification', function (data) {
    if (data.additionalData && data.additionalData['lr-uninstall-tracking']) {
        // Silent notification for uninstall tracking, ignore
        return;
    }
    // Handle other notifications here
});
```

Custom implementations of push notification handlers can unintentionally make uninstall push notifications visible to users, disrupting the intended silent experience. To avoid this, ensure your logic checks if the notification contains `lr-uninstall-tracking` and handles it accordingly, as shown in the code example above.

</Accordion>

</AccordionGroup>

### iOS

Connect APNs with Linkrunner

<AccordionGroup>

<Accordion title="Apple Developer Portal">

Get the required credentials from the Apple Developer Portal:

**APNs Authentication Key (p8) and Key ID:**

- Go to the [Apple Developer Portal](https://developer.apple.com/account).
- Select **Identifiers** under **Certificates, IDs & Profiles**.
- Click on the app you want to track uninstalls for. Then, under **Capabilities**, search for **Push Notifications** and enable it.
- Under **Certificates, IDs & Profiles**, select **Keys** and click on plus (+) icon to create a key. Enable APNs when creating the key and download the key file (p8).
- The Key ID can be found in the **Keys** tab.

**Bundle ID and Team ID:**

- Under **Identifiers**, click on your app and you will see the Bundle ID and Team ID (App ID Prefix).

</Accordion>

<Accordion title="Linkrunner Dashboard">

1. In Linkrunner, go to **Settings** > **Uninstall Tracking**.
2. Under the **iOS** tab, upload the APNs Authentication Key (p8) file and enter the Key ID, Bundle ID and Team ID (App ID Prefix) that you copied from the Apple Developer Portal.

![Uninstall Tracking](/images/uninstall-tracking-dashboard-ios.png)

</Accordion>

<Accordion title="Integrate with Linkrunner SDK">

Follow these instructions to integrate APNs with the Linkrunner SDK:

1. **Set up Push Notifications:**

Set up push notifications in your Cordova app using a push notification plugin (e.g., `cordova-plugin-push`).

2. Configure your app to provide the device's APNs token to the Linkrunner SDK.

```javascript
var push = PushNotification.init({
    ios: {
        alert: true,
        badge: true,
        sound: true
    }
});

push.on('registration', function (data) {
    // On iOS, this provides the APNs token
    linkrunner.setPushToken(data.registrationId).then(function () {
        console.log("APNs push token set successfully");
    });
});
```

</Accordion>

</AccordionGroup>

## Function Placement Guide

| Function | Requirement | Where to Place | When to Call |
| --- | --- | --- | --- |
| [`linkrunner.init`](/sdk/cordova#initialization-required) | Required | `deviceready` event handler | Once when app starts |
| [`linkrunner.signup`](/sdk/cordova#user-identification-required) | Required | Identification flow (signup or login) | Once when the user is identified |
| [`linkrunner.setCustomerUserId`](/sdk/cordova#setting-the-customer-user-id) | Optional | After `init`, when your user ID is available | As early as the user's ID is available |
| [`linkrunner.handleDeeplink`](/sdk/cordova#handle-deeplink) | Required | `handleOpenURL` handler or universal links callback | When a deep link opens the app |
| [`linkrunner.getAttributionData`](/sdk/cordova#getting-attribution-data) | Optional | Attribution data handling flow | Whenever the attribution data is needed |
| [`linkrunner.setAdditionalData`](/sdk/cordova#setting-clevertap-id) | Optional | Integration code | When third-party integration IDs are available |
| [`linkrunner.setUserData`](/sdk/cordova#setting-user-data) | Optional | App start, authentication or profile update logic | Right after `init` with your analytics IDs, and when user details become available |
| [`linkrunner.trackEvent`](/sdk/cordova#tracking-custom-events) | Optional | Throughout app, including ecommerce flows | When specific user actions occur, including AddToCart or ViewContent events |
| [`linkrunner.trackEvent` with payment keys](/sdk/cordova#tracking-payments) | Optional | Payment processing, including ecommerce purchases | When user makes a payment, including Purchase events with ecommerce data |
| [`linkrunner.setPushToken`](/sdk/cordova#uninstall-tracking) | Optional | Push notification setup | When push token is available |
| [`linkrunner.enablePIIHashing`](/sdk/cordova#enhanced-privacy-controls) | Optional | Privacy configuration | When enabling PII hashing |

<Note>

**Publishing to Google Play or the App Store?** See [Data the SDK collects](/sdk/data-collection) for what the SDK sends and the answers for the Play Data safety form and Apple's App Privacy questions.

</Note>

## Next Steps

<CardGroup :cols="2">

<Card title="Test Your Integration" icon="flask" href="/testing/integration-testing">

Validate your setup end-to-end

</Card>

<Card title="Set Up Deep Linking" icon="link" href="/features/deep-linking-setup">

Configure deep links for your app

</Card>

<Card title="Check Your Android Build" icon="shield-check" href="/testing/sdk-health">

Get a report with fixes

</Card>

</CardGroup>

## Support

If you encounter issues during integration, contact us at <support@linkrunner.io>.
