// Shared by the desktop installers and by users upgrading an older installed plugin.
const { execFile } = require('node:child_process')
const { createHash } = require('node:crypto')
const { constants, createReadStream, existsSync } = require('node:fs')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { promisify, stripVTControlCharacters } = require('node:util')
const { withRuntimeLock } = require('./runtime-lock.cjs')
const run = promisify(execFile)
const windows = process.platform === 'win32'
const suffix = windows ? '.exe' : ''
const metadata = path.join(__dirname, 'desktop-runtime.json')
const supported = ['darwin-arm64', 'win32-x64'].includes(process.platform + '-' + process.arch)
const systemTool = name => windows ? path.join(process.env.SystemRoot, 'System32', name + '.exe') : '/usr/bin/' + name
const npm = 'https://registry.npmjs.org/'
const bunArchives = {
  'win32-x64': ['@oven/bun-windows-x64-baseline/-/bun-windows-x64-baseline-1.4.3.tgz', 'f8d394e4cf3e941c69d6e4c8d3210333e68714b6a48e60224a5701a8efa9e2ac'],
  'darwin-arm64': ['@oven/bun-darwin-aarch64/-/bun-darwin-aarch64-1.4.3.tgz', 'efac3433b75cbbe8478bd0a339f2bf196d2cc1bc8dd348118c689391b412bf79'],
}
const mediaArchives = { 'win32-x64': [
  ['https://github.com/GyanD/codexffmpeg/releases/download/9.1/ffmpeg-9.1-essentials_build.zip', 'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd', ['ffmpeg', 'ffprobe']],
], 'darwin-arm64': [
  ['https://www.osxexperts.net/ffmpeg91arm.zip', '2d645bb619ba294ae7a4f7a01aa251d549610bfdcd82c7ec03fc963afcb59d5a', ['ffmpeg']],
  ['https://www.osxexperts.net/ffprobe91arm.zip', '32e8c86f5373dacdfddb30724342b11ef07dfdbfaa2f8062912e8d719f979c7e', ['ffprobe']],
] }
const platform = process.platform + '-' + process.arch
const bunAsset = bunArchives[platform]
const mediaAssets = mediaArchives[platform]
const monid = ['@monid-ai/cli/-/cli-0.1.9.tgz', '5e891f7e0fc88c61ce085ed431c8594285866865159de7cd488b96e5fcd4c8d5']
const runOptions = { windowsHide: true, timeout: 600000, maxBuffer: 8 * 1024 * 1024 }

function assets(target = platform) {
  if (!bunArchives[target]) throw new Error('运行组件平台无效。')
  const [bun, checksum] = bunArchives[target]
  return [[npm + bun, checksum], [npm + monid[0], monid[1]], ...mediaArchives[target]].map(([url, sha256]) =>
    ({ url, sha256, name: path.basename(new URL(url).pathname) }))
}

function archiveCache() {
  return path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'deepoperation-runtime', 'archives')
}

async function downloadAsset(asset, target) {
  const mirror = 'https://deepoperation.aikna.cn/plugin-runtime/assets/' + asset.name
  for (const url of [mirror, asset.url]) {
    try {
      await downloadTo(url, target)
      if (await digest(target) !== asset.sha256) throw new Error('运行组件校验失败：' + asset.name)
      return
    } catch (error) { if (url === asset.url) throw error }
  }
}

async function cacheAssets(source, target = platform) {
  const directory = archiveCache()
  await fs.mkdir(directory, { recursive: true, mode: 0o700 })
  for (const asset of assets(target)) {
    const cached = path.join(directory, asset.sha256 + '-' + asset.name)
    if (await digest(cached).catch(() => '') === asset.sha256) continue
    const file = path.join(source, asset.name)
    if (await digest(file).catch(() => '') !== asset.sha256) throw new Error('安装包的运行组件缺失或校验失败：' + asset.name)
    const temporary = cached + '.' + process.pid + '.tmp'
    try {
      await fs.copyFile(file, temporary)
      if (await digest(temporary) !== asset.sha256) throw new Error('运行组件复制后校验失败。')
      await fs.rename(temporary, cached)
    } finally { await fs.rm(temporary, { force: true }) }
  }
}

async function stageAssets(destination, target) {
  await fs.mkdir(destination, { recursive: true })
  for (const asset of assets(target)) {
    const file = path.join(destination, asset.name)
    if (await digest(file).catch(() => '') === asset.sha256) continue
    const source = process.env.DEEPOPERATION_RUNTIME_ASSET_DIR
    if (source) await fs.copyFile(path.join(source, asset.name), file)
    else await downloadAsset(asset, file)
    if (await digest(file) !== asset.sha256) throw new Error('构建时运行组件校验失败：' + asset.name)
  }
}

