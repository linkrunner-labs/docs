---
title: "Unity"
description: "Linkrunner MMP SDK integration for Unity on iOS and Android: install attribution, deep linking, in-app events and revenue tracking."
---

# Unity

<p class="vp-lead">Linkrunner MMP SDK integration for Unity on iOS and Android: install attribution, deep linking, in-app events and revenue tracking.</p>

<Note>

**Prefer to let your AI coding agent do this?** Install the Linkrunner skill and Claude Code, Cursor, GitHub Copilot, or Windsurf will wire up the native bridges and deep links for you:

```bash
npx @linkrunner/skills add unity
```

Then ask your agent to "integrate Linkrunner". See [Linkrunner Agent Skills](https://github.com/linkrunner-labs/skills).

</Note>

Linkrunner does not have a dedicated Unity SDK. This guide walks you through integrating the native Android and iOS SDKs into your Unity project using platform bridge plugins.

## Prerequisites

- **Unity 2021.3 LTS** or newer
- **Android**: Android 5.0+ (API 21), Gradle 8.0+
- **iOS**: iOS 15.0+, Xcode 14.0+, Swift 5.9+
- A Linkrunner project token (get it from [Dashboard → Documentation](https://dashboard.linkrunner.io/dashboard?s=members&m=documentation))

<Warning>

**Important assumptions in this guide:**

1. **iOS requires a Swift bridging layer.** The Linkrunner iOS SDK (`LinkrunnerKit`) is a pure Swift module. It does not inherit from `NSObject` and has no `@objc` annotations. Since Unity's native plugin system uses C/Objective-C, we provide a **Swift wrapper file** (`LinkrunnerUnityBridge.swift`) that exposes `@_cdecl` C-callable functions which internally call the Swift SDK's `async` methods.

2. **Android uses a Java-friendly callback wrapper.** The Linkrunner Android SDK provides `LinkrunnerJava`, a callback-based wrapper around the Kotlin SDK. This avoids Kotlin coroutine interop issues (Result\<T> mangling, Continuation type mismatches, Kotlin version conflicts) that prevent Java callers from using the suspend-based API directly.

3. **iOS SPM dependency must be re-added** each time Unity regenerates the Xcode project. See the [Automation Tips](#automating-ios-dependency-with-a-post-build-script) section for a partial workaround.

4. **The bridge code is reference code**, not a drop-in package. You may need to adjust method signatures or imports based on your Unity version, Xcode version, and SDK version updates.

</Warning>

## Architecture Overview

The integration uses Unity's native plugin system:

- **Android**: A Java bridge class calls `LinkrunnerJava` (the SDK's callback-based Java API) and communicates results back to Unity via `UnitySendMessage`.
- **iOS**: A Swift bridge file wraps the Linkrunner iOS SDK's `async` methods into C-callable functions (via `@_cdecl`), which Unity calls through `[DllImport("__Internal")]`.
- **C#**: A `LinkrunnerSDK.cs` wrapper provides a unified cross-platform API.

```
C# (LinkrunnerSDK.cs)
    ├── Android → Java Bridge → io.linkrunner.sdk.LinkrunnerJava (callback API)
    └── iOS → Swift Bridge (@_cdecl) → LinkrunnerSDK.shared (Swift async)
```

---

## Android Setup

### Step 1: Add the SDK Dependency

In your Unity project, create or edit the file `Assets/Plugins/Android/mainTemplate.gradle` (or your custom Gradle template) and add:

```gradle
dependencies {
    implementation 'io.linkrunner:android-sdk:5.3.0'
}
```

Make sure Maven Central is included in your repositories. In `Assets/Plugins/Android/settingsTemplate.gradle`:

```gradle
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

The bridge below passes `privacyMode` to `init`, which needs Android SDK 5.1.0 or later.

<Tip>

If you're using Unity 2022.2+ with the Gradle template system, you may need to add the dependency in `unityLibrary/build.gradle` instead. Check Unity's documentation for your version.

</Tip>

### Step 2: Permissions

Add the following to your `Assets/Plugins/Android/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="com.google.android.gms.permission.AD_ID" />
```

If your app targets children and you need to disable advertising ID collection, remove the `AD_ID` permission:

<Warning>

Disabling AAID collection is not recommended unless absolutely necessary. The GAID is a primary signal for Google Ads attribution and install matching, so disabling it reduces attribution accuracy. Only disable it if your app is built for children or families and must comply with Google Play's Family Policy.

</Warning>

```xml
<uses-permission android:name="com.google.android.gms.permission.AD_ID"
    tools:node="remove" />
```

If you use [privacy mode](#privacy-mode), remove the `AD_ID` permission this way too. Privacy mode stops the SDK from reading the advertising ID, but the SDK still declares the permission.

### Step 3: Create the Java Bridge

Create `Assets/Plugins/Android/LinkrunnerBridge.java`:

```java
package com.linkrunner.unity;

import android.app.Activity;
import android.util.Log;

import com.unity3d.player.UnityPlayer;

import io.linkrunner.sdk.LinkRunner;
import io.linkrunner.sdk.LinkrunnerJava;
import io.linkrunner.sdk.LinkRunnerCallback;
import io.linkrunner.sdk.models.ConsentStatus;
import io.linkrunner.sdk.models.LinkrunnerConsent;
import io.linkrunner.sdk.models.request.UserDataRequest;
import io.linkrunner.sdk.models.IntegrationData;
import io.linkrunner.sdk.models.response.AttributionData;

import org.json.JSONObject;
import org.json.JSONException;

import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

public class LinkrunnerBridge {

    private static final String TAG = "LinkrunnerBridge";
    private static final String UNITY_GAME_OBJECT = "LinkrunnerCallbackHandler";

    private static void sendToUnity(String method, String message) {
        UnityPlayer.UnitySendMessage(UNITY_GAME_OBJECT, method, message);
    }

    private static Map<String, Object> jsonToMap(String json) {
        Map<String, Object> map = new HashMap<>();
        if (json == null || json.isEmpty()) return map;
        try {
            JSONObject obj = new JSONObject(json);
            Iterator<String> keys = obj.keys();
            while (keys.hasNext()) {
                String key = keys.next();
                Object value = obj.get(key);
                map.put(key, value);
            }
        } catch (JSONException e) {
            Log.e(TAG, "Failed to parse JSON: " + e.getMessage());
        }
        return map;
    }

    // ---- Public API called from Unity C# ----

    // privacyMode: -1 keeps the saved value, 0 turns privacy mode off, 1 turns it on.
    public static void initialize(String token, String secretKey, String keyId, boolean debug,
                                  int privacyMode) {
        Activity activity = UnityPlayer.currentActivity;
        Boolean privacyModeValue = privacyMode < 0 ? null : Boolean.valueOf(privacyMode == 1);
        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.init(
            activity.getApplicationContext(),
            token,
            null,  // link
            null,  // source
            secretKey.isEmpty() ? null : secretKey,
            keyId.isEmpty() ? null : keyId,
            debug,
            new LinkRunnerCallback<Void>() {
                public void onSuccess(Void result) {
                    sendToUnity("OnInitComplete", "success");
                }
                public void onError(String error) {
                    Log.e(TAG, "Init failed: " + error);
                    sendToUnity("OnInitComplete", "error:" + error);
                }
            },
            privacyModeValue  // null keeps the saved value
        );
    }

    // JsonUtility writes unset strings as "", so treat empty values as absent.
    private static String optNonEmpty(JSONObject obj, String key) {
        String value = obj.optString(key, "");
        return value.isEmpty() ? null : value;
    }

    // Argument order matches the Android SDK 4.3.0 UserDataRequest constructor.
    // id is null when absent: setUserData accepts that, signup rejects it.
    private static UserDataRequest parseUserData(JSONObject obj) {
        return new UserDataRequest(
            optNonEmpty(obj, "id"),
            optNonEmpty(obj, "name"),
            optNonEmpty(obj, "phone"),
            optNonEmpty(obj, "email"),
            optNonEmpty(obj, "mixpanelDistinctId"),
            optNonEmpty(obj, "amplitudeDeviceId"),
            optNonEmpty(obj, "posthogDistinctId"),
            optNonEmpty(obj, "brazeDeviceId"),
            optNonEmpty(obj, "netcoreDeviceGuid"),
            optNonEmpty(obj, "gaAppInstanceId"),
            optNonEmpty(obj, "gaSessionId"),
            optNonEmpty(obj, "userCreatedAt"),
            obj.has("isFirstTimeUser") ? obj.optBoolean("isFirstTimeUser") : null,
            optNonEmpty(obj, "moengageUserId")
        );
    }

    public static void signup(String userDataJson, String additionalDataJson) {
        try {
            JSONObject obj = new JSONObject(userDataJson);
            UserDataRequest userData = parseUserData(obj);

            Map<String, Object> additionalData = jsonToMap(additionalDataJson);
            LinkrunnerJava lr = LinkrunnerJava.getInstance();
            lr.signup(
                userData,
                additionalData.isEmpty() ? null : additionalData,
                new LinkRunnerCallback<Void>() {
                    public void onSuccess(Void result) {
                        sendToUnity("OnSignupComplete", "success");
                    }
                    public void onError(String error) {
                        Log.e(TAG, "Signup failed: " + error);
                        sendToUnity("OnSignupComplete", "error:" + error);
                    }
                }
            );
        } catch (JSONException e) {
            Log.e(TAG, "Signup JSON parse failed: " + e.getMessage());
            sendToUnity("OnSignupComplete", "error:" + e.getMessage());
        }
    }

    public static void setUserData(String userDataJson) {
        try {
            JSONObject obj = new JSONObject(userDataJson);
            UserDataRequest userData = parseUserData(obj);

            LinkrunnerJava lr = LinkrunnerJava.getInstance();
            lr.setUserData(
                userData,
                new LinkRunnerCallback<Void>() {
                    public void onSuccess(Void result) {
                        sendToUnity("OnSetUserDataComplete", "success");
                    }
                    public void onError(String error) {
                        Log.e(TAG, "SetUserData failed: " + error);
                        sendToUnity("OnSetUserDataComplete", "error:" + error);
                    }
                }
            );
        } catch (JSONException e) {
            Log.e(TAG, "SetUserData JSON parse failed: " + e.getMessage());
            sendToUnity("OnSetUserDataComplete", "error:" + e.getMessage());
        }
    }

    public static void getAttributionData() {
        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.getAttributionData(
            new LinkRunnerCallback<AttributionData>() {
                public void onSuccess(AttributionData result) {
                    try {
                        JSONObject json = new JSONObject();
                        if (result != null) {
                            json.put("raw", result.toString());
                        }
                        sendToUnity("OnAttributionDataReceived", json.toString());
                    } catch (JSONException e) {
                        sendToUnity("OnAttributionDataReceived", "error:" + e.getMessage());
                    }
                }
                public void onError(String error) {
                    Log.e(TAG, "GetAttributionData failed: " + error);
                    sendToUnity("OnAttributionDataReceived", "error:" + error);
                }
            }
        );
    }

    public static void trackEvent(String eventName, String eventDataJson, String eventId) {
        Map<String, Object> eventData = jsonToMap(eventDataJson);
        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.trackEvent(
            eventName,
            eventData.isEmpty() ? null : eventData,
            eventId.isEmpty() ? null : eventId,
            new LinkRunnerCallback<Void>() {
                public void onSuccess(Void result) {
                    sendToUnity("OnTrackEventComplete", "success");
                }
                public void onError(String error) {
                    Log.e(TAG, "TrackEvent failed: " + error);
                    sendToUnity("OnTrackEventComplete", "error:" + error);
                }
            }
        );
    }

    public static void setPushToken(String pushToken) {
        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.setPushToken(pushToken, null);
    }

    public static void setAdditionalData(String clevertapId) {
        IntegrationData data = new IntegrationData(
            clevertapId.isEmpty() ? null : clevertapId
        );
        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.setAdditionalData(data, null);
    }

    public static void enablePIIHashing(boolean enabled) {
        LinkrunnerJava.getInstance().enablePIIHashing(enabled);
    }

    public static void setDisableAaidCollection(boolean disabled) {
        LinkrunnerJava.getInstance().setDisableAaidCollection(disabled);
    }

    private static ConsentStatus toConsentStatus(String value) {
        if (value == null) return ConsentStatus.UNKNOWN;
        try {
            return ConsentStatus.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ConsentStatus.UNKNOWN;
        }
    }

    public static void setConsent(String isEEA, String dataUsage, String adsPersonalization) {
        LinkRunner.getInstance().setConsent(
            new LinkrunnerConsent(
                toConsentStatus(isEEA),
                toConsentStatus(dataUsage),
                toConsentStatus(adsPersonalization)
            )
        );
    }

    public static void handleDeeplink(String deeplinkUrl) {
        if (deeplinkUrl == null || deeplinkUrl.isEmpty()) {
            Log.d(TAG, "handleDeeplink called with null or empty URL, ignoring");
            sendToUnity("OnHandleDeeplinkComplete", "{\"deeplink\":null,\"is_linkrunner\":false}");
            return;
        }

        LinkrunnerJava lr = LinkrunnerJava.getInstance();
        lr.handleDeeplink(
            deeplinkUrl,
            new LinkRunnerCallback<io.linkrunner.sdk.models.response.DeeplinkData>() {
                public void onSuccess(io.linkrunner.sdk.models.response.DeeplinkData result) {
                    try {
                        JSONObject json = new JSONObject();
                        // Always include keys with defaults for stable payload shape
                        json.put("deeplink", result != null ? result.getDeeplink() : JSONObject.NULL);
                        json.put("is_linkrunner", result != null && result.isLinkrunner());
                        if (result != null && result.getProcessing() != null) {
                            json.put("processing", result.getProcessing());
                        }
                        sendToUnity("OnHandleDeeplinkComplete", json.toString());
                    } catch (JSONException e) {
                        sendToUnity("OnHandleDeeplinkComplete", "error:" + e.getMessage());
                    }
                }
                public void onError(String error) {
                    Log.e(TAG, "HandleDeeplink failed: " + error);
                    sendToUnity("OnHandleDeeplinkComplete", "error:" + error);
                }
            }
        );
    }
}
```

<Tip>

The bridge uses `LinkrunnerJava`, a callback-based wrapper included in the Android SDK. It handles all Kotlin coroutine execution internally. No Kotlin imports, no `BuildersKt.runBlocking`, and no background thread management are needed in your bridge code. Callbacks are invoked on a background IO thread, which is safe for `UnitySendMessage`.

</Tip>

---

## iOS Setup

### Step 1: Add the SDK

After building your Unity project for iOS and opening the generated Xcode project:

1. In Xcode, select **File** → **Add Package Dependencies...**
2. Enter the repository URL:
   ```
   https://github.com/linkrunner-labs/linkrunner-ios.git
   ```
3. Select the latest version (5.1.0+). The bridge below passes `privacyMode` to `initialize`, which needs 5.1.0 or later
4. Click **Add Package** and choose the **LinkrunnerKitStatic** library

<Tip>

You'll need to add the SPM dependency each time you regenerate the Xcode project from Unity. Consider using a post-build script to automate this. See the [Automation Tips](#automating-ios-dependency-with-a-post-build-script) section.

</Tip>

### Step 2: Info.plist Configuration

Add to your `Info.plist` (can also be done via Unity's `Assets/Plugins/iOS/Info.plist` additions):

```xml
<!-- App Tracking Transparency (required for IDFA) -->
<key>NSUserTrackingUsageDescription</key>
<string>This identifier will be used to deliver personalized ads and improve your app experience.</string>

<!-- SKAdNetwork postback endpoint -->
<key>NSAdvertisingAttributionReportEndpoint</key>
<string>https://linkrunner-skan.com</string>
<key>AttributionCopyEndpoint</key>
<string>https://linkrunner-skan.com</string>
```

If you use [privacy mode](#privacy-mode), don't add `NSUserTrackingUsageDescription`, because the SDK never asks for tracking permission. You don't need the SKAdNetwork keys either, because the SDK sets no SKAdNetwork conversion values in privacy mode.

### Step 3: Create the Swift Bridge

The Linkrunner iOS SDK is a **pure Swift module**. It does not inherit from `NSObject` and has no `@objc` annotations, so it cannot be called directly from Objective-C. We use a Swift bridge file with `@_cdecl` to expose C-callable functions that Unity can invoke via `[DllImport("__Internal")]`.

Create `Assets/Plugins/iOS/LinkrunnerUnityBridge.swift`:

```swift
import Foundation
import LinkrunnerKit

// MARK: - Unity interop

// UnitySendMessage is a C function provided by Unity's runtime.
// We declare it here so Swift can call it.
@_silgen_name("UnitySendMessage")
func UnitySendMessage(_ obj: UnsafePointer<CChar>,
                      _ method: UnsafePointer<CChar>,
                      _ msg: UnsafePointer<CChar>)

private let unityGameObject = "LinkrunnerCallbackHandler"

private func sendToUnity(_ method: String, _ message: String) {
    method.withCString { m in
        message.withCString { msg in
            unityGameObject.withCString { obj in
                UnitySendMessage(obj, m, msg)
            }
        }
    }
}

private func toDict(_ cString: UnsafePointer<CChar>?) -> [String: Any] {
    guard let cString = cString else { return [:] }
    let str = String(cString: cString)
    guard !str.isEmpty,
          let data = str.data(using: .utf8),
          let dict = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
    else { return [:] }
    return dict
}

private func toOptionalString(_ cString: UnsafePointer<CChar>?) -> String? {
    guard let cString = cString else { return nil }
    let str = String(cString: cString)
    return str.isEmpty ? nil : str
}

// JsonUtility writes unset strings as "", so treat empty values as absent.
// id is nil when absent: setUserData accepts that, signup ignores the call.
private func parseUserData(_ dict: [String: Any]) -> UserData {
    func nonEmpty(_ key: String) -> String? {
        guard let value = dict[key] as? String, !value.isEmpty else { return nil }
        return value
    }
    return UserData(
        id: nonEmpty("id"),
        name: nonEmpty("name"),
        phone: nonEmpty("phone"),
        email: nonEmpty("email"),
        isFirstTimeUser: dict["isFirstTimeUser"] as? Bool,
        userCreatedAt: nonEmpty("userCreatedAt"),
        mixPanelDistinctId: nonEmpty("mixpanelDistinctId"),
        amplitudeDeviceId: nonEmpty("amplitudeDeviceId"),
        posthogDistinctId: nonEmpty("posthogDistinctId"),
        brazeDeviceId: nonEmpty("brazeDeviceId"),
        gaAppInstanceId: nonEmpty("gaAppInstanceId"),
        gaSessionId: nonEmpty("gaSessionId"),
        netcoreDeviceGuid: nonEmpty("netcoreDeviceGuid"),
        moengageUserId: nonEmpty("moengageUserId")
    )
}

// MARK: - C-callable functions exposed to Unity

@_cdecl("_LinkrunnerInitialize")
func linkrunnerInitialize(_ token: UnsafePointer<CChar>,
                          _ secretKey: UnsafePointer<CChar>?,
                          _ keyId: UnsafePointer<CChar>?,
                          _ disableIdfa: Bool,
                          _ debug: Bool,
                          _ privacyMode: Int32) {
    let tokenStr = String(cString: token)
    let secretKeyStr = toOptionalString(secretKey)
    let keyIdStr = toOptionalString(keyId)
    // -1 keeps the saved value (nil), 0 turns privacy mode off, 1 turns it on.
    let privacyModeValue: Bool? = privacyMode < 0 ? nil : privacyMode == 1

    Task {
        await LinkrunnerSDK.shared.initialize(
            token: tokenStr,
            secretKey: secretKeyStr,
            keyId: keyIdStr,
            disableIdfa: disableIdfa,
            debug: debug,
            privacyMode: privacyModeValue
        )
        sendToUnity("OnInitComplete", "success")
    }
}

@_cdecl("_LinkrunnerSignup")
func linkrunnerSignup(_ userDataJson: UnsafePointer<CChar>?,
                      _ additionalDataJson: UnsafePointer<CChar>?) {
    let userDict = toDict(userDataJson)
    let additionalDict = toDict(additionalDataJson)
    let userData = parseUserData(userDict)

    Task {
        await LinkrunnerSDK.shared.signup(
            userData: userData,
            additionalData: additionalDict.isEmpty ? nil : additionalDict
        )
        sendToUnity("OnSignupComplete", "success")
    }
}

@_cdecl("_LinkrunnerSetUserData")
func linkrunnerSetUserData(_ userDataJson: UnsafePointer<CChar>?) {
    let userDict = toDict(userDataJson)
    let userData = parseUserData(userDict)

    Task {
        await LinkrunnerSDK.shared.setUserData(userData)
        sendToUnity("OnSetUserDataComplete", "success")
    }
}

@_cdecl("_LinkrunnerGetAttributionData")
func linkrunnerGetAttributionData() {
    Task {
        let response = await LinkrunnerSDK.shared.getAttributionData()

        var result: [String: Any] = [:]
        if let deeplink = response.deeplink { result["deeplink"] = deeplink }
        result["attributionSource"] = response.attributionSource
        if let idfa = response.idfa { result["idfa"] = idfa }

        if let campaign = response.campaignData {
            var campaignDict: [String: Any] = [:]
            campaignDict["id"] = campaign.id
            campaignDict["name"] = campaign.name
            if let groupName = campaign.groupName { campaignDict["groupName"] = groupName }
            if let assetName = campaign.assetName { campaignDict["assetName"] = assetName }
            if let assetGroupName = campaign.assetGroupName { campaignDict["assetGroupName"] = assetGroupName }
            result["campaignData"] = campaignDict
        }

        if let jsonData = try? JSONSerialization.data(withJSONObject: result),
           let jsonStr = String(data: jsonData, encoding: .utf8) {
            sendToUnity("OnAttributionDataReceived", jsonStr)
        } else {
            sendToUnity("OnAttributionDataReceived", "error:serialization_failed")
        }
    }
}

@_cdecl("_LinkrunnerTrackEvent")
func linkrunnerTrackEvent(_ eventName: UnsafePointer<CChar>,
                          _ eventDataJson: UnsafePointer<CChar>?,
                          _ eventId: UnsafePointer<CChar>?) {
    let name = String(cString: eventName)
    let eventData = toDict(eventDataJson)
    let eid = toOptionalString(eventId)

    Task {
        await LinkrunnerSDK.shared.trackEvent(
            eventName: name,
            eventData: eventData.isEmpty ? nil : eventData,
            eventId: eid
        )
        sendToUnity("OnTrackEventComplete", "success")
    }
}

@_cdecl("_LinkrunnerSetPushToken")
func linkrunnerSetPushToken(_ pushToken: UnsafePointer<CChar>) {
    let token = String(cString: pushToken)
    Task {
        await LinkrunnerSDK.shared.setPushToken(token)
    }
}

@_cdecl("_LinkrunnerSetAdditionalData")
func linkrunnerSetAdditionalData(_ clevertapId: UnsafePointer<CChar>?) {
    let ctId = toOptionalString(clevertapId)
    let data = IntegrationData(clevertapId: ctId)
    Task {
        await LinkrunnerSDK.shared.setAdditionalData(data)
    }
}

@_cdecl("_LinkrunnerEnablePIIHashing")
func linkrunnerEnablePIIHashing(_ enabled: Bool) {
    LinkrunnerSDK.shared.enablePIIHashing(enabled)
}

@_cdecl("_LinkrunnerSetConsent")
func linkrunnerSetConsent(_ isEEA: UnsafePointer<CChar>?,
                          _ dataUsage: UnsafePointer<CChar>?,
                          _ adsPersonalization: UnsafePointer<CChar>?) {
    func status(_ value: UnsafePointer<CChar>?) -> ConsentStatus {
        guard let raw = toOptionalString(value) else { return .unknown }
        return ConsentStatus(rawValue: raw.lowercased()) ?? .unknown
    }

    LinkrunnerSDK.shared.setConsent(
        LinkrunnerConsent(
            isEEA: status(isEEA),
            hasConsentForDataUsage: status(dataUsage),
            hasConsentForAdsPersonalization: status(adsPersonalization)
        )
    )
}

@_cdecl("_LinkrunnerHandleDeeplink")
func linkrunnerHandleDeeplink(_ deeplinkUrl: UnsafePointer<CChar>?) {
    let url = toOptionalString(deeplinkUrl)
    
    Task {
        let response = await LinkrunnerSDK.shared.handleDeeplink(url: url)
        
        var result: [String: Any] = [:]
        result["deeplink"] = response.deeplink as Any
        result["is_linkrunner"] = response.isLinkrunner
        if let processing = response.processing {
            result["processing"] = processing
        }
        
        if let jsonData = try? JSONSerialization.data(withJSONObject: result),
           let jsonStr = String(data: jsonData, encoding: .utf8) {
            sendToUnity("OnHandleDeeplinkComplete", jsonStr)
        } else {
            sendToUnity("OnHandleDeeplinkComplete", "error:serialization_failed")
        }
    }
}
```

<Warning>

**Swift files in Unity iOS plugins:** Unity does not natively compile `.swift` files in `Assets/Plugins/iOS/`. After Unity generates the Xcode project, you must manually add `LinkrunnerUnityBridge.swift` to the Xcode project's **UnityFramework** target and ensure:

1. The file is added to the **Compile Sources** build phase of the UnityFramework target
2. A **bridging header** exists (Xcode usually prompts to create one when adding the first Swift file)
3. **SWIFT_VERSION** is set to 5.0+ in the UnityFramework build settings

Alternatively, you can automate this with a Unity `PostProcessBuild` script. See the [Automation Tips](#automating-ios-dependency-with-a-post-build-script) section.

</Warning>

### Google Integrated Conversion Measurement (Optional)

Integrated Conversion Measurement (ICM) recovers Google App Campaign installs on iOS that Google cannot attribute because there is no click identifier and no IDFA to match on. Google's On-Device Measurement (ODM) SDK turns the click context into an encrypted signal that never leaves the device, and Linkrunner sends it with the install. See [Google ICM](/features/google-icm) for how it works.

Set this up if you run Google App Campaigns for your iOS app. Requires LinkrunnerKit 4.1.0 or later and `io.linkrunner:android-sdk:4.1.0` or later.

<Note>

Google keeps ODM inactive for users in the European Economic Area, the United Kingdom, and Switzerland, so ICM recovers nothing for that traffic. Elsewhere, Google reports improved coverage for iOS 14+ users.

</Note>

<Note>

ICM also needs an **iOS link ID** configured in your Google Ads integration. Google has nowhere to send the conversion without one. See [Prerequisites](/features/google-icm#prerequisites).

</Note>

<Steps>

<Step title="Add Google's On-Device Measurement SDK (iOS)">

Linkrunner does not bundle this SDK, so apps that skip ICM carry none of its weight. In the generated Xcode project, select **File** → **Add Package Dependencies...**, enter:

```
https://github.com/googleads/google-ads-on-device-conversion-ios-sdk
```

Select the `GoogleAdsOnDeviceConversion` product and add it to the same target you added **LinkrunnerKitStatic** to (**UnityFramework**).

Like the LinkrunnerKit dependency, this has to be re-added each time Unity regenerates the Xcode project. Handle it in the same post-build script.

</Step>

<Step title="Add the -ObjC linker flag">

In **Build Settings** → **Other Linker Flags** on the target that links Google's SDK (**UnityFramework**), add:

```
-ObjC
```

<Warning>

Without it, ICM silently does nothing and your build still succeeds. Linkrunner finds Google's class through the Objective-C runtime, so nothing references it at link time, and the linker drops it from Google's static library. `-lc++` is applied for you by Google's `Package.swift`.

</Warning>

</Step>

<Step title="Report consent">

Call `SetConsent` with your consent values before `Initialize`, and again whenever the user changes their choice:

```csharp
LinkrunnerSDK.SetConsent(
    isEEA: "granted",
    hasConsentForDataUsage: "granted",
    hasConsentForAdsPersonalization: "denied"
);

LinkrunnerSDK.Initialize("YOUR_PROJECT_TOKEN");
```

Each signal takes `"granted"`, `"denied"`, or `"unknown"`. Anything left `"unknown"` is dropped from the payload rather than reported as a denial. `SetConsent` works on both iOS and Android, using the bridge methods added in the [Java bridge](#step-3-create-the-java-bridge) and [Swift bridge](#step-3-create-the-swift-bridge) above.

| Parameter                         | Meaning                                                                   |
| --------------------------------- | ------------------------------------------------------------------------- |
| `isEEA`                           | European regulations apply to this user (the EEA, the UK, or Switzerland) |
| `hasConsentForDataUsage`          | The user agreed to their data being sent to Google for advertising        |
| `hasConsentForAdsPersonalization` | The user agreed to their data being used to personalize ads               |

Google treats these as required whenever their value is known. `hasConsentForDataUsage` decides whether Google may use the conversion at all, `hasConsentForAdsPersonalization` decides whether it may feed audiences and remarketing, and `isEEA` tells Google which rules apply. Set them from your app's real consent state rather than hardcoding them. **For users outside the EEA, the UK, and Switzerland, report `isEEA` as denied and leave the other two unset.** See [Send Consent](/features/send-consent).

</Step>

</Steps>

#### Verifying your setup

Initialize with debug mode on and look for this line in the Xcode console:

```
Linkrunner: odm_available=true odm_fetch_result=success odm_fetch_latency_ms=124
```

`odm_available=false` with `odm_fetch_result=unavailable` means Google's SDK is not linked. Check the `-ObjC` flag first, because a missing flag strips the class with no build warning.

---

## C# Wrapper

Create `Assets/Scripts/LinkrunnerSDK.cs` in your Unity project:

```csharp
using System;
using System.Runtime.InteropServices;
using UnityEngine;

/// <summary>
/// Cross-platform wrapper for Linkrunner native SDKs.
/// Attach this script to a GameObject named "LinkrunnerCallbackHandler" in your first scene.
/// </summary>
public class LinkrunnerSDK : MonoBehaviour
{
    public static LinkrunnerSDK Instance { get; private set; }

    // Callbacks
    public static event Action<bool, string> OnInitialized;
    public static event Action<bool, string> OnSignedUp;
    public static event Action<bool, string> OnUserDataSet;
    public static event Action<string> OnAttributionData;
    public static event Action<bool, string> OnEventTracked;
    public static event Action<string> OnDeeplinkHandled;

#if UNITY_IOS && !UNITY_EDITOR
    [DllImport("__Internal")]
    private static extern void _LinkrunnerInitialize(string token, string secretKey,
        string keyId, bool disableIdfa, bool debug, int privacyMode);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerSignup(string userDataJson, string additionalDataJson);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerSetUserData(string userDataJson);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerGetAttributionData();
    [DllImport("__Internal")]
    private static extern void _LinkrunnerTrackEvent(string eventName, string eventDataJson,
        string eventId);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerSetPushToken(string pushToken);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerSetAdditionalData(string clevertapId);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerEnablePIIHashing(bool enabled);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerSetConsent(string isEEA, string dataUsage,
        string adsPersonalization);
    [DllImport("__Internal")]
    private static extern void _LinkrunnerHandleDeeplink(string deeplinkUrl);
#endif

#if UNITY_ANDROID && !UNITY_EDITOR
    private static AndroidJavaClass _bridge;
    private static AndroidJavaClass Bridge
    {
        get
        {
            if (_bridge == null)
                _bridge = new AndroidJavaClass("com.linkrunner.unity.LinkrunnerBridge");
            return _bridge;
        }
    }
#endif

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    // ---- Public API ----

    /// <summary>
    /// Initialize the Linkrunner SDK. Call once at app startup.
    /// Get your token from: https://dashboard.linkrunner.io/dashboard?s=members&m=documentation
    /// privacyMode: true turns privacy mode on, false turns it off, null keeps the saved value.
    /// </summary>
    public static void Initialize(string token, string secretKey = "", string keyId = "",
        bool disableIdfa = false, bool debug = false, bool? privacyMode = null)
    {
        // Crosses the native boundary as -1 (keep the saved value), 0 (off) or 1 (on).
        int privacyModeValue = privacyMode.HasValue ? (privacyMode.Value ? 1 : 0) : -1;
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("initialize", token, secretKey ?? "", keyId ?? "", debug, privacyModeValue);
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerInitialize(token, secretKey, keyId, disableIdfa, debug, privacyModeValue);
#else
        Debug.Log("[Linkrunner] Initialize called (Editor — no-op)");
        OnInitialized?.Invoke(true, "editor");
#endif
    }

    /// <summary>
    /// Identify the user. Call once as soon as the user is identified (signup or login).
    /// </summary>
    public static void Signup(LinkrunnerUserData userData, string additionalDataJson = "")
    {
        string json = JsonUtility.ToJson(userData);
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("signup", json, additionalDataJson ?? "");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerSignup(json, additionalDataJson);
#else
        Debug.Log("[Linkrunner] Signup: " + json);
#endif
    }

    /// <summary>
    /// Set user data. Call on each app open when the user is logged in.
    /// </summary>
    public static void SetUserData(LinkrunnerUserData userData)
    {
        string json = JsonUtility.ToJson(userData);
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("setUserData", json);
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerSetUserData(json);
#else
        Debug.Log("[Linkrunner] SetUserData: " + json);
#endif
    }

    /// <summary>
    /// Get attribution data (deeplink, campaign info).
    /// Result is delivered via the OnAttributionData event.
    /// </summary>
    public static void GetAttributionData()
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("getAttributionData");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerGetAttributionData();
#else
        Debug.Log("[Linkrunner] GetAttributionData called (Editor — no-op)");
#endif
    }

    /// <summary>
    /// Track an in-app event. Event data with amount, paymentId and currency is tracked as a payment.
    /// </summary>
    public static void TrackEvent(string eventName, string eventDataJson = "", string eventId = "")
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("trackEvent", eventName, eventDataJson ?? "", eventId ?? "");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerTrackEvent(eventName, eventDataJson, eventId);
#else
        Debug.Log("[Linkrunner] TrackEvent: " + eventName);
#endif
    }

    /// <summary>
    /// Set the push notification token (Firebase/APNs).
    /// </summary>
    public static void SetPushToken(string pushToken)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("setPushToken", pushToken);
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerSetPushToken(pushToken);
#else
        Debug.Log("[Linkrunner] SetPushToken: " + pushToken);
#endif
    }

    /// <summary>
    /// Set additional integration data (e.g. CleverTap ID).
    /// </summary>
    public static void SetAdditionalData(string clevertapId)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("setAdditionalData", clevertapId ?? "");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerSetAdditionalData(clevertapId);
#else
        Debug.Log("[Linkrunner] SetAdditionalData: " + clevertapId);
#endif
    }

    /// <summary>
    /// Enable or disable PII hashing.
    /// </summary>
    public static void EnablePIIHashing(bool enabled)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("enablePIIHashing", enabled);
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerEnablePIIHashing(enabled);
#else
        Debug.Log("[Linkrunner] EnablePIIHashing: " + enabled);
#endif
    }

    /// <summary>
    /// Report Google Ads consent. Each value is "granted", "denied", or "unknown".
    /// Call before Initialize(), and again whenever the user's consent state changes.
    /// </summary>
    public static void SetConsent(string isEEA, string hasConsentForDataUsage,
        string hasConsentForAdsPersonalization)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("setConsent", isEEA ?? "unknown",
            hasConsentForDataUsage ?? "unknown", hasConsentForAdsPersonalization ?? "unknown");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerSetConsent(isEEA, hasConsentForDataUsage, hasConsentForAdsPersonalization);
#else
        Debug.Log("[Linkrunner] SetConsent: " + isEEA + ", " + hasConsentForDataUsage + ", "
            + hasConsentForAdsPersonalization);
#endif
    }

    /// <summary>
    /// Handle a deeplink for re-engagement attribution.
    /// Call this when the app is opened via a deeplink (cold start or warm start).
    /// Result is delivered via the OnDeeplinkHandled event.
    /// </summary>
    public static void HandleDeeplink(string deeplinkUrl)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("handleDeeplink", deeplinkUrl ?? "");
