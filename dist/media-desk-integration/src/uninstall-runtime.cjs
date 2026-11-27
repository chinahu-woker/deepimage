const { lstat, readFile, readdir, rm, rmdir, realpath } = require('node:fs/promises')
const { execFile } = require('node:child_process')
const { createRequire } = require('node:module')
const { basename, dirname, join, relative, sep } = require('node:path')
const { setTimeout: delay } = require('node:timers/promises')
const { promisify } = require('node:util')

const bundleName = 'dsh-media-generation'
const legacyWorkspace = 'dsh-xiaohongshu-workspace'
const run = promisify(execFile)
const validPackage = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i
const archiveNames = {
  updates: /^deepimage-[a-f0-9]{64}\.tgz(?:\.\d+\.[a-f0-9]+\.tmp)?$/,
  installers: /^[a-f0-9]{64}\.tgz(?:\.tmp\.\d+)?$/,
  incompleteUpload: /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.part$/,
}

async function profileManifest(dir) {
  try {
    return JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return {}
    throw error
  }
}

function declares(manifest, name) {
  return ['dependencies', 'optionalDependencies', 'devDependencies'].some(key => Object.hasOwn(manifest[key] || {}, name))
    || manifest.dsh?.profile?.bundles?.includes(name)
}

function dependencyNames(manifest, keys) {
  return new Set(keys.flatMap(key => Object.keys(manifest[key] || {})).filter(name => validPackage.test(name)))
}

async function installedTree(profile, roots) {
  const modules = join(profile, 'node_modules')
  const seen = new Map()
  const visit = async (from, name) => {
    const paths = createRequire(join(from, 'package.json')).resolve.paths(name + '/package.json') || []
    for (const search of paths) {
      if (search !== modules && !search.startsWith(modules + sep)) continue
      let location
      try { location = await realpath(join(search, name)) } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'ENOTDIR') continue
        throw error
      }
      if (!location.startsWith(modules + sep)) return
      if (seen.has(location)) return
      const manifest = await profileManifest(location)
      seen.set(location, manifest.name || name)
      for (const dependency of dependencyNames(manifest, ['dependencies', 'optionalDependencies', 'peerDependencies'])) await visit(location, dependency)
      return
    }
  }
  for (const name of roots) await visit(profile, name)
  return seen
}

async function captureInstalledDependencies(profileDir) {
  const profile = await realpath(profileDir)
  return [...await installedTree(profile, [bundleName])]
}

async function assertSingleImporter(profile) {
  let lockfile
  try { lockfile = await readFile(join(profile, 'pnpm-lock.yaml'), 'utf8') } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  const lines = lockfile.split(/\r?\n/)
  const start = lines.indexOf('importers:')
  if (start < 0) return
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break
    const match = /^ {2}(\S.*?):(?:\s|$)/.exec(line)
    if (match && !['.', '"."', "'.'"].includes(match[1])) throw new Error('依赖目录包含其他工作区，无法安全清理。')
  }
}

async function cleanInstalledDependencies(profile, manifest, before, remove) {
  if (!before.length) return
  const modules = join(profile, 'node_modules')
  if (!await checkedDirectory(modules)) return
  await assertSingleImporter(profile)
  const remaining = await installedTree(profile, dependencyNames(manifest, ['dependencies', 'optionalDependencies', 'devDependencies', 'peerDependencies']))
  for (const [location, name] of before) {
    if (remaining.has(location) || !validPackage.test(name)) continue
    const parts = relative(modules, location).split(sep)
    const nameParts = name.split('/')
    if (parts.some(part => !part || part === '..' || part === '.')) continue
    if (parts.length === nameParts.length && parts.join('/') === name) {
      await ownedDirectory(modules, parts, remove)
    } else if (parts.length === nameParts.length + 3 && parts[0] === '.pnpm' && parts[2] === 'node_modules' && parts.slice(3).join('/') === name) {
      const slot = join(modules, '.pnpm', parts[1])
      const used = [...remaining.keys()].some(path => path.startsWith(slot + sep))
      if (!used) await ownedDirectory(modules, parts.slice(0, 2), remove)
    }
  }
}

async function checkedDirectory(path) {
  let info
  try { info = await lstat(path) } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('清理路径已被替换或指向其他目录。')
  return true
}

async function ownedDirectory(root, parts, remove) {
  let canonicalRoot
  try { canonicalRoot = await realpath(root) } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  let target = canonicalRoot
  for (const part of parts) {
    target = join(target, part)
    if (!await checkedDirectory(target)) return
  }
  if (await realpath(target) !== target) throw new Error('清理目录包含重定向。')
  await remove(target)
}

