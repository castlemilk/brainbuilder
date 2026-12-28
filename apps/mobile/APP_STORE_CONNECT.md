# App Store Connect Readiness

## App Identity

- **App name:** Brainbuilder
- **Bundle identifier:** `com.brainbuilder.app`
- **Version:** `1.0`
- **Source build number:** `5`
- **Platforms:** iOS and iPadOS; Android is configured in parallel
- **Orientation:** Portrait
- **Tablet support:** Enabled

## TestFlight release workflow

Run **Brainbuilder release** on the checked `main` revision with target `testflight`. The Cuttlefish Mac must be registered for this repository with `brainbuilder-signing`. It needs the pinned Node version, Xcode, CocoaPods, an active App Store profile, its signing identity, the three App Store Connect environment variables below, and `BRAINBUILDER_EXPORT_OPTIONS` pointing to a manual export plist outside the checkout. Use an explicit certificate fingerprint, profile UUID and `manageAppVersionAndBuildNumber=false`. This workflow reuses the profile, verifies the exported app and uploads to TestFlight. Confirm Apple processing and internal group membership before announcing a build.

## Build 5, without the signing Mac

**Brainbuilder 1.0 (5) to TestFlight** (`.github/workflows/testflight-build-5.yml`) releases this one build from a Mac that GitHub hosts. It refuses any other version or build, and AGENTS.md allows it for this one only.

It starts by hand, on `main`. A Cuttlefish job first checks that main's checks passed and that the `testflight` environment has a required reviewer and allows only `main`. Then the app is built with no signing, by a job that never sees the key. The last job waits for the reviewer. Apple signs the app with a certificate that Apple keeps, the script checks it, and it goes to TestFlight.

The `testflight` environment needs three secrets, from a team key with the Admin role:

| Secret | What goes in it |
| --- | --- |
| `APP_STORE_CONNECT_API_KEY_ID` | The key's ID |
| `APP_STORE_CONNECT_API_ISSUER_ID` | The issuer ID above the list of team keys |
| `APP_STORE_CONNECT_API_PRIVATE_KEY` | The whole text of the `.p8` file, first and last lines included |

Put them in the environment and not in the repository's own secrets, or they aren't held back for the reviewer. Leave “Prevent self-review” off when one person both starts and approves it.

Afterwards, revoke the key, delete the three secrets, and take out the workflow, `apps/mobile/scripts/hosted-release-*` and the exception in AGENTS.md.

## Previous TestFlight release

Version **1.0 (3)** has been archived and exported locally with the current learning material: ten intuition topics and thirty progressive game boards, the algorithm and data structure course, dynamic programming, coding practice and walkthrough transcripts. Inspection of the signed archive's embedded Hermes JavaScript bundle found all ten intuition topic titles, all thirty puzzle identifiers and the public HTTPS endpoint; it found zero identifiers from the hidden private grading tests. This content inspection covers the embedded bundle only.

The IPA is `build/ios-export-3/Brainbuilder.ipa` (20,442,336 bytes; SHA-256 `42b06111aa50b08c680ed3a0790be1dc8a23ab60d8285952fe8f8f077d58efe4`). The archive is `build/Brainbuilder-1.0-3.xcarchive`. The exported bundle matches the verified archive, contains no credential files, and passed deep, strict code-signature verification. An existing valid App Store profile was reused; its distribution certificate was verified.

**Version 1.0 (3) is available to the existing internal TestFlight groups.** Apple's package validation and upload completed with no errors. An independent App Store Connect readback at 2026-10-06 03:36:08 UTC confirmed processing state `VALID` and internal state `IN_BETA_TESTING`, with complete build-membership results for **Team (all builds)** and **Brainbuilder Internal Testers**. Automatic notifications are enabled, and the en-AU test notes were saved and read back.

