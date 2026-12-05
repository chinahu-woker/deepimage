'use strict'
const fs = require('node:fs/promises')
const { constants } = require('node:fs')
const { parse } = require('yaml')
const path = require('node:path')
const os = require('node:os')
const { execFile } = require('node:child_process')
const run = require('node:util').promisify(execFile)
const runtime = require('../src/desktop-runtime.cjs')
const browser = require('../src/cache-account-browser.cjs')
const updater = require('../src/update-runtime.cjs')

const windows = process.platform === 'win32'
const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const tar = windows ? path.join(process.env.SystemRoot, 'System32/tar.exe') : '/usr/bin/tar'
const unpack = (archive, directory, ...args) => run(tar, ['-xf', archive, '-C', directory, ...args], { windowsHide: true })
// Use the host's own package store so existing profiles keep their original
// lockfile, registry packages and updater semantics. Only add missing entries.
async function seedPluginStore(cache, profile) {
  const pnpm = path.join(process.resourcesPath, 'runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs')
  const { stdout } = await run(process.execPath, [pnpm, 'store', 'path', '--silent'], {
    cwd: profile, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true,
  })
  const store = stdout.trim()
  if (!path.isAbsolute(store) || path.basename(store) !== 'v11') throw new Error('当前 Harness 包管理器与安装包不匹配，请先更新官方 DeepSeek Harness 桌面版。')
  const source = path.join(cache, 'store/v11')
  for (const prefix of await fs.readdir(path.join(source, 'files'))) {
    if (!/^[0-9a-f]{2}$/.test(prefix)) throw new Error('插件依赖缓存目录无效。')
    const dest = path.join(store, 'files', prefix)
    await fs.mkdir(dest, { recursive: true })
    for (const name of await fs.readdir(path.join(source, 'files', prefix))) {
      if (!/^[a-f0-9]{126}(?:-exec)?$/.test(name)) throw new Error('插件依赖缓存文件无效。')
      const target = path.join(dest, name)
      try { await fs.access(target); continue } catch (error) { if (error.code !== 'ENOENT') throw error }
      const temporary = path.join(dest, '.deepoperation-' + randomUUID())
      try {
        await fs.copyFile(path.join(source, 'files', prefix, name), temporary)
        await fs.rename(temporary, target)
      } finally { await fs.rm(temporary, { force: true }) }
    }
  }
  const db = new DatabaseSync(path.join(store, 'index.db'))
  try {
    db.exec('PRAGMA busy_timeout=10000')
    db.prepare('ATTACH DATABASE ? AS bundled').run(path.join(source, 'index.db'))
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS package_index (key TEXT PRIMARY KEY, data BLOB NOT NULL) WITHOUT ROWID;
      INSERT OR IGNORE INTO package_index (key,data) SELECT key,data FROM bundled.package_index;
      COMMIT;`)
  } finally { db.close() }
}
// Older profiles can contain other plugins from their own registries. Preserve
// their policy records and allow pnpm to validate the existing lock offline.
async function includeProfileMetadata(profile, staged) {
  let lock
  try { lock = parse(await fs.readFile(path.join(profile, 'pnpm-lock.yaml'), 'utf8')) } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  const pnpm = path.join(process.resourcesPath, 'runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs')
  const { stdout } = await run(process.execPath, [pnpm, 'config', 'get', 'cache-dir'], {
    cwd: profile, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true,
  })
  const configured = stdout.trim()
  let source = path.join(os.homedir(), 'Library/Caches/pnpm')
  if (windows) source = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'pnpm-cache') : path.join(os.homedir(), '.pnpm-cache')
  if (process.env.XDG_CACHE_HOME) source = path.join(process.env.XDG_CACHE_HOME, 'pnpm')
  if (configured && configured !== 'undefined') source = path.resolve(profile, configured)
  const records = new Set(Object.keys(lock?.packages || {}).flatMap(key => {
    const match = /^((?:@[a-z0-9._-]+\/)?[a-z0-9._-]+)@/i.exec(key)
    return match ? [match[1] + '.jsonl'] : []
  }))
  for (const name of ['lockfile-verified.jsonl', 'v12/metadata', 'v12/metadata-full', 'v12/metadata-full-filtered']) {
    const from = path.join(source, name)
    try { await fs.access(from) } catch (error) { if (error.code === 'ENOENT') continue; throw error }
    await fs.cp(from, path.join(staged, name), { recursive: true, force: false, mode: constants.COPYFILE_FICLONE,
      filter: file => file === from || !file.endsWith('.jsonl') || records.has(path.relative(from, file).split(path.sep).slice(1).join('/')) })
  }
}

async function main() {
  if (!process.resourcesPath) throw new Error('请使用 Harness 自带的运行环境安装。')
  const archive = path.resolve(process.argv[2])
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  const profile = path.join(home, 'profiles', 'desktop')
  const canvas = path.join(__dirname, 'canvas.tgz')
  const browserArchive = path.join(__dirname, windows ? 'windows-x64.zip' : 'macos-arm64.dmg')
  const hashes = JSON.parse(await fs.readFile(path.join(__dirname, 'offline-deps.json'), 'utf8'))
  if (hashes.platform !== process.platform + '-' + process.arch) throw new Error('请选择与当前系统架构匹配的安装器。')
  for (const name of ['plugin-deps.tgz']) {
    if (await runtime.digest(path.join(__dirname, name)).catch(() => '') !== hashes[name] || !/^[0-9a-f]{64}$/.test(hashes[name])) {
      throw new Error('离线安装组件缺失或损坏：' + name + '。请重新完整解压安装包。')
    }
  }
  await Promise.all([fs.access(canvas), fs.access(browserArchive)])
  const cache = await fs.mkdtemp(path.join(os.tmpdir(), 'deepoperation-offline-'))
  try {
    await runtime.prepare(canvas, true, undefined, cache)
    await browser.prepare(profile, browserArchive)
    const cli = path.join(process.resourcesPath, 'app.asar/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js')
    await updater.install({ archive, name: 'desktop', home, cliArgs: ['--expose-internals', cli] }, {
      async prepareLocalPackage() {
        const plugin = path.join(cache, 'plugin-deps')
        await fs.mkdir(plugin)
        await unpack(path.join(__dirname, 'plugin-deps.tgz'), plugin)
        await seedPluginStore(plugin, profile)
        await includeProfileMetadata(profile, path.join(plugin, 'cache'))
        return ['--offline', '--config.cacheDir=' + path.join(plugin, 'cache'), '--registry=https://registry.npmjs.org/', archive]
      },
    })
  } finally { await fs.rm(cache, { recursive: true, force: true }) }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
