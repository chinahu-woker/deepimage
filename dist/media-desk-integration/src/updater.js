import { Service } from '@deepseek-ai/cordis'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { access, copyFile, mkdir, mkdtemp, open, readFile, rename, rm, writeFile } from 'node:fs/promises'
import releaseVerification from './release-verifier.cjs'
import uninstallRuntime from './uninstall-runtime.cjs'
import updateState from './update-state.cjs'
import { WEBSITE_ORIGIN, DOWNLOAD_ORIGIN } from './endpoints.js'

const integratedWebsiteOrigin = WEBSITE_ORIGIN
const integratedDownloadOrigin = DOWNLOAD_ORIGIN

const apiBase = 'https://api.github.com/repos/chinahu-woker/deepimage'
const allowedDownloadHosts = new Set(['api.github.com', 'github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com'])
const maxArchiveBytes = 40 * 1024 * 1024
const maxNotesLength = 16_000

export const updateCodec = { mode: 'strict', typeSymbol: 'deepimage#update-request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['action', 'version'].includes(key)) || !['status', 'progress', 'check', 'claimNotice', 'prepare', 'autoUpdate', 'approveUpdate', 'claimRestart', 'uninstall'].includes(value.action) || (['prepare', 'claimNotice', 'autoUpdate', 'approveUpdate', 'claimRestart'].includes(value.action) ? !stableVersion(value.version) : value.version !== undefined)) throw new Error('Invalid update request.')
  return value
} }) }
export const updateDescriptor = { id: 'deepimage/update-request', service: 'deepImageUpdate', namespace: 'deepImageUpdate', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: updateCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#update-response', create: () => ({ parse: value => value }) } }

function stableVersion(version) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version)
  if (!match) return null
  const parts = match.slice(1).map(Number)
  return parts.every(Number.isSafeInteger) ? parts : null
}
function compareVersions(a, b) {
  const x = stableVersion(a), y = stableVersion(b)
  if (!x || !y) throw new Error('当前版本格式无法检查更新。')
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1
  return 0
}
async function limitedBody(response, maxBytes, onProgress) {
  const length = Number(response.headers.get('content-length'))
  if (Number.isFinite(length) && length > maxBytes) throw new Error('更新文件超过大小限制。')
  if (!response.body) throw new Error('更新服务器返回空内容。')
  const chunks = []; let total = 0
  const reader = response.body.getReader()
  try {
    while (true) {
      let timer
      let part
      try {
        part = await Promise.race([reader.read(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('下载连接连续 30 秒未收到数据，请重试。')), 30000) })])
      } finally { clearTimeout(timer) }
      if (part.done) break
      const chunk = part.value
      total += chunk.byteLength
      if (total > maxBytes) throw new Error('更新文件超过大小限制。')
      chunks.push(chunk)
      onProgress?.(total)
    }
  } catch (error) { await reader.cancel().catch(() => {}); throw error }
  finally { reader.releaseLock() }
  return Buffer.concat(chunks)
}

function uninstallPlan(profile) {
  const home = resolve(profile.home)
  const profileDir = resolve(profile.dir)
  if (dirname(profileDir) !== join(home, 'profiles')) throw new Error('当前安装不是 Harness 管理的本地配置。')
  let legacyInstallerBase
  if (home === join(homedir(), '.dsh')) {
    const support = process.platform === 'darwin' ? join(homedir(), 'Library', 'Application Support') : process.platform === 'win32' ? process.env.LOCALAPPDATA : null
    if (support) legacyInstallerBase = support
  }
  return { name: profile.name, home, profileDir, legacyInstallerBase }
}