#elif UNITY_IOS && !UNITY_EDITOR
        _LinkrunnerHandleDeeplink(deeplinkUrl);
#else
        Debug.Log("[Linkrunner] HandleDeeplink: " + deeplinkUrl);
        OnDeeplinkHandled?.Invoke("{\"deeplink\":\"" + deeplinkUrl + "\",\"is_linkrunner\":false}");
#endif
    }

    /// <summary>
    /// Disable Google Advertising ID collection (Android only, for COPPA compliance).
    /// Must be called before Initialize().
    /// </summary>
    public static void SetDisableAaidCollection(bool disabled)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        Bridge.CallStatic("setDisableAaidCollection", disabled);
#else
        Debug.Log("[Linkrunner] SetDisableAaidCollection: " + disabled);
#endif
    }

    // ---- Native Callbacks (called via UnitySendMessage) ----

    void OnInitComplete(string message)
    {
        bool success = message == "success";
        OnInitialized?.Invoke(success, message);
    }

    void OnSignupComplete(string message)
    {
        bool success = message == "success";
        OnSignedUp?.Invoke(success, message);
    }

    void OnSetUserDataComplete(string message)
    {
        bool success = message == "success";
        OnUserDataSet?.Invoke(success, message);
    }

    void OnAttributionDataReceived(string message)
    {
        OnAttributionData?.Invoke(message);
    }

    void OnTrackEventComplete(string message)
    {
        bool success = message == "success";
        OnEventTracked?.Invoke(success, message);
    }

    void OnHandleDeeplinkComplete(string message)
    {
        OnDeeplinkHandled?.Invoke(message);
    }

    /// <summary>
    /// Called by native code (DeeplinkActivity on Android, AppDelegate on iOS) when the app
    /// is opened via a deeplink. This method forwards the URL to HandleDeeplink for processing.
    /// </summary>
    void OnDeeplinkReceived(string url)
    {
        Debug.Log($"[Linkrunner] Deeplink received from native: {url}");
        HandleDeeplink(url);
    }
}

