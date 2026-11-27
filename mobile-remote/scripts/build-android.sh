#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
remote_url=${DEEP_REMOTE_URL:-https://distance.aikna.cn}
model_url=${DEEP_MODEL_URL:-}
flutter_bin=${FLUTTER_BIN:-"$PWD/.cache/toolchain/flutter/bin/flutter"}
if [ -x "$flutter_bin" ]; then
  flutter_dir=$(cd "$(dirname "$flutter_bin")" && pwd)
  export PATH="$flutter_dir:$PATH"
fi
case "$remote_url" in https://*|http://127.0.0.1:*) ;; *) printf '%s\n' 'DEEP_REMOTE_URL requires HTTPS (loopback HTTP is allowed for local testing).' >&2; exit 1;; esac
if [ ! -f upstream/dsh-go/app/android/key.properties ]; then
  printf '%s\n' 'Configure an independent signing key first; local test key: node scripts/init-dev-signing.mjs' >&2
  exit 1
fi
cd upstream/dsh-go
(
  cd app
  flutter pub get
  python3 tool/l10n_merge.py
)
set -- "$@" -- --no-pub --dart-define=DEEP_REMOTE_ONLY=true --dart-define=DEEP_STUDIO_LOCAL_RUNTIME=true \
  "--dart-define=DEEP_REMOTE_URL=$remote_url"
if [ -n "$model_url" ]; then
  case "$model_url" in
    https://*|http://127.0.0.1:*) ;;
    *) printf '%s\n' 'DEEP_MODEL_URL requires HTTPS (loopback HTTP is allowed for local testing).' >&2; exit 1 ;;
  esac
  set -- "$@" "--dart-define=DEEP_MODEL_URL=$model_url" --dart-define=DEEP_NEWAPI_DIRECT=true
fi
exec bash tooling/build-apk.sh --no-companion --no-star "$@"
