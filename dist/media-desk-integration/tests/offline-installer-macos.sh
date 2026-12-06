#!/bin/sh
# Smoke-test the distributable from a blank Harness profile and package store.
set -eu
zip=$1
plugin=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd -P)
work=$(mktemp -d "${TMPDIR:-/tmp}/deepoperation-cold-install.XXXXXX")
cleanup() {
  result=$?
  if [ "$result" != 0 ]; then
    find "$work" -name pnpm.log -type f -exec tail -80 {} \; >&2
  fi
  rm -rf "$work"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
/usr/bin/ditto -x -k "$zip" "$work"
app="$work/安装 deepOperation.app"
/usr/bin/codesign --verify --deep --strict "$app"
resources="$app/Contents/Resources"
host=${DEEPOPERATION_BUILD_HARNESS_APP:-"/Applications/DeepSeek Harness.app"}
test ! -e "$resources/dsh-macos-arm64.dmg"
/usr/bin/codesign --verify --deep --strict -R='anchor apple generic and identifier "com.deepseek.dsh" and certificate leaf[subject.OU] = "NAN929V4UM"' "$host"
node="$host/Contents/MacOS/DeepSeek Harness"
export DSH_HOME="$work/dsh" BUN_INSTALL_CACHE_DIR="$work/user-bun" XDG_CACHE_HOME="$work/user-cache"
export ELECTRON_RUN_AS_NODE=1
offline() { /usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' "$@"; }
# Use the same initializer and bundle list as the official desktop first run.
offline "$node" --expose-internals - "$work" <<'JS'
const fs = require('node:fs'), path = require('node:path')
const { pathToFileURL } = require('node:url')
const boot = path.join(process.resourcesPath, 'app.asar/dsh/node_modules/@deepseek-ai/dsh-app-boot/lib/index.js')
import(pathToFileURL(boot)).then(({ initProfile }) => {
  const profile = path.join(process.env.DSH_HOME, 'profiles/desktop')
  initProfile(profile, ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'])
  fs.appendFileSync(path.join(profile, 'pnpm-workspace.yaml'), '\nstoreDir: ' + JSON.stringify(path.join(process.argv[2], 'pnpm')) + '\n')
}).catch(e => { console.error(e); process.exitCode = 1 })
JS
offline /bin/sh "$resources/install.sh" "$host"
offline /bin/sh "$resources/install.sh" "$host"
offline "$node" - <<'JS'
const path = require('node:path'), assert = require('node:assert/strict')
const profile = path.join(process.env.DSH_HOME, 'profiles/desktop')
const cfg = require(path.join(profile, 'package.json'))
const pkg = require(path.join(profile, 'node_modules/dsh-media-generation/package.json'))
assert.match(cfg.dependencies[pkg.name], /^file:/)
assert.ok(cfg.dsh.profile.bundles.includes(pkg.name))
for (const name of Object.keys(pkg.dependencies)) {
  try { require.resolve(name, { paths: [profile] }) }
  catch (error) {
    // CLI-only packages may export a subpath without exporting their root.
    if (error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error
    require.resolve(name + '/package.json', { paths: [profile] })
  }
}
if (pkg.dependencies['pdfjs-dist']) {
  const canvas = require(path.join(profile, 'node_modules/@napi-rs/canvas'))
  assert.equal(canvas.createCanvas(8, 8).width, 8)
}
console.log('断网安装通过，签名插件及本机依赖已就绪。')
const { pathToFileURL } = require('node:url')
const assets = path.join(profile, 'node_modules/dsh-media-generation/media-desk/src/studio/static-assets.js')
import(pathToFileURL(assets)).then(async ({ studioStaticRoot }) => {
  const fs = require('node:fs')
  const canvas = await studioStaticRoot('canvas'), freecut = await studioStaticRoot('freecut')
  assert.ok(fs.existsSync(path.join(canvas, 'canvas.js')))
  assert.ok(fs.existsSync(path.join(canvas, 'nodes')))
  assert.ok(fs.existsSync(path.join(freecut, 'index.html')))
  assert.ok(canvas.startsWith(path.join(process.env.DSH_HOME, 'deepoperation-runtime')))
  assert.ok(freecut.startsWith(path.join(process.env.DSH_HOME, 'deepoperation-runtime')))
  console.log('断网读取画布、节点与 FreeCut 资源通过。')
}).catch(error => { console.error(error); process.exitCode = 1 })
JS
offline "$node" --expose-internals "$plugin/scripts/smoke-installed.mjs" "$host/Contents/Resources/app.asar/dsh/package.json"
