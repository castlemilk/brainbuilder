#!/bin/bash
# The trusted signing rig supplies an existing export plist and App Store Connect key.
set -euo pipefail
: "${BRAINBUILDER_EXPORT_OPTIONS:?Set the path to the manual App Store export options}"
: "${APP_STORE_CONNECT_API_KEY_ID:?}" "${APP_STORE_CONNECT_API_ISSUER_ID:?}"
: "${APP_STORE_CONNECT_API_PRIVATE_KEY_PATH:?}" "${RUNNER_TEMP:?}"
test -r "$APP_STORE_CONNECT_API_PRIVATE_KEY_PATH"
cd "$(dirname "$0")/../../.."
[[ "$(node -p 'process.versions.node')" == "$(cat .nvmrc)" ]]
[[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]]
export CI=1 EXPO_NO_TELEMETRY=1 COCOAPODS_DISABLE_STATS=true
export npm_config_cache="$RUNNER_TEMP/npm" BUNDLE_PATH="$RUNNER_TEMP/gems"
export CLANG_MODULE_CACHE_PATH="$RUNNER_TEMP/clang" SWIFT_MODULECACHE_PATH="$RUNNER_TEMP/swift"
npm ci --ignore-scripts --no-audit --fund=false
cd apps/mobile
version=$(node -p 'require("./app.json").expo.version')
number=$(node -p 'require("./app.json").expo.ios.buildNumber')
options="$BRAINBUILDER_EXPORT_OPTIONS"
team=$(plutil -extract teamID raw -o - "$options")
identity=$(plutil -extract signingCertificate raw -o - "$options")
profile=$(/usr/libexec/PlistBuddy -c 'Print :provisioningProfiles:com.brainbuilder.app' "$options")
security find-identity -v -p codesigning | grep -Fq "$identity"
(cd ios && pod install --deployment)
out="$RUNNER_TEMP/Brainbuilder-$version-$number"
mkdir -p "$out"
xcodebuild -quiet archive -workspace ios/Brainbuilder.xcworkspace -scheme Brainbuilder \
  -configuration Release -destination 'generic/platform=iOS' -archivePath "$out/Brainbuilder.xcarchive" \
  -derivedDataPath "$out/DerivedData" -jobs 6 DEVELOPMENT_TEAM="$team" CODE_SIGN_STYLE=Manual \
  CODE_SIGN_IDENTITY="$identity" PROVISIONING_PROFILE_SPECIFIER="$profile"
xcodebuild -exportArchive -archivePath "$out/Brainbuilder.xcarchive" \
  -exportOptionsPlist "$options" -exportPath "$out/export"
ipa="$out/export/Brainbuilder.ipa"
ditto -x -k "$ipa" "$out/check"
app="$out/check/Payload/Brainbuilder.app"
codesign --verify --deep --strict "$app"
[[ "$(plutil -extract CFBundleIdentifier raw -o - "$app/Info.plist")" == com.brainbuilder.app ]]
[[ "$(plutil -extract CFBundleShortVersionString raw -o - "$app/Info.plist")" == "$version" ]]
[[ "$(plutil -extract CFBundleVersion raw -o - "$app/Info.plist")" == "$number" ]]
test -s "$app/main.jsbundle"
test -z "$(find "$app" \( -name '*.p8' -o -name '*.p12' -o -name 'coding-catalog.json' \) -print -quit)"
shasum -a 256 "$ipa"
auth=(--api-key "$APP_STORE_CONNECT_API_KEY_ID" --api-issuer "$APP_STORE_CONNECT_API_ISSUER_ID"
      --p8-file-path "$APP_STORE_CONNECT_API_PRIVATE_KEY_PATH")
xcrun altool --validate-app "$ipa" "${auth[@]}"
xcrun altool --upload-package "$ipa" "${auth[@]}" --wait
