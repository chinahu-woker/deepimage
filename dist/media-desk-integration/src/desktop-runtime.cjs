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
const mediaArchives = { 'win32-x64': [
  ['https://github.com/GyanD/codexffmpeg/releases/download/9.1/ffmpeg-9.1-essentials_build.zip', 'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd', ['ffmpeg', 'ffprobe']],
], 'darwin-arm64': [
  ['https://www.osxexperts.net/ffmpeg91arm.zip', '2d645bb619ba294ae7a4f7a01aa251d549610bfdcd82c7ec03fc963afcb59d5a', ['ffmpeg']],
  ['https://www.osxexperts.net/ffprobe91arm.zip', '32e8c86f5373dacdfddb30724342b11ef07dfdbfaa2f8062912e8d719f979c7e', ['ffprobe']],
] }
const platform = process.platform + '-' + process.arch
const mediaAssets = mediaArchives[platform]
const monid = ['@monid-ai/cli/-/cli-0.1.9.tgz', '5e891f7e0fc88c61ce085ed431c8594285866865159de7cd488b96e5fcd4c8d5']
const runOptions = { windowsHide: true, timeout: 600000, maxBuffer: 8 * 1024 * 1024 }

function assets(target = platform) {
  if (!mediaArchives[target]) throw new Error('运行组件平台无效。')
  return [[npm + monid[0], monid[1]], ...mediaArchives[target]].map(([url, sha256]) =>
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
  return { root, bin,
    canvasAssets: path.join(root, 'ui/studio-canvas'), freeCutAssets: path.join(root, 'ui/freeCut'),
    transcribe: path.join(bin, 'transcribe'), monid: path.join(root, 'monid/dist/index.js') }
}

async function checkCanvas(tools, spec) {
  if (!windows) await fs.access(tools.transcribe, constants.X_OK)
  if (spec?.ui) await Promise.all([
    fs.access(path.join(tools.canvasAssets, 'canvas.js')),
    fs.access(path.join(tools.canvasAssets, 'nodes')),
    fs.access(path.join(tools.freeCutAssets, 'index.html')),
  ])
}

const binaryChecks = {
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
async function repairTools(tools, names, assetDirectory) {
  const local = url => assetDirectory && path.join(assetDirectory, path.basename(new URL(url).pathname))
  const staging = await fs.mkdtemp(path.join(tools.root, '.tools-'))
  try {
    await fs.mkdir(tools.bin, { recursive: true })
    if (names.has('monid')) {
      await extract(npm + monid[0], monid[1], staging, ['package/dist/index.js', 'package/package.json'], local(npm + monid[0]))
      await fs.mkdir(path.dirname(tools.monid), { recursive: true })
      for (const file of ['package.json', 'dist/index.js']) {
        await fs.rename(path.join(staging, 'package', file), path.join(tools.root, 'monid', file))
      }
    }
    for (const [url, sha, binaries] of mediaAssets) {
      const missing = binaries.filter(name => names.has(name))
      if (!missing.length) continue
      const prefix = windows ? 'ffmpeg-9.1-essentials_build/bin/' : ''
      await extract(url, sha, staging, missing.map(n => prefix + n + suffix), local(url))
      for (const name of missing) await fs.rename(path.join(staging, prefix + name + suffix), path.join(tools.bin, name + suffix))
    }
    await Promise.all([...names].map(name => checkTool(tools, name)))
  } finally { await fs.rm(staging, { recursive: true, force: true }) }
}

const toolNames = [...Object.keys(binaryChecks), 'monid']
async function provision(included, onRepair, offlineCache) {
  if (!supported) throw new Error('桌面运行组件支持 macOS Apple Silicon 和 Windows x64。')
  const includedAssets = included && path.join(path.dirname(included), 'runtime-assets')
  if (offlineCache && !included) throw new Error('离线安装缺少本地画布包。')
  if (includedAssets && (offlineCache || existsSync(includedAssets))) await cacheAssets(includedAssets)
  const spec = JSON.parse(await fs.readFile(metadata, 'utf8'))
  if (!/^[a-f0-9]{64}$/.test(spec.sha256) || spec.canvas !== 'canvas-' + spec.sha256 + '.tgz') throw new Error('画布运行包清单无效。')
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  // Keep generations in place: Windows workspace junctions refer to their original absolute path.
  const key = createHash('sha256').update(JSON.stringify([spec, mediaAssets, monid])).digest('hex').slice(0, 20)
  const base = path.join(home, 'deepoperation-runtime', key)
  const active = path.join(base, 'active')
  await fs.mkdir(base, { recursive: true, mode: 0o700 })
  return withRuntimeLock(base, async () => {
    let name
    try { name = (await fs.readFile(active, 'utf8')).trim() } catch (error) { if (error.code !== 'ENOENT') throw error }
    if (/^r-[a-zA-Z0-9]{6}$/.test(name || '')) {
      const existing = toolsAt(path.join(base, name))
      const usable = await Promise.all([fs.access(path.join(existing.root, 'ready')), checkCanvas(existing, spec)]).then(() => true, () => false)
      if (usable) {
        const checks = await Promise.allSettled(toolNames.map(tool => checkTool(existing, tool)))
        const missing = new Set(toolNames.filter((_, i) => checks[i].status === 'rejected'))
        if (missing.size) {
          onRepair?.([...missing].join('、'))
          await repairTools(existing, missing, offlineCache && includedAssets)
        }
        return existing
      }
    }
    onRepair?.('画布和桌面工具')
    return installGeneration(base, active, spec, included, offlineCache)
  })
}

async function installGeneration(base, active, spec, included, offlineCache) {
  const root = await fs.mkdtemp(path.join(base, 'r-'))
  const tools = toolsAt(root)
  const pointer = path.join(base, path.basename(root) + '.active')
  try {
    await extract('https://deepoperation.aikna.cn/plugin-runtime/' + spec.canvas, spec.sha256, root, [], included)
    await repairTools(tools, new Set(toolNames), offlineCache && path.join(path.dirname(included), 'runtime-assets'))
    await checkCanvas(tools, spec)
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
function prepare(included, verify = false, onRepair, offlineCache) {
  if (preparing) return preparing
  if (prepared && !verify) return Promise.resolve(prepared)
  prepared = undefined
  preparing = provision(included, onRepair, offlineCache).then(tools => (prepared = tools)).finally(() => { preparing = undefined })
  return preparing
}
module.exports = { prepare, downloadTo, digest, assets, stageAssets, packaged: supported && existsSync(metadata) }
if (require.main === module) {
  const operation = process.argv[2] === '--stage-assets'
    ? stageAssets(process.argv[3], process.argv[4])
    : prepare(process.argv[2], true).then(() => console.log('视频画布和媒体工具已就绪。'))
  operation.catch(error => { console.error(error.message); process.exitCode = 1 })
}