async function digest(file) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(file)) hash.update(chunk)
  return hash.digest('hex')
}

async function downloadTo(url, target) {
  await run(systemTool('curl'), ['--disable', '--fail', '--silent', '--show-error', '--location', '--proto', '=https', '--proto-redir', '=https',
    '--http1.1', '--connect-timeout', '20', '--max-time', '300', '--retry', '2', '--output', target, url], { ...runOptions, timeout: 960000 })
}

async function extract(url, expected, dir, members, included) {
  const temp = await fs.mkdtemp(path.join(dir, '.asset-'))
  try {
    let archive = included || path.join(temp, 'archive')
    if (!included) {
      const asset = assets().find(asset => asset.url === url)
      const cached = asset && path.join(archiveCache(), expected + '-' + asset.name)
      if (cached && await digest(cached).catch(() => '') === expected) archive = cached
      else if (asset) await downloadAsset(asset, archive)
      else await downloadTo(url, archive)
    }
    if (await digest(archive) !== expected) throw new Error('下载的运行组件校验失败：' + new URL(url).hostname)
    await run(systemTool('tar'), ['-xf', archive, '-C', dir, ...members], runOptions)
  } finally { await fs.rm(temp, { recursive: true, force: true }) }
}

function toolsAt(root) {
  const bin = path.join(root, 'bin')
  return { root, bin, bun: path.join(bin, 'bun' + suffix), canvas: path.join(root, 'canvas'),
    transcribe: path.join(bin, 'transcribe'), monid: path.join(root, 'monid/dist/index.js') }
}

async function checkCanvas(tools) {
  const server = path.join(tools.canvas, 'apps/server')
  const manifest = JSON.parse(await fs.readFile(path.join(server, 'package.json'), 'utf8'))
  const files = ['build/web/index.html', 'build/tools/canvas.tool.js', 'apps/server/src/app.ts',
    ...['textNode', 'videoNode', 'videoGenerationNode', 'imageGenerationNode'].map(n => 'build/nodes/' + n + '.umd.js'),
    ...Object.keys(manifest.dependencies).map(name => 'apps/server/node_modules/' + name + '/package.json')]
  await Promise.all(files.map(file => fs.access(path.join(tools.canvas, file))))
  if (!windows) await fs.access(tools.transcribe, constants.X_OK)
}

const binaryChecks = {
  bun: [['--version'], /^1\.4\.3\s*$/],
  ffmpeg: [['-version'], /^ffmpeg version (?:n)?9\.1(?:[ .-]|$)/m],
  ffprobe: [['-version'], /^ffprobe version (?:n)?9\.1(?:[ .-]|$)/m],
}

async function checkTool(tools, name) {
  if (name === 'monid') {
    const { stdout } = await run(process.execPath, [tools.monid, '--version'], {
      ...runOptions, timeout: 15000, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    })
    if (!/\b0\.1\.9\b/.test(stripVTControlCharacters(stdout))) throw new Error('Monid 版本检查失败。')
    return
  }
  const [args, version] = binaryChecks[name]
  const { stdout } = await run(path.join(tools.bin, name + suffix), args, { ...runOptions, timeout: 15000 })
  if (!version.test(stdout)) throw new Error(name + ' 版本检查失败。')
}

// Publish replacement binaries only after downloading and validating their archive.
async function repairTools(tools, names) {
  const staging = await fs.mkdtemp(path.join(tools.root, '.tools-'))
  try {
    await fs.mkdir(tools.bin, { recursive: true })
    if (names.has('bun')) {
      await extract(npm + bunAsset[0], bunAsset[1], staging, ['package/bin/bun' + suffix])
      await fs.rename(path.join(staging, 'package/bin/bun' + suffix), tools.bun)
    }
    if (names.has('monid')) {
      await extract(npm + monid[0], monid[1], staging, ['package/dist/index.js', 'package/package.json'])
      await fs.mkdir(path.dirname(tools.monid), { recursive: true })
      for (const file of ['package.json', 'dist/index.js']) {
        await fs.rename(path.join(staging, 'package', file), path.join(tools.root, 'monid', file))
      }
    }
    for (const [url, sha, binaries] of mediaAssets) {
      const missing = binaries.filter(name => names.has(name))
      if (!missing.length) continue
      const prefix = windows ? 'ffmpeg-9.1-essentials_build/bin/' : ''
      await extract(url, sha, staging, missing.map(n => prefix + n + suffix))
      for (const name of missing) await fs.rename(path.join(staging, prefix + name + suffix), path.join(tools.bin, name + suffix))
    }
    await Promise.all([...names].map(name => checkTool(tools, name)))
  } finally { await fs.rm(staging, { recursive: true, force: true }) }
}

