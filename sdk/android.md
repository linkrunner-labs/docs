---
title: "Android SDK"
description: "Linkrunner MMP SDK for Android: install attribution, deferred deep linking, in-app events and revenue tracking."
---

# Android SDK

<p class="vp-lead">Linkrunner MMP SDK for Android: install attribution, deferred deep linking, in-app events and revenue tracking.</p>

<Note>

**Prefer to let your AI coding agent do this?** Install the Linkrunner skill and Claude Code, Cursor, GitHub Copilot, or Windsurf will wire up the SDK and deep links for you:

```bash
npx @linkrunner/skills add android
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

<Warning>

**Deprecated:** `capturePayment` and `removePayment` are deprecated. Track payments with `trackEvent` and payment keys (`amount`, `paymentId`, `currency`, `userId`); see [Track payments](/sdk/track-payments) and [Migrate to trackEvent](/sdk/migrate-to-track-event).

</Warning>

## Requirements

- Android 5.0 (API level 21) or higher
- Android Studio Flamingo (2022.2.1) or newer
- Gradle 8.0+

## Installation

### Step 1: Gradle Setup

Add the Linkrunner SDK (current version 5.3.0) to your app module's build file.

**Kotlin DSL** (`app/build.gradle.kts`):

```kotlin
dependencies {
    implementation("io.linkrunner:android-sdk:5.3.0")
}
```

**Groovy** (`app/build.gradle`):

```gradle
dependencies {
    implementation 'io.linkrunner:android-sdk:5.3.0'
}
```

Make sure you have the Maven Central repository in your project's `settings.gradle.kts` or `settings.gradle` file. The block is the same in both:

```gradle
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

#### Dependencies used by the samples

The SDK's methods are Kotlin `suspend` functions, so the samples on this page call them from coroutines (`CoroutineScope`, `Dispatchers`, and `lifecycleScope` in activities). The SDK uses `kotlinx-coroutines-android` and `lifecycle-runtime-ktx` internally but declares them as runtime-only dependencies, so they are not on your app's compile classpath. If your app does not already include them, add them:

```kotlin
// app/build.gradle.kts
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.0") // CoroutineScope, Dispatchers, launch
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.7.0")         // lifecycleScope
}
```

These are the versions SDK 5.3.0 declares. If your app already uses a newer version, Gradle uses the newer one. From Java, use `LinkrunnerJava` with callbacks instead, which needs neither.

#### R8 and ProGuard

The SDK's AAR ships its own consumer ProGuard rules, which R8 applies automatically in your release build. You do not need to add any rules for Linkrunner.

### Step 2: Required Permissions

Add the following permissions to your `AndroidManifest.xml` file:

```xml
<!-- Required for the SDK to make network requests -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

```

