// Shared by the signed desktop plugin, its installers and the release builder.
const { randomUUID } = require('node:crypto')
const { constants } = require('node:fs')
const { access, copyFile, mkdir, mkdtemp, rename, rm, stat } = require('node:fs/promises')
const { homedir } = require('node:os')
const path = require('node:path')
const exec = require('node:util').promisify(require('node:child_process').execFile)
const { digest, downloadTo } = require('./desktop-runtime.cjs')
const { withRuntimeLock } = require('./runtime-lock.cjs')
const version = '148.0.7778.215'
const checksums = {
  'macos-arm64.dmg': 'b72f091e2e1a7583eed389c4b8e3534ed355e568af8c8bbf8fc30a25e23ca679',
  'windows-x64.zip': '5ae94143fa323167b7085242504e05dc8eeb6d96ca5feb80c887ade36f242b40',
}
const windows = process.platform === 'win32'
const asset = windows ? 'windows-x64.zip' : 'macos-arm64.dmg'

async function verifiedArchive(file, source) {
  const name = path.basename(file)
  const expected = checksums[name]
  if (!expected) throw new Error('不支持此浏览器安装包。')
  if (await digest(file).catch(() => '') === expected) return
  const temp = file + '.' + randomUUID() + '.tmp'
  try {
    if (source) await copyFile(source, temp)
    else await downloadTo('https://cdn.one-world.ai/browsers/' + version + '/' + name, temp)
    if (await digest(temp) !== expected) throw new Error('浏览器安装包 SHA-256 校验失败。')
    await rename(temp, file)
  } finally { await rm(temp, { force: true }) }
}

async function executable(dir) {
  const layouts = windows ? ['', 'browser', 'chrome-win', 'chrome-win64'] : ['Chromium.app/Contents']
  for (const layout of layouts) {
    const base = path.join(dir, layout)
    const binary = path.join(base, windows ? 'chrome.exe' : 'MacOS/Chromium')
    const framework = 'Frameworks/Chromium Framework.framework/'
    const resources = windows ? ['chrome.dll', 'resources.pak', 'icudtl.dat', version + '.manifest']
      : [framework + 'Chromium Framework', framework + 'Resources/resources.pak', framework + 'Resources/icudtl.dat']
    try {
      await access(binary, constants.X_OK)
      for (const file of [binary, ...resources.map(name => path.join(base, name))]) {
        const info = await stat(file)
        if (!info.isFile() || !info.size) throw new Error('浏览器文件缺失。')
      }
      if (!windows) {
        const { stdout } = await exec(binary, ['--version'], { timeout: 10000 })
        if (!stdout.includes(version)) continue
      }
      return binary
    } catch { /* Check the next supported layout. */ }
  }
}

async function unpack(archive, files, work) {
  await mkdir(files)
  if (windows) {
    await exec(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', archive, '-C', files, '--strip-components', '1', 'browser/'], { windowsHide: true, timeout: 180000 })
  } else {
    const mount = path.join(work, 'mount')
    await mkdir(mount)
    await exec('/usr/bin/hdiutil', ['attach', '-readonly', '-nobrowse', '-mountpoint', mount, archive])
    try { await exec('/usr/bin/ditto', [path.join(mount, 'Chromium.app'), path.join(files, 'Chromium.app')]) }
    finally { await exec('/usr/bin/hdiutil', ['detach', mount]) }
  }
  if (!await executable(files)) throw new Error('解压后的浏览器未通过自检。')
}

const pending = new Map()
function prepare(profile, source, onRepair) {
  if (!pending.has(profile)) pending.set(profile, provision(profile, source, onRepair).finally(() => pending.delete(profile)))
  return pending.get(profile)
}

async function provision(profile, source, onRepair) {
  const root = path.join(profile, 'xiaohongshu-mcp')
  const archive = path.join(root, 'offline', version, asset)
  const cache = path.join(root, 'runtime', ...(windows ? [] : ['Library', 'Caches']), 'xiaohongshu-mcp', 'browser', version)
  const dest = path.join(cache, 'runtime')
  await mkdir(cache, { recursive: true })
  return withRuntimeLock(cache, async () => {
    if (source && path.basename(source) !== asset) throw new Error('请选择匹配系统架构的安装器。')
    const ready = await executable(dest)
    if (ready && !source) return ready
    if (!ready) onRepair?.('Chromium')
    await mkdir(path.dirname(archive), { recursive: true })
    await verifiedArchive(archive, source)
    if (ready) return ready
    const work = await mkdtemp(path.join(cache, '.repair-'))
    const files = path.join(work, 'files')
    const previous = path.join(work, 'previous')
    try {
      await unpack(archive, files, work)
      const repaired = await executable(dest)
      if (repaired) return repaired
      let moved = false
      try { await rename(dest, previous); moved = true } catch (error) { if (error.code !== 'ENOENT') throw error }
      try { await rename(files, dest) } catch (error) {
        if (moved) await rename(previous, dest)
        throw error
      }
      return path.join(dest, windows ? 'chrome.exe' : 'Chromium.app/Contents/MacOS/Chromium')
    } finally { await rm(work, { recursive: true, force: true, maxRetries: 3 }) }
  })
}

async function cli(source, outputDir) {
  if (source === '--version') return console.log(version)
  if (outputDir) {
    await mkdir(outputDir, { recursive: true })
    await verifiedArchive(path.join(outputDir, path.basename(source)), source)
  } else {
    const home = process.env.DSH_HOME || path.join(homedir(), '.dsh')
    await prepare(path.join(home, 'profiles/desktop'), source)
  }
}

module.exports = { prepare }
if (require.main === module) cli(process.argv[2], process.argv[3]).catch(error => { console.error(error.message); process.exitCode = 1 })