/// <summary>
/// User data model. Signup requires id; SetUserData does not, so it can be
/// called right after Init with only analytics ids.
/// </summary>
[Serializable]
public class LinkrunnerUserData
{
    public string id;
    public string name;
    public string phone;
    public string email;
    public string mixpanelDistinctId;
    public string amplitudeDeviceId;
    public string posthogDistinctId;
    public string brazeDeviceId;
    public string gaAppInstanceId;
    public string gaSessionId;
    public string netcoreDeviceGuid;
    public string moengageUserId;
    public string userCreatedAt;
    public bool isFirstTimeUser;
}

```

---

## Usage

### Scene Setup

1. Create an empty `GameObject` in your first scene
2. Name it **`LinkrunnerCallbackHandler`** (must match exactly)
3. Attach the `LinkrunnerSDK.cs` script to it

### Initialization (Required)

Call `Initialize` as early as possible, typically in your startup scene:

```csharp
void Start()
{
    LinkrunnerSDK.OnInitialized += (success, message) =>
    {
        Debug.Log($"Linkrunner initialized: {success}");
    };

    LinkrunnerSDK.Initialize(
        token: "YOUR_PROJECT_TOKEN",
        debug: true  // set false in production
    );
}
```

Find your project token at: [Dashboard → Documentation](https://dashboard.linkrunner.io/dashboard?s=members&m=documentation)

### User Identification (Required)

Call `Signup` as soon as the user is identified, whether through signup or login. This is the moment Linkrunner ties the install (and any future events) to a user identifier.

```csharp
var userData = new LinkrunnerUserData
{
    id = "user_123",
    name = "Jane Doe",
    email = "jane@example.com",
    isFirstTimeUser = true
};

