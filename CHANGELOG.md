## [Unreleased]

### Fixed

- `yarn typecheck` no longer writes JavaScript or declaration files into `src/` or `example/src/`.

## [2.0.2] - 2026-12-28

### Changed

- iOS: Bumped native SDK pins to `Tapp` `1.1.26`, `Tapp-Adjust` `1.1.30` and `Tapp-Networking` `1.1.8`. These native versions give SDK errors readable descriptions, for example when Tapp rejects the credentials (HTTP 401).
- iOS: Adjust iOS SDK is now pinned to `5.8.2` through `Tapp-Adjust` (it was unpinned before and resolved to the newest 5.x). Run `pod update Adjust AdjustSignature` when upgrading.
- iOS: These versions are published only to the `tapp-so/Specs` CocoaPods repo. Apps must add `source 'https://github.com/tapp-so/Specs.git'` followed by `source 'https://cdn.cocoapods.org/'` to their Podfile. See MIGRATION.md.

### Fixed

- iOS: Adjust events tracked before the Adjust SDK is initialized are queued and sent once it is, instead of being dropped.
- iOS: From the second launch on, Adjust is initialized from the cached app token without waiting for the network.
- iOS: Adjust console logging is suppressed in production.
- iOS: `shouldProcess` and `fetchLinkData` apply the same check: a `tapp.so` host and an `adj_t` parameter.
- iOS: Deferred link data is stored even when no listener is set, so `fetchOriginLinkData` can return it.

## [2.0.1] - 2026-11-12

### Changed

- iOS: Bumped native SDK pins to `Tapp` `1.1.24` and `Tapp-Adjust` `1.1.27`. `Tapp-Networking` remains pinned to `1.1.7`.

### Fixed

- Android: Ship codegen output in `android/generated` and point autolinking CMake at it.
- Example-only iOS: Fresh clones require `yarn` / `yarn prepare` (`bob build`) so gitignored `ios/generated` exists; the example Podfile generates it if missing or empty. The published npm package already ships this folder.
- Example-only iOS: The Podfile now raises pod deployment targets to iOS 15 and works around the fmt 11.0.2 consteval failure on Xcode 26.4+/27.
- These native versions include the stale-keychain affiliate configuration fix from Tapp-iOS: the affiliate/environment configuration is re-saved correctly, unblocking Adjust startup on iOS.
- Fixed the podspec `s.source` URL to the real GitHub repository, `https://github.com/tapp-so/Tapp-Adjust-RN.git`.

## [2.0.0] - 2026-11-03

### Changed

- **BREAKING** iOS: Minimum iOS is now 15.0, required by `Tapp` `1.1.23` / `Tapp-Adjust` `1.1.26` / `Tapp-Networking` `1.1.7`. Apps targeting iOS 11 to 14 must raise their deployment target.
- iOS: Pinned native SDK dependencies:
  - `Tapp` `1.1.23`
  - `Tapp-Adjust` `1.1.26`
  - `Tapp-Networking` `1.1.7`
- iOS: `Tapp-Adjust` `1.1.26` raises its iOS minimum to 15.0 and requires `Tapp` `1.1.23` / `Tapp-Networking` `1.1.7` or later. It has no source changes.
- Android: Bumped the native Tapp Adjust SDK dependency (`Tapp-Adjust`) to `1.1.6`. It depends on `Tapp-Core` `1.1.6` and the Adjust SDK, not on `Tapp-Native`.
- Updated README iOS deployment target and native dependency versions.

### Fixed

- Android: When the backend reports that a deep-link impression was already counted for the device (for example, a reinstall within about 90 days), JS now receives `onDeferredLinkReceived` with the link data instead of `onDidFailResolvingURL`.
- Android: `Tapp-Core` now declares `android.permission.INTERNET`, which is merged into consuming apps. Adjust integrations already received this permission from the Adjust SDK, so there is no change for them.

### Notes

- The `Tapp-Native` 1.1.6 install-referrer changes (not-attributed handling and its retry) do not apply to Adjust integrations.
- The `Tapp` `1.1.23` device-match endpoint update does not affect this package: with the Adjust affiliate, attribution runs through the Adjust SDK and that request is not sent.
- No JavaScript or TypeScript public API changes.
- No React Native bridge signature changes. The affiliate remains Adjust.

## [1.1.1] - 2026-07-04

### Changed

- Bumped the Android native Tapp Adjust SDK dependency to 1.1.5.
- Pinned iOS native SDK dependencies to tested versions:
  - Tapp 1.1.22
  - Tapp-Adjust 1.1.25
  - Tapp-Networking 1.1.6
- Updated README installation references for the Android native SDK dependency.

### Notes

- No JavaScript or TypeScript public API changes.
- No React Native bridge signature changes.
- No iOS source behavior changes.
