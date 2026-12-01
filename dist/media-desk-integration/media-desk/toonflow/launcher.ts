// Local-only Toonflow host used by the development integration.
import { createServer, request as httpRequest, type IncomingMessage, type ServerResponse } from 'node:http'
import { dirname, resolve } from 'node:path'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile, rename } from 'node:fs/promises'

const root = process.env.DEEP_OPERATION_TOONFLOW_ROOT!
const data = process.env.DEEP_OPERATION_TOONFLOW_DATA!
const bootstrap = process.env.DEEP_OPERATION_TOONFLOW_BOOTSTRAP!
const broker = process.env.DEEP_OPERATION_TOONFLOW_BROKER!
const brokerToken = process.env.DEEP_OPERATION_TOONFLOW_BROKER_TOKEN!
const providerFile = process.env.DEEP_OPERATION_TOONFLOW_PROVIDER!
if (!root || !data || !bootstrap || !broker || !brokerToken || !providerFile) throw new Error('缺少视频画布本地启动配置')
// Toonflow returns its settings to the browser. Keep the broker credential in
// this process and forward only local, origin-free service requests to it.
const localCredential = randomBytes(32).toString('hex')
function proxyBroker(req: IncomingMessage, res: ServerResponse, path: string) {
  const headers: Record<string, string> = { authorization: `Bearer ${brokerToken}` }
  for (const name of ['content-type', 'content-length', 'accept']) {
    const value = req.headers[name]
    if (typeof value === 'string') headers[name] = value
  }
  const upstream = httpRequest(new URL(path, broker), { method: req.method, headers }, response => {
    res.writeHead(response.statusCode || 502, response.headers)
    response.pipe(res)
  })
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json' }).end(JSON.stringify({ error: '工作台模型服务连接失败。' }))
    else res.destroy()
  })
  res.on('close', () => { if (!res.writableEnded) upstream.destroy() })
  req.pipe(upstream)
}
const relay = createServer((req, res) => {
  const host = String(req.headers.host || '')
  const target = req.url || '/'
  if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) { res.writeHead(403).end(); return }
  let url: URL
  try { url = new URL(target, 'http://127.0.0.1') } catch { res.writeHead(400).end(); return }
  const allowed = (req.method === 'POST' && ['/v1/chat/completions', '/jobs', '/image', '/audio', '/video-price'].includes(url.pathname)) ||
    (req.method === 'GET' && ['/jobs', '/file'].includes(url.pathname))
  if (!/^127\.0\.0\.1:\d+$/.test(host) || req.headers.origin || req.headers['sec-fetch-site'] ||
      req.headers.authorization !== `Bearer ${localCredential}` || !allowed) {
    res.writeHead(403).end(); return
  }
  proxyBroker(req, res, url.pathname + url.search)
})
await new Promise<void>((resolveListen, reject) => {
  relay.once('error', reject)
  relay.listen(0, '127.0.0.1', () => resolveListen())
})
const relayAddress = relay.address()
if (!relayAddress || typeof relayAddress === 'string') throw new Error('无法启动工作台模型本地转发。')
const relayOrigin = `http://127.0.0.1:${relayAddress.port}`
process.env.TOONFLOW_DATA_DIR = data
process.env.NODE_ENV = 'dev'
await mkdir(resolve(data, 'providers'), { recursive: true, mode: 0o700 })
await copyFile(providerFile, resolve(data, 'providers/deepoperation.ts'))
// These embedded nodes share the project's card and editing protocol with the shipped web client.
await mkdir(resolve(data, 'nodes'), { recursive: true })
for (const name of ['textNode', 'imageNode', 'videoNode', 'videoGenerationNode', 'imageGenerationNode', 'audioGenerationNode', 'comfyuiWorkflowNode', 'htmlArtifactNode', 'svgPosterNode']) {
  const file = name + '.umd.js'
  const bundle = await readFile(resolve(root, 'build/nodes', file))
  const path = resolve(data, 'nodes', file)
  const installed = await readFile(path).catch(error => { if (error.code !== 'ENOENT') throw error })
  if (installed?.equals(bundle)) continue
  const temp = path + '.' + randomBytes(6).toString('hex') + '.tmp'
  await writeFile(temp, bundle)
  await rename(temp, path)
}
// Keep the workbench canvas command set in step with the embedded client.
const canvasToolPath = resolve(data, 'tools/canvas.tool.js')
await mkdir(dirname(canvasToolPath), { recursive: true })
const canvasTool = await readFile(resolve(root, 'build/tools/canvas.tool.js'))
if (!(await readFile(canvasToolPath).catch(error => { if (error.code !== 'ENOENT') throw error }))?.equals(canvasTool)) {
  const temporary = canvasToolPath + '.' + randomBytes(6).toString('hex') + '.tmp'
  await writeFile(temporary, canvasTool)
  await rename(temporary, canvasToolPath)
}
const providerTemplate = await readFile(providerFile, 'utf8')
const { validateMediaProviderSource } = await import(resolve(root, 'apps/server/src/utils/media/provider.ts'))
const defaultMediaModels = validateMediaProviderSource(providerTemplate).models
const defaultImageModel = defaultMediaModels.find(model => model.id === 'image-default')!
const defaultVideoModel = defaultMediaModels.find(model => model.id === 'default')!
let mediaCatalogSnapshot = ''
let mediaRefresh: Promise<void> | undefined
function refreshMediaModels() {
  if (mediaRefresh) return mediaRefresh
  mediaRefresh = (async () => {
    const response = await fetch(`${broker}/media-models`, { headers: { Authorization: `Bearer ${brokerToken}` }, signal: AbortSignal.timeout(15_000) })
    if (!response.ok) throw new Error('无法读取工作台媒体模型。')
    type MediaModel = { id: string; label: string; icon?: string; description?: string; route?: string; durationResolutionMap?: typeof defaultVideoModel.durationResolutionMap; imageRatios?: string[]; imageSizes?: string[]; videoRatios?: string[]; mode?: typeof defaultVideoModel.mode; audio?: typeof defaultVideoModel.audio }
    const catalog = await response.json() as { images: MediaModel[]; videos: MediaModel[]; audios: MediaModel[]; defaultImage?: string | null; defaultVideo?: string | null }
    if (!Array.isArray(catalog.images) || !Array.isArray(catalog.videos) || !Array.isArray(catalog.audios)) throw new Error('工作台媒体模型列表无效。')
    const valid = (item: { id: string; label: string }) => typeof item.id === 'string' && /^(image|video|audio)-[a-f0-9]{32}$/.test(item.id) && typeof item.label === 'string' && item.label.length <= 400
    if (![...catalog.images, ...catalog.videos, ...catalog.audios].every(valid)) throw new Error('工作台媒体模型列表无效。')
    const preferred = catalog.videos.find(model => model.id === catalog.defaultVideo)
    const fallback = preferred ? { ...defaultVideoModel, ...preferred, aliases: undefined, id: 'default', label: defaultVideoModel.label } : { ...defaultVideoModel, unavailableReason: '工作台尚未指定默认视频模型' }
    const imageDefault = catalog.images.find(model => model.id === catalog.defaultImage)
    const models = [...(imageDefault ? [{ ...defaultImageModel, ...imageDefault, aliases: undefined, id: defaultImageModel.id, label: '工作台默认 · ' + imageDefault.label }] : []),
      ...catalog.images.map(model => ({ ...defaultImageModel, ...model })), fallback, ...catalog.videos.map(model => ({ ...defaultVideoModel, ...model })),
      ...catalog.audios.map(({id,label})=>({id,label,type:'audio'}))]
    const snapshot = JSON.stringify(models)
    if (snapshot === mediaCatalogSnapshot) return
    const source = providerTemplate.replace(/\/\* WORKBENCH_MODELS_BEGIN \*\/[\s\S]*?\/\* WORKBENCH_MODELS_END \*\//, `/* WORKBENCH_MODELS_BEGIN */ ${snapshot} /* WORKBENCH_MODELS_END */`)
    if (source === providerTemplate) throw new Error('工作台媒体模型模板无效。')
    validateMediaProviderSource(source)
    const destination = resolve(data, 'providers/deepoperation.ts')
    const temporary = `${destination}.${randomBytes(8).toString('hex')}.tmp`
    await writeFile(temporary, source, { mode: 0o600 })
    await rename(temporary, destination)
    mediaCatalogSnapshot = snapshot
  })().finally(() => { mediaRefresh = undefined })
  return mediaRefresh
}
const { createApp } = await import(resolve(root, 'apps/server/src/app.ts'))
const { default: conf } = await import(resolve(root, 'apps/server/src/utils/conf/index.ts'))
const token = randomBytes(32).toString('hex')
const settings = conf.get('settings', {})
const previousProviders = Array.isArray(settings.customProviders) ? settings.customProviders.filter((item: { id?: string }) => item?.id !== 'deepoperation') : []
// Workbench manages setup even while its model catalog is still loading.
conf.set('settings', { ...settings, helloCompleted: true, toonflowAccount: null, toonflowProvider: null, customProviders: previousProviders, mcp: { ...(settings.mcp || {}), enabled: true, token }, mediaProviderConfigs: { ...((settings.mediaProviderConfigs as object) || {}), deepoperation: { endpoint: relayOrigin, token: localCredential } } })
// Publish only route IDs and display names; the broker owns the actual model credentials.
let workbenchRefresh: Promise<void> | undefined
function refreshWorkbenchModels() {
  if (workbenchRefresh) return workbenchRefresh
  workbenchRefresh = updateWorkbenchModels().finally(() => { workbenchRefresh = undefined })
  return workbenchRefresh
}
async function updateWorkbenchModels() {
  const response = await fetch(`${broker}/models`, { headers: { Authorization: `Bearer ${brokerToken}` }, signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error('无法读取工作台模型配置。')
  const catalog = await response.json() as { models?: Array<{ id: string; label: string; contextWindow: number; maxOutputTokens: number; icon?: string; description?: string }> }
  if (!Array.isArray(catalog.models)) throw new Error('工作台模型列表无效。')
  const current = conf.get('settings', {})
  const other = Array.isArray(current.customProviders) ? current.customProviders.filter((item: { id?: string }) => item?.id !== 'deepoperation') : []
  const managed = { id: 'deepoperation', label: 'deepOperation', protocol: 'openai-completions', apiUrl: `${relayOrigin}/v1`, apiKey: localCredential, models: catalog.models.map(model => ({ id: model.id, label: model.label, icon: model.icon, description: model.description, contextWindow: model.contextWindow, maxOutputTokens: model.maxOutputTokens, reasoningEfforts: false })) }
  conf.set('settings', { ...current, customProviders: [...other, managed], mediaProviderConfigs: { ...((current.mediaProviderConfigs as object) || {}), deepoperation: { endpoint: relayOrigin, token: localCredential } } })
}
// Model catalog I/O must not hold up the local editor or its MCP connection.
// Node pickers and generation requests join these same in-flight refreshes.
void refreshWorkbenchModels().catch(() => {})
void refreshMediaModels().catch(() => {})
const app = await createApp({
  webRoot: resolve(root, 'build/web'), dataDirectory: data,
  toolsRoot: resolve(root, 'build/tools'), nodesRoot: resolve(root, 'build/nodes'),
  extRoot: resolve(root, 'build/ext'), providersRoot: resolve(root, 'packages/providers/src'),
  skillsRoot: resolve(root, 'packages/skills'),
})
const { listMediaModels } = await import(resolve(root, 'apps/server/src/utils/media/generation.ts'))
const { listAiModels } = await import(resolve(root, 'apps/server/src/utils/ai/index.ts'))
const session = randomBytes(32).toString('hex')
const equal = (a: string, b: string) => {
  const left = Buffer.from(a), right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}
const cookieName = (port: number) => 'deepoperation_toonflow_' + port
const server = createServer(async (req, res) => {
  const host = String(req.headers.host || '')
  if (!/^127\.0\.0\.1:\d+$/.test(host)) { res.writeHead(403).end(); return }
  const url = new URL(req.url || '/', `http://${host}`)
  const cookie = cookieName(Number(url.port))
  if (req.method === 'GET' && url.pathname === '/__deepoperation_connect' && equal(url.searchParams.get('key') || '', bootstrap)) {
    const destination = new URL('/', `http://${host}`)
    const parentOrigin = url.searchParams.get('parentOrigin')
    try {
      if (parentOrigin === 'dsh-app://app' || (parentOrigin && ['http:', 'https:'].includes(new URL(parentOrigin).protocol) && new URL(parentOrigin).origin === parentOrigin)) {
        destination.searchParams.set('deepOperationParent', parentOrigin)
        const theme = url.searchParams.get('theme')
        if (theme === 'light' || theme === 'dark') destination.searchParams.set('deepOperationTheme', theme)
      }
    } catch { /* Standalone canvas without a valid embedding origin. */ }
    const embedded = destination.searchParams.has('deepOperationParent')
    const location = destination.pathname + destination.search
    const headers = {
      'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
      'Set-Cookie': cookie + '=' + session + '; Path=/; HttpOnly; ' + (embedded ? 'Secure; SameSite=None; Partitioned' : 'SameSite=Strict'),
    }
    if (embedded) {
      // Start the next navigation inside the loopback document. A cross-site 303
      // from the desktop iframe would carry the parent navigation's fetch metadata.
      const nonce = randomBytes(16).toString('base64')
      res.writeHead(200, { ...headers, 'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "default-src 'none'; base-uri 'none'; script-src 'nonce-" + nonce + "'",
      }).end('<!doctype html><meta charset="utf-8"><script nonce="' + nonce + '">location.replace(' + JSON.stringify(location) + '+location.hash)</script>')
    } else res.writeHead(303, { ...headers, Location: location }).end()
    return
  }
  const authenticated = String(req.headers.cookie || '').split(';').some(part => {
    const value = part.trim()
    return value.startsWith(cookie + '=') && equal(value.slice(cookie.length + 1), session)
  })
  const source = req.headers.origin || req.headers.referer
  let validSource = true
  try { if (source) validSource = new URL(source).host === host } catch { validSource = false }
  if (!authenticated || req.headers['sec-fetch-site'] === 'cross-site' || !validSource) {
    res.writeHead(403).end(); return
  }
  const freeCutAudioPrefix = '/api/deepoperation/freecut/audio/'
  if (url.pathname.startsWith(freeCutAudioPrefix)) {
    const action = url.pathname.slice(freeCutAudioPrefix.length)
    if ((action === 'models' && req.method === 'GET') ||
      (['speech', 'transcriptions'].includes(action) && req.method === 'POST' && req.headers.origin === url.origin)) {
      proxyBroker(req, res, '/freecut-audio/' + action)
    } else {
      res.writeHead(403, { 'content-type': 'application/json' }).end(JSON.stringify({ error: '剪辑模型请求无效。' }))
    }
    return
  }
  if (['/api/channel/account/', '/api/channel/user/', '/api/channel/wallet/', '/api/channel/subAccounts/', '/api/channel/model/', '/api/channel/provider/', '/api/channel/plugin/', '/api/providers/account/', '/api/channel/community/getExploreUploadSignature', '/api/channel/community/uploadExploreProject'].some(prefix => url.pathname.startsWith(prefix))) {
    res.writeHead(404, { 'content-type': 'application/json' }).end(JSON.stringify({ code: 404, message: '该功能在工作台中不可用。', data: null }))
    return
  }
  if (req.method === 'GET' && url.pathname === '/api/ai/media/models') {
    try {
      await refreshMediaModels()
      const models = (await listMediaModels()).filter((model: { providerId: string }) => model.providerId === 'deepoperation')
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ code: 200, message: '成功', data: models.map(model => ({ ...model, supportsPrice: model.type === 'video' && model.supportsPrice })) }))
    } catch { res.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ code: 503, message: '无法读取工作台媒体模型。', data: null })) }
    return
  }
  if (req.method === 'GET' && url.pathname === '/api/ai/models') {
    try {
      await refreshWorkbenchModels()
      const models = (await listAiModels()).filter((model: { providerId: string }) => model.providerId === 'deepoperation')
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ code: 200, message: '成功', data: models }))
    } catch { res.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ code: 503, message: '无法读取工作台模型配置，请检查本地服务。', data: null })) }
    return
  }
  if (req.method === 'POST' && url.pathname === '/api/ai/media/generate') {
    try { await refreshMediaModels() }
    catch { res.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ code: 503, message: '无法读取工作台媒体模型配置。', data: null })); return }
  }
  if (req.method === 'POST' && (url.pathname === '/api/agent' || url.pathname === '/api/ai/generate')) {
    try { await refreshWorkbenchModels() }
    catch { res.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ code: 503, message: '无法读取工作台模型配置，请检查本地服务。', data: null })); return }
  }
  app(req, res)
})
// Keep the browser origin stable so FreeCut's local drafts survive a restart.
const portFile = resolve(data, 'canvasPort')
const savedPort = Number(await readFile(portFile, 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error
  return ''
}))
const preferredPort = Number.isInteger(savedPort) && savedPort >= 1024 && savedPort <= 65535 ? savedPort : 0
function listen(port: number) {
  return new Promise<void>((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject)
      resolveListen()
    })
  })
}
await listen(preferredPort)

const address = server.address()
if (!address || typeof address === 'string') throw new Error('无法监听视频画布本地端口')
if (!preferredPort) {
  const temporary = portFile + '.' + randomBytes(8).toString('hex')
  await writeFile(temporary, String(address.port) + '\n', { mode: 0o600 })
  await rename(temporary, portFile)
}
const { initializeMcpRuntime, getMcpRuntime } = await import(resolve(root, 'apps/server/src/utils/mcp/runtime.ts'))
await initializeMcpRuntime(app, `http://127.0.0.1:${address.port}`, resolve(root, 'packages/mcp/src/stdio.ts'), process.execPath, { Cookie: `${cookieName(address.port)}=${session}` })
const mcp = getMcpRuntime()
if (!mcp.endpoint) throw new Error(`无法启动视频画布服务：${mcp.error || '未知错误'}`)
process.stdout.write(`DEEP_OPERATION_READY ${JSON.stringify({ port: address.port, mcp: mcp.endpoint, token })}\n`)