LinkrunnerSDK.Signup(userData);
```

### Set Customer User ID

The reference C# wrapper in this guide does not expose `SetCustomerUserId`. Pass your customer user ID in `LinkrunnerUserData.id` when calling `Signup` or `SetUserData`.

### Handle Deeplinks

Call `HandleDeeplink` when your app is opened via a deeplink, in both cold start (app was closed) and warm start (app was in background):

```csharp
void Start()
{
    // Subscribe to deeplink results
    LinkrunnerSDK.OnDeeplinkHandled += (jsonString) =>
    {
        Debug.Log($"Deeplink handled: {jsonString}");
        // Parse jsonString to access deeplink URL
        // Example response: {"deeplink":"https://yourapp.link/promo"}
    };
}

// Call when app receives a deeplink
public void OnDeeplinkReceived(string url)
{
    LinkrunnerSDK.HandleDeeplink(url);
}
```

Linkrunner sends the updated deeplink back after processing. For Linkrunner campaign links, use `deeplink` from `OnDeeplinkHandled` as the resolved destination instead of the original tracking URL.

```json
{
    "deeplink": "https://app.yourdomain.com/product/123"
}
```

<Note>

The `is_linkrunner` field indicates whether the deeplink was created through Linkrunner. Use this to determine if you should apply Linkrunner-specific attribution logic.

</Note>

For Unity deeplink handling, you'll need to implement platform-specific code to capture the deeplink URL:

<Tabs>

<Tab title="Android">

Create a custom `UnityPlayerActivity` to capture deeplinks:

```java
// Assets/Plugins/Android/DeeplinkActivity.java
package com.yourcompany.yourapp;

