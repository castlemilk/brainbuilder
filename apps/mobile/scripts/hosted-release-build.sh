#!/bin/bash
# Builds the app with no signing, on a Mac that GitHub hosts. It's never given a key.
set -euo pipefail
: "${RUNNER_TEMP:?}" "${GITHUB_SHA:?}" "${GITHUB_OUTPUT:?}"
stop() { echo "::error::$1"; exit 1; }
cd "$(dirname "$0")/../../.."
[[ "$(node -p 'process.versions.node')" == "$(cat .nvmrc)" ]] || stop "Node isn't the version in .nvmrc."
[[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]] || stop "This isn't the commit that was started."
export CI=1 EXPO_NO_TELEMETRY=1 COCOAPODS_DISABLE_STATS=true LANG=en_US.UTF-8
echo "Commit $GITHUB_SHA on $(sw_vers -productVersion), $(xcodebuild -version | tr '\n' ' ')"
npm ci --ignore-scripts --no-audit --fund=false
cd apps/mobile
version=$(node -p 'require("./app.json").expo.version')
number=$(node -p 'require("./app.json").expo.ios.buildNumber')
[[ "$version ($number)" == "1.0 (5)" ]] || stop "This is only for 1.0 (5), and the app is $version ($number)."

# The locked checksums of these two pods depend on the folder the code is in, so an exact install can't pass here.
# Anything else that changes isn't what was tested.
pods=$(sed -n 's/^COCOAPODS: //p' ios/Podfile.lock)
gem install cocoapods -v "$pods" --no-document
(cd ios && pod "_${pods}_" install)
changed=$(git diff -U0 -- ios/Podfile.lock | grep -E '^[+-][^+-]' | grep -vE '^[+-]  (ExpoModulesCore|hermes-engine): [0-9a-f]{40}$' || true)
[[ -z "$changed" ]] || { echo "$changed"; stop "More of the pod lock changed than the two checksums that depend on the folder."; }

out="$RUNNER_TEMP/release"; mkdir -p "$out"
archive="$out/Brainbuilder.xcarchive"
xcodebuild archive -workspace ios/Brainbuilder.xcworkspace -scheme Brainbuilder -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$archive" -derivedDataPath "$out/DerivedData" \
  CODE_SIGNING_ALLOWED=NO COMPILER_INDEX_STORE_ENABLE=NO > "$out/build.log" 2>&1 \
  || { grep -nE "error:|fatal|FAILED" "$out/build.log" | head -40 || true; tail -40 "$out/build.log"; stop "The build failed."; }
app="$archive/Products/Applications/Brainbuilder.app"
[[ "$(plutil -extract CFBundleIdentifier raw -o - "$app/Info.plist")" == com.brainbuilder.app ]] || stop "The bundle identifier is wrong."
[[ "$(plutil -extract CFBundleVersion raw -o - "$app/Info.plist")" == "$number" ]] || stop "The build number is wrong."
test -s "$app/main.jsbundle" || stop "The app has no code in it."
tar -C "$out" -czf "$out/unsigned.tar.gz" Brainbuilder.xcarchive
sum=$(shasum -a 256 "$out/unsigned.tar.gz" | cut -d' ' -f1)
echo "sha256=$sum" >> "$GITHUB_OUTPUT"
echo "Unsigned archive: $sum, $(du -h "$out/unsigned.tar.gz" | cut -f1)"
