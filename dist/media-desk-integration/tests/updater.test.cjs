const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const fs = require('node:fs')
const fsp = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')

// Run the real updater with simulated Harness services and GitHub responses.
const endpointsSource = fs.readFileSync(path.join(__dirname, '../src/endpoints.js'), 'utf8')
  .replace(/\/\*\*[\s\S]*?\*\//g, '')
  .replace(/export const /g, 'const ')
const source = endpointsSource + '\n' + fs.readFileSync(path.join(__dirname, '../src/updater.js'), 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/export (class|const) /g, '$1 ')
  .replace("await readFile(new URL('../package.json', import.meta.url), 'utf8')", "await readFile('manifest')")
  .replace("new URL('./uninstall-runtime.cjs', import.meta.url)", "'uninstall-runtime.cjs'")
  .replace("new URL('./update-runtime.cjs', import.meta.url)", "'update-runtime.cjs'")
  + '\nglobalThis.DeepImageUpdater = DeepImageUpdater'
const integratedWebsiteOrigin = endpointsSource.match(/WEBSITE_ORIGIN\s*=\s*'([^']+)'/)[1]
const integratedDownloadOrigin = endpointsSource.match(/DOWNLOAD_ORIGIN\s*=\s*'([^']+)'/)[1]
const archive = Buffer.from('verified test archive')
const digest = createHash('sha256').update(archive).digest('hex')
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'deepimage-updater-test-'))
let edition = 'newapi', linked = false, incorrectDigest = false, badRedirect = false, incomplete = false, rateLimited = false, wrongEdition = false, websiteConflict = false, cdnFailure = false
const requests = []
let downloadResponse
const credentials = { async resolve() { throw new Error('The public updater must not read saved credentials') } }
const pluginManager = {
  async listBundles() {
    return [{ name: 'dsh-media-generation', installed: true, enabled: true, source: linked ? 'link:/development' : 'file:/old.tgz' }]
  },
}
class Service { constructor(ctx, name) { this.ctx = ctx; this.name = name } }
const context = {
  updateState: require('../src/update-state.cjs'),
  releaseVerification: { async verifyReleaseArchive(bytes, options) { assert.deepEqual(bytes, archive); assert.equal(options.currentVersion, '0.1.1'); if (context.rejectSignature) throw new Error('发布签名验证失败'); context.verifiedVersion = options.expectedVersion } },
  Service, createHash, homedir: () => temporary, join: path.join,
  mkdir: fsp.mkdir, rename: fsp.rename, rm: fsp.rm, writeFile: fsp.writeFile,
  readFile: async file => file === 'manifest' ? JSON.stringify({ version: '0.1.1', deepImageEdition: edition }) : fsp.readFile(file),
  Buffer, URL, Set, Map, Number, Object, Array, String, JSON, Error, AbortSignal, AbortController, Math, setTimeout, clearTimeout,
  process: { env: { DSH_HOME: temporary }, pid: 123, kill: process.kill },
  fetch: async (url, options) => {
    const target = String(url)
    requests.push({ url: target, headers: options.headers })
    if (target.startsWith('https://deepoperation.aikna.cn/api/packages?')) {
      const p = new URL(target).searchParams.get('page')
      const item = (version, overrides = {}) => ({ title: 'deepOperation 整合版插件包', version, kind: 'plugin', edition: 'both', platform: 'all', published: true, filename: `deepoperation-integrated-${version}.tgz`, filesize: archive.length, sha256: incorrectDigest ? '0'.repeat(64) : digest, url: `/api/packages/file/deepoperation-integrated-${version}.tgz`, notes: '官网更新说明', ...overrides })
      return new Response(JSON.stringify(p === '1' ? { docs: [item('0.1.2', { sha256: null }), item('9.0.0', { title: '其他版本' })], hasNextPage: true } : { docs: [item('0.1.3'), ...(websiteConflict ? [item('0.1.3', { sha256: '1'.repeat(64) })] : []), item('5.0.0', { url: 'https://evil.example/file', title: '其他版本' })], hasNextPage: false }), { status: 200 })
    }
    if (target === 'https://download.deepoperation.aikna.cn/api/packages/file/deepoperation-integrated-0.1.3.tgz' && cdnFailure) throw new Error('CDN connection reset')
    if (/^https:\/\/(?:download\.)?deepoperation.aikna.cn\/api\/packages\/file\/deepoperation-integrated-0.1.3.tgz$/.test(target)) return badRedirect ? new Response(null, { status: 302, headers: { location: 'https://evil.example/file' } }) : new Response(archive, { status: 200 })
    if (target === 'https://updates.example/manifest.json') return new Response(JSON.stringify({ edition: wrongEdition ? 'newapi' : 'integrated', version: '0.1.2', archive: '/deepoperation-integrated-0.1.2.tgz', size: archive.length, sha256: incorrectDigest ? '0'.repeat(64) : digest, notes: '整合版更新说明', releaseUrl: '/releases/0.1.2' }), { status: 200 })
    if (target === 'https://updates.example/deepoperation-integrated-0.1.2.tgz') return badRedirect ? new Response(null, { status: 302, headers: { location: 'https://evil.example/file' } }) : new Response(archive, { status: 200 })
    if (target.includes('api.github.com') && target.includes('/releases?')) {
      if (rateLimited) return new Response('', { status: 403 })
      const asset = name => ({ name, size: archive.length, digest: `sha256:${incorrectDigest ? '0'.repeat(64) : digest}` })
      const releases = [
        { tag_name: 'newapi-v0.1.2', body: '封装版更新说明', draft: false, prerelease: false, assets: incomplete ? [] : [asset('deepimage-newapi-0.1.2.tgz')] },
        { tag_name: 'v9.0.0', body: '开源版更新说明', draft: false, prerelease: false, assets: [asset('deepimage-open-source-9.0.0.tgz')] },
      ]
      return new Response(JSON.stringify(releases), { status: 200 })
    }
    if (target.includes('/releases?page=')) {
      const section = tag => `<section id="release-${tag}"><a href="/chinahu-woker/deepimage/releases/tag/${tag}">${tag}</a><div data-test-selector="body-content" class="markdown-body tmp-my-3"><p>更新 &amp; 修复</p><ul><li>模型更新</li></ul><script>bad()</script></div></section>`
      return new Response(target.endsWith('page=1') ? `${section('newapi-v0.1.2')}${section('v9.0.0')}<a rel="next" href="?page=2">Next</a>` : section('newapi-v0.1.3'), { status: 200 })
    }
    if (target.includes('/expanded_assets/')) {
      const tag = target.split('/').at(-1)
      const version = tag.replace('newapi-v', '').replace(/^v/, '')
      const name = `deepimage-${tag.startsWith('newapi-') ? 'newapi' : 'open-source'}-${version}.tgz`
      return new Response(`<li><a href="/chinahu-woker/deepimage/releases/download/${tag}/${name}">${name}</a><span>sha256:${digest}</span></li>`, { status: 200 })
    }
    if (target.includes('/releases/download/')) return new Response(null, { status: 302, headers: { location: badRedirect ? 'https://evil.example/steal' : 'https://release-assets.githubusercontent.com/file' } })
    return downloadResponse || new Response(archive, { status: 200 })
  },
}
vm.runInNewContext(source, context)