import android.content.Intent;
import android.os.Bundle;
import com.unity3d.player.UnityPlayerActivity;
import com.unity3d.player.UnityPlayer;

public class DeeplinkActivity extends UnityPlayerActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        handleDeeplink(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleDeeplink(intent);
    }

    private void handleDeeplink(Intent intent) {
        if (intent != null && intent.getData() != null) {
            String url = intent.getData().toString();
            // Send to Unity - LinkrunnerCallbackHandler must exist in scene
            UnityPlayer.UnitySendMessage("LinkrunnerCallbackHandler", "OnDeeplinkReceived", url);
        }
    }
}
```

Update your `AndroidManifest.xml` to use this activity and add intent filters for your deeplink scheme.

</Tab>

<Tab title="iOS">

Deeplinks on iOS are handled through the `AppDelegate`. After Unity generates the Xcode project, modify `UnityAppController.mm` or use a native plugin to forward deeplink URLs to Unity via `UnitySendMessage`.

</Tab>

</Tabs>

### Set User Data on App Open

Call `SetUserData` to send user details and the IDs your product analytics tools use for this user. You can call it right after `Initialize`, before the user logs in: `id` is optional for `SetUserData`. Set `id` once the user is logged in.

When you pass a tool's ID and that integration is configured in Linkrunner, Linkrunner sends this install's attribution to that tool for this user, the same attribution it sends after `Signup` (for example, `lr_campaign` and `lr_ad_network` on the Mixpanel profile). This applies to installs attributed to a campaign. If the install is not attributed yet, Linkrunner sends the properties once attribution completes. Supported IDs:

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

**`SetUserData` is not a replacement for `Signup`.** Call `Signup` as soon as the user is identified (signup or login). `Signup` still requires `id`.

</Note>

<Note>

Calling `SetUserData` without `id` requires the native Android SDK 4.3.0 and iOS SDK 4.3.0 or later, with the bridge code in this guide. On earlier versions `id` is required.

</Note>

Right after `Initialize`, before the user logs in:

```csharp
var userData = new LinkrunnerUserData
{
    mixpanelDistinctId = mixpanelDistinctId // From the Mixpanel SDK
};

