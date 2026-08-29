#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${DEVELOPMENT_TEAM:-}" ]]; then
  printf 'Set DEVELOPMENT_TEAM to the Apple Developer Team ID.\n' >&2
  exit 1
fi

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
archive_path="${root_dir}/build/Brainbuilder.xcarchive"
export_path="${root_dir}/build/ios-export"

rm -rf "$archive_path" "$export_path"
mkdir -p "$export_path"

cd "$root_dir"
xcodebuild archive \
  -workspace ios/Brainbuilder.xcworkspace \
  -scheme Brainbuilder \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$archive_path" \
  -allowProvisioningUpdates \
  DEVELOPMENT_TEAM="$DEVELOPMENT_TEAM" \
  CODE_SIGN_STYLE=Automatic

xcodebuild -exportArchive \
  -archivePath "$archive_path" \
  -exportOptionsPlist ios/ExportOptions.plist \
  -exportPath "$export_path" \
  -allowProvisioningUpdates

printf 'IPA exported to %s\n' "$export_path"