const toolNames = [...Object.keys(binaryChecks), 'monid']
async function provision(included, onRepair) {
  if (!supported) throw new Error('桌面运行组件支持 macOS Apple Silicon 和 Windows x64。')
  const includedAssets = included && path.join(path.dirname(included), 'runtime-assets')
  if (includedAssets && existsSync(includedAssets)) await cacheAssets(includedAssets)
  const spec = JSON.parse(await fs.readFile(metadata, 'utf8'))
  if (!/^[a-f0-9]{64}$/.test(spec.sha256) || spec.canvas !== 'canvas-' + spec.sha256 + '.tgz') throw new Error('画布运行包清单无效。')
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  // Keep generations in place: Windows workspace junctions refer to their original absolute path.
  const key = createHash('sha256').update(JSON.stringify([spec, bunAsset, mediaAssets, monid])).digest('hex').slice(0, 20)
  const base = path.join(home, 'deepoperation-runtime', key)
  const active = path.join(base, 'active')
  await fs.mkdir(base, { recursive: true, mode: 0o700 })
  return withRuntimeLock(base, async () => {
    let name
    try { name = (await fs.readFile(active, 'utf8')).trim() } catch (error) { if (error.code !== 'ENOENT') throw error }
    if (/^r-[a-zA-Z0-9]{6}$/.test(name || '')) {
      const existing = toolsAt(path.join(base, name))
      const usable = await Promise.all([fs.access(path.join(existing.root, 'ready')), checkCanvas(existing)]).then(() => true, () => false)
      if (usable) {
        const checks = await Promise.allSettled(toolNames.map(tool => checkTool(existing, tool)))
        const missing = new Set(toolNames.filter((_, i) => checks[i].status === 'rejected'))
        if (missing.size) {
          onRepair?.([...missing].join('、'))
          await repairTools(existing, missing)
        }
        return existing
      }
    }
    onRepair?.('画布和桌面工具')
    return installGeneration(base, active, spec, included)
  })
}

async function installGeneration(base, active, spec, included) {
  const root = await fs.mkdtemp(path.join(base, 'r-'))
  const tools = toolsAt(root)
  const pointer = path.join(base, path.basename(root) + '.active')
  try {
    await extract('https://deepoperation.aikna.cn/plugin-runtime/' + spec.canvas, spec.sha256, root, [], included)
    await repairTools(tools, new Set(toolNames))
    // No global package manager, shell profile, admin privileges or install scripts required.
    await run(tools.bun, ['install', '--filter', '@toonflow/server', '--frozen-lockfile', '--production', '--ignore-scripts'], {
      ...runOptions, cwd: tools.canvas, env: { ...process.env, BUN_CONFIG_REGISTRY: 'https://registry.npmjs.org' },
    })
    await checkCanvas(tools)
    await fs.writeFile(path.join(root, 'ready'), '1\n')
    await fs.writeFile(pointer, path.basename(root), { flag: 'wx', mode: 0o600 })
    await fs.rename(pointer, active)
    return tools
  } catch (error) {
    await fs.rm(root, { recursive: true, force: true }).catch(() => {})
    throw error
  } finally { await fs.rm(pointer, { force: true }).catch(() => {}) }
}
let preparing
let prepared
function prepare(included, verify = false, onRepair) {
  if (preparing) return preparing
  if (prepared && !verify) return Promise.resolve(prepared)
  prepared = undefined
  preparing = provision(included, onRepair).then(tools => (prepared = tools)).finally(() => { preparing = undefined })
  return preparing
}
module.exports = { prepare, downloadTo, digest, assets, stageAssets, packaged: supported && existsSync(metadata) }
if (require.main === module) {
  const operation = process.argv[2] === '--stage-assets'
    ? stageAssets(process.argv[3], process.argv[4])
    : prepare(process.argv[2], true).then(() => console.log('视频画布和媒体工具已就绪。'))
  operation.catch(error => { console.error(error.message); process.exitCode = 1 })
}