LinkrunnerSDK.SetUserData(userData);
```

After the user logs in:

```csharp
var userData = new LinkrunnerUserData
{
    id = "user_123", // Your customer user ID
    name = "Jane Doe",
    email = "jane@example.com",
    mixpanelDistinctId = mixpanelDistinctId
};

LinkrunnerSDK.SetUserData(userData);
```

### Get Attribution Data

```csharp
LinkrunnerSDK.OnAttributionData += (jsonString) =>
{
    Debug.Log($"Attribution data: {jsonString}");
    // Parse jsonString to access deeplink, campaignData, etc.
};

LinkrunnerSDK.GetAttributionData();
```

The result arrives as a JSON string on the `OnAttributionData` event. With the reference bridge code in this guide, the shape differs by platform.

**iOS**

```json
{
    "deeplink": "https://...",      // optional
    "attributionSource": "string",  // "ORGANIC", "META", "GOOGLE", etc.
    "idfa": "string",               // optional, only when ATT is authorized (LinkrunnerKit 4.2.0+)
    "campaignData": {
        "id": "string",
        "name": "string",
        "groupName": "string",
        "assetName": "string",
        "assetGroupName": "string"
    }
}
```

**Android**

```json
{
    "raw": "AttributionData(deeplink=..., campaignData=CampaignData(...))"
}
```

### Track Events

```csharp
// Simple event
LinkrunnerSDK.TrackEvent("level_complete");

// Event with parameters (pass them as a JSON string)
var levelParams = new LevelParams { level = 5, score = 1200, time_seconds = 45 };
string eventData = JsonUtility.ToJson(levelParams);
LinkrunnerSDK.TrackEvent("level_complete", eventData);

