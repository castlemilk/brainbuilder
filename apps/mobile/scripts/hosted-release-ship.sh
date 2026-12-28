#!/bin/bash
# Signs the archive that was built without a key, checks it, and sends it to TestFlight.
# The key's in one folder that only this user can read. It goes as soon as this ends, however it ends.
set -euo pipefail
set +x
: "${RUNNER_TEMP:?}" "${UNSIGNED:?}" "${UNSIGNED_SHA256:?}"
stop() { echo "::error::$1"; exit 1; }
for name in APP_STORE_CONNECT_API_KEY_ID APP_STORE_CONNECT_API_ISSUER_ID APP_STORE_CONNECT_API_PRIVATE_KEY; do
  [[ -n "${!name:-}" ]] || stop "The testflight environment has no secret called $name."
done
umask 077
key_id=$(printf '%s' "$APP_STORE_CONNECT_API_KEY_ID" | tr -d '[:space:]')
issuer=$(printf '%s' "$APP_STORE_CONNECT_API_ISSUER_ID" | tr -d '[:space:]')
signing=$(mktemp -d "$RUNNER_TEMP/signing.XXXXXX")
trap 'rm -rf "$signing"' EXIT
trap 'exit 1' INT TERM HUP
key="$signing/key.p8"
printf '%s\n' "$APP_STORE_CONNECT_API_PRIVATE_KEY" | tr -d '\r' > "$key"
grep . "$key" > "$signing/lines" || true
# Nothing started from here gets them from the environment.
unset APP_STORE_CONNECT_API_KEY_ID APP_STORE_CONNECT_API_ISSUER_ID APP_STORE_CONNECT_API_PRIVATE_KEY
[[ "$key_id" =~ ^[A-Z0-9]{8,14}$ ]] || stop "APP_STORE_CONNECT_API_KEY_ID doesn't look like a key ID."
[[ "$issuer" =~ ^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$ ]] || stop "APP_STORE_CONNECT_API_ISSUER_ID doesn't look like an issuer ID."
openssl pkey -in "$key" -noout > /dev/null 2>&1 || stop "APP_STORE_CONNECT_API_PRIVATE_KEY isn't the whole text of the key file."

# Apple's tools may repeat what they were given. GitHub hides a secret it recognises, and this hides it before that.
upper=$(printf '%s' "$issuer" | tr '[:lower:]' '[:upper:]') lower=$(printf '%s' "$issuer" | tr '[:upper:]' '[:lower:]')
hidden() { sed -E -e "s/$key_id/[key]/g" -e "s/$issuer|$upper|$lower/[issuer]/g" -e 's/eyJ[A-Za-z0-9_.-]+/[token]/g' -e 's/(Bearer|Authorization:?) +[^ ]+/\1 [token]/g' -e '/PRIVATE KEY/d' | { grep -vF -f "$signing/lines" || true; }; }

cd "$(dirname "$0")/.."
version=$(plutil -extract expo.version raw -o - app.json)
number=$(plutil -extract expo.ios.buildNumber raw -o - app.json)
[[ "$version ($number)" == "1.0 (5)" ]] || stop "This is only for 1.0 (5), and the app is $version ($number)."
team=$(sed -n 's/^team_id("\(.*\)")$/\1/p' fastlane/Appfile)
[[ -n "$team" ]] || stop "There's no team in fastlane/Appfile."
[[ "$(shasum -a 256 "$UNSIGNED" | cut -d' ' -f1)" == "$UNSIGNED_SHA256" ]] || stop "The archive isn't the one that was built."
out="$RUNNER_TEMP/ship"; mkdir -p "$out"
tar -C "$out" -xzf "$UNSIGNED"

cat > "$out/options.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>export</string>
  <key>signingStyle</key><string>automatic</string>
  <key>teamID</key><string>$team</string>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>stripSwiftSymbols</key><true/>
</dict></plist>
PLIST
# Apple keeps the certificate and signs with it, so there's none to bring here and none left behind.
xcodebuild -exportArchive -archivePath "$out/Brainbuilder.xcarchive" -exportOptionsPlist "$out/options.plist" -exportPath "$out/export" \
  -allowProvisioningUpdates -authenticationKeyPath "$key" -authenticationKeyID "$key_id" -authenticationKeyIssuerID "$issuer" > "$signing/sign.log" 2>&1 \
  || { grep -iE "error|permission|forbidden|agreement|no profiles" "$signing/sign.log" | hidden | sort -u | head -30 || true; stop "Signing failed. Nothing was sent. “Cloud signing permission error” means the key isn't an Admin key."; }

ipa="$out/export/Brainbuilder.ipa"
ditto -x -k "$ipa" "$out/check"
app="$out/check/Payload/Brainbuilder.app"
codesign --verify --deep --strict "$app" || stop "The signature doesn't hold."
signed=$(codesign -dvv "$app" 2>&1)
grep -q '^Authority=Apple Distribution' <<< "$signed" || stop "It isn't signed for the App Store."
grep -qx "TeamIdentifier=$team" <<< "$signed" || stop "It's signed by another team."
rights=$(codesign -d --entitlements - --xml "$app" 2>/dev/null | plutil -convert json -o - -) || stop "Its entitlements can't be read."
grep -q '"get-task-allow":true' <<< "$rights" && stop "It's signed for a debugger."
[[ "$(plutil -extract CFBundleIdentifier raw -o - "$app/Info.plist")" == com.brainbuilder.app ]] || stop "The bundle identifier is wrong."
[[ "$(plutil -extract CFBundleShortVersionString raw -o - "$app/Info.plist")" == "$version" ]] || stop "The version is wrong."
[[ "$(plutil -extract CFBundleVersion raw -o - "$app/Info.plist")" == "$number" ]] || stop "The build number is wrong."
test -s "$app/main.jsbundle" || stop "The app has no code in it."
[[ -z "$(find "$app" \( -name '*.p8' -o -name '*.p12' -o -name 'coding-catalog.json' \) -print -quit)" ]] || stop "There's a file in the app that shouldn't be."
grep -rqiF -e "$issuer" -e "$key_id" "$app" && stop "The app has part of the key in it."
echo "Signed and checked: $(shasum -a 256 "$ipa" | cut -d' ' -f1)"

# `altool` has been known to say “error” and still finish as if all was well, so its words are read too.
apple() {
  local log="$signing/apple.log" ended=0
  xcrun altool "$@" --api-key "$key_id" --api-issuer "$issuer" --p8-file-path "$key" > "$log" 2>&1 || ended=$?
  hidden < "$log" | tail -40
  (( ended == 0 )) && ! grep -qE '(^|[^A-Za-z])(ERROR|Error)(:| ITMS)' "$log"
}
apple --validate-app "$ipa" || stop "Apple didn't accept it. Nothing was sent."
apple --upload-package "$ipa" --wait || stop "The upload didn't finish cleanly. Look in App Store Connect for build $number before starting again, because it may have arrived."
echo "Brainbuilder $version ($number) is with TestFlight, from ${GITHUB_SHA:-this commit}."
