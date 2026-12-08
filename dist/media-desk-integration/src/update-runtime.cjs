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
const { writeUpdateState } = require('./update-state.cjs')
const desktopRestart = require('./update-restart.cjs')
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

async function harnessInstallFailure(plan, error) {
  // execFile's message may contain only the launcher command. The pnpm error
  // is often in stdout, and rollback also restores the plugin manager's log directory.
  if (typeof error.stdout !== 'string' && typeof error.stderr !== 'string') return error
  const output = [error.stdout, error.stderr].filter(Boolean).map(stream => stream.slice(-64 * 1024)).join('\n')
  const code = output.match(/\bERR_PNPM_[A-Z0-9_]+\b/)?.[0]
  let message = 'Harness 安装插件失败。'
  if (code === 'ERR_PNPM_IGNORED_BUILDS') {
    message = 'Harness 拦截了依赖构建脚本（' + code + '）。请使用官网下载的离线安装器覆盖安装。'
  } else if (code) {
    message = 'Harness 安装插件失败（' + code + '）。'
  } else if (error.code === 'ENOSPC') {
    message = '磁盘空间不足，无法安装插件。'
  } else if (error.killed && error.signal === 'SIGTERM') {
    message = 'Harness 安装插件超时。'
  }
  if (plan.logPath && output) {
    const diagnostics = path.join(path.dirname(plan.logPath), 'pnpm-output.log')
    const written = await fs.writeFile(diagnostics, output, { flag: 'wx', mode: 0o600 }).then(() => true, () => false)
    if (written) message += '\n依赖安装日志：' + diagnostics
  }
  return new Error(message, { cause: error })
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
  try { return await installTransaction(plan, options) }
  catch (error) {
    await writeUpdateState(plan, 'failed', error.message || '更新未完成，请使用最新安装器重试。').catch(() => {})
    throw error
  }
}

async function installTransaction(plan, options) {
  const home = path.resolve(plan.home)
  const profile = path.join(home, 'profiles', plan.name)
  if (!/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(plan.name)) throw new Error('更新配置名称无效。')
  const transactions = path.join(home, 'deepoperation-updates', plan.name)
  await fs.mkdir(transactions, { recursive: true, mode: 0o700 })
  return withRuntimeLock(transactions, async () => {
    await writeUpdateState(plan, 'verifying', '正在校验更新包…')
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
    plan.version = verified.version
    if (!await present(path.join(profile, 'package.json'))) throw new Error('请先完成 Harness 首次启动。')
    const backup = await fs.mkdtemp(path.join(transactions, 'backup-'))
    const journal = path.join(backup, 'journal.json')
    const saved = []
    await writeUpdateState(plan, 'backing-up', '正在备份更新前的安装，失败时将自动恢复。')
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
      await writeUpdateState(plan, 'installing', '正在安装更新，请勿启动 Harness。')
      console.log('正在安装 deepOperation ' + verified.version + '…')
      const addArgs = options.prepareLocalPackage ? await options.prepareLocalPackage(profile, verified) : [plan.archive]
      // Releases carry prebuilt native dependencies. Keep installation aligned
      // with the offline build and do not execute dependency lifecycle scripts.
      const result = await (options.run || run)(process.execPath, [...plan.cliArgs, 'plugin', '--profile', plan.name, 'add', '--ignore-scripts', ...addArgs], {
        cwd: profile, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_HOME: home },
        windowsHide: true, timeout: 300000, maxBuffer: 4 * 1024 * 1024,
      }).catch(async error => { throw await harnessInstallFailure(plan, error) })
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
        const error = new Error('更新失败，自动恢复未完成。安装备份保存在 ' + backup + '。请运行最新安装器重试。', { cause: failure })
        error.recoveryFailed = true
        throw error
      }
      await atomicJson(journal, { state: 'restored', files: saved })
      throw new Error('更新未完成，已恢复更新前的插件安装。\n' + (error.message || ''), { cause: error })
    } finally {
      const state = JSON.parse(await fs.readFile(journal, 'utf8'))
      if (state.state !== 'installing') await remove(backup).catch(() => {})
    }
    console.log('已安装并校验 deepOperation ' + verified.version + '。')
    await writeUpdateState(plan, 'succeeded', '已更新到 ' + verified.version + '，安装文件校验通过。')
    return { version: verified.version }
  })
}

async function afterExit(plan, options = {}) {
  try { return await updateAfterExit(plan, options) }
  catch (error) {
    await writeUpdateState(plan, 'failed', error.message || '自动更新未完成，当前安装已保留。').catch(() => {})
    throw error
  }
}