// Event with deduplication ID
LinkrunnerSDK.TrackEvent("level_complete", eventData, eventId: "level_5_run_abc123");
```

`JsonUtility.ToJson` only serializes a class or struct marked `[System.Serializable]` with public fields. Declare one for each set of parameters:

```csharp
[System.Serializable]
public class LevelParams
{
    public int level;
    public int score;
    public int time_seconds;
}
```

An anonymous object such as `new { level = 5 }` serializes to `{}`, so the event arrives with no parameters. You can also write the JSON string by hand, as in the [Track Payments](#track-payments) example below.

#### Event parameters

Put details that change from one event to the next, such as a level or a difficulty, in the event's JSON instead of creating one event per variant. Track `level_complete` with a `level` parameter, not `level_5_complete`. You can then filter and break down the event by each parameter in the dashboard. See [Event parameters](/features/event-parameters) for value types, limits, and reserved keys.

<Note>

An `amount` or `currency` in the event data on its own is ordinary event data. To record revenue, send the payment keys described in [Track Payments](#track-payments).

</Note>

### Track Payments

A payment is an in-app event with revenue. Send it with `trackEvent`, and put `amount`, `paymentId`, and `currency` in the event data JSON. The event name becomes the payment type in reports and mappings, so you can use any name, such as `purchase` or `SUBSCRIPTION_RENEWED`. Requires the bridges above, built on Android SDK 5.0.0 and LinkrunnerKit 5.0.0 or later. For examples for every case and how payments reach ad networks, see the full [Track payments](/sdk/track-payments) guide.

This example sends every payment key. `amount`, `paymentId`, `currency`, and `userId` are required for a payment.

```csharp
// Payment keys and product details in one JSON object
string eventDataJson =
    "{\"amount\":1499.0," +              // Required for a payment: total the user paid, a finite number >= 0
    "\"paymentId\":\"order_123\"," +     // Required for a payment: your order or transaction ID, used to deduplicate
    "\"currency\":\"INR\"," +            // Required for a payment: 3-letter ISO 4217 code
    "\"userId\":\"user_123\"," +         // Required for a payment: your user ID. "" uses the user saved by Signup or SetUserData
    "\"status\":\"PAYMENT_COMPLETED\"," + // Optional: defaults to PAYMENT_COMPLETED (see statuses below)
    // Optional: any other keys stay as event data. Meta and Google read these product fields
    "\"content_ids\":[\"sku_1\",\"sku_2\"]," +
    "\"contents\":[{\"id\":\"sku_1\",\"quantity\":1,\"item_price\":999}," +
    "{\"id\":\"sku_2\",\"quantity\":1,\"item_price\":500}]," +
    "\"content_type\":\"product\",\"num_items\":2,\"order_id\":\"order_123\"}";

// Reports the result of every TrackEvent call. Subscribe once, for example in Awake
LinkrunnerSDK.OnEventTracked += (success, message) =>
{
    // An invalid payment arrives here as success == false, and nothing is sent
    if (!success) Debug.LogError($"Error tracking payment: {message}");
};

LinkrunnerSDK.TrackEvent("purchase", eventDataJson, eventId: "evt_order_123");
```

#### Payment keys in the event data

| Key | Type | Required | Description |
| --- | ---- | -------- | ----------- |
| `amount` | `number` | Yes | Total the user paid. Must be a finite number, 0 or greater. This is the revenue value. |
| `paymentId` | `string` | Yes | Your order or transaction ID. Must not be blank. Used to recognize the same payment when it arrives again. |
| `currency` | `string` | Yes | 3-letter ISO 4217 currency code, such as `INR` or `USD`. Case-insensitive, sent in uppercase. |
| `userId` | `string` | Yes | Your ID for the user who paid. If you pass an empty string, the SDK uses the user saved by `signup` or `setUserData`. |
| `status` | `string` | No | `PAYMENT_INITIATED`, `PAYMENT_COMPLETED` (default), `PAYMENT_FAILED`, or `PAYMENT_CANCELLED`. |
| Any other key | Any | No | Stays in the event data, such as product details for [Meta Commerce Manager](/ecommerce-manager/meta-commerce-manager). |

How `trackEvent` decides:

- **`amount`, `paymentId`, and `currency` are all in `eventData`:** the event is a payment. The SDK checks the payment keys and sends them as payment fields.
- **None of them, or `amount` or `currency` without `paymentId`:** the event is a normal custom event, exactly as before. An `amount` or `currency` key on its own is ordinary event data.
- **`paymentId` with `amount` or `currency` missing:** The native SDK rejects the event, and `OnEventTracked` reports `false` with `amount, paymentId and currency must be sent together`, and nothing is sent. On iOS the payment is dropped instead and debug builds log the reason.
- **A negative or non-numeric `amount`, a blank `paymentId`, a currency that is not 3 letters, or an unknown `status`:** The native SDK rejects the event, and `OnEventTracked` reports `false`, and nothing is sent. On iOS the payment is dropped instead and debug builds log the reason.

#### Payment status

`status` is a string in the event data JSON.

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

`capturePayment` and `removePayment` are deprecated. They still work with the native 5.0.0 SDKs and show a deprecation warning, and they will be removed in a future major version. Use `trackEvent` with the payment keys instead. Bridges built against Android SDK 4.x or LinkrunnerKit 4.x keep working unchanged. To move, see [Migrate payments to in-app events](/sdk/migrate-to-track-event).

</Note>

### Push Token

```csharp
LinkrunnerSDK.SetPushToken("your_firebase_or_apns_token");
```

### Set Additional Data

Use `SetAdditionalData` to pass your CleverTap ID through the reference wrapper's `clevertapId` parameter.

### Set Consent

Use `SetConsent` to report Google Ads consent before `Initialize` and whenever your user's consent state changes. See [Report consent](/sdk/unity#google-integrated-conversion-measurement-optional) for the parameters and setup example.

### Privacy Controls

```csharp
// Enable PII hashing (hashes email, phone, etc. before sending)
LinkrunnerSDK.EnablePIIHashing(true);