Open [Brainbuilder in App Store Connect TestFlight](https://appstoreconnect.apple.com/apps/6806099768/testflight/ios). Delivery/build reference: `888a693e-3c57-4a79-9fe6-234209336bf7`. Apple recorded the upload at 2026-10-06 03:31:12 UTC; this build expires on **4 January 2027 in Melbourne**. No external beta review, public TestFlight link or new tester invitation was submitted. Current evidence is recorded in [the release report](../../docs/testflight-shipping-20261006.json).

Before the next upload, query App Store Connect for the latest build number and increment it consistently in `app.json`, `ios/Brainbuilder/Info.plist` and both Xcode build configurations. Build number 3 is reserved for this release.

## App Store Metadata

- Create or confirm the explicit App ID `com.brainbuilder.app` in the Apple Developer account.
- Create the Brainbuilder app record in App Store Connect using the same bundle ID.
- Confirm the Apple Developer team and App Store Connect provider account used for local uploads.
- Add the privacy policy URL, support URL, category, age rating, content rights, and export-compliance answers in App Store Connect.
- Prepare App Store screenshots for iPhone and iPad sizes.
- Review the provisional icon at `assets/icon.png`; replace it with approved brand artwork if needed.
- Confirm the public HTTPS API endpoint in the release bundle. Coding execution defaults to `https://brainbuilder.apps.deephost.benebsworth.com`; walkthrough pages use the same host. `EXPO_PUBLIC_API_URL` can also connect the learning home to that server.

## Direct Local Release

The native iOS project is generated at `ios/Brainbuilder.xcworkspace`. Brainbuilder uses the installed Apple Distribution certificate and an App Store Connect API key stored outside this repository. Configure `APP_STORE_CONNECT_API_KEY_ID`, `APP_STORE_CONNECT_API_ISSUER_ID` and `APP_STORE_CONNECT_API_PRIVATE_KEY_PATH` in the local environment; never place private keys or tokens in a bundle, release report or repository.

```bash
task mobile:release
```

The existing lane creates an App Store provisioning profile through the App Store Connect API, archives with Xcode, exports `build/ios-export/Brainbuilder.ipa`, and uploads it to TestFlight. It does not use EAS or consume EAS build minutes. The version 1.0 (3) release used a separately verified existing profile and the versioned archive/export paths above. The lane skips waiting for Apple processing and does not distribute externally; confirm processing and tester-group access after upload.

To upload the already-exported build 3 IPA directly, configure the private-key directory separately and use the existing API credentials:

```bash
xcrun altool \
  --upload-package build/ios-export-3/Brainbuilder.ipa \
  --api-key "$APP_STORE_CONNECT_API_KEY_ID" \
  --api-issuer "$APP_STORE_CONNECT_API_ISSUER_ID" \
  --show-progress
```

The equivalent legacy form is `--upload-app -f build/ios-export-3/Brainbuilder.ipa`.

The notary profile `token-horizon-notary` is for macOS notarization and is not valid for this iOS upload flow. Xcode automatic signing requires an iOS Distribution certificate and provisioning capability for `com.brainbuilder.app`; a macOS Developer ID certificate is not sufficient.

## Local Verification

The current source passed **561 repository tests**, including **95 native tests**, native typechecking and offline iOS/Android exports. Native configuration was checked against the installed Expo 57.0.1, React Native 0.86.0 and FileSystem 57.0.0 pods. The installed Pods manifest matches `Podfile.lock`; both modern and legacy FileSystem modules and the FileSystem privacy resource are registered. The native app icon is 1024×1024 without alpha. These checks do not replace testing on a physical iPhone or iPad, which has not been verified for this release.

Expo recommends newer `expo-status-bar` (~57.0.0 versus installed 3.0.9) and an older `react-native-safe-area-context` (~5.7.0 versus installed 5.8.0). The status bar package is a JavaScript wrapper around React Native, and safe-area JavaScript/native pod versions agree. React and its test renderer both use 19.2.7, permitted by React Native's peer range. Archive/export succeeded with these versions.

```bash
npm run typecheck
npm test
npm run build
npx expo config --type public
```

The current app has no user tracking SDK, camera permission, microphone permission, or location permission configured. Recheck App Store privacy answers if those capabilities are added later.
