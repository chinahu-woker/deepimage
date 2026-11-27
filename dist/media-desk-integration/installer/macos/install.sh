#!/bin/sh
set -eu
app=$1
cli="$app/Contents/Resources/runtime/cli/bin/dsh"
node="$app/Contents/MacOS/DeepSeek Harness"
[ -x "$cli" ] && [ -x "$node" ] || { echo '无法找到官方 DeepSeek Harness 的运行环境。' >&2; exit 1; }
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
package="$script_dir/deepoperation-plugin.tgz"
[ -f "$package" ] || { echo '安装包不完整：缺少插件文件。' >&2; exit 1; }
expected=$(cat "$script_dir/plugin.sha256")
hash=$(/usr/bin/shasum -a 256 "$package" | /usr/bin/awk '{print $1}')
[ "$expected" = "$hash" ] || { echo '插件包校验失败，请重新下载安装器。' >&2; exit 1; }
ELECTRON_RUN_AS_NODE=1 "$node" "$script_dir/verify-package.cjs" "$package"
# Refuse to overwrite an independently installed workspace without migration.
ELECTRON_RUN_AS_NODE=1 "$node" -e 'const fs=require("fs"),path=require("path");const f=path.join(process.env.DSH_HOME||path.join(process.env.HOME,".dsh"),"profiles/desktop/package.json");if(fs.existsSync(f)){const p=JSON.parse(fs.readFileSync(f,"utf8"));if((p.dependencies||{})["dsh-xiaohongshu-workspace"]){console.error("检测到独立创作工作台。请先备份配置并按安装说明迁移，避免重复加载或丢失草稿。");process.exit(1)}}'
store="${DSH_HOME:-"${HOME}/.dsh"}/deepoperation-installers"
mkdir -p "$store"
permanent="$store/$hash.tgz"
if [ ! -f "$permanent" ]; then
  tmp="$permanent.tmp.$$"
  trap 'rm -f "$tmp"' EXIT HUP INT TERM
  cp "$package" "$tmp"
  mv "$tmp" "$permanent"
else
  cmp -s "$package" "$permanent" || { echo '已保存的插件包校验失败。' >&2; exit 1; }
fi
set -- "$script_dir/desktop-runtime.cjs"
if [ -f "$script_dir/canvas.tgz" ]; then set -- "$@" "$script_dir/canvas.tgz"; fi
ELECTRON_RUN_AS_NODE=1 "$node" "$@"
set -- "$script_dir/cache-account-browser.cjs"
if [ -f "$script_dir/macos-arm64.dmg" ]; then set -- "$@" "$script_dir/macos-arm64.dmg"; fi
ELECTRON_RUN_AS_NODE=1 "$node" "$@"
ELECTRON_RUN_AS_NODE=1 "$node" "$script_dir/update-runtime.cjs" "$permanent"
