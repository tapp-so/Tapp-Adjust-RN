# com-tapp-so-adjust-sdk

React Native SDK for integrating Tapp + Adjust flows (link generation/resolution, deferred links, and event tracking) in iOS and Android apps.

This package is published as `com-tapp-so-adjust-sdk` and is intended for production React Native integrations.

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Architecture Support](#architecture-support)
- [Requirements](#requirements)
- [Installation](#installation)
- [iOS Setup](#ios-setup)
- [Android Setup](#android-setup)
- [Recommended App Entry Setup](#recommended-app-entry-setup)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
- [Example App](#example-app)
- [Production Integration Notes](#production-integration-notes)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Overview

`com-tapp-so-adjust-sdk` is a React Native bridge over native Tapp/Tapp-Adjust SDK layers.

It exposes APIs to:
- initialize SDK configuration
- generate attribution URLs
- process deep links and deferred links
- track predefined/custom Tapp events
- call Adjust helper APIs for attribution, consent/state, ad IDs, and purchase/subscription flows

## Features

- Startup initialization via `start({ authToken, env, tappToken })`
- URL generation via `url(...)`
- Deep-link processing via `shouldProcess(...)`, `fetchLinkData(...)`, `fetchOriginLinkData()`
- Event listeners:
  - `addDeferredLinkListener(...)`
  - `addDidFailResolvingURLListener(...)`
- Event tracking:
  - `handleEvent(eventToken)`
  - `handleTappEvent({ eventAction, customValue? })`
- Extended Adjust helper methods (platform-dependent)

## Architecture Support

This repository contains explicit support paths for both Legacy Architecture and New Architecture, but support is not fully symmetrical across platforms in practice.

### Legacy Architecture

- JS side uses `TurboModuleRegistry.getEnforcing(...)`, while native modules provide legacy bridge-compatible exports.
- iOS legacy path is explicitly implemented with `RCTBridgeModule` method exports and conditional compilation when `RCT_NEW_ARCH_ENABLED` is not set.
- Android module is a classic `ReactContextBaseJavaModule` with `@ReactMethod` exports and is used by `ReactPackage#createNativeModules`.

### New Architecture

- Package is configured as a TurboModule library via `codegenConfig` and Bob targets.
- iOS has explicit New Architecture implementation:
  - class adopts generated `NativeComTappSoAdjustSdkSpec` and `RCTTurboModule`
  - `getTurboModule(...)` returns generated `NativeComTappSoAdjustSdkSpecJSI`
  - generated iOS code is present under `ios/generated`
- Android enables new-arch-aware build flags and applies `com.facebook.react`, and module implements `TurboModule`, but uses a `ReactPackage` implementation (not a dedicated generated/spec subclass), so validation on your exact RN/new-arch setup is recommended.

### Verified Example Configuration in This Repo

- iOS example: `RCT_NEW_ARCH_ENABLED = '1'` (New Architecture enabled)
- Android example: `newArchEnabled=false` (Legacy path)

### Architecture Caveats You Should Know

- iOS Legacy Architecture: `shouldProcess` and `adjustAppTrackingAuthorizationStatus` are exported as promise-resolving bridge methods, while JS signatures are synchronous (`boolean` / `number`). Normalize both with `await Promise.resolve(...)` and do not rely on strict sync behavior.
- Android: `adjustVerifyPlayStorePurchase` should be validated carefully in your target RN architecture/version because JS and native signatures differ.
- Architecture test coverage in the example app is asymmetric (iOS New Architecture on, Android New Architecture off by default).

## Requirements

Current repository configuration and tested baseline:

| Area | Value from repository |
| --- | --- |
| Package name | `com-tapp-so-adjust-sdk` |
| React Native (example) | `0.81.1` |
| React (example) | `19.1.0` |
| Node.js | `v20.19.0` (`.nvmrc`) |
| iOS minimum | `11.0` (`ComTappSoAdjustSdk.podspec`) |
| Android minSdk | `24` |
| Android targetSdk | `34` |
| Android compileSdk | `35` |
| Kotlin (library default) | `2.0.21` |
| CocoaPods (example Gemfile) | `>= 1.13` |

Peer dependencies:
- `react`
- `react-native`

## Installation

```bash
npm install com-tapp-so-adjust-sdk
```

or

```bash
yarn add com-tapp-so-adjust-sdk
```

or

```bash
pnpm add com-tapp-so-adjust-sdk
```

React Native autolinking is expected in standard RN projects.

Install iOS pods:

```bash
cd ios
pod install
```

## iOS Setup

### 1. Deployment target

Set your app iOS target to **11.0+**.

### 2. Podfile

This SDK depends on Swift pods (`Tapp`, `Tapp-Adjust`, `Tapp-Networking`).

In the repository example, static frameworks are enabled:

```ruby
use_frameworks! :linkage => :static
```

If you hit Swift/static linking issues, mirror this setup.

### 3. Install pods

```bash
cd ios
pod install
```

### 4. ATT permissions (if using ATT APIs)

If you call:
- `adjustRequestAppTrackingAuthorization()`
- `adjustAppTrackingAuthorizationStatus()`

add `NSUserTrackingUsageDescription` in `Info.plist`.

### 5. Deep links and universal links

Configure your app URL schemes / universal links as usual in your own app target. Then route URLs in JS through SDK helpers (`shouldProcess`, `fetchLinkData`).

## Android Setup

### 1. Add JitPack repository

The Android library depends on:
- `com.github.tapp-so.Tapp-Android:Tapp-Adjust:1.0.2`

Ensure JitPack is available in your repositories.

`settings.gradle` (recommended modern setup):

```gradle
dependencyResolutionManagement {
  repositories {
    google()
    mavenCentral()
    maven { url 'https://jitpack.io' }
  }
}
```

### 2. SDK versions

Ensure your app config is compatible with at least:
- `minSdkVersion >= 24`
- `compileSdkVersion >= 35`

### 3. Internet permission

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

### 4. Deep link intent filters

Add your own app-specific `intent-filter` entries for handled schemes/hosts if you use deep links.

### 5. Architecture toggle

To test Android New Architecture behavior in your app, set:

```properties
newArchEnabled=true
```

in your app `android/gradle.properties` and validate key SDK calls.

## Recommended App Entry Setup

The attached helper-hook pattern is the right integration intent: initialize early, process cold-start/runtime links, and register deferred/error listeners.

The original helper file is from older naming (`com-tapp-sdk`) and includes an `affiliate` config field that is no longer part of current `InitConfig`. Use the updated pattern below.

```ts
import { useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import {
  start,
  shouldProcess,
  fetchLinkData,
  addDeferredLinkListener,
  addDidFailResolvingURLListener,
  type InitConfig,
} from 'com-tapp-so-adjust-sdk';

function getTappConfig(): InitConfig {
  const env = __DEV__ ? 'SANDBOX' : 'PRODUCTION';

  const authToken = Platform.select({
    ios: process.env.EXPO_PUBLIC_TAPP_IOS_AUTHTOKEN,
    android: process.env.EXPO_PUBLIC_TAPP_ANDROID_AUTHTOKEN,
  });

  const tappToken = Platform.select({
    ios: process.env.EXPO_PUBLIC_TAPP_IOS_TAPPTOKEN,
    android: process.env.EXPO_PUBLIC_TAPP_ANDROID_TAPPTOKEN,
  });

  if (!authToken || !tappToken) {
    throw new Error('Missing Tapp SDK credentials in environment variables');
  }

  return { authToken, tappToken, env };
}

export function useTappConfig() {
  useEffect(() => {
    start(getTappConfig());

    const handleDeepLink = async (url: string) => {
      // iOS Legacy Architecture can resolve shouldProcess asynchronously.
      const should = await Promise.resolve(
        shouldProcess(url) as unknown as boolean | Promise<boolean>
      );

      if (!should) return;

      const data = await fetchLinkData(url);
      console.log('Resolved link data:', data);
    };

    Linking.getInitialURL().then((initialUrl) => {
      if (initialUrl) {
        void handleDeepLink(initialUrl);
      }
    });

    const runtimeSub = Linking.addEventListener('url', ({ url }) => {
      if (url) {
        void handleDeepLink(url);
      }
    });

    const deferredSub = addDeferredLinkListener((linkData) => {
      console.log('Deferred link data:', linkData);
    });

    const failSub = addDidFailResolvingURLListener(({ url, error }) => {
      console.warn('Failed resolving URL:', url, error);
    });

    return () => {
      runtimeSub.remove();
      deferredSub.remove();
      failSub.remove();
    };
  }, []);
}
```

Expo note:
- If you use Expo Linking utilities, adapt `Linking` calls accordingly.

## Quick Start

```ts
import {
  start,
  url,
  handleEvent,
  handleTappEvent,
  EventAction,
} from 'com-tapp-so-adjust-sdk';

start({
  authToken: 'YOUR_AUTH_TOKEN',
  tappToken: 'YOUR_TAPP_TOKEN',
  env: 'PRODUCTION',
});

const generatedUrl = await url('influencer_name');
await handleEvent('ADJUST_EVENT_TOKEN');
await handleTappEvent({ eventAction: EventAction.TAPP_PURCHASE });

console.log(generatedUrl);
```

## API Reference

### InitConfig

```ts
type InitConfig = {
  authToken: string;
  env: 'PRODUCTION' | 'SANDBOX';
  tappToken: string;
};
```

### Core APIs

| Method | Signature | Returns | iOS | Android |
| --- | --- | --- | --- | --- |
| `start` | `start(config)` | `void` | Yes | Yes |
| `url` | `url(influencer, adGroup?, creative?, data?)` | `Promise<string>` | Yes | Yes |
| `handleEvent` | `handleEvent(eventToken)` | `Promise<string>` | Yes | Yes |
| `handleTappEvent` | `handleTappEvent({ eventAction, customValue? })` | `Promise<string>` | Yes | Yes |
| `shouldProcess` | `shouldProcess(deepLink)` | `boolean` (iOS Legacy bridge resolves asynchronously; normalize as shown below) | Yes | Yes |
| `fetchLinkData` | `fetchLinkData(deepLink)` | `Promise<TappLinkDataResponse>` | Yes | Yes |
| `fetchOriginLinkData` | `fetchOriginLinkData()` | `Promise<TappLinkDataResponse>` | Yes | Yes |

### Return-Shape Caveats (Read Before Integration)

`shouldProcess(deepLink)`:
- Declared JS return shape: `boolean`.
- iOS New Architecture + Android: synchronous boolean behavior.
- iOS Legacy Architecture: promise-resolving bridge behavior.
- Safe usage:

```ts
const should = await Promise.resolve(
  shouldProcess(url) as unknown as boolean | Promise<boolean>
);
```

`adjustAppTrackingAuthorizationStatus()`:
- Declared JS return shape: `number` (iOS-only).
- iOS New Architecture: synchronous number behavior.
- iOS Legacy Architecture: promise-resolving bridge behavior.
- Safe usage:

```ts
if (Platform.OS === 'ios') {
  const status = await Promise.resolve(
    adjustAppTrackingAuthorizationStatus() as unknown as
      | number
      | Promise<number>
  );
  // use status safely
}
```

`adjustVerifyPlayStorePurchase(...)`:
- Declared JS API takes `{ transactionId, productId }`.
- Android legacy native implementation uses positional arguments (`transactionId`, `productId`, `completion`).
- This mismatch makes behavior architecture/version-sensitive in real apps.
- Validate this method in your exact production setup before relying on it.
- If your flow allows it, `adjustVerifyAndTrackPlayStorePurchase(...)` is generally the lower-risk API path in this package.

### Event Listener APIs

| Method | Signature | Returns | iOS | Android |
| --- | --- | --- | --- | --- |
| `addDeferredLinkListener` | `(listener)` | `EmitterSubscription` | Yes | Yes |
| `addDidFailResolvingURLListener` | `(listener)` | `EmitterSubscription` | Yes | Yes |

### Adjust + Tapp Helper APIs

| Method | Returns | iOS | Android | Notes |
| --- | --- | --- | --- | --- |
| `adjustTrackAdRevenue` | `void` | Yes | Yes |  |
| `adjustVerifyAppStorePurchase` | `void` | Yes | Yes | iOS callback payload currently not forwarded |
| `adjustSetPushToken` | `void` | Yes | Yes |  |
| `adjustGetAdid` | `Promise<string>` | Yes | Yes |  |
| `adjustGetIdfa` | `Promise<string>` | Yes | Yes |  |
| `adjustGdprForgetMe` | `void` | Yes | Yes |  |
| `getAdjustAttribution` | `Promise<{ attribution: AdjustAttributionType }>` | Yes | Yes | some fields are platform placeholders |
| `adjustTrackThirdPartySharing` | `void` | Yes | Yes | completion behavior differs by platform |
| `adjustTrackAppStoreSubscription` | `void` | Yes | No | JS-gated to iOS |
| `adjustTrackPlayStoreSubscription` | `void` | No | Yes | JS-gated to Android |
| `adjustVerifyAndTrackPlayStorePurchase` | `void` | No | Yes | JS-gated to Android |
| `adjustGetGoogleAdId` | `Promise<string>` | No | Yes | JS-gated to Android |
| `adjustGetAmazonAdId` | `Promise<string>` | Not supported | Yes | iOS call is not supported; avoid calling on iOS |
| `adjustGetGooglePlayInstallReferrer` | `Promise<string>` | Not supported | Yes | iOS call is not supported; avoid calling on iOS |
| `adjustOnResume` / `adjustOnPause` | `void` | No | Yes | JS-gated to Android |
| `adjustEnable` / `adjustDisable` | `void` | Yes | Yes |  |
| `adjustIsEnabled` | `Promise<boolean>` | Yes | Yes |  |
| `adjustSwitchToOfflineMode` / `adjustSwitchBackToOnlineMode` | `void` | Yes | Yes |  |
| `adjustAddGlobalCallbackParameter` | `void` | Yes | Yes |  |
| `adjustAddGlobalPartnerParameter` | `void` | Yes | Yes |  |
| `adjustRemoveGlobalCallbackParameter` | `void` | Yes | Yes |  |
| `adjustRemoveGlobalPartnerParameter` | `void` | Yes | Yes |  |
| `adjustRemoveGlobalCallbackParameters` | `void` | Yes | Yes |  |
| `adjustRemoveGlobalPartnerParameters` | `void` | Yes | Yes |  |
| `adjustTrackMeasurementConsent` | `void` | Yes | Yes |  |
| `adjustGetSdkVersion` | `Promise<string>` | No (JS-gated) | Yes | native iOS exists but JS wrapper gates to Android |
| `adjustConvert` | `Promise<string \| null>` | Yes | No | JS-gated to iOS |
| `adjustSetReferrer` | `void` | No | Yes | JS-gated to Android |
| `adjustRequestAppTrackingAuthorization` | `Promise<number \| null>` | Yes | No | JS-gated to iOS |
| `adjustAppTrackingAuthorizationStatus` | `number` (iOS Legacy bridge resolves asynchronously; normalize as shown above) | Yes | No | iOS-only |
| `adjustUpdateSkanConversionValue` | `Promise<void>` | Yes | No | JS-gated to iOS |
| `adjustVerifyPlayStorePurchase` | `void` | No | Yes | JS expects object param; Android legacy native expects positional args. Validate per architecture/version and prefer `adjustVerifyAndTrackPlayStorePurchase` when possible |

### Exported types

The package exports:
- `EventAction`
- `InitConfig`, `EnvironmentType`
- `TappEventType`, `TappLinkDataResponse`
- `AdjustTrackAdRevenueType`, `AdjustAttributionType`
- `AppStoreSubscription`, `PlayStoreSubscription`
- `UpdateSkanConversionValueType`
- `VerifyResult`, `VerifyPlayStorePurchaseType`, callback types

## Example App

Example app location: `example/`

Important files:
- `example/src/App.tsx` (SDK usage showcase)
- `example/ios/Podfile` (iOS architecture setting)
- `example/android/gradle.properties` (Android architecture setting)

Run from repository root:

```bash
yarn
yarn example start
```

In another terminal:

```bash
yarn example android
```

or:

```bash
yarn example ios
```

First-time iOS setup:

```bash
cd example
bundle install
bundle exec pod install --project-directory=ios
```

Architecture note from example:
- iOS example is configured with New Architecture enabled.
- Android example is configured with New Architecture disabled.

## Production Integration Notes

- Initialize once and early (app entry/root level), not lazily in feature screens.
- Use environment-specific credentials and avoid hardcoding production tokens in source.
- Keep deep-link handling centralized (cold start + runtime + deferred listener path).
- Always gate platform-specific APIs with `Platform.OS` in app code.
- For release readiness, test both architecture modes in your target app:
  - iOS legacy/new
  - Android legacy/new
- If migrating from older generated hook templates:
  - update import package to `com-tapp-so-adjust-sdk`
  - remove `affiliate` from init config
  - keep listener cleanup in `useEffect` teardown

## Troubleshooting

| Problem | Check |
| --- | --- |
| Android dependency resolution fails | Ensure `maven { url 'https://jitpack.io' }` is configured |
| iOS build issues with Swift pods | Use static frameworks (`use_frameworks! :linkage => :static`) and rerun `pod install` |
| No deferred link callback | Confirm `start(...)` is called before listener-dependent logic |
| Deep links not processed | Verify URL format, app deep-link config, and `shouldProcess`/`fetchLinkData` pipeline |
| iOS Legacy Architecture behavior mismatch in sync APIs | Normalize `shouldProcess` and `adjustAppTrackingAuthorizationStatus` via `await Promise.resolve(...)` |
| `adjustVerifyPlayStorePurchase` issues | Validate this specific call under your RN architecture/version and consider `adjustVerifyAndTrackPlayStorePurchase` |

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT
