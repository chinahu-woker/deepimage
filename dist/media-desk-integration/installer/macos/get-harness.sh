#!/bin/sh
# Install the vendor-signed desktop host for the current user.
set -eu
destination="$HOME/Applications/DeepSeek Harness.app"
[ -x "$destination/Contents/Resources/runtime/cli/bin/dsh" ] && exit 0
[ "$(uname -m)" = arm64 ] || { echo '需要 Apple 芯片的 Mac。' >&2; exit 1; }
mkdir -p "$HOME/Applications"
stage=$(mktemp -d "$HOME/Applications/.deepoperation-setup.XXXXXX")
mount="$stage/mount"
mounted=0
cleanup() {
  if [ "$mounted" = 1 ]; then /usr/bin/hdiutil detach "$mount" >/dev/null || return; fi
  rm -rf "$stage"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
/usr/bin/curl --disable --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --retry 2 --connect-timeout 20 --max-time 900 \
    'https://download.deepseek.com/desktop/dsh-latest-macos-arm64.dmg' -o "$stage/harness.dmg"
mkdir "$mount"
/usr/bin/hdiutil attach -readonly -nobrowse -mountpoint "$mount" "$stage/harness.dmg" >/dev/null
mounted=1
app="$stage/DeepSeek Harness.app"
/usr/bin/ditto "$mount/DeepSeek Harness.app" "$app"
/usr/bin/codesign --verify --deep --strict -R='anchor apple generic and identifier "com.deepseek.dsh" and certificate leaf[subject.OU] = "NAN929V4UM"' "$app"
[ -x "$app/Contents/Resources/runtime/cli/bin/dsh" ]
# A populated application bundle cannot be replaced by POSIX rename.
if [ -e "$destination" ]; then
  [ -x "$destination/Contents/Resources/runtime/cli/bin/dsh" ] || { echo '用户应用目录中已存在同名文件，请选择已安装的 Harness。' >&2; exit 1; }
else
  # ditto has already finished on the destination volume before publishing the bundle.
  /usr/bin/perl -e 'use strict; use warnings; my ($src,$dst)=@ARGV; if (!rename($src,$dst)) { die "$!\n" unless -x "$dst/Contents/Resources/runtime/cli/bin/dsh"; }' "$app" "$destination"
fi