// Disable Google Advertising ID collection (Android, call BEFORE Initialize)
LinkrunnerSDK.SetDisableAaidCollection(true);
```

### Privacy mode

Use privacy mode for apps directed at children. It stops the native SDKs from collecting any device-level identifier. On Android: no Google Advertising ID, App Set ID or Android ID, no local IP address, no carrier name and no Meta install referrer. On iOS: no IDFA, no ATT prompt, no IDFV, no Google on-device conversion value, no user-assigned device name and no SKAdNetwork conversion values. Only the SDK's install instance ID identifies the install.

It needs Android SDK 5.1.0 and LinkrunnerKit 5.1.0, with the bridges in this guide. Pass `privacyMode: true` to `Initialize`:

```csharp
LinkrunnerSDK.Initialize(
    token: "YOUR_PROJECT_TOKEN",
    privacyMode: true
);
```

The native SDK saves the setting. `true` stays on across launches until you call `Initialize` with `privacyMode: false`. If you leave `privacyMode` out, it stays `null` and the SDK keeps the saved value. Privacy mode already stops advertising ID collection, so you don't need `SetDisableAaidCollection`.

When privacy mode is on:

- On iOS, leave `NSUserTrackingUsageDescription` and the SKAdNetwork keys out of [Info.plist](#step-2-info-plist-configuration) and the [post-build script](#automating-ios-dependency-with-a-post-build-script).
- On Android, [remove the `AD_ID` permission](#step-2-permissions).

For everything privacy mode removes, what is still sent, and how it changes your store privacy answers, see [Privacy mode](/sdk/data-collection#privacy-mode).

### Preload attribution

For apps that ship preloaded on Android phones. Call `SetPreinstallAttribution` before `Initialize` in the build you give one preload partner, never in your Google Play build. The partner is required, the campaign and site ID are optional. The SDK also reads preload markers that a phone maker sets on the device by itself, with no code. Requires Android SDK 5.4.0 or later. On iOS there is nothing to call.

The Linkrunner Unity SDK 3.3.0 has `SetPreinstallAttribution` built in. With the reference bridges in this guide, add this method to `LinkrunnerBridge.java`:

```java
public static void setPreinstallAttribution(String partner, String campaign, String siteId) {
    LinkrunnerJava.getInstance().setPreinstallAttribution(partner, campaign, siteId);
}
```

And this one to `LinkrunnerSDK.cs`:

```csharp
public static void SetPreinstallAttribution(string partner, string campaign = null, string siteId = null)
{
#if UNITY_ANDROID && !UNITY_EDITOR
    Bridge.CallStatic("setPreinstallAttribution", partner, campaign ?? "", siteId ?? "");
#else
    Debug.Log("[Linkrunner] SetPreinstallAttribution: " + partner);
#endif
}
```

Then call it before `Initialize`:

```csharp
LinkrunnerSDK.SetPreinstallAttribution("xiaomi", "diwali_2026", "redmi_note_15");
LinkrunnerSDK.Initialize(token: "YOUR_PROJECT_TOKEN");
```

For the markers, how they are credited and how to turn it on for your project, see [Preload attribution](/affiliate-partners/preload-attribution).

---

## Meta Anonymous ID

If your app also has the Meta (Facebook) SDK, update to the Linkrunner Unity SDK 3.1.0. Linkrunner reads the Meta SDK's anonymous ID automatically and sends it with your events, and the Linkrunner backend passes it to Meta as `anon_id`. Meta then matches those events to the same device it already knows from its own SDK. There is no code for you to write.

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

## Function Placement Guide

| Function | Requirement | Where to Call | When |
|---|---|---|---|
| [`Initialize`](/sdk/unity#initialization-required) | Required | First scene / App startup | Once at launch |
| [`Signup`](/sdk/unity#user-identification-required) | Required | Signup/login flow | As soon as the user is identified |
| [`SetCustomerUserId`](/sdk/unity#set-customer-user-id) | Required | Not exposed by this reference wrapper | Pass the customer user ID through `LinkrunnerUserData.id` instead |
| [`HandleDeeplink`](/sdk/unity#handle-deeplinks) | Required | Deeplink entry points | When app is opened via a deeplink |
| [`GetAttributionData`](/sdk/unity#get-attribution-data) | Optional | After init completes | When you need campaign/deeplink info |
| [`SetUserData`](/sdk/unity#set-user-data-on-app-open) | Optional | App start, authentication or profile update logic | Right after `Initialize` with your analytics IDs, and when user details become available |
| [`TrackEvent`](/sdk/unity#track-events) | Optional | Throughout the app | On user actions |
| [`TrackEvent` with payment keys](/sdk/unity#track-payments) | Optional | Payment flow | When payment succeeds |
| [`SetPushToken`](/sdk/unity#push-token) | Optional | After token refresh | When push token changes |
| [`SetConsent`](/sdk/unity#set-consent) | Optional | Before `Initialize` | At launch and whenever consent changes |
| [`SetAdditionalData`](/sdk/unity#set-additional-data) | Optional | Integration setup | When the CleverTap ID is available |
| [`EnablePIIHashing`](/sdk/unity#privacy-controls) | Optional | Privacy configuration | When enabling or disabling PII hashing |
| [`SetDisableAaidCollection`](/sdk/unity#privacy-controls) | Optional | Android privacy configuration, before `Initialize` | When disabling advertising ID collection |
| [`Initialize` with `privacyMode`](/sdk/unity#privacy-mode) | Optional | First scene / App startup, in place of the plain `Initialize` call | For apps directed at children |

---

## Automating iOS Dependency with a Post-Build Script

Since Unity regenerates the Xcode project on each build, you can automate the SPM dependency addition using a Unity Editor script:

Create `Assets/Editor/LinkrunnerPostBuild.cs`:

```csharp
#if UNITY_IOS
using UnityEditor;
using UnityEditor.Callbacks;
using UnityEditor.iOS.Xcode;
using System.IO;

public class LinkrunnerPostBuild
{
    // Set to true if you pass privacyMode: true to LinkrunnerSDK.Initialize.
    private static readonly bool UsePrivacyMode = false;

    [PostProcessBuild(1)]
    public static void OnPostProcessBuild(BuildTarget target, string path)
    {
        if (target != BuildTarget.iOS) return;

        // Add Info.plist entries
        string plistPath = Path.Combine(path, "Info.plist");
        PlistDocument plist = new PlistDocument();
        plist.ReadFromFile(plistPath);

        // Privacy mode never asks for tracking permission or sets SKAdNetwork values,
        // so it needs none of these keys.
        if (!UsePrivacyMode)
        {
            plist.root.SetString("NSUserTrackingUsageDescription",
                "This identifier will be used to deliver personalized ads and improve your app experience.");
            plist.root.SetString("NSAdvertisingAttributionReportEndpoint",
                "https://linkrunner-skan.com");
            plist.root.SetString("AttributionCopyEndpoint",
                "https://linkrunner-skan.com");
        }

        plist.WriteToFile(plistPath);
    }
}
#endif
```

<Note>

Unity's `PBXProject` API does not natively support adding SPM packages. After the Xcode project is generated, you will need to add the LinkrunnerKit SPM dependency manually in Xcode, or automate it with a post-build script.

</Note>

---

## Testing

1. Enable debug mode: `LinkrunnerSDK.Initialize(token, debug: true)`
2. Create a test campaign at [Dashboard → Create Campaign](https://dashboard.linkrunner.io/dashboard?m=create-campaign)
3. Uninstall the app from your test device
4. Click the campaign link on the device (opens in browser)
5. Install and open the app build (the click must come before the first app open)
6. Verify in the dashboard that click count, install count, and signup count increase
7. Call `GetAttributionData()` to confirm attribution is returned

For detailed testing steps, see the [Integration Testing Guide](/testing/integration-testing).

For an Android build, you can also [check it with SDK Health](/testing/sdk-health) for a report with fixes.

---

<Note>

**Publishing to Google Play or the App Store?** See [Data the SDK collects](/sdk/data-collection) for what the SDK sends and the answers for the Play Data safety form and Apple's App Privacy questions.

</Note>

## Troubleshooting

### Android

- **ProGuard/R8 issues**: Add to your ProGuard rules:
  ```
  -keep class io.linkrunner.sdk.** { *; }
  -keep class com.linkrunner.unity.** { *; }
  ```
- **Duplicate classes**: If another plugin includes Kotlin stdlib, use Gradle's `exclude` to avoid conflicts.

### iOS

- **Swift file not compiling**: Unity does not automatically compile `.swift` files. After generating the Xcode project, add `LinkrunnerUnityBridge.swift` to the **UnityFramework** target's **Compile Sources** build phase manually.
- **"Use of unresolved identifier 'LinkrunnerSDK'"**: The LinkrunnerKit SPM package hasn't been added to the Xcode project. Add it via File → Add Package Dependencies.
- **Bridging header issues**: When Xcode prompts to create a bridging header after adding the first Swift file, accept it. Ensure `SWIFT_VERSION` is set to `5.0` or higher in UnityFramework build settings.
- **Linker errors**: Ensure you selected **LinkrunnerKitStatic** (not the dynamic variant) when adding the SPM package.
- **ATT dialog not showing**: The `NSUserTrackingUsageDescription` key must be present in Info.plist. The SDK handles requesting permission automatically during initialization. In privacy mode the SDK never shows the dialog.

### General

- **Callbacks not received**: Verify the `GameObject` is named exactly `LinkrunnerCallbackHandler` and has the `LinkrunnerSDK.cs` script attached. It must exist in the scene when native code calls `UnitySendMessage`.
- **Editor testing**: All SDK calls are no-ops in the Unity Editor and log to the console instead. Test on actual Android/iOS devices.

**Need help?** Contact <support@linkrunner.io>.
