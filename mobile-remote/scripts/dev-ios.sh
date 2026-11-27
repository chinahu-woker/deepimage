#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
remote_url=${DEEP_REMOTE_URL:-https://distance.aikna.cn}
flutter_bin=${FLUTTER_BIN:-"$PWD/.cache/toolchain/flutter/bin/flutter"}
if [ ! -x "$flutter_bin" ]; then flutter_bin=flutter; fi
export PATH="$(dirname "$flutter_bin"):$PATH"
case "$remote_url" in https://*|http://127.0.0.1:*) ;; *) printf '%s\n' 'DEEP_REMOTE_URL requires HTTPS (loopback HTTP is allowed for local testing).' >&2; exit 1;; esac
simulator_id=${1:-${IOS_SIMULATOR_ID:-}}
if [ -z "$simulator_id" ]; then
  simulator_id=$(xcrun simctl list devices booted -j | python3 -c 'import json,sys; devices=[d["udid"] for group in json.load(sys.stdin)["devices"].values() for d in group if d["state"]=="Booted"]; print(devices[0] if len(devices)==1 else "")')
fi
if [ -z "$simulator_id" ]; then
  printf '%s\n' 'Start one iOS simulator, or pass its UDID as the first argument.' >&2
  exit 1
fi
xcrun simctl bootstatus "$simulator_id" -b
cd upstream/dsh-go/app
"$flutter_bin" pub get
python3 tool/l10n_merge.py
"$flutter_bin" build ios --simulator --debug --no-pub \
  --dart-define=DEEP_REMOTE_ONLY=true \
  "--dart-define=DEEP_REMOTE_URL=$remote_url" \
  --dart-define=DSH_APP_VERSION=0.1.5-ios-dev
# Install in place and attach without uninstalling existing simulator data.
xcrun simctl install "$simulator_id" build/ios/iphonesimulator/Runner.app
xcrun simctl launch "$simulator_id" app.deepoperation.mobile
exec "$flutter_bin" attach -d "$simulator_id" --app-id app.deepoperation.mobile \
  --dart-define=DEEP_REMOTE_ONLY=true \
  "--dart-define=DEEP_REMOTE_URL=$remote_url" \
  --dart-define=DSH_APP_VERSION=0.1.5-ios-dev
