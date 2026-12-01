---
title: "Default link parameters"
description: "Set custom query parameters once for your project, and Linkrunner adds them to every campaign link."
---

# Default link parameters

<p class="vp-lead">Set custom query parameters once for your project, and Linkrunner adds them to every campaign link.</p>

Some parameters belong on every link, such as `team=growth` or `region=in`. Without defaults, you paste them into the **Deeplink Destination** of each campaign, or edit every copied link by hand. A campaign with no deferred deep link has no field for them at all.

With default link parameters, you set them once and every campaign link includes them. A project with no defaults keeps its links exactly as they are.

## Before you start

- You need the **Admin** or **Member** role on the project. Limited members cannot change link parameters.

## Set the defaults

Go to **Settings → Link parameters** in the dashboard. Add each parameter as a name and a value, up to 10.

| Part   | Rule                                                                                                                                                                              |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Number | Up to 10 parameters                                                                                                                                                               |
| Name   | Starts with a letter. Use letters, numbers, `_`, `.` and `-`, up to 64 characters. Each name is unique, ignoring upper and lower case, so `Team` and `team` count as the same name |
| Value  | 1 to 256 characters. No curly braces (`{` or `}`), because ad networks use them for placeholders such as `{{campaign.id}}`                                                        |

Linkrunner URL-encodes each value in the link, so you do not encode it yourself. A name or value that breaks a rule is rejected with a message that says which one.

### Names you cannot use

Linkrunner already reads these names to attribute clicks and installs, so they cannot be default parameters. Upper and lower case do not matter, so `UTM_Source` is refused too.

| Group                          | Names                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Campaign and UTM               | `c`, `utm_source`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `campaign_id`, `adset_id`, `ad_id`, `gad_campaignid`, `referrer` |
| Ad network click IDs           | `gclid`, `gbraid`, `wbraid`, `fbclid`, `fbp`, `ttclid`, `rdt_cid`, `oppref`, `sc_click_id`, `twclid`, `ScCid` |
| Affiliate and server-to-server | `tid`, `clickid`, `click_id`, `s2`, `s3`, `s4`, `s5`, `s6`, `d`, `redirect`                            |
| Device IDs                     | `gaid`, `idfa`, `device_id`, `advertising_id`, `sha1_advertising_id`, `ip`, `ua`                       |
| Prefixes                       | Any name that starts with `lr_` or `af_`                                                               |

`utm_medium` is not on the list, so you can use it, for example `utm_medium=paid`.

## Which links get them

Every campaign link includes your defaults, including campaigns you created before you set them. The exceptions are:

- **Shortened links**, the ones with **Shorten link** turned on. They carry only the campaign ID by design.
- **Firebase Dynamic Links (FDL) links.** They also carry only the campaign ID.
- **Links assigned to an affiliate partner.** They go to an outside partner, so your own parameters are not added.

Linkrunner adds the defaults when it builds the link, so a link you already pasted into an ad does not change. The parameters show up the next time you copy it, in the dashboard or from the [Campaign APIs](/api-reference/campaign-apis). If you later change or remove a default, links you copy from then on follow the change.

## When a link already has the parameter

A parameter already on a link always wins. Defaults only fill in what is missing, and names are compared ignoring upper and lower case. This covers parameters set in the campaign's **Deeplink Destination** and parameters added by an ad network.

## Example

Your project has two defaults: `team=growth` and `region=in`.

A campaign with the Display ID `mia-creator` and no parameters of its own:

```text
Before:
https://get.example.com/?c=mia-creator

After:
https://get.example.com/?c=mia-creator&team=growth&region=in
```

A campaign whose **Deeplink Destination** already has `team=sales`. It keeps `sales`, and only `region` is added:

```text
Before:
https://get.example.com/product/sneakers?team=sales&c=mia-creator

After:
https://get.example.com/product/sneakers?team=sales&c=mia-creator&region=in
```

## What happens when someone taps the link

The parameters stay on the link, so they travel with the click through to the install. On Android they are also passed to the Play Store in the install referrer.

After install, your app reads them from the `deeplink` returned by `getAttributionData()`, the same as parameters you add to a link by hand. See [Create deep links](/features/deep-link-management) and [Deferred deep links](/features/deferred-deep-linking).

**Need help?** Contact <support@linkrunner.io>.
