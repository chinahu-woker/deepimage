#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
remote_url=${DEEP_REMOTE_URL:-https://distance.aikna.cn}
flutter_bin=${FLUTTER_BIN:-"$PWD/.cache/toolchain/flutter/bin/flutter"}
if [ ! -x "$flutter_bin" ]; then flutter_bin=flutter; fi
export PATH="$(dirname "$flutter_bin"):$PATH"
case "$remote_url" in https://*|http://127.0.0.1:*) ;; *) printf '%s\n' 'DEEP_REMOTE_URL requires HTTPS (loopback HTTP is allowed for local testing).' >&2; exit 1;; esac
if [ ! -f upstream/dsh-go/app/android/key.properties ]; then
  printf '%s\n' 'Configure an independent signing key first; local test key: node scripts/init-dev-signing.mjs' >&2
  exit 1
fi
cd upstream/dsh-go/app
"$flutter_bin" pub get
python3 tool/l10n_merge.py
cd ..
# Use the fork's build-minute versionCode so an update installs over the
# previous phone build without clearing its account, pairing, or conversations.
tooling/build-apk.sh --release --flavor arm64 -- --dart-define=DEEP_REMOTE_ONLY=true "--dart-define=DEEP_REMOTE_URL=$remote_url"