;(async () => {
  const ctx = { credentials, pluginManager, get: name => name === 'profileContext' && { dir: temporary, home: temporary, name: 'desktop' }, invocation: { peer: { principal: { kind: 'owner' } } } }
  const updater = new context.DeepImageUpdater(ctx)
  const check = await updater.request({ action: 'check' })
  assert.equal(check.latest, '0.1.2')
  assert.equal(check.notes, '封装版更新说明')
  assert.equal(check.releaseUrl, 'https://github.com/chinahu-woker/deepimage/releases/tag/newapi-v0.1.2')
  const claim = (service, version) => service.request({ action: 'claimNotice', version }).then(result => result.claimed)
  const secondWindow = new context.DeepImageUpdater(ctx)
  await secondWindow.request({ action: 'check' })
  assert.equal(await claim(updater, '9.0.0'), false)
  assert.deepEqual((await Promise.all([claim(updater, check.latest), claim(secondWindow, check.latest)])).sort(), [false, true])
  const restarted = new context.DeepImageUpdater(ctx)
  await restarted.request({ action: 'check' })
  assert.equal(await claim(restarted, check.latest), false)
  let controller
  downloadResponse = new Response(new ReadableStream({ start(value) { controller = value } }))
  const download = updater.request({ action: 'prepare', version: '0.1.2' })
  const progress = () => updater.request({ action: 'progress' }).then(value => value.progress)
  assert.equal((await progress()).stage, 'starting')
  controller.enqueue(archive.subarray(0, 8))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal((await progress()).stage, 'downloading')
  assert.equal((await progress()).received, 8)
  assert.equal((await progress()).total, archive.length)
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.2' }), /另一个更新/)
  controller.enqueue(archive.subarray(8))
  controller.close()
  const prepared = await download
  assert.equal(await progress(), null)
  downloadResponse = null
  assert.deepEqual(fs.readFileSync(prepared.path), archive)
  assert.ok(requests.every(request => !('Authorization' in request.headers)))
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /重新检查/)
  incorrectDigest = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.2' }), /校验失败/)
  assert.equal(await progress(), null)
  incorrectDigest = false
  badRedirect = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.2' }), /不受信任/)
  badRedirect = false
  incomplete = true
  await assert.rejects(() => updater.request({ action: 'check' }), /安装包缺失或无法校验/)
  incomplete = false
  edition = 'open-source'
  assert.equal((await updater.request({ action: 'check' })).notes, '开源版更新说明')
  edition = 'newapi'
  rateLimited = true
  const fallback = await updater.request({ action: 'check' })
  assert.equal(fallback.latest, '0.1.3')
  assert.equal(await claim(updater, fallback.latest), true)
  assert.match(fallback.notes, /更新 & 修复[\s\S]*模型更新/)
  assert.doesNotMatch(fallback.notes, /bad\(\)/)
  assert.deepEqual(fs.readFileSync((await updater.request({ action: 'prepare', version: '0.1.3' })).path), archive)
  linked = true
  assert.equal((await updater.request({ action: 'check' })).available, false)
  assert.equal(await claim(updater, fallback.latest), false)
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /本地开发链接/)
  edition = 'integrated'
  assert.equal((await updater.request({ action: 'status' })).edition, 'integrated')
  assert.equal((await updater.request({ action: 'check' })).latest, '0.1.3')
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /本地开发链接/)
  linked = false
  const website = await updater.request({ action: 'check' })
  assert.equal(website.available, true)
  assert.equal(await claim(updater, website.latest), true)
  assert.equal(website.notes, '官网更新说明')
  assert.equal(website.releaseUrl, 'https://deepoperation.aikna.cn/downloads')
  assert.deepEqual(fs.readFileSync((await updater.request({ action: 'prepare', version: '0.1.3' })).path), archive)
  assert.ok(requests.some(request => request.url.startsWith('https://download.deepoperation.aikna.cn/api/packages/file/')))
  assert.ok(!requests.some(request => request.url.startsWith('https://deepoperation.aikna.cn/api/packages/file/')), 'Healthy CDN downloads must not hit the origin')
  cdnFailure = true
  const fallbackStart = requests.length
  assert.deepEqual(fs.readFileSync((await updater.request({ action: 'prepare', version: '0.1.3' })).path), archive)
  assert.deepEqual(requests.slice(fallbackStart).filter(request => request.url.includes('/file/')).map(request => new URL(request.url).hostname), ['download.deepoperation.aikna.cn', 'deepoperation.aikna.cn'])
  cdnFailure = false
  assert.equal(context.verifiedVersion, '0.1.3')
  context.rejectSignature = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /发布签名验证失败/)
  context.rejectSignature = false
  websiteConflict = true
  await assert.rejects(() => updater.request({ action: 'check' }), /相同版本/)
  websiteConflict = false
  incorrectDigest = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /校验失败/)
  incorrectDigest = false
  badRedirect = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /不受信任/)
  badRedirect = false
  context.process.env.DEEPOPERATION_UPDATE_MANIFEST_URL = 'http://updates.example/manifest.json'
  await assert.rejects(() => updater.request({ action: 'check' }), /HTTPS/)
  context.process.env.DEEPOPERATION_UPDATE_MANIFEST_URL = 'https://updates.example/manifest.json'
  const integrated = await updater.request({ action: 'check' })
  assert.equal(integrated.latest, '0.1.2')
  assert.equal(integrated.available, true)
  assert.equal(integrated.notes, '整合版更新说明')
  assert.equal(integrated.releaseUrl, 'https://updates.example/releases/0.1.2')
  assert.deepEqual(fs.readFileSync((await updater.request({ action: 'prepare', version: '0.1.2' })).path), archive)
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.3' }), /重新检查/)
  incorrectDigest = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.2' }), /校验失败/)
  incorrectDigest = false
  badRedirect = true
  await assert.rejects(() => updater.request({ action: 'prepare', version: '0.1.2' }), /不受信任/)
  badRedirect = false
  wrongEdition = true
  await assert.rejects(() => updater.request({ action: 'check' }), /不完整/)
  wrongEdition = false
  let installedCount = 0, queuedCount = 0
  pluginManager.installBundle = async () => { installedCount++; return { application: 'applied' } }
  const scheduleUpdate = context.scheduleDesktopUpdate
  context.scheduleDesktopUpdate = async (_profile, prepared, options) => { assert.equal(options.restart, true); queuedCount++; return { ...prepared, scheduled: true, restarting: true, id: 'approved-helper' } }
  context.process.platform = 'win32'
  context.process.versions = { electron: 'test' }
  const automatic = new context.DeepImageUpdater(ctx)
  const ready = await automatic.request({ action: 'autoUpdate', version: '0.1.2' })
  assert.equal(ready.awaitingApproval, true)
  assert.equal(queuedCount, 0, 'automatic downloading must not schedule an exit-time installation before approval')
  assert.equal(installedCount, 0)
  assert.equal((await automatic.request({ action: 'claimRestart', version: ready.version })).claimed, true)
  assert.equal((await automatic.request({ action: 'claimRestart', version: ready.version })).claimed, false, 'only one window automatically opens the restart prompt')
  const afterDownload = requests.length
  await automatic.request({ action: 'autoUpdate', version: ready.version })
  assert.equal(requests.length, afterDownload, 'postponing an update preserves the verified download')
  assert.equal(queuedCount, 0, 'retrying the automatic check does not imply restart approval')
  const approved = await automatic.request({ action: 'approveUpdate', version: ready.version })
  assert.equal(approved.awaitingApproval, false)
  assert.equal(approved.scheduled, true)
  assert.equal(queuedCount, 1)
  await automatic.request({ action: 'approveUpdate', version: ready.version })
  assert.equal(queuedCount, 1, 'repeated clicks cannot queue a second helper')
  const tampered = new context.DeepImageUpdater(ctx)
  await tampered.request({ action: 'autoUpdate', version: ready.version })
  const cachedArchive = tampered.readyUpdate.path
  await fsp.writeFile(cachedArchive, 'tampered archive')
  await assert.rejects(() => tampered.request({ action: 'approveUpdate', version: ready.version }), /缓存更新包校验失败/)
  assert.equal(queuedCount, 1, 'a modified cache cannot be installed after approval')
  assert.equal(tampered.readyUpdate, null, 'an invalid archive must be discarded so a later check can download it again')
  await fsp.writeFile(cachedArchive, archive)
  context.process.platform = 'darwin'
  const startupOnly = new context.DeepImageUpdater(ctx)
  assert.equal((await startupOnly.request({ action: 'autoUpdate', version: ready.version })).awaitingApproval, true)
  assert.equal(installedCount, 0, 'a host without hot reload also waits for approval')
  await startupOnly.request({ action: 'approveUpdate', version: ready.version })
  assert.equal(installedCount, 0, 'desktop updates finish in the helper after the authorized exit')
  assert.equal(queuedCount, 2, 'macOS also starts the automatic restart helper')
  let pendingInstall
  pluginManager.installBundle = async () => { installedCount++; return new Promise(resolve => { pendingInstall = resolve }) }
  const live = new context.DeepImageUpdater({ ...ctx, get: name => name === 'hmr' ? {} : ctx.get(name) })
  const installs = [live.request({ action: 'autoUpdate', version: ready.version }), live.request({ action: 'autoUpdate', version: ready.version })]
  while (!pendingInstall) await new Promise(resolve => setImmediate(resolve))
  const installing = await live.request({ action: 'status' })
  assert.equal(installing.progress.stage, 'installing')
  assert.equal(installing.readyUpdate, null, 'another window must not ask for restart authorization during a live installation')
  assert.equal((await live.request({ action: 'claimRestart', version: ready.version })).claimed, false)
  pendingInstall({ application: 'applied' })
  const concurrent = await Promise.all(installs)
  assert.equal(concurrent[0].application, 'applied')
  assert.equal(installedCount, 1, 'two windows share one automatic installation')
  let restartInstalls = 0
  const restartHost = new context.DeepImageUpdater({ ...ctx, get: name => name === 'hmr' ? {} : ctx.get(name), pluginManager: { ...pluginManager, installBundle: async () => { restartInstalls++; return { application: 'restart-required' } } } })
  await restartHost.request({ action: 'autoUpdate', version: ready.version })
  assert.equal((await restartHost.request({ action: 'approveUpdate', version: ready.version })).awaitingApproval, false)
  await restartHost.request({ action: 'autoUpdate', version: ready.version })
  await restartHost.request({ action: 'approveUpdate', version: ready.version })
  assert.equal(restartInstalls, 1, 'waiting for a restart never installs the same archive again')
  context.scheduleDesktopUpdate = scheduleUpdate
  delete context.process.platform
  delete context.process.versions
  const profile = ctx.get('profileContext')
  await context.updateState.writeUpdateState({ ...profile, version: '0.1.2', id: 'existing-helper' }, 'waiting-exit', '等待 Harness 退出。')
  context.process.platform = 'win32'
  const requestCount = requests.length
  const resumed = await updater.request({ action: 'prepare', version: '0.1.2' })
  assert.equal(resumed.scheduled, true)
  assert.equal(resumed.id, 'existing-helper')
  assert.equal(requests.length, requestCount, 'Restarting the host must reuse the live helper instead of starting a second update')
  await assert.rejects(() => updater.request({ action: 'uninstall' }), /先完成更新/)
  const statePath = path.join(temporary, 'deepoperation-updates/desktop/state.json')
  const state = JSON.parse(await fsp.readFile(statePath, 'utf8'))
  await fsp.writeFile(statePath, JSON.stringify({ ...state, helperPid: 2147483646 }))
  const failed = await updater.request({ action: 'status' })
  assert.equal(failed.updateState.stage, 'failed')
  assert.match(failed.updateState.message, /助手意外退出/)
  await fsp.rm(statePath)
  ctx.invocation.peer.principal.kind = 'guest'
  await assert.rejects(() => updater.request({ action: 'status' }), /本机用户/)
  await assert.rejects(() => updater.request({ action: 'progress' }), /本机用户/)
  await assert.rejects(() => claim(updater, website.latest), /本机用户/)
  for (const action of ['autoUpdate', 'approveUpdate', 'claimRestart']) await assert.rejects(() => updater.request({ action, version: ready.version }), /本机用户/)
  console.log('Updater checks passed: anonymous API, public-page fallback, version, integrity and access.')
})().catch(error => { console.error(error); process.exitCode = 1 })
  .finally(() => fs.rmSync(temporary, { recursive: true, force: true }))