async function updateAfterExit(plan, options) {
  if (!Array.isArray(plan.pids) || !plan.pids.length || !plan.pids.every(pid => Number.isSafeInteger(pid) && pid > 1)) throw new Error('更新等待进程无效。')
  if (plan.pids.includes(process.pid)) throw new Error('更新助手不能退出自身。')
  const profile = path.join(path.resolve(plan.home), 'profiles', plan.name)
  if (plan.restart) {
    desktopRestart.validateRestart(plan)
    // An invalid archive must never close the user's application.
    if (plan.installed) await verifyInstalled(profile, plan.version)
    else await verifyReleaseArchive(await fs.readFile(plan.archive), { expectedVersion: plan.version })
  }
  const clock = options.now || Date.now, wait = options.delay || delay
  const alive = options.isAlive || (pid => { try { process.kill(pid, 0); return true } catch (error) { if (error.code !== 'ESRCH') throw error; return false } })
  await writeUpdateState(plan, 'waiting-exit', plan.restart ? '已获授权，正在安全退出 Harness，更新完成后将自动重新打开。' : '更新包已就绪，请从系统托盘完全退出 Harness；关闭窗口不会退出后台进程。')
  if (plan.restart) {
    // Let the originating authorization RPC acknowledge before its Host shuts down.
    await wait(750)
    try { await (options.requestQuit || desktopRestart.requestQuit)(plan, options) }
    catch (error) {
      // A native API can report an error after the desktop has already exited.
      // In that case finish waiting for its Host rather than strand the app closed.
      if (plan.pids.every(alive)) throw error
    }
  }
  const end = clock() + (options.waitTimeoutMs ?? (plan.restart ? 60000 : 24 * 60 * 60 * 1000))
  let waiting = [...plan.pids]
  while (waiting.length) {
    waiting = waiting.filter(alive)
    if (clock() > end) throw new Error('应用尚未安全退出，更新已取消，现有版本未改动。')
    if (waiting.length) await wait(500)
  }
  let result
  try {
    if (plan.installed) { await verifyInstalled(profile, plan.version); result = { version: plan.version } }
    else result = await install(plan, options)
  } catch (error) {
    if (plan.restart && !error.recoveryFailed) {
      try {
        await (options.relaunch || desktopRestart.relaunch)(plan, options)
        error.reopened = true
      } catch (failure) {
        console.error('重新打开 Harness 失败：' + failure.message)
        error.message += '\n请手动重新打开 Harness。'
      }
    }
    throw error
  }
  if (plan.restart) {
    await writeUpdateState(plan, 'relaunching', '更新已校验，正在自动重新打开 Harness。')
    try { await (options.relaunch || desktopRestart.relaunch)(plan, options) }
    catch (error) {
      console.error('重新打开 Harness 失败：' + error.message)
      await writeUpdateState(plan, 'succeeded', '已更新到 ' + result.version + '。自动打开失败，请手动打开 Harness。')
      return result
    }
    await writeUpdateState(plan, 'succeeded', '已更新到 ' + result.version + ' 并自动重新打开 Harness。')
    return { ...result, restarted: true }
  }
  return result
}

exports.install = install
exports.verifyInstalled = verifyInstalled
exports.afterExit = afterExit
if (require.main === module) {
  let plan
  const execute = async () => {
    if (process.argv[2] === '--plan') {
      plan = JSON.parse(await fs.readFile(process.argv[3], 'utf8'))
      return afterExit(plan)
    }
    const archive = path.resolve(process.argv[2])
    const resources = process.resourcesPath
    if (!resources) throw new Error('请使用 Harness 自带的运行环境安装。')
    return install({
      archive, name: 'desktop', home: process.env.DSH_HOME || path.join(os.homedir(), '.dsh'),
      cliArgs: ['--expose-internals', path.join(resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')],
    })
  }
  const notify = async message => {
    if (process.platform !== 'win32' || !plan) return
    // The old plugin may have been restored after failure, so it cannot be relied on to show a result.
    const encoded = Buffer.from('Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show(' + "'" + message.replace(/'/g, "''") + "', 'deepOperation 更新结果')", 'utf16le').toString('base64')
    await run(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], { windowsHide: true, timeout: 120000 }).catch(() => {})
  }
  execute().then(async result => { if (plan && !result.restarted) await notify('deepOperation ' + result.version + ' 更新成功，可以重新打开 Harness。') }).catch(async error => {
    if (plan) await writeUpdateState(plan, 'failed', error.message).catch(() => {})
    console.error(error.message)
    if (!error.reopened) await notify(error.message + (plan?.logPath ? '\n更新日志：' + plan.logPath : ''))
    process.exitCode = 1
  })
}
