#!/bin/sh
# Build the integrated plugin and both installers on macOS.
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd -P)
out_dir=${DEEPOPERATION_OUTPUT_DIR:-"$root/dist"}
mkdir -p "$out_dir"
out_dir=$(CDPATH= cd -- "$out_dir" && pwd -P)
for name in runtime deepOperation-plugin.tgz deepOperation-installer-macOS.zip deepOperation-installer-Windows.zip SHA256SUMS.txt; do
  [ ! -e "$out_dir/$name" ] || { echo "目标文件已存在：$out_dir/$name" >&2; exit 1; }
done
build_dir=$(mktemp -d "${TMPDIR:-/tmp}/deepoperation-installer.XXXXXX")
artifacts=$(mktemp -d "$out_dir/.deepoperation-build.XXXXXX")
build_host=${DEEPOPERATION_BUILD_HARNESS_APP:-"/Applications/DeepSeek Harness.app"}
cleanup() {
  rm -rf "$build_dir" "$artifacts"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
runtime_dir=${DEEPOPERATION_CANVAS_RUNTIME_DIR:-"$build_dir/environment"}
if [ ! -f "$runtime_dir/runtime.json" ]; then
  python3 "$root/scripts/build-canvas-runtime.py" "$runtime_dir"
fi
export DEEPOPERATION_CANVAS_RUNTIME_DIR="$runtime_dir"
version=$(node -p "require(process.argv[1]).version" "$root/package.json")
release_dir=${DEEPOPERATION_PROTECTED_RELEASE_DIR:-"$build_dir/protected"}
if [ ! -f "$release_dir/deepoperation-integrated-$version.tgz" ]; then
  (cd "$root" && node scripts/build-integrated-client.mjs && DEEPOPERATION_RELEASE_DIR="$release_dir" node scripts/build-protected-release.mjs)
fi
package="$release_dir/deepoperation-integrated-$version.tgz"
[ -f "$package" ] || { echo '构建出的插件包不存在，请检查版本号。' >&2; exit 1; }
node "$release_dir/verify-package.cjs" "$package"
cp "$package" "$artifacts/deepOperation-plugin.tgz"
mkdir "$artifacts/runtime"
canvas_name=$(node -p 'require(process.argv[1]).canvas' "$runtime_dir/runtime.json")
cp "$runtime_dir/runtime.json" "$runtime_dir/$canvas_name" "$artifacts/runtime/"
hash=$(/usr/bin/shasum -a 256 "$package" | /usr/bin/awk '{print $1}')
browser_cache="$root/src/cache-account-browser.cjs"
browser_version=$(node "$browser_cache" --version)
stage_browser() {
  asset=$1
  destination=$2
  if [ -n "${DEEPOPERATION_XHS_BROWSER_ARCHIVE_DIR:-}" ]; then
    source="$DEEPOPERATION_XHS_BROWSER_ARCHIVE_DIR/$asset"
  else
    source="$build_dir/$asset"
    base=${DEEPOPERATION_XHS_BROWSER_MIRROR:-https://cdn.one-world.ai/browsers}
    /usr/bin/curl --fail --location --retry 2 --proto '=https' --proto-redir '=https' --connect-timeout 15 --max-time 360 -o "$source" "${base%/}/$browser_version/$asset"
  fi
  node "$browser_cache" "$source" "$destination"
}
stage_environment() {
  destination=$1
  target=$2
  /usr/bin/tar -xOf "$package" package/src/desktop-runtime.json > "$destination/desktop-runtime.json"
  canvas=$(node -p 'require(process.argv[1]).canvas' "$destination/desktop-runtime.json")
  test "$(shasum -a 256 "$runtime_dir/$canvas" | cut -d ' ' -f 1)" = "$(node -p 'require(process.argv[1]).sha256' "$destination/desktop-runtime.json")"
  cp "$runtime_dir/$canvas" "$destination/canvas.tgz"
  cp "$package" "$destination/deepoperation-plugin.tgz"
  node "$root/src/desktop-runtime.cjs" --stage-assets "$destination/runtime-assets" "$target"
  node "$root/installer/stage-offline-deps.cjs" "$target" "$destination" "$build_dir/deps-$target" "" "$build_host"
  rm -rf "$build_dir/deps-$target"
  "$root/node_modules/.bin/esbuild" "$root/installer/offline-install.cjs" --bundle --platform=node --outfile="$destination/offline-install.cjs"
}

app="$build_dir/安装 deepOperation.app"
/usr/bin/osacompile -o "$app" "$root/installer/macos/installer.applescript"
cp "$root/installer/macos/install.sh" "$app/Contents/Resources/install.sh"
chmod 755 "$app/Contents/Resources/install.sh"
cp "$release_dir/verify-package.cjs" "$app/Contents/Resources/verify-package.cjs"
printf '%s\n' "$hash" > "$app/Contents/Resources/plugin.sha256"
stage_environment "$app/Contents/Resources" darwin-arm64
stage_browser macos-arm64.dmg "$app/Contents/Resources"
/usr/bin/codesign --force --deep --sign - "$app" >/dev/null
/usr/bin/ditto -c -k --sequesterRsrc --keepParent "$app" "$artifacts/deepOperation-installer-macOS.zip"
win_dir="$build_dir/windows/deepOperation Installer"
mkdir -p "$win_dir"
cp "$root/installer/windows/install.cmd" "$win_dir/Install deepOperation.cmd"
cp "$root/installer/windows/install.ps1" "$win_dir/install.ps1"
cp "$root/installer/windows/check-profile.ps1" "$win_dir/check-profile.ps1"
cp "$root/installer/windows/process.ps1" "$win_dir/process.ps1"
cp "$release_dir/verify-package.cjs" "$win_dir/verify-package.cjs"
printf '%s\n' "$hash" > "$win_dir/plugin.sha256"
stage_environment "$win_dir" win32-x64
stage_browser windows-x64.zip "$win_dir"
(cd "$build_dir/windows" && COPYFILE_DISABLE=1 /usr/bin/zip -qr "$artifacts/deepOperation-installer-Windows.zip" "deepOperation Installer")
# The desktop host is a prerequisite, never a bundled vendor installer.
python3 - "$artifacts" <<'PY'
import pathlib, re, sys, zipfile
for file in pathlib.Path(sys.argv[1]).glob('deepOperation-installer-*.zip'):
    with zipfile.ZipFile(file) as archive:
        forbidden = [name for name in archive.namelist() if re.search(
            r'(^|/)(?:dsh-[^/]+\.(?:dmg|exe)|DeepSeek Harness\.app)(?:/|$)', name, re.I)]
        if forbidden:
            raise SystemExit(f'安装包不得包含 Harness 安装器：{file.name}: {forbidden[0]}')
PY
(cd "$artifacts" && /usr/bin/shasum -a 256 deepOperation-plugin.tgz deepOperation-installer-macOS.zip deepOperation-installer-Windows.zip > SHA256SUMS.txt)
# Expose only complete, verified builds so a failed download can be retried.
for file in deepOperation-plugin.tgz deepOperation-installer-macOS.zip deepOperation-installer-Windows.zip SHA256SUMS.txt; do
  ln "$artifacts/$file" "$out_dir/$file"
done
mv "$artifacts/runtime" "$out_dir/runtime"
printf '已生成插件包和安装器：%s\n' "$out_dir"