async function deleteArchives(directory, pattern) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isFile() && pattern.test(entry.name)) await rm(join(directory, entry.name), { force: true })
  }
  try { await rmdir(directory) } catch (error) {
    if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error
  }
}

async function otherInstallations(home, current) {
  const profiles = join(home, 'profiles')
  if (!await checkedDirectory(profiles)) return false
  for (const entry of await readdir(profiles, { withFileTypes: true })) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
    const dir = join(profiles, entry.name)
    if (dir !== current && declares(await profileManifest(dir), bundleName)) return true
  }
  return false
}

async function cleanupUninstalled({ profileDir, home, legacyInstallerBase, installedDependencies = [] }) {
  const profile = await realpath(profileDir)
  const base = await realpath(home)
  if (dirname(profile) !== join(base, 'profiles')) throw new Error('当前安装不是 Harness 管理的本地配置。')
  const manifest = await profileManifest(profile)
  if (declares(manifest, bundleName)) throw new Error('插件尚未卸载，未删除运行文件。')
  const failures = []
  const attempt = async (label, work) => {
    try { await work() } catch { failures.push(label) }
  }
  const rmTree = directory => rm(directory, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 })
  await attempt('插件安装依赖', () => cleanInstalledDependencies(profile, manifest, installedDependencies, rmTree))
  await attempt('更新通知记录', () => ownedDirectory(profile, ['deepoperation-update-notices'], rmTree))
  if (!declares(manifest, legacyWorkspace)) {
    for (const name of ['runtime', 'tmp']) {
      await attempt('小红书 ' + name, () => ownedDirectory(profile, ['xiaohongshu-mcp', name], rmTree))
    }
    await attempt('抖音临时文件', () => ownedDirectory(profile, ['douyin-sessions', 'tmp'], rmTree))
    await attempt('抖音未完成的上传', () => ownedDirectory(profile, ['douyin-sessions', 'uploads'], directory => deleteArchives(directory, archiveNames.incompleteUpload)))
  }
  await attempt('安装与更新缓存', async () => {
    if (await otherInstallations(base, profile)) return
    await ownedDirectory(base, ['deepoperation-runtime'], rmTree)
    await ownedDirectory(base, ['deepimage-updates'], directory => deleteArchives(directory, archiveNames.updates))
    await ownedDirectory(base, ['deepoperation-installers'], directory => deleteArchives(directory, archiveNames.installers))
    if (legacyInstallerBase) {
      for (const name of ['deepOperation', 'deepImage']) {
        await ownedDirectory(legacyInstallerBase, [name, 'installer-packages'], directory => deleteArchives(directory, archiveNames.installers))
      }
    }
  })
  return failures
}

async function waitForExit(pids) {
  const end = Date.now() + 24 * 60 * 60_000
  const live = new Set(pids)
  while (live.size && Date.now() < end) {
    for (const pid of live) {
      try { process.kill(pid, 0) } catch (error) {
        if (error.code !== 'ESRCH') throw error
        live.delete(pid)
      }
    }
    if (live.size) await delay(500)
  }
  if (live.size) throw new Error('等待 Harness 退出超时。')
}

async function afterClose(plan) {
  if (!Array.isArray(plan.pids) || !plan.pids.length || !plan.pids.every(pid => Number.isSafeInteger(pid) && pid > 1)
    || !/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(plan.name) || basename(plan.profileDir) !== plan.name
    || dirname(plan.profileDir) !== join(plan.home, 'profiles')) throw new Error('卸载配置无效。')
  await waitForExit(plan.pids)
  if (declares(await profileManifest(plan.profileDir), bundleName)) {
    plan.installedDependencies = await captureInstalledDependencies(plan.profileDir)
    await run(process.execPath, [...plan.cliArgs, 'plugin', '--profile', plan.name, 'remove', bundleName], {
      cwd: plan.profileDir, env: { ...process.env, DSH_HOME: plan.home }, timeout: 180_000, maxBuffer: 2 * 1024 * 1024, windowsHide: true,
    })
  }
  const failures = await cleanupUninstalled(plan)
  if (failures.length) throw new Error('未能清理：' + failures.join('、'))
}

module.exports = { bundleName, captureInstalledDependencies, cleanupUninstalled }
if (require.main === module) {
  afterClose(JSON.parse(process.argv[2])).then(
    async () => {
      const directory = dirname(__filename)
      if (basename(__filename) !== 'cleanup.cjs' || !basename(directory).startsWith('deepoperation-uninstall-')) return
      await rm(__filename, { force: true })
      await rm(join(directory, 'uninstall.log'), { force: true })
      await rmdir(directory)
    },
    error => { process.stderr.write((error.code ? '卸载命令未完成。' : error.message) + '\n'); process.exitCode = 1 },
  )
}
