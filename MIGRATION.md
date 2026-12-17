# Migration Guide

## Upgrading to the next release (unreleased)

The iOS pins move to `Tapp` `1.1.25` and `Tapp-Adjust` `1.1.29`; `Tapp-Networking` stays at `1.1.7`. Adjust iOS SDK is now pinned to `5.8.2` through `Tapp-Adjust` (it was unpinned before and resolved to the newest 5.x). No JavaScript or TypeScript API changes.

These versions are not on CocoaPods trunk. Add these two lines at the top of your `ios/Podfile`:

```ruby
source 'https://github.com/tapp-so/Specs.git'   # must come first
source 'https://cdn.cocoapods.org/'
```

CocoaPods trunk is read-only since December 2026, so `Tapp` `1.1.25` and later are published only to [tapp-so/Specs](https://github.com/tapp-so/Specs). Both lines are required, in this order: once a Podfile declares any source, CocoaPods stops adding its default one.

Then update the native dependencies from your app's `ios` directory:

```sh
pod update Tapp Tapp-Adjust Tapp-Networking Adjust AdjustSignature
```

## Upgrading to 2.0.1

`2.0.1` pins `Tapp` `1.1.24`, `Tapp-Adjust` `1.1.27` and `Tapp-Networking` `1.1.7`. The iOS 15.0 minimum is unchanged. No JavaScript or TypeScript API changes.

Update the native dependencies from your app's `ios` directory:

```sh
pod update Tapp Tapp-Adjust Tapp-Networking
```

## Upgrading to 2.0.0

### Action Required

#### 1. Raise the iOS deployment target to 15.0+

`com-tapp-so-adjust-sdk` `2.0.0` depends on `Tapp` `1.1.23`, `Tapp-Adjust` `1.1.26` and `Tapp-Networking` `1.1.7`, which require iOS 15.0.

- In `ios/Podfile`, set `platform :ios, '15.0'` (or higher). If your Podfile uses `platform :ios, min_ios_version_supported`, check which value your React Native version returns.
- In Xcode, set the app target's iOS Deployment Target (`IPHONEOS_DEPLOYMENT_TARGET`) to `15.0` or higher.

React Native 0.76 and newer default to iOS 15.1 and need no change. Apps on React Native 0.70-0.75 must raise it: 0.70-0.72 default to iOS 12.4, and 0.73-0.75 default to iOS 13.4.

Then re-run Pods:

```sh
cd ios
pod update Tapp Tapp-Adjust Tapp-Networking
```

`pod install` alone can fail against an existing `Podfile.lock` that still pins the older `Tapp` / `Tapp-Adjust` / `Tapp-Networking` versions.

### No Action Needed

- No JavaScript or TypeScript API changes.
- No React Native bridge signature changes.
- Android: no app changes are needed for `Tapp-Adjust` `1.1.6`.