async function scheduleUninstall(profile, plan) {
  const electron = Boolean(process.versions.electron)
  const desktop = electron && profile.name === 'desktop'
  const cli = desktop
    ? join(process.resourcesPath, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')
    : join(dirname(profile.installAnchor), 'lib', 'bin.js')
  await access(cli)
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-uninstall-'))
  const script = join(directory, 'cleanup.cjs')
  const logPath = join(directory, 'uninstall.log')
  try {
    await copyFile(new URL('./uninstall-runtime.cjs', import.meta.url), script)
    const log = await open(logPath, 'wx', 0o600)
    try {
      const pids = desktop && process.ppid > 1 ? [process.pid, process.ppid] : [process.pid]
      const args = { ...plan, pids, cliArgs: desktop ? ['--expose-internals', cli] : [cli] }
      const child = spawn(process.execPath, [script, JSON.stringify(args)], {
        detached: true, stdio: ['ignore', log.fd, log.fd], windowsHide: true,
        env: { ...process.env, ...(electron ? { ELECTRON_RUN_AS_NODE: '1' } : {}) },
      })
      await new Promise((done, reject) => { child.once('spawn', done); child.once('error', reject) })
      child.unref()
    } finally { await log.close() }
  } catch (error) {
    await rm(directory, { recursive: true, force: true }).catch(() => {})
    throw error
  }
  return { scheduled: true }
}

async function scheduleDesktopUpdate(profile, prepared, { restart = false } = {}) {
  if (profile.name !== 'desktop' || resolve(profile.dir) !== join(resolve(profile.home), 'profiles', profile.name)) {
    throw new Error('当前更新配置无效，请使用官网下载的安装器。')
  }
  if (restart && (!process.versions?.electron || !['darwin', 'win32'].includes(process.platform) || !Number.isSafeInteger(process.ppid) || process.ppid <= 1)) throw new Error('当前不是可自动重启的桌面进程，安装未改动。')
  const cli = join(process.resourcesPath, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')
  await access(cli)
  const root = join(profile.home, 'deepoperation-updates')
  await mkdir(root, { recursive: true, mode: 0o700 })
  const directory = await mkdtemp(join(root, 'queued-'))
  const script = join(directory, 'update.cjs')
  const plan = join(directory, 'plan.json')
  const logPath = join(directory, 'update.log')
  const id = directory.split(/[\\/]/).pop()
  await copyFile(new URL('./update-runtime.cjs', import.meta.url), script)
  await writeFile(plan, JSON.stringify({
    home: profile.home, name: profile.name, archive: prepared.path, version: prepared.version, enabled: prepared.enabled,
    id, logPath,
    cliArgs: ['--expose-internals', cli], pids: [process.pid, process.ppid].filter(pid => pid > 1),
    ...(restart ? { restart: { platform: process.platform, executable: process.execPath, desktopPid: process.ppid, args: [] }, installed: Boolean(prepared.installed) } : {}),
  }), { mode: 0o600 })
  const log = await open(logPath, 'wx', 0o600)
  try {
    const child = spawn(process.execPath, [script, '--plan', plan], {
      detached: true, stdio: ['ignore', log.fd, log.fd], windowsHide: true,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    })
    await new Promise((resolve, reject) => { child.once('spawn', resolve); child.once('error', reject) })
    child.unref()
    // A spawned process may immediately fail to load. Do not tell users to exit until it is ready.
    try {
      const deadline = Date.now() + 10000
      while (true) {
        const state = await updateState.readUpdateState(profile)
        if (state?.id === id) {
          if (state.stage === 'failed') throw new Error(state.message)
          if (state.stage === 'waiting-exit') break
        }
        if (child.exitCode !== null || child.signalCode || Date.now() >= deadline) throw new Error(`退出后更新助手未能启动，当前插件未改动。请使用官网最新安装器。日志：${logPath}`)
        await new Promise(resolve => setTimeout(resolve, 100))
      }
    } catch (error) { child.kill(); throw error }
  } finally { await log.close() }
  return { ...prepared, scheduled: true, restarting: restart, logPath, id }
}

function releaseNotesFromHtml(html) {
  const start = /<div\b(?=[^>]*\bdata-test-selector="body-content")(?=[^>]*\bclass="[^"]*\bmarkdown-body\b)[^>]*>/i.exec(html)
  if (!start) return ''
  const fragment = html.slice(start.index + start[0].length)
  const tags = /<\/?div\b[^>]*>/gi
  let depth = 1, match, end = fragment.length
  while ((match = tags.exec(fragment))) {
    depth += /^<\//.test(match[0]) ? -1 : 1
    if (!depth) { end = match.index; break }
  }
  const text = fragment.slice(0, end)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<li\b[^>]*>/gi, '\n• ')
    .replace(/<br\s*\/?\s*>|<\/(?:p|li|h[1-6]|ul|ol|pre|blockquote)\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, code) => {
      const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
      if (code[0] !== '#') return named[code.toLowerCase()] || entity
      const value = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isInteger(value) && value > 0 && value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff) ? String.fromCodePoint(value) : entity
    })
    .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n').trim()
  return text.slice(0, maxNotesLength)
}

