# App Store Connect Readiness

## App Identity

- **App name:** Brainbuilder
- **Bundle identifier:** `com.brainbuilder.app`
- **Version:** `0.1.0`
- **Initial build number:** `1`
- **Platforms:** iOS and iPadOS; Android is configured in parallel
- **Orientation:** Portrait
- **Tablet support:** Enabled

## Before First Upload

- Create or confirm the explicit App ID `com.brainbuilder.app` in the Apple Developer account.
- Create the Brainbuilder app record in App Store Connect using the same bundle ID.
- Confirm the Apple Developer team and App Store Connect provider account used for local uploads.
- Add the privacy policy URL, support URL, category, age rating, content rights, and export-compliance answers in App Store Connect.
- Prepare App Store screenshots for iPhone and iPad sizes.
- Review the provisional icon at `assets/icon.png`; replace it with approved brand artwork if needed.
- Decide whether the local-first API endpoint is suitable for production and configure it in the local release environment.

## Direct Local Release

The native iOS project is generated at `ios/Brainbuilder.xcworkspace`. Run the following from `apps/mobile` after signing into the intended Apple Developer team in Xcode:

```bash
DEVELOPMENT_TEAM=YOUR_TEAM_ID ./scripts/ios-direct-release.sh
```

The script archives with Xcode, exports an App Store IPA, and leaves the result in `build/ios-export`. It does not use EAS or consume EAS build minutes.

To upload the exported IPA directly, keep the App Store Connect API key outside the repository as `AuthKey_KEY_ID.p8`, then point `API_PRIVATE_KEYS_DIR` at its directory:

```bash
API_PRIVATE_KEYS_DIR="/path/to/key-directory" xcrun altool \
  --upload-package build/ios-export/Brainbuilder.ipa \
  --api-key KEY_ID \
  --api-issuer ISSUER_ID \
  --show-progress
```

The equivalent legacy form is `--upload-app -f build/ios-export/Brainbuilder.ipa`.

The notary profile `token-horizon-notary` is for macOS notarization and is not valid for this iOS upload flow. Xcode automatic signing requires an iOS Distribution certificate and provisioning capability for `com.brainbuilder.app`; a macOS Developer ID certificate is not sufficient.

## Local Verification

```bash
npm run typecheck
npm test
npm run build
npx expo config --type public
```

The current app has no user tracking SDK, camera permission, microphone permission, or location permission configured. Recheck App Store privacy answers if those capabilities are added later.