> **Note:** The `AD_ID` permission (`<uses-permission android:name="com.google.android.gms.permission.AD_ID" />`) is already included in the SDK and is required for collecting device identifiers (GAID). If your app participates in [Designed for Families](https://support.google.com/googleplay/android-developer/topic/9877766?hl=en&ref_topic=9858052), you should revoke AAID and disable AAID collection. See the [Disabling AAID Collection](#disabling-aaid-collection) section for more details.

### Step 3: Backup Configuration

The SDK provides backup rules to exclude Shared Preferences data from backup. This prevents the retention of the Linkrunner install ID during reinstallation, ensuring accurate detection of new installs and re-installs.

<Note>

This backup configuration works similarly for all SDKs (React Native, Flutter,
and native Android). The same Android backup rules apply regardless of which
SDK you're using.

</Note>

#### Adding Backup Rules to Your App

**Add to your `AndroidManifest.xml`**:

```xml
<application
    android:fullBackupContent="@xml/linkrunner_backup_descriptor"
    android:dataExtractionRules="@xml/linkrunner_backup_rules">
    <!-- Your app content -->
</application>
```

- `android:fullBackupContent` - Used for Android 6-11
- `android:dataExtractionRules` - Used for Android 12+

#### Merging Backup Rules

If you already have your own backup rules specified (e.g., `android:fullBackupContent="@xml/my_backup_descriptor"` or `android:dataExtractionRules="@xml/my_rules"`), then manually add the following rules to your existing files:

**For legacy backup** (Android 6-11) in `res/xml/my_backup_descriptor`:

```xml
<full-backup-content>
    <!-- Exclude LinkRunner SDK SharedPreferences from legacy backup -->
    <exclude domain="sharedpref" path="io.linkrunner.sdk_prefs"/>
</full-backup-content>
```

**For modern backup** (Android 12+) in `res/xml/my_backup_rules.xml`:

```xml
<data-extraction-rules>
    <cloud-backup>
        <!-- Exclude LinkRunner SDK SharedPreferences from cloud backup -->
        <exclude domain="sharedpref" path="io.linkrunner.sdk_prefs"/>
    </cloud-backup>
    <device-transfer>
        <!-- Exclude LinkRunner SDK SharedPreferences from device transfer -->
        <exclude domain="sharedpref" path="io.linkrunner.sdk_prefs"/>
    </device-transfer>
</data-extraction-rules>
```

### Step 4: Encrypted SharedPreferences

<Note>

**SDK Version Requirement:** Starting from `linkrunner-android` **v3.8.1**, the SDK automatically encrypts the credentials it stores in SharedPreferences. No additional configuration is required. Upgrade to v3.8.1 or above to get this behavior by default.

</Note>

Values written by the SDK are encrypted at rest, with a hardware-protected key generated on the device and stored in the [Android Keystore](https://developer.android.com/training/articles/keystore). The key never leaves the device and is not bundled with the SDK.

If you are upgrading from an earlier version, the SDK will transparently migrate any existing plaintext entries to the encrypted store on the next read after the upgrade. No code changes are needed on your side.

### Step 5: Revoking the AD_ID Permission (Optional)

According to [Google's Policy](https://support.google.com/googleplay/android-developer/answer/11043825?hl=en), apps that target children must not transmit the Advertising ID.

To revoke the AD_ID permission, use SDK version 3.5.0 and above. Children apps targeting Android 13 (API 33) and above must prevent the permission from getting merged into their app by adding a revoke declaration to their Manifest. Use the [`setDisableAaidCollection()`](#disabling-aaid-collection) and [`isAaidCollectionDisabled()`](#disabling-aaid-collection) functions to disable AAID collection programmatically:

**AndroidManifest.xml**

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Remove AD_ID permission that comes from the SDK -->
    <uses-permission
        android:name="com.google.android.gms.permission.AD_ID"
        tools:node="remove" />

    <!-- Your other permissions -->
</manifest>
```

<Note>

Make sure to add `xmlns:tools="http://schemas.android.com/tools"` to your manifest tag to use the `tools:node="remove"` attribute. If you disable AAID collection, you should also remove the AD_ID permission from your manifest to fully comply with Google Play's Family Policy requirements.

</Note>

For more information, see [Google Play Services documentation](https://developers.google.com/android/reference/com/google/android/gms/ads/identifier/AdvertisingIdClient.Info#public-string-getid).

### Importing in Kotlin/Java

After installation, you can import the SDK in your Kotlin or Java files:

```kotlin
// Kotlin
import io.linkrunner.sdk.LinkRunner
```

```java
// Java
import io.linkrunner.sdk.LinkRunner;
```

## Initialization (Required)

Initialize the Linkrunner SDK in your application, typically in your `Application` class or main activity:

You can find your project token [here](https://dashboard.linkrunner.io/dashboard?s=members&m=documentation).

`init` returns a `Result`. It does not return attribution data or the deep link; use [`getAttributionData`](#getting-attribution-data) for those. Like every SDK method that returns a `Result`, it reports errors as a failed `Result` instead of throwing, so handle it with `onSuccess` and `onFailure`.

```kotlin
import android.app.Application
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        CoroutineScope(Dispatchers.IO).launch {
            LinkRunner.getInstance().init(
                context = applicationContext,
                token = "YOUR_PROJECT_TOKEN",
                secretKey = "YOUR_SECRET_KEY", // Optional: required for SDK signing
                keyId = "YOUR_KEY_ID", // Optional: required for SDK signing
                debug = false // Leave false; see /quickstart#verify-your-setup for when to set true
            )
                .onSuccess { println("Linkrunner initialized") }
                .onFailure { error -> println("Linkrunner init failed: ${error.message}") }
        }
    }
}
```

Registering your test device in SDK Console is enough for testing. Set `debug = true` only if GAID collection is turned off, and remove it before production. See [Verify your setup](/quickstart#verify-your-setup).

## SDK Signing Parameters (Optional)

For enhanced security, the LinkRunner SDK requires the following signing parameters during initialization:

- **`secretKey`**: A unique secret key used for request signing and authentication
- **`keyId`**: A unique identifier for the key pair used in the signing process
- **`debug`** (optional): defaults to `false`. Only needed when GAID collection is off; see [Verify your setup](/quickstart#verify-your-setup)

You can find your project token, secret key, and key ID [here](https://dashboard.linkrunner.io/settings?s=sdk-signing).

## Setting the Customer User ID

`setCustomerUserId` is optional. Use it to attach your own user ID when it is known before or without [`signup`](#user-identification-required), for example when a different user logs in on the same install. Once set, the ID is stored securely on-device and included in every event you track, so you do not pass it on each `trackEvent` call.

<Note>

Available from **Android SDK v3.9.1**.

</Note>

<Note>

**Best practice:** set the Customer User ID as early as possible. The `user_id` is only attached to events tracked **after** it's set, and is not applied retroactively. Use a stable, unique identifier from your own system (for example your internal user ID or a UUID) rather than an email address or other PII.

</Note>

```kotlin
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun setCustomerUserId() {
    CoroutineScope(Dispatchers.IO).launch {
        val result = LinkRunner.getInstance().setCustomerUserId("f47ac10b-58cc-4372-a567-0e02b2c3d479") // Your unique customer user ID (e.g. a UUID)
        result
            .onSuccess { println("Customer user id set") }
            .onFailure { println("Failed to set customer user id: ${it.message}") }
    }
}
```

<Note>

The identifier is stored encrypted on-device and persists across app restarts. Calling `setCustomerUserId` again with a **different** identifier updates the stored value; passing the same identifier is a no-op. `signup()`, and `setUserData()` called with an `id`, also update it.

</Note>

## User Identification (Required)

Call `signup` once per user on each install, the first time the user is identified on that install (finishing sign-up, or logging in). This is the moment Linkrunner ties the install, and later events, to your user ID. It also sets the customer user ID.

It is strongly recommended to use the integrated platform's identify function to set a persistent user_id once it becomes available (typically after signup or login).

- [Mixpanel - ID Management & User Identification](https://docs.mixpanel.com/docs/tracking-methods/id-management/identifying-users-simplified)
- [PostHog - How User Identification Works](https://posthog.com/docs/product-analytics/identify#how-identify-works)
- [Amplitude - Identify Users Documentation](https://amplitude.com/docs/get-started/identify-users)

If the platform's identifier function is not called, you must provide a user identifier for Mixpanel, PostHog, and Amplitude integration.

- mixpanelDistinctId for Mixpanel
- posthogDistinctId for PostHog
- amplitudeDeviceId for Amplitude

`signup` takes a `UserDataRequest` (`io.linkrunner.sdk.models.request.UserDataRequest`). Every field is a nullable `String` (except `isFirstTimeUser`) and defaults to `null`:

| Field | Type | Description |
| --- | --- | --- |
| `id` | `String?` | Your user ID. Required for `signup` (a missing or blank `id` returns a failed `Result` with `IllegalArgumentException`); optional for `setUserData` |
| `name`, `phone`, `email` | `String?` | User details |
| `mixpanelDistinctId` | `String?` | Mixpanel distinct ID |
| `amplitudeDeviceId` | `String?` | Amplitude device ID |
| `posthogDistinctId` | `String?` | PostHog distinct ID |
| `moengageUserId` | `String?` | MoEngage user ID |
| `brazeDeviceId` | `String?` | Braze device ID |
| `gaAppInstanceId`, `gaSessionId` | `String?` | Google Analytics 4 app instance ID and session ID |
| `netcoreDeviceGuid` | `String?` | Netcore device GUID |
| `userCreatedAt` | `String?` | When the user account was created, for example `2024-01-01T00:00:00Z` |
| `isFirstTimeUser` | `Boolean?` | Whether this is a new user rather than a returning one |

```kotlin
import io.linkrunner.sdk.LinkRunner
import io.linkrunner.sdk.models.request.UserDataRequest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun onSignup() {
    CoroutineScope(Dispatchers.IO).launch {
        val userData = UserDataRequest(
            id = "123", // Required: your user ID
            name = "John Doe", // Optional
            phone = "9876543210", // Optional
            email = "user@example.com", // Optional
            mixpanelDistinctId = "mixpanel_distinct_id", // Optional
            amplitudeDeviceId = "amplitude_device_id", // Optional
            posthogDistinctId = "posthog_distinct_id", // Optional
            userCreatedAt = "2024-01-01T00:00:00Z", // Optional
            isFirstTimeUser = true, // Optional
        )

        LinkRunner.getInstance().signup(
            userData = userData,
            additionalData = mapOf("custom_field" to "custom_value") // Optional: any additional data
        )
            .onSuccess { println("Signup sent") }
            .onFailure { error -> println("Signup failed: ${error.message}") }
    }
}
```

## Handle Deeplink

`handleDeeplink` is for links that open an already-installed app: direct opens and [remarketing and reattribution](/features/remarketing). It is not for deferred deep links on the first open after install; read those with [`getAttributionData`](#deferred-deep-linking).

Pass it the URL that opened the app, both on a cold start (`onCreate`) and for links received while the app is running (`onNewIntent`). For links to reach `onNewIntent` instead of starting a second copy of the activity, give the activity that handles your deep links `android:launchMode="singleTask"` (or `singleTop`) in `AndroidManifest.xml`:

```xml
<activity
    android:name=".MainActivity"
    android:launchMode="singleTask"
    android:exported="true">
    <!-- your deep link intent filters -->
</activity>
```

Then call `handleDeeplink` from both entry points and route on the returned `deeplink`:

```kotlin
import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Cold start deeplink
        handleDeeplinkFromIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)

        // Warm start deeplink
        handleDeeplinkFromIntent(intent)
    }

    private fun handleDeeplinkFromIntent(intent: Intent) {
        val url = intent.data?.toString() ?: return
        lifecycleScope.launch {
            LinkRunner.getInstance().handleDeeplink(url)
                .onSuccess { result ->
                    result.deeplink?.let { destination -> navigateTo(destination) }
                }
                .onFailure {
                    navigateTo(url) // The call failed; route on the original URL
                }
        }
    }

    private fun navigateTo(url: String) {
        // Your app's routing
    }
}
```

`handleDeeplink` returns `Result<DeeplinkData>` (`io.linkrunner.sdk.models.response.DeeplinkData`):

| Field | Type | Meaning |
| --- | --- | --- |
| `deeplink` | `String?` | The URL to route to. For a Linkrunner link this is the resolved destination, so use it instead of the original tracking URL |
| `isLinkrunner` | `Boolean` | Whether the URL is a Linkrunner link |
| `processing` | `Boolean?` | `true` means Linkrunner is still recording the re-engagement in the background. The `deeplink` is already final; there is nothing to wait for or poll |

A null or empty URL returns a successful result with `deeplink = null` and `isLinkrunner = false`. If `init` has not been called, or the request fails, the `Result` is a failure.

## Getting Attribution Data

<Note>

Using Amplitude for install or pre-login onboarding reports? [Send attribution from your app before tracking those events](/analytics-integrations/amplitude#send-attribution-before-login). The automatic signup integration does not add campaign properties to earlier events.

</Note>

To get attribution data and deeplink information for the current installation, use the `getAttributionData` function:

```kotlin
val attributionDataResult = LinkRunner.getInstance().getAttributionData()
attributionDataResult.onSuccess { attributionData ->
    println("Attribution data: $attributionData")
    // Attribution data includes:
    // - deeplink: The deep link URL that led to app installation
    // - campaignData: Campaign information
    // - gaid: Google Advertising ID used for the install
}
```

```kotlin
data class AttributionData(
    val deeplink: String?,
    val campaignData: CampaignData,
    val gaid: String?,  // Google Advertising ID, null when not available
    val idfa: String?   // Always null on Android
)