export class DeepImageUpdater extends Service {
  constructor(ctx) {
    super(ctx, 'deepImageUpdate')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
  }
  async installed() {
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
    const edition = manifest.deepImageEdition
    if (!['open-source', 'newapi', 'integrated'].includes(edition) || !stableVersion(manifest.version)) throw new Error('插件版本信息无效。')
    const bundles = await this.ctx.pluginManager.listBundles()
    const bundle = bundles.find(item => item.name === 'dsh-media-generation' && item.installed)
    if (!bundle) throw new Error('当前配置不是可更新的插件安装。')
    return { edition, version: manifest.version, releaseSequence: manifest.deepOperationRelease?.sequence || 0, linked: bundle.source?.startsWith('link:') === true, enabled: bundle.enabled }
  }
  async updateResult() {
    const state = await updateState.readUpdateState(this.ctx.get('profileContext'))
    if (state && !['succeeded', 'failed'].includes(state.stage)) {
      try {
        if (!Number.isSafeInteger(state.helperPid) || state.helperPid <= 1) throw Object.assign(new Error(), { code: 'ESRCH' })
        process.kill(state.helperPid, 0)
      } catch (error) {
        if (error.code === 'ESRCH') return { ...state, stage: 'failed', message: '更新助手意外退出，更新结果未确认。请检查当前版本；如未更新，请使用官网最新安装器重试。' }
        throw error
      }
    }
    return state
  }
  async uninstall() {
    const manager = this.ctx.pluginManager
    const profile = this.ctx.get('profileContext')
    if (!profile) throw new Error('找不到当前 Harness 配置。')
    const plan = uninstallPlan(profile)
    const bundle = (await manager.listBundles()).find(item => item.name === uninstallRuntime.bundleName)
    if (!bundle?.installed || !bundle.removable) throw new Error('当前插件安装无法从此处卸载。')
    plan.installedDependencies = await uninstallRuntime.captureInstalledDependencies(plan.profileDir)
    const result = await manager.removeBundle(uninstallRuntime.bundleName)
    if (result.error?.code === 'stop-profile') return scheduleUninstall(profile, uninstallPlan(profile))
    if (result.application !== 'applied' && result.application !== 'restart-required') throw new Error('Harness 未能卸载插件，请稍后重试。')
    const failures = await uninstallRuntime.cleanupUninstalled(plan)
    return { removed: true, restartRequired: result.application === 'restart-required', failures }
  }
  async fetchGithub(url, accept, redirects = 0) {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || !allowedDownloadHosts.has(parsed.hostname) || parsed.username || parsed.password || parsed.port) throw new Error('更新地址不受信任。')
    const response = await fetch(parsed, {
      redirect: 'manual', signal: AbortSignal.timeout(30000),
      headers: { Accept: accept, 'User-Agent': 'deepImage-updater', ...(parsed.hostname === 'api.github.com' ? { 'X-GitHub-Api-Version': '2022-11-28' } : {}) },
    })
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location || redirects >= 4) throw new Error('更新下载重定向无效。')
      await response.body?.cancel()
      return this.fetchGithub(new URL(location, parsed).href, accept, redirects + 1)
    }
    if (!response.ok) {
      await response.body?.cancel()
      if (parsed.hostname === 'api.github.com' && (response.status === 403 || response.status === 429)) {
        const error = new Error('GitHub 匿名请求暂时受限。')
        error.code = 'GITHUB_RATE_LIMIT'
        throw error
      }
      if (response.status === 404) throw new Error('无法访问公开更新仓库，请稍后重试。')
      throw new Error(`更新服务器请求失败（HTTP ${response.status}）。`)
    }
    return response
  }
  async fetchIntegrated(url, origin, accept, redirects = 0) {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.username || parsed.password || parsed.hash) throw new Error('整合版更新地址不受信任。')
    const connection = new AbortController()
    const timer = setTimeout(() => connection.abort(), 20000)
    let response
    try {
      response = await fetch(parsed, { redirect: 'manual', signal: AbortSignal.any([connection.signal, AbortSignal.timeout(accept === 'application/octet-stream' ? 300000 : 30000)]), headers: { Accept: accept, 'User-Agent': 'deepOperation-updater' } })
    } finally { clearTimeout(timer) }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      await response.body?.cancel()
      if (!location || redirects >= 4) throw new Error('整合版更新重定向无效。')
      return this.fetchIntegrated(new URL(location, parsed).href, origin, accept, redirects + 1)
    }
    if (!response.ok) { await response.body?.cancel(); throw new Error(`整合版更新服务器请求失败（HTTP ${response.status}）。`) }
    return response
  }
  async latestIntegrated() {
    const configured = process.env.DEEPOPERATION_UPDATE_MANIFEST_URL
    if (!configured) return this.latestIntegratedFromWebsite()
    let manifestUrl
    try { manifestUrl = new URL(configured) } catch { throw new Error('整合版更新源地址无效。') }
    if (manifestUrl.protocol !== 'https:' || manifestUrl.username || manifestUrl.password || manifestUrl.hash) throw new Error('整合版更新源必须使用可信的 HTTPS 地址。')
    const response = await this.fetchIntegrated(manifestUrl.href, manifestUrl.origin, 'application/json')
    let manifest
    try { manifest = JSON.parse((await limitedBody(response, 1024 * 1024)).toString('utf8')) } catch { throw new Error('整合版更新信息无效。') }
    if (!manifest || manifest.edition !== 'integrated' || !stableVersion(manifest.version) || !Number.isSafeInteger(manifest.size) || manifest.size <= 0 || manifest.size > maxArchiveBytes || !/^[a-f0-9]{64}$/.test(manifest.sha256 || '') || typeof manifest.archive !== 'string') throw new Error('整合版更新信息不完整或无法校验。')
    let archive, release
    try { archive = new URL(manifest.archive, manifestUrl); release = new URL(manifest.releaseUrl || manifestUrl.href, manifestUrl) } catch { throw new Error('整合版更新地址无效。') }
    for (const url of [archive, release]) if (url.protocol !== 'https:' || url.origin !== manifestUrl.origin || url.username || url.password || url.hash) throw new Error('整合版更新地址不受信任。')
    const expected = `deepoperation-integrated-${manifest.version}.tgz`
    if (archive.pathname.split('/').pop() !== expected) throw new Error('整合版更新包名称与版本不匹配。')
    return { version: manifest.version, size: manifest.size, digest: manifest.sha256, notes: typeof manifest.notes === 'string' ? manifest.notes.slice(0, maxNotesLength) : '', releaseUrl: release.href, downloadUrl: archive.href, origin: manifestUrl.origin }
  }
  async latestIntegratedFromWebsite() {
    const candidates = []
    for (let page = 1; page <= 20; page++) {
      const api = new URL('/api/packages', integratedWebsiteOrigin)
      api.searchParams.set('limit', '100'); api.searchParams.set('page', String(page))
      api.searchParams.set('where[kind][equals]', 'plugin')
      api.searchParams.set('where[edition][equals]', 'both')
      api.searchParams.set('where[platform][equals]', 'all')
      api.searchParams.set('where[published][equals]', 'true')
      const response = await this.fetchIntegrated(api.href, api.origin, 'application/json')
      let result
      try { result = JSON.parse((await limitedBody(response, 4 * 1024 * 1024)).toString('utf8')) } catch { throw new Error('官网更新信息无效。') }
      if (!Array.isArray(result?.docs) || typeof result.hasNextPage !== 'boolean') throw new Error('官网更新信息不完整。')
      for (const item of result.docs) {
        if (!item || item.published !== true || item.kind !== 'plugin' || item.edition !== 'both' || item.platform !== 'all' || item.title !== 'deepOperation 整合版插件包' || !stableVersion(item.version)) continue
        const expected = `deepoperation-integrated-${item.version}.tgz`
        if (item.filename !== expected && item.filename !== 'deepOperation-plugin.tgz') continue
        candidates.push(item)
      }
      if (!result.hasNextPage) break
      if (page === 20) throw new Error('官网版本过多，请联系维护人员。')
    }
    candidates.sort((a, b) => compareVersions(b.version, a.version))
    const latest = candidates[0]
    if (!latest) return null
    if (candidates.some(item => item !== latest && item.version === latest.version && (item.sha256 !== latest.sha256 || item.filesize !== latest.filesize))) throw new Error('官网存在相同版本但内容不同的更新包，请联系维护人员。')
    if (!Number.isSafeInteger(latest.filesize) || latest.filesize <= 0 || latest.filesize > maxArchiveBytes || !/^[a-f0-9]{64}$/.test(latest.sha256 || '')) throw new Error('官网更新包缺少有效的大小或 SHA-256。')
    let archive
    try { archive = new URL(latest.url, integratedWebsiteOrigin) } catch { throw new Error('官网更新包地址无效。') }
    if (archive.protocol !== 'https:' || archive.origin !== integratedWebsiteOrigin || archive.username || archive.password || archive.hash || archive.search || archive.pathname !== `/api/packages/file/${latest.filename}`) throw new Error('官网更新包地址不受信任。')
    return {
      version: latest.version, size: latest.filesize, digest: latest.sha256,
      notes: typeof latest.notes === 'string' ? latest.notes.slice(0, maxNotesLength) : '',
      releaseUrl: `${archive.origin}/downloads`, downloadUrl: new URL(archive.pathname, integratedDownloadOrigin).href,
      origin: integratedDownloadOrigin, fallbackUrl: archive.href, fallbackOrigin: archive.origin,
    }
  }
  async latestFromPages(info) {
    const base = 'https://github.com/chinahu-woker/deepimage/releases'
    const prefix = info.edition === 'newapi' ? 'newapi-v' : 'v'
    const candidates = []
    let page = 1
    for (; page <= 10; page++) {
      const response = await this.fetchGithub(`${base}?page=${page}`, 'text/html')
      const html = (await limitedBody(response, 4 * 1024 * 1024)).toString('utf8')
      const sections = html.match(/<section\b[^>]*\bid="release-[^"]+"[^>]*>[\s\S]*?<\/section>/g) || []
      for (const section of sections) {
        if (/>\s*(?:Pre-release|Prerelease)\s*</i.test(section)) continue
        const match = section.match(/href="\/chinahu-woker\/deepimage\/releases\/tag\/([^"?#]+)"/)
        if (!match) continue
        let tag
        try { tag = decodeURIComponent(match[1]) } catch { continue }
        if (!tag.startsWith(prefix)) continue
        const version = tag.slice(prefix.length)
        if (stableVersion(version)) candidates.push({ tag, version, notes: releaseNotesFromHtml(section) })
      }
      if (!/<a\b[^>]*\brel="next"[^>]*>/i.test(html)) break
    }
    if (page > 10) throw new Error('发布版本过多，请前往 GitHub Release 查看更新。')
    candidates.sort((a, b) => compareVersions(b.version, a.version))
    const latest = candidates[0]
    if (!latest) return null
    const assets = await this.fetchGithub(`${base}/expanded_assets/${encodeURIComponent(latest.tag)}`, 'text/html')
    const html = (await limitedBody(assets, 4 * 1024 * 1024)).toString('utf8')
    const names = [`deepimage-${info.edition}-${latest.version}.tgz`, ...(info.edition === 'open-source' ? [`dsh-media-generation-${latest.version}.tgz`] : [])]
    const rows = html.match(/<li\b[^>]*>[\s\S]*?<\/li>/g) || []
    for (const name of names) {
      const href = `/chinahu-woker/deepimage/releases/download/${latest.tag}/${name}`
      const row = rows.find(item => item.includes(`href="${href}"`))
      const digest = row?.match(/sha256:([a-f0-9]{64})/)?.[1]
      if (digest) return { version: latest.version, name, digest, size: null, tag: latest.tag, notes: latest.notes }
    }
    throw new Error('最新版本的安装包缺失或无法校验，请联系维护人员。')
  }
  async latest(info) {
    let releases
    try {
      const response = await this.fetchGithub(`${apiBase}/releases?per_page=100`, 'application/vnd.github+json')
      releases = JSON.parse((await limitedBody(response, 4 * 1024 * 1024)).toString('utf8'))
    } catch (error) {
      if (error.code === 'GITHUB_RATE_LIMIT') return this.latestFromPages(info)
      throw error
    }
    if (!Array.isArray(releases)) throw new Error('更新版本信息无效。')
    const prefix = info.edition === 'newapi' ? 'newapi-v' : 'v'
    const candidates = []
    for (const release of releases) {
      if (release.draft || release.prerelease || typeof release.tag_name !== 'string' || !release.tag_name.startsWith(prefix)) continue
      const version = release.tag_name.slice(prefix.length)
      if (!stableVersion(version)) continue
      const name = `deepimage-${info.edition}-${version}.tgz`
      const legacy = info.edition === 'open-source' ? `dsh-media-generation-${version}.tgz` : ''
      const asset = Array.isArray(release.assets) ? release.assets.find(item => item.name === name || item.name === legacy) : undefined
      candidates.push({ version, asset, tag: release.tag_name, notes: typeof release.body === 'string' ? release.body.slice(0, maxNotesLength) : '' })
    }
    candidates.sort((a, b) => compareVersions(b.version, a.version))
    const latest = candidates[0]
    if (!latest) return null
    const asset = latest.asset
    if (!asset || !Number.isSafeInteger(asset.size) || asset.size <= 0 || asset.size > maxArchiveBytes || !/^sha256:[a-f0-9]{64}$/.test(asset.digest || '')) throw new Error('最新版本的安装包缺失或无法校验，请联系维护人员。')
    return { version: latest.version, name: asset.name, size: asset.size, digest: asset.digest.slice(7), tag: latest.tag, notes: latest.notes }
  }
  async request(input) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('插件管理仅对本机用户开放。')
    if (input.action === 'claimRestart') {
      if (this.autoUpdating || !this.readyUpdate || this.readyUpdate.version !== input.version || this.restartNoticeVersion === input.version) return { claimed: false }
      this.restartNoticeVersion = input.version
      return { claimed: true }
    }
    if (input.action === 'autoUpdate' || input.action === 'approveUpdate') {
      if (this.uninstallTask) throw new Error('插件已安排卸载。')
      if (this.autoUpdating) {
        if (this.autoUpdateVersion !== input.version) throw new Error('正在准备另一个更新。')
        if (input.action === 'approveUpdate' && this.autoUpdateAction === 'autoUpdate') {
          await this.autoUpdating
          return this.request(input)
        }
        return this.autoUpdating
      }
      if (this.preparing) throw new Error('正在准备另一个更新。')
      this.autoUpdateVersion = input.version
      this.autoUpdateAction = input.action
      this.progress = { version: input.version, stage: 'starting' }
      this.autoUpdating = (async () => {
        if (input.action === 'autoUpdate') {
          const state = await this.updateResult()
          if (state && !['succeeded', 'failed'].includes(state.stage)) {
            if (state.version !== input.version) throw new Error('已有退出后更新任务，请先完成该更新。')
            return { version: state.version, restartRequired: true, awaitingApproval: false, scheduled: true, id: state.id }
          }
          if (this.readyUpdate?.version === input.version) return this.readyUpdateStatus()
          this.readyUpdate = { ...await this.update({ action: 'download', version: input.version }), awaitingApproval: true }
          if (this.needsOfflineUpdate()) return this.readyUpdateStatus()
        } else if (!this.readyUpdate || this.readyUpdate.version !== input.version) {
          throw new Error('更新包尚未准备好，请重新检查更新。')
        }
        return this.applyReadyUpdate(input.action === 'approveUpdate')
      })().finally(() => { this.autoUpdating = null; this.progress = null })
      return this.autoUpdating
    }
    if (input.action === 'claimNotice') {
      const release = this.availableRelease
      if (!release || release.version !== input.version || this.preparing || this.scheduledUpdate || this.uninstallTask) return { claimed: false }
      const directory = join(this.ctx.get('profileContext').dir, 'deepoperation-update-notices')
      await mkdir(directory, { recursive: true, mode: 0o700 })
      try {
        // Only one window can claim this published version, even across host restarts.
        await writeFile(join(directory, `${release.edition}-${release.version}`), '', { flag: 'wx', mode: 0o600 })
        return { claimed: true }
      } catch (error) {
        if (error.code === 'EEXIST') return { claimed: false }
        throw error
      }
    }
    if (input.action === 'progress') return { progress: this.progress || null }
    if (input.action === 'uninstall') {
      if (this.scheduledUpdate) throw new Error('已安排退出后更新，请先完成更新。')
      const state = await this.updateResult()
      if (state && !['succeeded', 'failed'].includes(state.stage)) throw new Error('已安排退出后更新，请先完成更新。')
      if (this.preparing || this.autoUpdating) throw new Error('正在准备更新，请等待下载结束后再卸载。')
      this.uninstallTask ||= this.uninstall().catch(error => { this.uninstallTask = null; throw error })
      return this.uninstallTask
    }
    if (input.action === 'prepare') {
      if (this.autoUpdating) throw new Error('正在准备另一个更新。')
      if (this.scheduledUpdate) return this.scheduledUpdate
      if (process.platform === 'win32') {
        const state = await this.updateResult()
        if (state && !['succeeded', 'failed'].includes(state.stage)) {
          if (state.version !== input.version) throw new Error('已有退出后更新任务，请先完成该更新。')
          return { version: state.version, scheduled: true, id: state.id, logPath: state.logPath }
        }
      }
      if (this.uninstallTask) throw new Error('插件已安排卸载。')
      if (this.preparing) throw new Error('正在准备另一个更新。')
      this.progress = { version: input.version, stage: 'starting' }
      this.preparing = this.update(input).finally(() => { this.preparing = null; this.progress = null })
      return this.preparing
    }
    return this.update(input)
  }
  needsOfflineUpdate() {
    return (process.platform === 'win32' && Boolean(process.versions?.electron)) || !this.ctx.get('hmr')
  }
  readyUpdateStatus() {
    const ready = this.readyUpdate
    return ready ? { version: ready.version, restartRequired: true, awaitingApproval: ready.awaitingApproval, scheduled: Boolean(ready.scheduled), restarting: Boolean(ready.restarting), ...(ready.id ? { id: ready.id } : {}) } : null
  }
  async applyReadyUpdate(approved) {
    const ready = this.readyUpdate
    if (!ready) throw new Error('更新包尚未准备好。')
    if (ready.restarting || !ready.awaitingApproval) return this.readyUpdateStatus()
    if (!approved && this.needsOfflineUpdate()) return this.readyUpdateStatus()
    const info = await this.installed()
    if (info.linked || info.edition !== ready.edition) throw new Error('当前插件安装已变化，请重新检查更新。')
    if (compareVersions(info.version, ready.version) >= 0 && !ready.installed) { this.readyUpdate = null; return { version: info.version, application: 'applied' } }
    // Recheck the exact cached archive immediately before changing the installation.
    let bytes
    try { bytes = await readFile(ready.path) }
    catch (error) { this.readyUpdate = null; throw new Error('缓存更新包已不可用，请重新检查更新。', { cause: error }) }
    if (createHash('sha256').update(bytes).digest('hex') !== ready.digest) {
      this.readyUpdate = null
      throw new Error('缓存更新包校验失败，请重新下载。')
    }
    if (info.edition === 'integrated') {
      try { await releaseVerification.verifyReleaseArchive(bytes, { expectedVersion: ready.version, ...(ready.installed && info.version === ready.version ? {} : { currentVersion: info.version, minimumSequence: info.releaseSequence }) }) }
      catch (error) { this.readyUpdate = null; throw error }
    }
    this.progress = { version: ready.version, stage: 'installing' }
    if (approved && info.edition === 'integrated') {
      this.scheduledUpdate = await scheduleDesktopUpdate(this.ctx.get('profileContext'), ready, { restart: true })
      this.readyUpdate = { ...ready, ...this.scheduledUpdate, awaitingApproval: false }
      return this.readyUpdateStatus()
    }
    const result = await this.ctx.pluginManager.installBundle(ready.path, { enabled: ready.enabled })
    if (result.error || !['applied', 'restart-required'].includes(result.application)) {
      this.readyUpdate = null
      throw new Error(result.error?.message || result.error?.diagnostic || '插件更新未完成，请稍后重试。')
    }
    if (result.application === 'applied') { this.readyUpdate = null; return { version: ready.version, application: 'applied' } }
    this.readyUpdate = { ...ready, awaitingApproval: true, installed: true }
    return this.readyUpdateStatus()
  }
  async update(input) {
    const info = await this.installed()
    if (input.action === 'status') {
      const state = await this.updateResult()
      if (state?.stage === 'failed' && state.id === this.readyUpdate?.id) {
        this.readyUpdate = { ...this.readyUpdate, awaitingApproval: true, restarting: false, scheduled: false, id: undefined }
        this.scheduledUpdate = null
      }
      return { ...info, updateState: state, readyUpdate: this.autoUpdating || state?.stage === 'failed' ? null : this.readyUpdateStatus(), progress: this.progress || null }
    }
    const latest = info.edition === 'integrated' ? await this.latestIntegrated() : await this.latest(info)
    if (!latest) throw new Error('没有找到可验证的版本，请检查 Release 安装包。')
    const newer = compareVersions(latest.version, info.version) > 0
    if (input.action === 'check') {
      const available = newer && !info.linked
      this.availableRelease = available ? { edition: info.edition, version: latest.version } : null
      return { ...info, latest: latest.version, available, notes: latest.notes, releaseUrl: latest.releaseUrl || `https://github.com/chinahu-woker/deepimage/releases/tag/${encodeURIComponent(latest.tag)}` }
    }
    if (info.linked) throw new Error('当前为本地开发链接，请更新源码后重启开发预览。')
    if (!newer || latest.version !== input.version) throw new Error('更新版本已变化，请重新检查。')
    const url = latest.downloadUrl || `https://github.com/chinahu-woker/deepimage/releases/download/${encodeURIComponent(latest.tag)}/${encodeURIComponent(latest.name)}`
    const download = async (address, origin) => {
      const response = info.edition === 'integrated' ? await this.fetchIntegrated(address, origin, 'application/octet-stream') : await this.fetchGithub(address, 'application/octet-stream')
      const headerLength = Number(response.headers.get('content-length'))
      const encoding = response.headers.get('content-encoding')
      const total = latest.size ?? ((!encoding || encoding === 'identity') && Number.isSafeInteger(headerLength) && headerLength > 0 ? headerLength : null)
      const reportDownload = received => { this.progress = { version: latest.version, stage: 'downloading', received, total } }
      reportDownload(0)
      const bytes = await limitedBody(response, maxArchiveBytes, reportDownload)
      if ((latest.size !== null && bytes.length !== latest.size) || createHash('sha256').update(bytes).digest('hex') !== latest.digest) throw new Error('更新包校验失败，请稍后重试。')
      return bytes
    }
    const directory = join(this.ctx.get('profileContext')?.home || process.env.DSH_HOME || join(homedir(), '.dsh'), 'deepimage-updates')
    const path = join(directory, `deepimage-${latest.digest}.tgz`)
    let bytes
    if (input.action === 'download') {
      try {
        const cached = await readFile(path)
        if (createHash('sha256').update(cached).digest('hex') === latest.digest) bytes = cached
      } catch (error) { if (error.code !== 'ENOENT') throw error }
    }
    const reusedCache = Boolean(bytes)
    try { bytes ||= await download(url, latest.origin) }
    catch (error) {
      if (!latest.fallbackUrl) throw error
      try { bytes = await download(latest.fallbackUrl, latest.fallbackOrigin) }
      catch (fallback) { throw new Error(`CDN 和备用下载均失败，请检查网络后重试。${fallback.message}`, { cause: error }) }
    }
    this.progress = { version: latest.version, stage: 'verifying' }
    if (info.edition === 'integrated') await releaseVerification.verifyReleaseArchive(bytes, { expectedVersion: latest.version, currentVersion: info.version, minimumSequence: info.releaseSequence })
    this.progress = { version: latest.version, stage: 'preparing' }
    if (!reusedCache) {
      await mkdir(directory, { recursive: true, mode: 0o700 })
      const temporary = `${path}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`
      try { await writeFile(temporary, bytes, { mode: 0o600, flag: 'wx' }); await rename(temporary, path) }
      finally { await rm(temporary, { force: true }).catch(() => {}) }
    }
    const prepared = { path, version: latest.version, enabled: info.enabled }
    if (input.action === 'download') return { ...prepared, edition: info.edition, digest: latest.digest }
    if (process.platform === 'win32' && process.versions?.electron && info.edition === 'integrated') {
      this.scheduledUpdate = await scheduleDesktopUpdate(this.ctx.get('profileContext'), prepared)
      return this.scheduledUpdate
    }
    return prepared
  }
}
