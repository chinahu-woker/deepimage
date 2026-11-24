'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const { promisify } = require('node:util')
const { execFile } = require('node:child_process')
const { createHash } = require('node:crypto')
const { setTimeout: delay } = require('node:timers/promises')
const { withRuntimeLock } = require('./runtime-lock.cjs')
const { verifyReleaseArchive, verifyEnvelope } = require('./release-verifier.cjs')
const run = promisify(execFile)
const packageName = 'dsh-media-generation'
const profileFiles = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'cordis.yml', 'cordis.patch.yml', '.npmrc']
const profileFolders = ['node_modules', '.plugin-manager']
const remove = directory => fs.rm(directory, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 })

async function present(file) {
  try { await fs.lstat(file); return true } catch (error) { if (error.code === 'ENOENT') return false; throw error }
}

async function atomicJson(file, value) {
  const temporary = file + '.tmp'
  await fs.writeFile(temporary, JSON.stringify(value), { mode: 0o600 })
  await fs.rename(temporary, file)
}

async function restore(profile, backup, saved) {
  for (const name of profileFolders) {
    await remove(path.join(profile, name))
    if (saved.includes(name)) await fs.cp(path.join(backup, name), path.join(profile, name), { recursive: true, verbatimSymlinks: true })
  }
  for (const name of profileFiles) {
    const file = path.join(profile, name)
    if (saved.includes(name)) {
      const temporary = file + '.deepoperation-restore'
      await fs.copyFile(path.join(backup, name), temporary)
      await fs.rename(temporary, file)
    } else await fs.rm(file, { force: true })
  }
}

async function verifyInstalled(profile, version) {
  const root = path.join(profile, 'node_modules', packageName)
  const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'))
  if (pkg.name !== packageName || pkg.version !== version) throw new Error('安装后的插件版本校验失败。')
  const envelope = JSON.parse(await fs.readFile(path.join(root, 'release.signature.json'), 'utf8'))
  const manifest = verifyEnvelope(envelope)
  if (manifest.version !== version) throw new Error('安装后的发布签名版本不匹配。')
  for (const file of manifest.files) {
    const bytes = await fs.readFile(path.join(root, file.path))
    if (bytes.length !== file.size || createHash('sha256').update(bytes).digest('hex') !== file.sha256) {
      throw new Error('安装后的插件文件校验失败：' + file.path)
    }
  }
}

async function install(plan, options = {}) {
  const home = path.resolve(plan.home)
  const profile = path.join(home, 'profiles', plan.name)
  if (!/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(plan.name)) throw new Error('更新配置名称无效。')
  const transactions = path.join(home, 'deepoperation-updates', plan.name)
  await fs.mkdir(transactions, { recursive: true, mode: 0o700 })
  return withRuntimeLock(transactions, async () => {
    for (const name of await fs.readdir(transactions)) {
      if (!/^backup-[a-zA-Z0-9]+$/.test(name)) continue
      const backup = path.join(transactions, name)
      const journal = path.join(backup, 'journal.json')
      if (!await present(journal)) continue
      const saved = JSON.parse(await fs.readFile(journal, 'utf8'))
      if (saved.state === 'installing') {
        await restore(profile, backup, saved.files)
        console.log('已恢复上次中断前的插件安装。')
      }
      await remove(backup)
    }
    const bytes = await fs.readFile(plan.archive)
    let previous
    try { previous = JSON.parse(await fs.readFile(path.join(profile, 'node_modules', packageName, 'package.json'), 'utf8')) }
    catch (error) { if (error.code !== 'ENOENT') throw error }
    const verified = await verifyReleaseArchive(bytes, {
      ...(plan.version ? { expectedVersion: plan.version } : {}),
      ...(previous?.deepImageEdition === 'integrated' ? { currentVersion: previous.version, minimumSequence: previous.deepOperationRelease?.sequence || 0 } : {}),
    })
    if (!await present(path.join(profile, 'package.json'))) throw new Error('请先完成 Harness 首次启动。')
    const backup = await fs.mkdtemp(path.join(transactions, 'backup-'))
    const journal = path.join(backup, 'journal.json')
    const saved = []
    console.log('正在备份插件安装状态…')
    try {
      for (const name of [...profileFiles, ...profileFolders]) {
        const source = path.join(profile, name)
        if (!await present(source)) continue
        await fs.cp(source, path.join(backup, name), { recursive: true, verbatimSymlinks: true })
        saved.push(name)
      }
    } catch (error) { await remove(backup); throw error }
    await atomicJson(journal, { state: 'installing', files: saved })
    try {
      console.log('正在安装 deepOperation ' + verified.version + '…')
      const result = await (options.run || run)(process.execPath, [...plan.cliArgs, 'plugin', '--profile', plan.name, 'add', plan.archive], {
        cwd: profile, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_HOME: home },
        windowsHide: true, timeout: 300000, maxBuffer: 4 * 1024 * 1024,
      })
      if (result?.stdout) process.stdout.write(result.stdout)
      await verifyInstalled(profile, verified.version)
      if (plan.enabled === false) {
        const file = path.join(profile, 'package.json')
        const config = JSON.parse(await fs.readFile(file, 'utf8'))
        const selected = config.dsh?.profile?.bundles
        if (Array.isArray(selected)) {
          config.dsh.profile.bundles = selected.filter(name => name !== packageName)
          await atomicJson(file, config)
        }
      }
      await atomicJson(journal, { state: 'installed', files: saved })
    } catch (error) {
      try { await restore(profile, backup, saved) }
      catch (failure) {
        throw new Error('更新失败，自动恢复未完成。安装备份保存在 ' + backup + '。请运行最新安装器重试。', { cause: failure })
      }
      await atomicJson(journal, { state: 'restored', files: saved })
      throw new Error('更新未完成，已恢复更新前的插件安装。' + (error.message || ''), { cause: error })
    } finally {
      const state = JSON.parse(await fs.readFile(journal, 'utf8'))
      if (state.state !== 'installing') await remove(backup).catch(() => {})
    }
    console.log('已安装并校验 deepOperation ' + verified.version + '。')
    return { version: verified.version }
  })
}

async function afterExit(plan) {
  if (!Array.isArray(plan.pids) || !plan.pids.length || !plan.pids.every(pid => Number.isSafeInteger(pid) && pid > 1)) throw new Error('更新等待进程无效。')
  const end = Date.now() + 24 * 60 * 60 * 1000
  let waiting = [...plan.pids]
  while (waiting.length) {
    waiting = waiting.filter(pid => { try { process.kill(pid, 0); return true } catch (error) { if (error.code !== 'ESRCH') throw error; return false } })
    if (Date.now() > end) throw new Error('等待 Harness 退出超时。')
    if (waiting.length) await delay(500)
  }
  return install(plan)
}

exports.install = install
exports.verifyInstalled = verifyInstalled
if (require.main === module) {
  const execute = async () => {
    if (process.argv[2] === '--plan') return afterExit(JSON.parse(await fs.readFile(process.argv[3], 'utf8')))
    const archive = path.resolve(process.argv[2])
    const resources = process.resourcesPath
    if (!resources) throw new Error('请使用 Harness 自带的运行环境安装。')
    return install({
      archive, name: 'desktop', home: process.env.DSH_HOME || path.join(os.homedir(), '.dsh'),
      cliArgs: ['--expose-internals', path.join(resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')],
    })
  }
  execute().catch(error => { console.error(error.message); process.exitCode = 1 })
}