data class CampaignData(
    val id: String,
    val name: String,
    val adNetwork: String?,
    val type: String,
    val installedAt: String,
    val storeClickAt: String?,
    val groupName: String,
    val assetName: String,
    val assetGroupName: String,
    val adNetworkCampaignId: String?, // Ad network campaign ID
    val adSetId: String?,             // Ad set ID
    val adSetName: String?,           // Ad set name
    val adCreativeId: String?,        // Ad creative ID
    val adCreativeName: String?       // Ad creative name
)
```

**Example response:**

```json
{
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
```

`gaid` is `null` when the GAID is not available, for example when limited ad tracking is on or GAID collection is disabled. Requires Android SDK 4.2.0 or later.

### Deferred deep linking

A deferred deep link is the link a user clicked before installing, delivered on the first open after install. Read it with `getAttributionData()` after `init`, and route on its `deeplink` field when it is present. `campaignData` is in the same result.

Call `getAttributionData()` after `init` returns, for example in the same coroutine as below (a fragment of your `Application.onCreate`, replacing the init call shown in [Initialization](#initialization-required)). It waits up to 5 seconds for the init request to be sent, then makes one request with no retry. If the request fails, the `Result` is a failure. If `deeplink` is `null` on the first open, the install may be organic or attribution may not be processed yet; calling `getAttributionData()` again later in the session can return the attributed result.

```kotlin
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

CoroutineScope(Dispatchers.IO).launch {
    val linkrunner = LinkRunner.getInstance()
    linkrunner.init(context = applicationContext, token = "YOUR_PROJECT_TOKEN")
        .onFailure { error -> println("Linkrunner init failed: ${error.message}") }

    linkrunner.getAttributionData()
        .onSuccess { attribution ->
            val destination = attribution.deeplink ?: return@onSuccess
            withContext(Dispatchers.Main) { navigateTo(destination) } // Your app's routing
        }
        .onFailure { error -> println("Attribution data unavailable: ${error.message}") }
}
```

Use [`handleDeeplink`](#handle-deeplink) for links that open the app once it is installed.

## Setting User Data

Call `setUserData` to send user details and the IDs your product analytics tools use for this user. You can call it right after `init`, before the user logs in: `id` is optional for `setUserData`. Pass `id` once the user is logged in.

When you pass a tool's ID and that integration is configured in Linkrunner, Linkrunner sends this install's attribution to that tool for this user, the same attribution it sends after `signup` (for example, `lr_campaign` and `lr_ad_network` on the Mixpanel profile). This applies to installs attributed to a campaign. If the install is not attributed yet, Linkrunner sends the properties once attribution completes. Supported IDs:

| Tool               | Field                               |
| ------------------ | ----------------------------------- |
| Mixpanel           | `mixpanelDistinctId`                |
| Amplitude          | `amplitudeDeviceId`                 |
| PostHog            | `posthogDistinctId`                 |
| MoEngage           | `moengageUserId`                    |
| Braze              | `brazeDeviceId`                     |
| Google Analytics 4 | `gaAppInstanceId` and `gaSessionId` |
| Netcore            | `netcoreDeviceGuid`                 |

<Note>

**`setUserData` is not a replacement for `signup`.** Call `signup` as soon as the user is identified (signup or login). `signup` still requires `id`.

</Note>

<Note>

Calling `setUserData` without `id` requires Android SDK 4.3.0 or later. On earlier versions `id` is required.

</Note>

Right after `init`, before the user logs in:

```kotlin
import io.linkrunner.sdk.LinkRunner
import io.linkrunner.sdk.models.request.UserDataRequest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun setAnalyticsIds(mixpanelDistinctId: String) {
    CoroutineScope(Dispatchers.IO).launch {
        val result = LinkRunner.getInstance().setUserData(
            UserDataRequest(mixpanelDistinctId = mixpanelDistinctId)
        )
        result.onFailure { error -> println("Error setting user data: ${error.message}") }
    }
}
```

After the user logs in (same imports):

```kotlin
private fun setUserData() {
    CoroutineScope(Dispatchers.IO).launch {
        val userData = UserDataRequest(
            id = "123", // Your customer user ID
            name = "John Doe", // Optional
            phone = "9876543210", // Optional
            email = "user@example.com", // Optional
            mixpanelDistinctId = "mixpanel_distinct_id" // Optional
        )

        val result = LinkRunner.getInstance().setUserData(userData)

        result.onSuccess {
            println("User data set successfully")
        }.onFailure { error ->
            println("Error setting user data: ${error.message}")
        }
    }
}
```

## Setting CleverTap ID

Use the `setAdditionalData` method to set CleverTap ID:

```kotlin
import io.linkrunner.sdk.LinkRunner
import io.linkrunner.sdk.models.IntegrationData
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun setIntegrationData() {
    CoroutineScope(Dispatchers.IO).launch {
        val integrationData = IntegrationData(clevertapId = "YOUR_CLEVERTAP_ID")

        LinkRunner.getInstance().setAdditionalData(integrationData)
            .onSuccess { println("CleverTap ID set successfully") }
            .onFailure { error -> println("Error setting CleverTap ID: ${error.message}") }
    }
}
```

## Meta Anonymous ID

If your app also has the Meta (Facebook) SDK, update to `io.linkrunner:android-sdk` 5.2.0. Linkrunner reads the Meta SDK's anonymous ID automatically and sends it with your events, and the Linkrunner backend passes it to Meta as `anon_id`. Meta then matches those events to the same device it already knows from its own SDK. There is no code for you to write.

No set-up order is required. Linkrunner and the Meta SDK can start in either order, and if the Meta SDK only starts later, for example after a consent prompt, the ID is picked up on the next event. In apps without the Meta SDK nothing is read and nothing extra is sent.

<Note>

Finish the setup by removing your own Meta `logEvent` calls for the events you already send through Linkrunner, so each event reaches Meta from one source instead of two.

</Note>

**For a privacy review:** Linkrunner reads a single value, the Meta SDK's anonymous app ID. The Meta SDK creates it on the device, it is scoped to your app, and Linkrunner sends it only to Meta. Linkrunner creates no ID of its own and never writes to the Meta SDK's storage. Supported on Android.

### Turning it off

```xml
<!-- android/app/src/main/AndroidManifest.xml, inside <application> -->
<meta-data
    android:name="io.linkrunner.sdk.MetaAnonymousIdCollectionEnabled"
    android:value="false" />
```

With the flag set, the SDK makes no lookup and sends no `meta_anonymous_id`.

## Revenue Tracking

<Note>

Revenue is stored for all users, including organic ones. Payments from users with no matching click are stored without campaign attribution. Pass your user ID as `userId` so each payment is linked to the user who paid. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page.

</Note>

### Tracking Payments

A payment is an in-app event with revenue. Send it with `trackEvent`, and put `amount`, `paymentId`, and `currency` in `eventData`. The event name becomes the payment type in reports and mappings, so you can use any name, such as `purchase` or `SUBSCRIPTION_RENEWED`. Requires Android SDK 5.0.0 or later. For examples for every case and how payments reach ad networks, see the full [Track payments](/sdk/track-payments) guide.

This example sends every payment key. `amount`, `paymentId`, `currency`, and `userId` are required for a payment.

```kotlin
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun trackPurchase() {
    CoroutineScope(Dispatchers.IO).launch {
        val result = LinkRunner.getInstance().trackEvent(
            eventName = "purchase",            // Payment name, stored as the payment type in reports and mappings
            eventData = mapOf(
                "amount" to 1499.0,            // Required for a payment: total the user paid, a finite number >= 0
                "paymentId" to "order_123",    // Required for a payment: your order or transaction ID, used to deduplicate
                "currency" to "INR",           // Required for a payment: 3-letter ISO 4217 code
                "userId" to "user_123",        // Required for a payment: your user ID. "" uses the user saved by signup or setUserData
                "status" to "PAYMENT_COMPLETED", // Optional: defaults to PAYMENT_COMPLETED (see statuses below)
                // Optional: any other keys stay as event data. Meta and Google read these product fields
                "content_ids" to listOf("sku_1", "sku_2"),
                "contents" to listOf(
                    mapOf("id" to "sku_1", "quantity" to 1, "item_price" to 999),
                    mapOf("id" to "sku_2", "quantity" to 1, "item_price" to 500)
                ),
                "content_type" to "product",
                "num_items" to 2,
                "order_id" to "order_123"
            ),
            eventId = "evt_order_123"          // Optional: your own ID for this event
        )

        result.onSuccess {
            println("Payment event queued")
        }.onFailure { error ->
            // An invalid payment returns IllegalArgumentException here, and nothing is sent
            println("Error tracking payment: ${error.message}")
        }
    }
}
```

#### Payment keys in `eventData`

| Key | Type | Required | Description |
| --- | ---- | -------- | ----------- |
| `amount` | `Double` or `Int` | Yes | Total the user paid. Must be a finite number, 0 or greater. This is the revenue value. |
| `paymentId` | `String` | Yes | Your order or transaction ID. Must not be blank. Used to recognize the same payment when it arrives again. |
| `currency` | `String` | Yes | 3-letter ISO 4217 currency code, such as `INR` or `USD`. Case-insensitive, sent in uppercase. |
| `userId` | `String` | Yes | Your ID for the user who paid. If you pass an empty string, the SDK uses the user saved by `signup` or `setUserData`. |
| `status` | `String` | No | `PAYMENT_INITIATED`, `PAYMENT_COMPLETED` (default), `PAYMENT_FAILED`, or `PAYMENT_CANCELLED`. |
| Any other key | Any | No | Stays in the event data, such as product details for [ecommerce events](#ecommerce-events). |

How `trackEvent` decides:

- **`amount`, `paymentId`, and `currency` are all in `eventData`:** the event is a payment. The SDK checks the payment keys and sends them as payment fields.
- **None of them, or `amount` or `currency` without `paymentId`:** the event is a normal custom event, exactly as before. An `amount` or `currency` key on its own is ordinary event data.
- **`paymentId` with `amount` or `currency` missing:** `trackEvent` returns a failed `Result` with an `IllegalArgumentException` with `amount, paymentId and currency must be sent together`, and nothing is sent.
- **A negative or non-numeric `amount`, a blank `paymentId`, a currency that is not 3 letters, or an unknown `status`:** `trackEvent` returns a failed `Result` with an `IllegalArgumentException`, and nothing is sent.

#### Payment status

`status` is a string. `io.linkrunner.sdk.models.PaymentStatus` lists the same four values if you prefer an enum.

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

`capturePayment` and `removePayment` are deprecated. They still work in 5.0.0 and show a deprecation warning, and they will be removed in a future major version. Use `trackEvent` with the payment keys instead. Apps on Android SDK 4.x keep working unchanged. To move, see [Migrate payments to in-app events](/sdk/migrate-to-track-event).

</Note>

## Tracking Custom Events

<Note>

From **Android SDK v3.9.0**, custom events automatically include the `user_id` you set during `signup()` / `setUserData()`. The SDK stores this identifier securely on-device and attaches it to every `trackEvent` call, so you no longer need to pass it manually. Events tracked before signup are sent without a `user_id`.

</Note>

<Note>

Events are stored for all users, including organic ones. Events from users with no matching click are stored without campaign attribution. Call [`signup`](#user-identification-required) so events are linked to a user. You can verify your events are being captured on the [Events](https://dashboard.linkrunner.io/dashboard/events) page. To record revenue, add the [payment keys](#tracking-payments) to `eventData`.

</Note>

Track custom events in your app:

`trackEvent` returns `Result<Unit>`. A success means the event was queued for sending; errors come back as a failed `Result`, not as an exception.

```kotlin
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

private fun trackEvent() {
    CoroutineScope(Dispatchers.IO).launch {
        LinkRunner.getInstance().trackEvent(
            eventName = "purchase_initiated", // Event name
            eventData = mapOf( // Optional: event parameters
                "product_id" to "12345",
                "category" to "electronics"
            ),
            eventId = "order_12345" // Optional: your own unique event identifier
        )
            .onSuccess { println("Event queued") }
            .onFailure { error -> println("Error tracking event: ${error.message}") }
    }
}
```

#### Parameters for `LinkRunner.getInstance().trackEvent`

- `eventName`: `String` (required) - Name of the event to track
- `eventData`: `Map<String, Any>` (optional) - [Event parameters](/features/event-parameters): key-value pairs that describe the event, including the Meta and Google ecommerce keys. Add `amount`, `paymentId`, `currency`, and `userId` to make it a payment. See [Tracking Payments](#tracking-payments).
- `eventId`: `String` (optional) - Your own unique identifier for the event, useful for deduplication and correlating with your backend

### Event parameters

Put details that change from one event to the next, such as a plan or a product category, in `eventData` instead of creating one event per variant. Track `purchase` with a `plan` parameter, not `purchase_gold` and `purchase_silver`. You can then filter and break down the event by each parameter in the dashboard. See [Event parameters](/features/event-parameters) for value types, limits, and reserved keys.

```kotlin
LinkRunner.getInstance().trackEvent(
    eventName = "purchase",
    eventData = mapOf(
        "plan" to "gold",
        "billing_period" to "yearly",
        "is_trial" to false
    )
)
```

Call it inside a coroutine, as in the example above.

### Revenue Sharing with Ad Networks

Send revenue to ad networks such as Google Ads and Meta as a [payment](#tracking-payments). Meta and Google receive the value and currency from the payment `amount` and `currency`, so send the order total as `amount`. Linkrunner does not add up item prices.

Put the payment keys and the product details in `eventData`. Meta receives `content_ids`, `contents`, `content_type`, `num_items`, and `order_id`. Google receives `content_ids` as item IDs.

```kotlin
private fun trackPurchase() {
    CoroutineScope(Dispatchers.IO).launch {
        LinkRunner.getInstance().trackEvent(
            eventName = "purchase",
            eventData = mapOf(
                "amount" to 149.99, // Order total, sent to ad networks as the value
                "paymentId" to "order_12345",
                "currency" to "USD",
                "userId" to "user_123",
                "content_ids" to listOf("product_123"),
                "num_items" to 1,
                "order_id" to "order_12345"
            )
        ).onFailure { error ->
            println("Invalid payment: ${error.message}")
        }
    }
}
```

An `amount` in `eventData` is revenue only when `paymentId` and `currency` are there too. On its own it is ordinary event data. Revenue is shared only when **Send Revenue** is turned on for the event's mapping in the dashboard. See [Meta Ads](/ad-networks/meta-ads) and [Google Ads](/ad-networks/google-ads).

## Ecommerce Events

> **Minimum SDK Version:** Ecommerce Event Manager requires `linkrunner-android` **v3.6.0** or above. Please ensure your SDK is updated before using this feature.

If you are tracking Ecommerce events to sync with Meta or Google, you must format your `eventData` to include the required fields. **You also need to map your custom event to the standard commerce event in the Linkrunner Dashboard.**

For detailed explanations of the required fields like `content_ids`, `contents`, and `value`, refer to our [Meta Commerce Manager documentation](/ecommerce-manager/meta-commerce-manager#understanding-event_data) or [Google Commerce Manager documentation](/ecommerce-manager/google-commerce-manager#understanding-event_data-for-google).

### Add To Cart Example

Use the `trackEvent` method to send an `AddToCart` event:

```kotlin
private fun trackAddToCart() {
    CoroutineScope(Dispatchers.IO).launch {
        LinkRunner.getInstance().trackEvent(
            eventName = "add_to_cart", // Map this custom event to "AddToCart" (Meta) or "add_to_cart" (Google) in the Linkrunner Dashboard. See: /ecommerce-manager/meta-commerce-manager, /ecommerce-manager/google-commerce-manager
            eventData = mapOf(
                "content_ids" to listOf("product_123"),
                "contents" to listOf(
                    mapOf(
                        "id" to "product_123", // Matches content_ids
                        "quantity" to 1,
                        "item_price" to 49.99
                    )
                ),
                "content_type" to "product",
                "currency" to "USD",
                "value" to 49.99,
                "num_items" to 1
            )
        )
    }
}
```

### View Content Example

Use the `trackEvent` method to send a `ViewContent` event:

```kotlin
private fun trackViewContent() {
    CoroutineScope(Dispatchers.IO).launch {
        LinkRunner.getInstance().trackEvent(
            eventName = "view_item", // Map this custom event to "ViewContent" (Meta) or "view_item" (Google) in the Linkrunner Dashboard. See: /ecommerce-manager/meta-commerce-manager, /ecommerce-manager/google-commerce-manager
            eventData = mapOf(
                "content_ids" to listOf("product_123"),
                "contents" to listOf(
                    mapOf(
                        "id" to "product_123", // Matches content_ids
                        "quantity" to 1,
                        "item_price" to 49.99
                    )
                ),
                "content_type" to "product",
                "currency" to "USD",
                "value" to 49.99,
                "num_items" to 1
            )
        )
    }
}
```

### Payment / Purchase Example

Use `trackEvent` with the [payment keys](#tracking-payments) and the ecommerce fields in `eventData` to send a `Purchase` event:

```kotlin
private fun trackPurchase() {
    CoroutineScope(Dispatchers.IO).launch {
        LinkRunner.getInstance().trackEvent(
            eventName = "purchase", // Map this event to "Purchase" (Meta) or "ecommerce_purchase" (Google) in the Linkrunner Dashboard
            eventData = mapOf(
                "amount" to 49.99, // Order total, sent to ad networks as the value
                "paymentId" to "payment_456",
                "currency" to "USD",
                "userId" to "user_123",
                "status" to "PAYMENT_COMPLETED", // Optional, the default
                "content_ids" to listOf("product_123"),
                "contents" to listOf(mapOf("id" to "product_123", "quantity" to 1, "item_price" to 49.99)),
                "content_type" to "product",
                "num_items" to 1,
                "order_id" to "order_abc123" // Required for Purchase events
            )
        ).onFailure { error ->
            println("Invalid payment: ${error.message}")
        }
    }
}
```

> **Note:** For more information on testing and verifying your ecommerce events, please see our [Meta Commerce Manager](/ecommerce-manager/meta-commerce-manager#testing-ecommerce-events) or [Google Commerce Manager](/ecommerce-manager/google-commerce-manager#verifying-events-in-google-ads) guide.

## Google Ads Consent

<Note>

**Prefer to let your AI coding agent do this?** The Android skill already handles this. It wires `setConsent`:

```bash
npx @linkrunner/skills add android
```

See [Linkrunner Agent Skills](/ai-agent-skills).

</Note>

<Note>

**SDK Version Requirement:** Requires Android SDK version 4.1.0 or higher.

</Note>

If you run Google App Campaigns, report your users' consent choices. Google's App Conversion API treats these values as required whenever they are known, and reads them when it matches your installs, so an install with no consent state attached is harder to attribute. This matters most for users in the European Economic Area, the United Kingdom, and Switzerland.

Set the values with `setConsent` before you call `init`, and again whenever the user changes their choice:

```kotlin
import io.linkrunner.sdk.models.ConsentStatus
import io.linkrunner.sdk.models.LinkrunnerConsent

LinkRunner.getInstance().setConsent(
    LinkrunnerConsent(
        isEEA = ConsentStatus.GRANTED,
        hasConsentForDataUsage = ConsentStatus.GRANTED,
        hasConsentForAdsPersonalization = ConsentStatus.DENIED
    )
)
```

| Parameter                         | Meaning                                                                   |
| --------------------------------- | ------------------------------------------------------------------------- |
| `isEEA`                           | European regulations apply to this user (the EEA, the UK, or Switzerland) |
| `hasConsentForDataUsage`          | The user agreed to their data being sent to Google for advertising        |
| `hasConsentForAdsPersonalization` | The user agreed to their data being used to personalize ads               |

Each takes `ConsentStatus.GRANTED`, `ConsentStatus.DENIED`, or `ConsentStatus.UNKNOWN`. Anything left `UNKNOWN` is dropped from the payload rather than reported as a denial, so Linkrunner never reports a choice your user did not make.

Google treats these as required whenever their value is known. `hasConsentForDataUsage` decides whether Google may use the conversion at all, `hasConsentForAdsPersonalization` decides whether it may feed audiences and remarketing, and `isEEA` tells Google which rules apply. Set them from your app's real consent state rather than hardcoding them. **For users outside the EEA, the UK, and Switzerland, report `isEEA` as denied and leave the other two unset.** See [Send Consent](/features/send-consent). A missing advertising ID is not a consent signal and is never treated as one.

<Warning>

Consent is stored between launches. Call `setConsent` again whenever the user's consent state changes, otherwise the previous value keeps being sent after the user has withdrawn it.

</Warning>

<Note>

There is no extra SDK to add to your Android build. Android installs reach Google through the App Conversion API, which reads the consent signals above.

</Note>

## Enhanced Privacy Controls

The SDK offers options to enhance user privacy:

```kotlin
// Enable PII (Personally Identifiable Information) hashing
LinkRunner.getInstance().enablePIIHashing(true)

// Check if PII hashing is enabled
val isHashingEnabled = LinkRunner.getInstance().isPIIHashingEnabled()
```

When PII hashing is enabled, sensitive user data like name, email, and phone number are hashed using SHA-256 before being sent to Linkrunner servers.

## Disabling AAID Collection

<Note>

**SDK Version Requirement:** The AAID collection disable functionality
requires Android SDK version 3.5.0 or higher.

</Note>

The SDK provides options to disable AAID (Google Advertising ID) collection. This is useful for apps targeting children or families to comply with Google Play's Family Policy.

<Warning>

Disabling AAID collection is not recommended unless absolutely necessary. The GAID is the first and strongest signal Linkrunner uses to match an install to a click, for every network, partner and app store. Without it, installs fall back to the store referrer, OAID or IP, and installs with none of those show as organic. Disabling it also stops the OAID. Only disable it if your app is built for children or families and must comply with Google Play's Family Policy.

</Warning>

### Disable AAID Collection

To disable AAID collection, call `setDisableAaidCollection` before SDK initialization:

```kotlin
// Disable AAID collection
LinkRunner.getInstance().setDisableAaidCollection(true)

// Check if AAID collection is disabled
val isDisabled = LinkRunner.getInstance().isAaidCollectionDisabled()
```

When AAID collection is disabled, the SDK will not collect or send the Google Advertising ID (GAID) to Linkrunner servers. From Android SDK 5.7.0, it also sends no Android ID or OAID.

### Removing AD_ID Permission

If you want to completely remove the `AD_ID` permission from your app's manifest (for example, for apps targeting children), you can override the SDK's permission declaration in your `AndroidManifest.xml`. For detailed instructions on revoking the AD_ID permission, including Google's policy requirements for apps targeting children and Android 13+ (API 33+), see the [Revoking the AD_ID Permission](#step-4-revoking-the-ad_id-permission-optional) section above.

## Privacy mode

Use privacy mode for apps directed at children. It stops the SDK from collecting any device-level identifier: no Google Advertising ID, App Set ID or Android ID, no local IP address, no carrier name and no Meta install referrer. Only the SDK's install instance ID identifies the install. Requires Android SDK 5.1.0 or later.

Pass `privacyMode = true` to `init`, inside the same coroutine as in [Initialization](#initialization-required):

```kotlin
LinkRunner.getInstance().init(
    context = applicationContext,
    token = "YOUR_PROJECT_TOKEN",
    privacyMode = true
)

// Check whether privacy mode is on
val isPrivacyMode = LinkRunner.getInstance().isPrivacyModeEnabled()
```

From Java, `privacyMode` is the last argument of `LinkrunnerJava.getInstance().init`, after the callback.

The SDK saves the setting. `true` stays on across launches until you call `init` with `privacyMode = false`. If you leave `privacyMode` out, the SDK keeps the saved value. Also [remove the `AD_ID` permission](#removing-ad_id-permission), because the SDK still declares it.

For everything privacy mode removes, what is still sent, and how it changes your Play Data safety answers, see [Privacy mode](/sdk/data-collection#privacy-mode).

## Preload attribution

For apps that ship preloaded on Android phones. Call `setPreinstallAttribution` before `init` in the build you give one preload partner, never in your Google Play build. The partner is required, the campaign and site ID are optional. The SDK also reads preload markers that a phone maker sets on the device by itself, with no code. Requires Android SDK 5.4.0 or later.

```kotlin
LinkRunner.getInstance().setPreinstallAttribution(
    partner = "xiaomi",
    campaign = "diwali_2026", // Optional
    siteId = "redmi_note_15" // Optional
)
```

From Java, use `LinkrunnerJava.getInstance().setPreinstallAttribution("xiaomi", "diwali_2026", "redmi_note_15")`. For the markers, how they are credited and how to turn it on for your project, see [Preload attribution](/affiliate-partners/preload-attribution).

## App store referrers

Requires Android SDK 5.7.0 or later. On the first open, the SDK reads the install referrer from Xiaomi GetApps, Samsung Galaxy Store, Huawei AppGallery and Vivo App Store, besides Google Play. When a partner puts `lr_ia_id` in the store link, Linkrunner matches the install to their click exactly, even when the phone has no GAID. Vivo App Store needs version 5.3.0.0 or later on the phone.

Galaxy Store, AppGallery and Vivo App Store need no setup. For GetApps, add Xiaomi's referrer library from Maven Central:

```kotlin
dependencies {
    implementation("com.miui.referrer:homereferrer:1.0.0.7")
}
```

The SDK reads each store once, in the background, and waits at most 2 seconds before it sends `init`. A store that is missing, slow or fails is skipped and never blocks `init`. The result is saved, so a first open without internet still sends it later, and the stores are not called again on later opens. The SDK only reads a store that is signed by the store's own key or installed as a system app.

To turn it off, call this before `init` on every launch:

```kotlin
LinkRunner.getInstance().setDisableStoreReferrerCollection(true)
```

## OAID

Phones without Google Play services, such as recent Huawei phones, have no GAID. Their advertising ID is the OAID. Requires Android SDK 5.7.0 or later.

The SDK reads the OAID from HMS Core when your app includes Huawei's ads identifier library. Add Huawei's Maven repository (`https://developer.huawei.com/repo/`) and:

```kotlin
dependencies {
    implementation("com.huawei.hms:ads-identifier:3.4.62.300")
}
```

If your app already reads the OAID, for example through the MSA SDK, pass it before `init`. It wins over the HMS value:

```kotlin
LinkRunner.getInstance().setOaid(oaid)
```

Blank and all-zero values are never sent. The OAID is not sent in [privacy mode](#privacy-mode) or when [AAID collection is disabled](#disabling-aaid-collection).

<Note>

Keep the GAID on. Linkrunner matches installs in this order: GAID, then the store referrer, then OAID, then IP. The GAID is the strongest match and works for every store. The OAID, the store referrers and IP are fallbacks for installs that have no GAID, so they add matches and never replace one.

</Note>

## Uninstall Tracking

### Before you begin

Here's what you need to know before getting started:

**Requirements:**

- Android SDK 3.2.1 and later
- [Firebase Cloud Messaging in your Android project](https://firebase.google.com/docs/cloud-messaging/android/client)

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

1. **Set up Firebase Cloud Messaging:**

Set up Firebase Cloud Messaging in your Android app. See the [Firebase Cloud Messaging documentation](https://firebase.google.com/docs/cloud-messaging/android/client) for detailed instructions.

2. Configure your app to provide the device's push token to the Linkrunner SDK.

```kotlin
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import io.linkrunner.sdk.LinkRunner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MyFirebaseMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        // Send token to Linkrunner SDK
        CoroutineScope(Dispatchers.IO).launch {
            LinkRunner.getInstance().setPushToken(token)
        }
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)
        
        // Check if this is an uninstall tracking notification
        if (remoteMessage.data.containsKey("lr-uninstall-tracking")) {
            // Silent notification for uninstall tracking, ignore
            return
        }
        
        // Handle other messages here
    }
}

// Initialize token on app start
fun initializePushToken() {
    FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
        if (task.isSuccessful) {
            val token = task.result
            CoroutineScope(Dispatchers.IO).launch {
                LinkRunner.getInstance().setPushToken(token)
            }
        }
    }
}
```

Don't forget to register your service in `AndroidManifest.xml`:

```xml
<service
    android:name=".MyFirebaseMessagingService"
    android:exported="false">
    <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
</service>
```

Custom implementations of FCM's `onMessageReceived` method can unintentionally make uninstall push notifications visible to users, disrupting the intended silent experience. To avoid this, ensure your logic checks if the message contains `lr-uninstall-tracking` and handles it accordingly, as shown in the code example above.

</Accordion>

</AccordionGroup>

## Function Placement Guide

| Function | Requirement | Where to Place | When to Call |
| --- | --- | --- | --- |
| [`LinkRunner.getInstance().init`](/sdk/android#initialization-required) | Required | Application class | Once when app starts |
| [`LinkRunner.getInstance().signup`](/sdk/android#user-identification-required) | Required | Identification flow (sign-up or login) | Once per user on each install, the first time the user is identified on that install |
| [`LinkRunner.getInstance().setCustomerUserId`](/sdk/android#setting-the-customer-user-id) | Optional | Identification flow | When your user ID is known before or without `signup`, such as a different user logging in on the same install |
| [`LinkRunner.getInstance().handleDeeplink`](/sdk/android#handle-deeplink) | Required | Deep link entry points | When app is opened via a deep link |
| [`LinkRunner.getInstance().getAttributionData`](/sdk/android#getting-attribution-data) | Optional | After `init` | On the first open for [deferred deep links](/sdk/android#deferred-deep-linking), and whenever the attribution data is needed |
| [`LinkRunner.getInstance().setAdditionalData`](/sdk/android#setting-clevertap-id) | Optional | Integration code | When third-party integration IDs are available |
| [`LinkRunner.getInstance().setUserData`](/sdk/android#setting-user-data) | Optional | App start, authentication or profile update logic | Right after `init` with your analytics IDs, and when user details become available |
| [`LinkRunner.getInstance().trackEvent`](/sdk/android#tracking-custom-events) | Optional | Throughout app | When specific user actions occur, including [ecommerce events](/sdk/android#ecommerce-events) |
| [`LinkRunner.getInstance().trackEvent` with payment keys](/sdk/android#tracking-payments) | Optional | Payment processing | When user makes a payment, including [ecommerce purchases](/sdk/android#ecommerce-events) |
| [`LinkRunner.getInstance().setPushToken`](/sdk/android#uninstall-tracking) | Optional | Push notification setup | When FCM token is available |
| [`LinkRunner.getInstance().setConsent`](/sdk/android#google-ads-consent) | Optional | App initialization or consent flow | Before `init`, and again when consent changes |
| [`LinkRunner.getInstance().enablePIIHashing`](/sdk/android#enhanced-privacy-controls) | Optional | Privacy settings | When you want to enable PII hashing |
| [`LinkRunner.getInstance().isPIIHashingEnabled`](/sdk/android#enhanced-privacy-controls) | Optional | Privacy settings or compliance checks | When you need to check PII hashing status |
| [`LinkRunner.getInstance().setDisableAaidCollection`](/sdk/android#disable-aaid-collection) | Optional | App initialization or privacy settings | Before `init`, when you need to disable AAID collection |
| [`LinkRunner.getInstance().isAaidCollectionDisabled`](/sdk/android#disable-aaid-collection) | Optional | Privacy settings or compliance checks | When you need to check AAID collection status |
| [`LinkRunner.getInstance().isPrivacyModeEnabled`](/sdk/android#privacy-mode) | Optional | Privacy settings or compliance checks | When you need to check whether privacy mode is on |

## Complete Example

Here's a simplified example showing how to integrate Linkrunner in a native Android app:

You can find your project token [here](https://dashboard.linkrunner.io/dashboard?s=members&m=documentation).

```kotlin
import android.app.Application
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import io.linkrunner.sdk.LinkRunner
import io.linkrunner.sdk.models.request.UserDataRequest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        CoroutineScope(Dispatchers.IO).launch {
            LinkRunner.getInstance().init(
                context = applicationContext,
                token = "YOUR_PROJECT_TOKEN",
                secretKey = "YOUR_SECRET_KEY", // Optional: required for SDK signing
                keyId = "YOUR_KEY_ID" // Optional: required for SDK signing
            ).onFailure { error ->
                println("Error initializing Linkrunner: ${error.message}")
            }
        }
    }
}

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Button to track an event
        findViewById<android.widget.Button>(R.id.trackEventButton).setOnClickListener {
            trackCustomEvent()
        }
    }

    override fun onResume() {
        super.onResume()

        // Set user data if user is logged in
        if (isUserLoggedIn()) {
            setUserData()
        }
    }

    private fun isUserLoggedIn(): Boolean {
        // Your login check logic
        return true
    }

    private fun setUserData() {
        CoroutineScope(Dispatchers.IO).launch {
            val userData = UserDataRequest(
                id = "123",
                name = "John Doe",
                email = "user@example.com"
            )

            LinkRunner.getInstance().setUserData(userData).onFailure { error ->
                println("Error setting user data: ${error.message}")
            }
        }
    }

    private fun trackCustomEvent() {
        CoroutineScope(Dispatchers.IO).launch {
            LinkRunner.getInstance().trackEvent(
                eventName = "button_clicked",
                eventData = mapOf("screen" to "main")
            ).onFailure { error ->
                println("Error tracking event: ${error.message}")
            }
        }
    }
}
```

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

**Need help?** Contact [support@linkrunner.io](mailto:support@linkrunner.io).
