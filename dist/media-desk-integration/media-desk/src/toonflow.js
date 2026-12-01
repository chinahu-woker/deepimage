import { setTimeout as delay } from 'node:timers/promises'
import { prepareShotVideo } from './prepare-shot-video.js'
import { defaultVideoRoute } from './video-runner.js'
import { spawn } from 'node:child_process'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { constants, createReadStream, createWriteStream } from 'node:fs'
import { createServer } from 'node:http'
import { access, copyFile, mkdir, mkdtemp, readFile, realpath, rename, rm, stat } from 'node:fs/promises'
import { basename, dirname, isAbsolute, resolve } from 'node:path'
import desktopRuntime from '../../src/desktop-runtime.cjs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { streamChat, textCatalog } from './toonflow-text.js'
import { serveCanvasSpeech, serveFreeCutAudio } from './freecut-audio.js'
import { pipeline } from 'node:stream/promises'
import { REFERENCE_LIMITS, referenceLimitError } from '../../src/reference-limits.js'
import { squareImageSize } from '../../src/image-sizes.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { captureLinkedVideo, fitReferenceVideos, measureReference } from './reference-duration.js'
import { responseFor } from './openfilm-reference.js'
import { projectMedia } from './project-board.js'
import { syncStoryboardLinks } from './storyboard-links.js'
import { inConversation } from './project-chat.js'
import { uploadWorkflowMedia } from './workflow-materials.js'
import { isWanMixedVideo } from '../../src/video-pricing.js'
import { applyOps } from './ops.js'
import { tr } from './i18n.js'
import { MAX_STORYBOARD_SHOTS } from './settings.js'
import { VideoRunner } from './video-runner.js'
import { getActiveVideoVersionId, getShotVideoByRequest, getShotVideoTask, getShotVideoVersions } from './video-versions.js'
import { mediaFingerprint } from './creative-quality.js'

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const runtimeRoot = resolve(pluginRoot, '../toonflow-integration')
const bunPath = resolve(pluginRoot, '../toonflow-runtime/node_modules/.bin/bun')
export const mediaModelId = (kind, id) => `${kind}-${createHash('sha256').update(id).digest('hex').slice(0, 32)}`
export const canvasSpeechId = (accountId,id) => mediaModelId('audio',JSON.stringify([accountId,id]))
export function canvasMediaProgress(task) {
  const status = {running:'generating',succeeded:'completed',failed:'failed',interrupted:'unknown',cancelled:'cancelled'}[task?.state]
  if (status) return {status,...(['failed','unknown'].includes(status) && task.result?.message && {error:task.result.message})}
}
const resolutionTier = /^(480p|720p|1080p|4k)$/i
const concreteResolution = (model, duration, resolution) => {
  if (resolution && resolution !== 'default') return resolution
  const offered = model?.durationResolutionMap?.filter(tier => tier.duration.includes(duration)).flatMap(tier => tier.resolution) ?? []
  return ['480p', '720p', '1080p', '4k'].find(key => offered.includes(key))
}
const canvasVideoRatios = ['16:9', '9:16', '1:1', '4:3', '3:4']

const canvasMediaTypes = { image: { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' },
  video: { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' },
  audio: { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/flac': 'flac', 'audio/opus': 'opus' } }

export function canvasMediaOutput(task,generation) {
  const {kind,nodeId,requestId} = generation
  if (!['image','audio'].includes(kind) || !/^[\w.-]{1,256}$/.test(nodeId) || nodeId === '.' || nodeId === '..' ||
    !/^[a-f\d-]{36}$/i.test(requestId) || task?.state !== 'succeeded' || !Array.isArray(task.result?.data)) return
  const prefix = `assets/${nodeId}/${kind}${requestId.replaceAll('-','')}`
  return task.result.data.find(row=>row?.mediaType === kind && Object.hasOwn(canvasMediaTypes[kind],row.mimeType) &&
    typeof row.path === 'string' && row.path.startsWith(prefix) && /^\d+\.[a-z\d]+$/i.test(row.path.slice(prefix.length)))
}

async function importCanvasAsset(folder, store, src, kind, limit = 100 * 1024 * 1024, checkedAsset) {
  const local = /^\/?media-desk\/(assets|files)\/([\w.-]+\.(jpe?g|png|webp|gif|mp4|mov|m4v|webm|mp3|wav|m4a|aac|ogg|opus|flac|pcm))$/i.exec(src)
  await mkdir(folder, { recursive: true, mode: 0o700 })
  if (local) {
    const source = resolve(local[1] === 'files' ? store.filesDir : resolve(pluginRoot, 'media-desk/assets'), local[2])
    const info = await stat(source)
    if (!info.isFile() || !info.size || info.size > limit) throw new Error(`文件缺失或超过 ${limit / 1024 / 1024} MB。`)
    if (checkedAsset) {
      if (mediaFingerprint(local[2],info) !== checkedAsset) throw new Error('文件已变化，请重新检查。')
      const filename = 'checked-' + createHash('sha256').update(checkedAsset).digest('hex') + '.' + local[2].split('.').at(-1)
      const destination = resolve(folder,filename)
      if (await stat(destination).then(file => file.isFile() && file.size === info.size, () => false)) return filename
      const temp = destination + '.' + randomBytes(8).toString('hex') + '.tmp'
      try {
        await copyFile(source,temp,constants.COPYFILE_EXCL)
        if (mediaFingerprint(local[2],await stat(source)) !== checkedAsset) throw new Error('文件已变化，请重新检查。')
        await rename(temp,destination)
        return filename
      } finally { await rm(temp,{force:true}) }
    }
    await copyFile(source, resolve(folder, local[2]), constants.COPYFILE_EXCL).catch(error => { if (error.code !== 'EEXIST') throw error })
    return local[2]
  }
  if (!/^https?:\/\//i.test(src)) throw new Error('不支持的素材地址。')
  const name = 'public-' + createHash('sha256').update(src).digest('hex')
  const types = canvasMediaTypes[kind]
  for (const ext of new Set(Object.values(types))) {
    const file = name + '.' + ext
    if (await stat(resolve(folder, file)).then(s => s.isFile() && s.size > 0, error => { if (error.code !== 'ENOENT') throw error; return false })) return file
  }
  const signal = AbortSignal.timeout(30000)
  const { response } = await responseFor(src, { accept: kind + '/*' }, signal)
  const ext = types[(response.headers['content-type'] || '').split(';')[0].trim().toLowerCase()]
  if (!ext || Number(response.headers['content-length']) > limit) {
    response.destroy()
    throw new Error('链接未返回支持的媒体格式，或文件超过 100 MB。')
  }
  const file = name + '.' + ext
  const temp = resolve(folder, name + '.' + randomBytes(8).toString('hex') + '.tmp')
  try {
    let size = 0
    await pipeline(response, async function* (chunks) {
      for await (const chunk of chunks) {
        size += chunk.length
        if (size > limit) throw new Error('文件超过 100 MB。')
        yield chunk
      }
    }, createWriteStream(temp, { flags: 'wx', mode: 0o600 }), { signal })
    if (!size) throw new Error('素材为空。')
    await rename(temp, resolve(folder, file))
    return file
  } finally { await rm(temp, { force: true }) }
}


export class Toonflow {
  constructor(root, { store, video, ctx, settings, activeCatalog, imageAdapter, audioAdapter, relayRequest, workflowKey } = {}) {
    this.data = resolve(root, 'toonflow')
    this.store = store
    this.video = video
    this.ctx = ctx
    this.activeCatalog = activeCatalog
    this.settings = settings
    this.imageAdapter = imageAdapter
    this.audioAdapter = audioAdapter
    this.relayRequest = relayRequest
    this.workflowKey = workflowKey
    this.videoSourceReceipts = new Map()
    if (store && video?.adapter) {
      // Free canvas nodes have their own jobs, outside the ordered storyboard.
      this.canvasVideo = new VideoRunner({ settings, adapter: video.adapter, store: {
        root: resolve(this.data, 'canvas-videos'),
        filesDir: store.filesDir,
        read: async () => ({ items: (await store.read()).canvasVideoJobs || [] }),
        mutate: (label, change, options) => store.mutate(label, state => change({ items: state.canvasVideoJobs || [] }), options),
      } })
    }
    this.child = null
    this.ready = null
    this.starting = null
    this.exploreClones = new Map()
  }

  async start() {
    if (this.ready && this.child && this.child.exitCode === null) return this.publicInfo()
    if (this.starting) return this.starting
    this.starting = this.launch().catch(error => { this.stop(); throw error }).finally(() => { this.starting = null })
    return this.starting
  }

  cloneExplore(projectId) {
    if (typeof projectId !== 'string' || !projectId.trim() || projectId.length > 200) {
      throw Object.assign(new Error(tr('探索项目 ID 无效')), { status: 400 })
    }
    if (this.exploreClones.has(projectId)) return this.exploreClones.get(projectId)
    const pending = this.importExploreProject(projectId).finally(() => this.exploreClones.delete(projectId))
    this.exploreClones.set(projectId, pending)
    return pending
  }

  async importExploreProject(projectId) {
    const findClone = state => state.items.find(row => row.exploreProjectId === projectId)
    const existing = findClone(await this.store.read())
    if (existing) return existing

    await this.start()
    const { origin, cookie } = await this.canvasHttpSession()
    const post = async (path, data, timeout = 25000) => {
      const response = await fetch(origin + path, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(timeout),
        headers: { cookie, origin, 'content-type': 'application/json', 'x-toonflow-workspace': '1' }, body: JSON.stringify(data),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || result?.code !== 200 || !result.data) {
        throw new Error(result?.message || tr('克隆项目失败，请重试。'))
      }
      return result.data
    }
    const project = await post('/api/channel/community/getExploreProject', { projectId })
    const { downloadUrl } = await post('/api/channel/community/getExploreDownload', { projectId })
    const root = resolve(await realpath(this.data), 'workspaces')
    await mkdir(root, { recursive: true, mode: 0o700 })
    if (await realpath(root) !== root) throw new Error(tr('克隆项目目录无效。'))
    const staging = await mkdtemp(resolve(root, '.explore-'))
    let moved
    try {
      const { directory, canvasId } = await post('/api/workspaces/clone', { directory: staging, url: downloadUrl, name: project.title }, 315000)
      if (typeof directory !== 'string' || dirname(directory) !== staging || await realpath(directory) !== directory ||
        typeof canvasId !== 'string' || canvasId.length > 256 || isAbsolute(canvasId) || !/\.json$/i.test(canvasId) ||
        canvasId.split('/').some(part => !part || part === '..' || part === '.') || /[\\\x00]/.test(canvasId)) {
        throw new Error(tr('克隆项目目录无效。'))
      }
      return await this.store.mutate(tr('克隆探索项目'), async draft => {
        const concurrent = findClone(draft)
        if (concurrent) return concurrent
        const { receipts, errors } = applyOps(draft, [{ op: 'add_item', kind: 'video', title: project.title, body: project.description,
          source: 'Toonflow', ...(project.videoUrl ? { media: { src: project.videoUrl, poster: project.coverUrl } } : {}) }])
        const item = draft.items.find(row => row.id === receipts[0]?.target)
        if (!item) throw new Error(errors[0] || tr('克隆项目失败，请重试。'))
        const destination = resolve(root, item.id)
        await rename(directory, destination)
        moved = { id: item.id, directory: destination }
        item.exploreProjectId = projectId
        item.videoProject = { ratio: '16:9', seconds: 5, style: '', shots: [], status: 'storyboard', createdAt: item.createdAt,
          toonflow: { directory: destination, canvasId, shots: {} } }
        return item
      })
    } catch (error) {
      if (moved) {
        const state = await this.store.read().catch(() => null)
        if (state && !state.items.some(row => row.id === moved.id)) await rm(moved.directory, { recursive: true, force: true }).catch(() => {})
      }
      throw error
    } finally { await rm(staging, { recursive: true, force: true }).catch(() => {}) }
  }

  async launch() {
    const launcher = resolve(pluginRoot, 'media-desk/toonflow/launcher.ts')
    const bundled = desktopRuntime.packaged ? await desktopRuntime.prepare() : undefined
    const bun = process.env.DEEP_OPERATION_BUN || bundled?.bun || bunPath
    const root = process.env.DEEP_OPERATION_TOONFLOW_ROOT || bundled?.canvas || runtimeRoot
    this.root = root
    try {
      await Promise.all([access(launcher), access(bun), access(resolve(root, 'build/web/index.html')), access(resolve(root, 'apps/server/src/app.ts'))])
    } catch {
      throw new Error('视频画布本地环境未准备好，请检查运行时和前端资源。')
    }
    await mkdir(this.data, { recursive: true, mode: 0o700 })
    await this.startBroker()
    this.bootstrap = randomBytes(32).toString('hex')
    const child = spawn(bun, [launcher], {
      cwd: resolve(root, 'apps/server'),
      env: { ...process.env, ...(bundled && { PATH: [bundled.bin, process.env.PATH].join(process.platform === 'win32' ? ';' : ':') }), DEEP_OPERATION_TOONFLOW_ROOT: root, DEEP_OPERATION_TOONFLOW_DATA: this.data, DEEP_OPERATION_TOONFLOW_BOOTSTRAP: this.bootstrap, DEEP_OPERATION_TOONFLOW_BROKER: this.brokerUrl, DEEP_OPERATION_TOONFLOW_BROKER_TOKEN: this.brokerToken, DEEP_OPERATION_TOONFLOW_PROVIDER: resolve(pluginRoot, 'media-desk/toonflow/provider.ts') },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    this.child = child
    let stderr = ''
    child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-3000) })
    child.once('exit', () => { if (this.child === child) { this.child = null; this.ready = null } })
    return new Promise((resolveStart, reject) => {
      let output = ''
      let settled = false
      const finish = (error, ready) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        if (error) { child.kill(); reject(error); return }
        this.ready = ready
        resolveStart(this.publicInfo())
      }
      const timer = setTimeout(() => finish(new Error('视频画布本地服务启动超时。')), 60_000)
      child.once('error', err => finish(new Error(`无法启动视频画布：${err.message}`)))
      child.once('exit', code => finish(new Error(`视频画布启动失败（${code}）：${stderr.slice(-500)}`)))
      child.stdout.on('data', chunk => {
        output = (output + chunk.toString()).slice(-10000)
        const line = output.split('\n').find(row => row.startsWith('DEEP_OPERATION_READY '))
        if (!line) return
        try {
          const info = JSON.parse(line.slice('DEEP_OPERATION_READY '.length))
          if (!Number.isInteger(info.port) || !/^http:\/\/127\.0\.0\.1:\d+\/mcp$/.test(info.mcp) || typeof info.token !== 'string') throw new Error('本地服务返回无效信息')
          finish(null, info)
        } catch (err) { finish(new Error(`视频画布启动信息无效：${err.message}`)) }
      })
    })
  }

  async startBroker() {
    if (this.broker) return
    this.brokerStarting ||= this.openBroker().finally(() => { this.brokerStarting = null })
    return this.brokerStarting
  }

  async openBroker() {
    if (!this.store || !this.video) throw new Error('工作台视频服务不可用。')
    this.brokerToken = randomBytes(32).toString('hex')
    const expected = Buffer.from(`Bearer ${this.brokerToken}`)
    const preparingVideo = new Set()
    const server = createServer(async (req, res) => {
      const send = (status, value) => { if (!res.destroyed) { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(value)) } }
      let preparation
      let startingRunner = false
      try {
        const actual = Buffer.from(req.headers.authorization || '')
        if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '') || req.headers.origin || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
          return send(403, { error: '未授权' })
        }
        const url = new URL(req.url || '/', 'http://127.0.0.1')
        if (url.pathname.startsWith('/freecut-audio/')) return await serveFreeCutAudio(this, url.pathname, req, res, send)
        if (req.method === 'POST' && url.pathname === '/audio') return await serveCanvasSpeech(this,req,res,canvasSpeechId)
        if (req.method === 'GET' && url.pathname === '/models') {
          return send(200, { models: await textCatalog(this.ctx, this.settings, this.activeCatalog?.()) })
        }
        if (req.method === 'GET' && url.pathname === '/media-models') {
          const accountId = this.activeCatalog?.()?.id
          const [images, videos, settings, speech] = await Promise.all([this.imageAdapter?.listCanvas?.() ?? this.imageAdapter?.list?.() ?? [],
            this.listVideoModels(),this.settings.readRaw(),accountId && this.audioAdapter?.listRelaySpeech?.()])
          const defaultImage = await this.imageAdapter?.info(settings.modelDefaults?.image || '')
          const preferred = await this.pickVideoModel('default', videos)
          return send(200, {
            images: images.map(p => ({ id: mediaModelId('image', p.id), aliases: p.aliases?.map(id => mediaModelId('image', id)), label: p.label, icon: p.icon, description: p.description, route: p.route, imageRatios: p.imageRatios ?? Object.keys(squareImageSize), imageSizes: p.imageSizes ?? ['1K'], rules: p.rules ?? [], mode:p.mode ?? ['text'], imageReferenceLimit:p.imageReferenceLimit, imageReferenceSizes:p.imageReferenceSizes })),
            defaultImage: defaultImage?.ready && defaultImage.provider ? mediaModelId('image', defaultImage.provider) : null,
            videos: videos.map(p => ({ id: mediaModelId('video', p.id), aliases: p.aliases?.map(id => mediaModelId('video', id)), label: p.label, icon: p.icon, description: p.description, route: p.route, durationResolutionMap: p.durationResolutionMap, videoRatios: p.videoRatios, mode: p.mode, audio: p.audio, unavailableReason: p.unavailableReason })),
            defaultVideo: preferred ? mediaModelId('video', preferred.id) : null,
            audios: accountId && this.activeCatalog?.()?.id === accountId ? [...(speech?.models || [])]
              .sort((a,b)=>Number(b.id === speech.defaultId)-Number(a.id === speech.defaultId))
              .map(model=>({id:canvasSpeechId(accountId,model.id),label:model.label})) : [],
          })
        }
        if (req.method === 'POST' && url.pathname === '/video-price') {
          const chunks = []; let size = 0
          for await (const chunk of req) { size += chunk.length; if (size > 4096) return send(413, { error: '估价参数过长。' }); chunks.push(chunk) }
          const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          const model = await this.pickVideoModel(input?.model)
          if (typeof input?.itemId === 'string' && input.itemId) {
            const item = (await this.store.read()).items.find(row => row.id === input.itemId)
            input.hasReferences ??= item?.creativeReferences?.some(row => ['image', 'video', 'audio'].includes(row.kind))
            const shot = item?.videoProject?.shots?.[input.index]
            if (!shot || (input.expectedRatio && item.videoProject.ratio !== input.expectedRatio)) return send(200, {
              price: '暂无费用估算', tips: '请检查分镜是否存在、节点比例是否与项目一致。',
            })
          }
          input.resolution = concreteResolution(model, input.duration, input.resolution)
          const price = model && this.video.adapter.estimate ? await this.video.adapter.estimate(model.id, input)
            : { price: '暂无费用估算', tips: '请先选择已同步的视频模型。' }
          return send(200, price)
        }
        if (req.method === 'POST' && url.pathname === '/v1/chat/completions') {
          const chunks = []; let size = 0
          for await (const chunk of req) { size += chunk.length; if (size > 32 * 1024 * 1024) return send(413, { error: { message: '模型请求过大，请减少图片或压缩后重试。' } }); chunks.push(chunk) }
          return await streamChat(this.ctx, this.settings, JSON.parse(Buffer.concat(chunks).toString('utf8')), req, res, resolve(this.data, 'model-replay'), this.activeCatalog?.())
        }
        if (req.method === 'POST' && url.pathname === '/image') {
          const maxReferenceBytes = 20 * 1024 * 1024
          const chunks = []; let size = 0
          for await (const chunk of req) { size += chunk.length; if (size > Math.ceil(maxReferenceBytes / 3) * 4 + 32768) return send(413, { error:'参考图和蒙版合计不能超过 20 MB。' }); chunks.push(chunk) }
          let input
          try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return send(400, { error:'图片参数无效。' }) }
          if (!input || typeof input !== 'object') return send(400, { error:'图片参数无效。' })
          if (typeof input.prompt !== 'string' || !input.prompt.trim() || input.prompt.length > 8000) return send(400, { error: '图片提示词无效。' })
          if (!this.imageAdapter) return send(503, { error: '工作台生图服务不可用。' })
          let selected = (await this.settings.readRaw()).modelDefaults?.image || ''
          if (input.model && input.model !== 'image-default') {
            const provider = (await this.imageAdapter.list()).find(p => [p.id, ...(p.aliases || [])].some(id => mediaModelId('image', id) === input.model))
            if (!provider) return send(400, { error: '所选图片模型已不存在，请重新选择。' })
            selected = provider.id
          }
          const imageSettings = await this.imageAdapter.info(selected)
          if (!imageSettings.ready) return send(400, { error: '所选图片模型不可用，请在工作台工具设置中检查服务商和密钥。' })
          const levels = imageSettings.levels ?? { '1K': imageSettings.sizesByRatio ?? squareImageSize }
          const tier = input.size === '1024' || input.size == null ? '1K' : input.size
          if (typeof tier !== 'string' || !Object.hasOwn(levels, tier)) return send(400, { error: '当前图片模型不支持所选清晰度，请重新选择。' })
          const sizes = levels[tier]
          for (const field of ['quality', 'background']) {
            if (input[field] === undefined) continue
            const rule = imageSettings.rules?.find(row => row.field === field)
            if (!rule?.options.some(option => option.value === input[field])) return send(400, { error: '当前图片模型不支持所选画质或背景，请重新选择。' })
          }
          if (typeof input.ratio !== 'string' || !Object.hasOwn(sizes, input.ratio)) return send(400, { error: '当前图片模型不支持所选比例，请重新选择。' })
          const controller = new AbortController()
          const references = input.images === undefined ? [] : input.images
          if (!Array.isArray(references) || references.length > 16 || (input.mask && !references.length)) return send(400, { error:'参考图须在 16 张以内，蒙版需要搭配参考图。' })
          if (references.length && Number.isInteger(imageSettings.imageReferenceLimit) && references.length > imageSettings.imageReferenceLimit) {
            return send(422, { error:imageSettings.imageReferenceLimit ? `所选模型最多支持 ${imageSettings.imageReferenceLimit} 张参考图。` : '所选模型仅支持文生图。' })
          }
          if (references.length && Array.isArray(imageSettings.imageReferenceSizes) && !imageSettings.imageReferenceSizes.includes(tier)) {
            return send(422, { error:'所选模型的参考图模式仅支持 ' + imageSettings.imageReferenceSizes.join('、') + '。' })
          }
          let total = 0
          const decode = (input, mask = false) => {
            const mimeType = input?.mimeType
            if (typeof mimeType !== 'string' || !(mask ? ['image/png'] : ['image/png','image/jpeg','image/webp']).includes(mimeType) ||
                typeof input.data !== 'string' || input.data.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(input.data)) {
              throw Object.assign(new Error(mask ? '请使用 PNG 蒙版。' : '请使用 PNG、JPG 或 WebP 参考图。'), { status:400 })
            }
            const bytes = Buffer.from(input.data, 'base64')
            total += bytes.length
            if (total > maxReferenceBytes) throw Object.assign(new Error('参考图和蒙版合计不能超过 20 MB。'), { status:413 })
            const valid = mimeType === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
              : mimeType === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
              : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
            if (!valid) throw Object.assign(new Error('参考图内容与文件格式不匹配。'), { status:400 })
            return { bytes, mimeType }
          }
          const images = references.map(reference => decode(reference))
          const mask = input.mask ? decode(input.mask, true) : undefined
          const cancel = () => { if (!res.writableEnded) controller.abort() }
          res.once('close', cancel)
          let result
          try { result = await this.imageAdapter.generate(imageSettings, input.prompt, { size:sizes[input.ratio], quality:input.quality, background:input.background,
            ...(images.length && { images }), ...(mask && { mask }), signal:controller.signal }) }
          catch (error) {
            if (error.httpStatus === 401 || error.httpStatus === 403 || error.code === 'MISSING_PROVIDER_CREDENTIAL') {
              return send(error.httpStatus || 401, { error:error.message, ...(error.httpStatus === 401 && { credentialRejected:true }) })
            }
            if ([413, 415].includes(error.httpStatus)) return send(error.httpStatus, { error:error.message })
            if (error.definiteRejection) return send(422, { error: error.message })
            throw error
          }
          finally { res.off('close', cancel) }
          const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' }[result.ext]
          if (!mime || !result.buffer?.length) return send(502, { error: '图片模型未返回有效图片。' })
          res.writeHead(200, { 'content-type': mime, 'content-length': result.buffer.length, 'cache-control': 'no-store' }); res.end(result.buffer); return
        }
        let input
        if (req.method === 'POST' && url.pathname === '/jobs') {
          const chunks = []; let size = 0
          for await (const chunk of req) { size += chunk.length; if (size > 32 * 1024 * 1024 + 32768) return send(413, { error: '本地参考素材总量不能超过 24 MB。' }); chunks.push(chunk) }
          input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        } else if (req.method === 'GET' && ['/jobs', '/file'].includes(url.pathname)) {
          input = { itemId: url.searchParams.get('itemId'), index: Number(url.searchParams.get('index')), requestId: url.searchParams.get('requestId') }
        } else return send(404, { error: '接口不存在' })
        const { itemId, index, requestId } = input || {}
        const standalone = itemId === '' && index === 0
        if (typeof itemId !== 'string' || (!standalone && !/^[\w-]{1,128}$/.test(itemId)) || !Number.isInteger(index) || index < 0 || index >= MAX_STORYBOARD_SHOTS || typeof requestId !== 'string' || !/^[\w-]{1,128}$/.test(requestId)) return send(400, { error: '视频任务参数无效' })
        const runner = standalone ? this.canvasVideo : this.video
        if (!runner) return send(503, { error: '工作台视频服务不可用。' })
        const id = standalone ? requestId : itemId
        const lookup = async () => {
          const state = await this.store.read()
          return (standalone ? state.canvasVideoJobs : state.items)?.find(row => row.id === id)?.videoProject
        }
        let project = await lookup()
        let shot = project?.shots?.[index]
        if (!standalone && !shot) return send(404, { error: '分镜不存在' })
        let video = getShotVideoByRequest(shot, requestId)
        const jobKey = JSON.stringify([itemId, index, requestId])
        if (req.method === 'POST') {
          if (!video) {
            if (shot && shot.storyboardKey !== input.expectedShotKey) return send(409,{
              error:'分镜顺序已变化，请重新同步画布后再生成。',code:'STALE_CANVAS_BINDING',
            })
            if (preparingVideo.has(jobKey)) return send(200, { status:'submitting' })
            preparingVideo.add(jobKey)
            preparation = jobKey
            const controller = new AbortController()
            res.once('close', () => {
              if (!res.writableFinished) controller.abort(Object.assign(new Error('视频任务已取消。'), { status:400, definiteRejection:true }))
            })
            const accountId = this.activeCatalog?.()?.id
            if (input.expectedAccountId != null && input.expectedAccountId !== accountId) {
              return send(409,{error:'预览时的中转站账户已切换，请重新生成预览。',code:'CANVAS_VIDEO_NOT_SUBMITTED'})
            }
            const candidate = this.videoSourceReceipts.get(req.headers['x-deepoperation-video-source'])
            const receipt = candidate?.jobKey === jobKey ? candidate : undefined
            const checkSubmit = state => {
              controller.signal.throwIfAborted()
              if (this.activeCatalog?.()?.id !== accountId) throw Object.assign(new Error('中转站账户已切换，请重新生成。'), { status:409, definiteRejection:true })
              if (state) receipt?.guard?.(state)
            }
            const expectedDuration = input.expectedDuration ?? input.duration
            if (!Number.isInteger(input.duration) || input.duration < 1 || input.duration > 60) return send(400, { error: '请选择有效的视频时长。' })
            const expectedRatio = input.expectedRatio || input.ratio
            if (shot && (expectedRatio !== project.ratio || expectedDuration !== shot.seconds)) return send(409, { error: '项目比例或分镜时长已变化，请重新打开该项目的画布。', code: 'STALE_CANVAS_BINDING' })
            const current = getShotVideoTask(shot)
            if (current && !['ready', 'failed'].includes(current.status)) return send(409, { error: '这一镜还有未确认的任务，请在工作台查看原任务。' })
            if (!standalone && (typeof input.expectedPrompt !== 'string' || typeof input.expectedSource !== 'string')) return send(400, { error: '请重新打开该项目的画布后再生成。' })
            const model = await this.pickVideoModel(input.model || 'default')
            if (!model) return send(400, { error: '请在节点里选择一个已同步的视频模型。' })
            if (input.expectedProvider != null && input.expectedProvider !== model.id) {
              return send(409, { error:'已确认的视频模型线路已变化，请更新生成预览。' })
            }
            if (model.unavailableReason) return send(400, { error: model.unavailableReason })
            input.resolution = concreteResolution(model, input.duration, input.resolution)
            if (input.resolution && !resolutionTier.test(input.resolution)) return send(400, { error: '请选择有效的输出分辨率。' })
            if (model.durationResolutionMap && !model.durationResolutionMap.some(tier => tier.duration.includes(input.duration) && (!input.resolution || tier.resolution.includes(input.resolution.toLowerCase())))) {
              return send(400, { error: '所选视频模型不支持这个时长或分辨率。' })
            }
            const ratios = model.durationResolutionMap?.find(tier => tier.ratios && tier.resolution.includes(input.resolution?.toLowerCase()))?.ratios || model.videoRatios || canvasVideoRatios
            if (!ratios.length && !canvasVideoRatios.includes(input.ratio)) input.ratio = canvasVideoRatios.includes(expectedRatio) ? expectedRatio : '16:9'
            if (ratios.length && !ratios.includes(input.ratio)) return send(400, { error: '所选视频模型不支持这个比例。' })
            const options = { resolution: input.resolution || undefined, generateAudio: model.audio === 'optional' && typeof input.generateAudio === 'boolean' ? input.generateAudio : undefined }
            if (input.referenceMedia !== undefined) {
              const recordSources = receipt?.record
              const refs = input.referenceMedia
              if (!Array.isArray(refs) || refs.some(ref => !ref || !['image', 'video', 'audio'].includes(ref.kind))) return send(400, { error: '视频参考素材无效。' })
              const countError = referenceLimitError(refs.map(ref => ({ kind: ref.kind })), { requireDuration: false })
              if (countError) return send(400, { error: countError })
              if (refs.length && !model.mode?.some(mode => mode !== 'text')) return send(400, { error: '所选模型仅支持文生视频。' })
              if (refs.some(ref => ref.kind !== 'image') && !model.mode?.some(mode => Array.isArray(mode) && ['image','video','audio'].every(kind =>
                refs.filter(ref => ref.kind === kind).length <= Number(mode.find(field => field.startsWith(kind + 'Reference:'))?.split(':')[1] || 0)))) {
                return send(400, { error:'所选模型不支持这组参考素材，请选择兼容的模型或工作流。' })
              }
              const verified = []
              const pendingUploads = []
              const videoReferences = []
              const wanMixed = isWanMixedVideo(model.label)
              let publicVideos
              for (const [position,ref] of refs.entries()) {
                const local = typeof ref.url === 'string' && /^data:(video\/mp4|audio\/(?:wav|mpeg));base64,([a-zA-Z0-9+/]+={0,2})$/.exec(ref.url)
                const archived = ref.kind === 'video' && ref.archived === true
                if (archived && !receipt?.readArchived) return send(400, {error:'历史参考片段不可用，请从原任务重试。'})
                if (archived || local && (ref.kind === 'video' || wanMixed && ref.kind === 'audio') && local[1].startsWith(ref.kind + '/')) {
                  const data = archived ? await receipt.readArchived(position,controller.signal) : Buffer.from(local[2], 'base64')
                  const duration = await measureReference(ref.kind, { data }, controller.signal)
                  const entry = { kind:ref.kind, url:'', duration }
                  const upload = { entry, data, mime:archived ? 'video/mp4' : local[1] }
                  pendingUploads.push(upload)
                  if (ref.kind === 'video') videoReferences.push({ entry, source: { data }, upload,position })
                  verified.push(entry)
                } else if (ref.kind === 'video') {
                  let src = ref.url
                  if (ref.sourceFile) {
                    if (!publicVideos) {
                      const { items } = await this.store.read()
                      publicVideos = new Map(items.filter(row => standalone || row.id === itemId).flatMap(projectMedia)
                        .filter(row => row.kind === 'video' && /^https?:\/\//i.test(row.src))
                        .map(row => ['public-' + createHash('sha256').update(row.src).digest('hex'), row.src]))
                    }
                    src = publicVideos.get(String(ref.sourceFile).replace(/\.(mp4|mov|webm)$/, ''))
                  }
                  if (typeof src !== 'string' || !/^https?:\/\//i.test(src)) return send(400, { error:'请使用 MP4 参考视频或公开视频直链。' })
                  const captured = recordSources && await captureLinkedVideo(src,controller.signal)
                  const source = captured ? {data:captured.data} : {url:src}
                  const entry = { kind:'video', url:src, duration:captured ? captured.duration : await measureReference('video',source,controller.signal) }
                  videoReferences.push({entry,source,position,captured})
                  verified.push(entry)
                } else {
                  if (wanMixed && ref.kind === 'audio') return send(400, { error:'万相 3.0 请使用 WAV 或 MP3 音频。' })
                  if (typeof ref.url !== 'string' || !ref.url.startsWith('data:' + ref.kind + '/') ||
                      !/^data:(?:image|audio)\/[a-z0-9.+-]+;base64,[a-zA-Z0-9+/]+=*$/.test(ref.url) ||
                      (ref.role && (ref.kind !== 'image' || !['first_frame', 'last_frame'].includes(ref.role)))) return send(400, { error: '视频参考素材无效。' })
                  const duration = ref.kind === 'audio' ? await measureReference('audio', { data: Buffer.from(ref.url.slice(ref.url.indexOf(',') + 1), 'base64') }) : undefined
                  verified.push({ kind: ref.kind, url: ref.url, ...(duration !== undefined ? { duration } : {}), ...(ref.role ? { role: ref.role } : {}) })
                }
              }
              const videoLimit = wanMixed ? Math.min(REFERENCE_LIMITS.seconds, 30 - input.duration) : REFERENCE_LIMITS.seconds
              if (videoReferences.length && videoLimit <= 0) return send(400, { error:'万相 3.0 的参考视频和输出视频合计最多 30 秒。' })
              const trimmed = await fitReferenceVideos(videoReferences,videoLimit,controller.signal)
              for (const [{entry,upload}, prepared] of trimmed) {
                entry.duration = prepared.duration
                entry.url = ''
                if (upload) upload.data = prepared.data
                else pendingUploads.push({ entry, data:prepared.data, mime:'video/mp4' })
              }
              const referenceError = referenceLimitError(verified, { requireVisual: false })
              if (referenceError) return send(400, { error:referenceError })
              if (pendingUploads.length) {
                checkSubmit()
                const key = accountId && await this.workflowKey?.(accountId)
                if (!key) return send(400, { error:'上传参考视频或音频需要工作流素材上传权限。请在模型配置中同步工作流。' })
                for (const { entry, data, mime } of pendingUploads) {
                  checkSubmit()
                  entry.url = await uploadWorkflowMedia({ key, mime, bytes:data.length, body:data, signal:controller.signal })
                }
              }
              if (recordSources) {
                const captured = videoReferences.flatMap(row=>{
                  const segment = trimmed.get(row)
                  if (segment) return [{...segment,position:row.position,extension:'mp4',trimmed:true}]
                  if (row.captured) return [{...row.captured,position:row.position,trimmed:false}]
                  return []
                })
                if (captured.length) await recordSources(captured,controller.signal)
              }
              options.referenceMedia = verified
            }
            const activeVersionId = typeof input.expectedActiveVersionId === 'string' && input.expectedActiveVersionId.length <= 128 ? input.expectedActiveVersionId : undefined
            const selectionRevision = Number.isSafeInteger(input.expectedSelectionRevision) && input.expectedSelectionRevision >= 0 ? input.expectedSelectionRevision : undefined
            let expected = { ...options, prompt: input.expectedPrompt, source: input.expectedSource, ratio: expectedRatio, outputRatio: input.ratio, duration: expectedDuration, outputDuration: input.duration, activeVersionId, selectionRevision,
              canvasShotKey:standalone ? undefined : {key:input.expectedShotKey},
              expectedQuote:input.expectedQuote,keepActiveVersion:!standalone && input.keepActiveVersion === true,
              frozenPrompt:!standalone && input.frozenPrompt === true }
            const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : undefined
            if (prompt?.length > VIDEO_PROMPT_LIMIT) return send(400, { error: `视频提示词最多 ${VIDEO_PROMPT_LIMIT} 字。` })
            if (standalone) {
              const { ratio, duration } = input
              if (!prompt) return send(400, { error: '请填写提示词并检查视频比例和时长。' })
              await this.store.mutate('准备画布视频任务', state => {
                state.canvasVideoJobs ||= []
                if (!state.canvasVideoJobs.some(row => row.id === id)) {
                  state.canvasVideoJobs.push({ id, videoProject: { ratio, shots: [{ prompt, seconds: duration }] } })
                }
              }, { undoable: false })
              expected = { ...options, prompt, source: '', ratio, duration, expectedQuote:input.expectedQuote }
            }
            const replacing = !standalone && shot?.video?.status === 'ready'
            checkSubmit()
            startingRunner = true
            await runner.start(id, index, requestId, replacing ? undefined : prompt, expected, model.id, replacing ? { prompt } : undefined, checkSubmit)
          } else if (video.status === 'waiting' && video.taskId) {
            await runner.resume(id, index, video)
          }
          project = await lookup()
          shot = project?.shots?.[index]
          video = getShotVideoByRequest(shot, requestId)
        }
        if (req.method === 'GET' && !video) {
          if (url.pathname === '/jobs' && preparingVideo.has(jobKey)) return send(200, { status:'submitting' })
          if (standalone) return send(404, { code:'CANVAS_VIDEO_NOT_SUBMITTED', error:'上次视频任务未提交到供应商，可以保留素材和提示词重新生成。' })
          return send(409, { error: '视频任务已变化，请返回工作台查看。' })
        }
        if (url.pathname === '/file') {
          const match = /^media-desk\/files\/([\w.-]+\.(mp4|webm|mov))$/.exec(video?.src || '')
          if (video?.status !== 'ready' || !match) return send(404, { error: '视频尚未就绪' })
          const path = resolve(this.store.filesDir, match[1]); const info = await stat(path)
          if (!info.isFile() || !info.size || info.size > 100 * 1024 * 1024) return send(413, { error: '视频文件超出画布限制' })
          res.writeHead(200, { 'content-type': match[2] === 'mov' ? 'video/quicktime' : `video/${match[2]}`, 'content-length': info.size, 'cache-control': 'no-store' })
          createReadStream(path).pipe(res); return
        }
        if (req.method === 'GET' && url.searchParams.get('resume') === '1' && video?.status === 'waiting' && video.taskId) await runner.resume(id, index, video)
        const polling = video?.status === 'waiting' && runner.jobs?.has(`${id}:${index}`)
        return send(200, { status: polling ? 'processing' : video?.status || 'submitting', message: video?.message || '', ...(video?.credentialRejected && {credentialRejected:true}) })
      } catch (error) {
        if (res.headersSent) return res.end()
        if (req.url?.startsWith('/v1/')) return send(error.status || 500, { error:{ message:error.message, type:'invalid_request_error' } })
        const code = error.paused ? 'CREATIVE_VIDEO_PAUSED' : preparation && !startingRunner ? 'CANVAS_VIDEO_NOT_SUBMITTED'
          : error.code === 'STALE_CANVAS_BINDING' ? error.code : undefined
        send(error.status || 500, { error:error.message, ...(code && { code }) })
      } finally {
        if (preparation) preparingVideo.delete(preparation)
      }
    })
    await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen) })
    this.broker = server
    this.brokerUrl = `http://127.0.0.1:${server.address().port}`
  }

  async submitCreativeVideo(input, {record,readArchived,guard} = {}) {
    await this.startBroker()
    const headers = {Authorization:'Bearer ' + this.brokerToken,'content-type':'application/json'}
    const ticket = (record || readArchived || guard) && randomBytes(24).toString('hex')
    if (ticket) {
      this.videoSourceReceipts.set(ticket,{jobKey:JSON.stringify([input.itemId,input.index,input.requestId]),record,readArchived,guard})
      headers['x-deepoperation-video-source'] = ticket
    }
    try {
      const response = await fetch(this.brokerUrl + '/jobs',{method:'POST',redirect:'error',signal:AbortSignal.timeout(180000),
        headers,body:JSON.stringify(input)})
      const data = await response.json()
      if (!response.ok) throw Object.assign(new Error(data.error || '视频任务提交失败。'),{status:response.status,
        paused:data.code === 'CREATIVE_VIDEO_PAUSED',
        definiteRejection:data.code === 'CANVAS_VIDEO_NOT_SUBMITTED' || [400,403,404,409,413,422].includes(response.status)})
      return data
    } finally { if (ticket) this.videoSourceReceipts.delete(ticket) }
  }

  async importCreativeMedia(target, src, kind = 'video', checkedAsset, fileLimit) {
    const extensions = kind === 'audio' ? 'mp3|wav|opus|aac|flac|ogg|m4a' : 'mp4|mov|webm|m4v'
    if (!new RegExp('^/?media-desk/files/[\\w.-]+\\.(?:' + extensions + ')$', 'i').test(src || '') &&
        !(kind === 'video' && /^https?:\/\//i.test(src || ''))) throw new Error('产物未保存为可剪辑的项目文件。')
    const filename = await importCanvasAsset(resolve(target.directory,'deepoperation'),this.store,src,kind,fileLimit,checkedAsset)
    const extension = filename.split('.').at(-1).toLowerCase()
    const mimeType = kind === 'audio' ? ({mp3:'audio/mpeg',opus:'audio/ogg',m4a:'audio/mp4'}[extension] || 'audio/' + extension)
      : extension === 'mov' ? 'video/quicktime' : extension === 'm4v' ? 'video/mp4' : 'video/' + extension
    return { path:'deepoperation/' + filename,mimeType }
  }

  listVideoModels() {
    const adapter = this.video?.adapter
    return adapter?.listCanvas?.() ?? adapter?.list?.() ?? []
  }

  async pickVideoModel(id, catalog) {
    if (typeof id !== 'string') return null
    const models = catalog ?? await this.listVideoModels()
    if (id !== 'default') return models.find(row=>mediaModelId('video',row.id) === id) ||
      models.find(row=>(row.aliases || []).some(alias=>mediaModelId('video',alias) === id))
    const settings = await this.settings?.readRaw?.()
    const selected = settings?.modelDefaults?.video
    return defaultVideoRoute(models, selected) ?? null
  }

  publicInfo() {
    return { url: `http://127.0.0.1:${this.ready.port}/__deepoperation_connect?key=${this.bootstrap}` }
  }

  async canvasHttpSession() {
    const {url} = this.publicInfo()
    const origin = new URL(url).origin
    const session = await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(5000)})
    const cookie = session.headers.get('set-cookie')?.split(';',1)[0]
    if (session.status !== 303 || !cookie) throw new Error(tr('无法连接本地视频画布。'))
    return {origin,cookie}
  }

  async mediaTaskStatuses(item,generations,{resume = false} = {}) {
    const directory = item.videoProject?.toonflow?.directory
    if (!directory || !generations.length) return []
    if (resume) await this.start()
    if (!this.ready) return []
    const {origin,cookie} = await this.canvasHttpSession()
    const request = async (rows,shouldResume) => {
      const response = await fetch(origin + '/api/ai/media/tasks/status',{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
        headers:{cookie,origin,'content-type':'application/json','x-toonflow-workspace':'1'},
        body:JSON.stringify({directory,taskIds:[...new Set(rows.map(row=>row.requestId))],...(shouldResume && {resume:true})}),
      })
      const result = await response.json().catch(()=>null)
      if (!response.ok || result?.code !== 200 || !Array.isArray(result.data)) throw new Error('无法核对原媒体任务。')
      return result.data
    }
    const matches = (task,generation) => task?.taskId === generation.requestId && task.canvasPath === generation.canvasId &&
      task.nodeId === generation.nodeId
    const result = []
    for (let start=0; start<generations.length; start+=100) {
      const rows = generations.slice(start,start+100)
      const tasks = await request(rows,false)
      const resumable = resume ? rows.filter(generation=>tasks.some(task=>matches(task,generation) && task.state === 'interrupted' && task.resumable)) : []
      const resumed = resumable.length ? await request(resumable,true) : []
      for (const generation of rows) {
        const task = resumed.find(task=>matches(task,generation)) || tasks.find(task=>matches(task,generation))
        result.push({generation,task,missing:!task && tasks.some(row=>row?.taskId === generation.requestId && row.result?.code === 404)})
      }
    }
    return result
  }

  async mediaTaskOutput(item,generation) {
    const [result] = await this.mediaTaskStatuses(item,[generation])
    const file = canvasMediaOutput(result?.task,generation)
    if (!file) return
    const directory = await realpath(item.videoProject.toonflow.directory)
    const workspaces = await realpath(resolve(this.data,'workspaces'))
    if (dirname(directory) !== workspaces) return
    const path = resolve(directory,file.path)
    const canonical = await realpath(path).catch(()=>null)
    if (canonical !== path || !(await stat(path).catch(()=>null))?.isFile()) return
    return {path,mimeType:file.mimeType}
  }

  async call(name, args = {}, target, {signal} = {}) {
    signal?.throwIfAborted()
    const ready = this.ready
    if (!ready) throw new Error('视频画布尚未启动')
    const require = createRequire(resolve(this.root, 'packages/mcp/package.json'))
    const { Client, StreamableHTTPClientTransport } = await import(pathToFileURL(require.resolve('@modelcontextprotocol/client')).href)
    const client = new Client({ name: 'deepoperation', version: '1.0.0' })
    const transport = new StreamableHTTPClientTransport(new URL(ready.mcp), { requestInit: { headers: { Authorization: `Bearer ${ready.token}` } } })
    try {
      await client.connect(transport, { timeout: 15_000, signal })
      const result = await client.callTool({ name, arguments: name === 'getAppState' ? {} : { ...(target ? { target } : {}), args } },
        { timeout: 120_000, signal })
      if (result.isError) throw new Error(result.content?.find(part => part.type === 'text')?.text || '视频画布操作失败')
      if (result.structuredContent) return result.structuredContent
      const text = result.content?.find(part => part.type === 'text')?.text
      return text ? JSON.parse(text) : null
    } finally {
      await client.close().catch(() => {})
    }
  }

  async canvasTarget(id, expectedCanvas, signal, connectionId) {
    const deadline = Date.now() + (expectedCanvas ? 8000 : 0)
    const importingTarget = () => this.importing &&
      !(connectionId && expectedCanvas && this.importingScope?.connectionId &&
        this.importingScope.connectionId !== connectionId && this.importingScope.itemId !== id)
    do {
      signal?.throwIfAborted()
      if (this.ready && !importingTarget()) {
        const app = await this.call('getAppState', {}, undefined, {signal}).catch(error => {
          signal?.throwIfAborted()
          if (!expectedCanvas) throw error
          return null
        })
        if (app && !importingTarget()) {
          const directory = resolve(app.workspaceRoot, id.replace(/[^a-zA-Z0-9_-]/g, '_'))
          const projectConnections = (app.connections || []).filter(row =>
            row.state?.directory === directory && row.state?.canvasId && (!connectionId || row.id === connectionId))
          const matches = expectedCanvas ? projectConnections.filter(row => row.state.canvasId === expectedCanvas) : projectConnections
          if (matches.length > 1) throw new Error('当前项目打开了多个画布页面，请保留一个后重试。')
          const connection = matches[0]
          if (connection) {
            return { connectionId:connection.id, directory, canvasId:connection.state.canvasId }
          }
          if (expectedCanvas && projectConnections.length) throw new Error('发送消息后画布已切换。请回到原画布后重试。')
        }
      }
      if (Date.now() >= deadline) break
      await delay(300,undefined,{signal})
    } while (true)
    if (importingTarget()) throw new Error('当前项目画布正在加载，请稍后重试。')
    throw new Error(expectedCanvas ? '当前画布连接已中断，请等画布重连后重试节点操作。' : '当前项目画布尚未连接，请打开画布后重试。')
  }

  async createVideoNode(id, selectedProvider, canvasId, connectionId) {
    const [target, models, settings] = await Promise.all([this.canvasTarget(id, canvasId, undefined, connectionId), this.listVideoModels(), this.settings.readRaw()])
    const { details } = await this.call('getCanvas', { include: ['nodeTypes'] }, target)
    const type = 'remote-videoGenerationNode'
    if (!details.availableNodeTypes?.some(row => row.type === type)) throw new Error('视频生成节点尚未就绪，请检查画布节点。')
    const { x, y, zoom } = details.viewport
    const offset = details.nodeCount % 4 * 32
    const position = { x: (80 + offset - x) / zoom, y: (140 + offset - y) / zoom }
    const model = selectedProvider ? models.find(row => row.id === selectedProvider && !row.unavailableReason) : defaultVideoRoute(models, settings.modelDefaults?.video)
    const created = await this.call('addNode', { type, position }, target)
    const nodeId = created?.details?.node?.id
    if (!nodeId) throw new Error('画布未返回新增节点，请先查看画布。')
    const result = { hasModels: models.length > 0, nodeId, canvasId: target.canvasId }
    if (model) {
      try {
        await this.call('nodeTools', { nodeId, name: 'node:setConfig', args: { providerId: 'deepoperation', modelId: mediaModelId('video', model.id), duration: 5 } }, target)
        result.model = model.label || model.id
      } catch {
        result.warning = '节点已创建，可在节点里重新选择模型。'
      }
    }
    return result
  }

  async writeCanvasAsset(store, target, asset, position, nodeId, onCreated, workspaceFile) {
    const { kind, src, title } = asset
    const file = workspaceFile?.path || `deepoperation/${await importCanvasAsset(resolve(target.directory, 'deepoperation'), store, src, kind, undefined, workspaceFile?.fingerprint)}`
    if (!nodeId) {
      const created = await this.call('addNode', { type: `remote-${kind}Node`, position, label: (title || '参考素材').slice(0, 180) }, target)
      nodeId = created?.details?.node?.id
      if (!nodeId) throw new Error('未能确定参考素材节点。')
      await onCreated(nodeId)
    }
    const ext = file.split('.').at(-1).toLowerCase()
    const mimeType = workspaceFile?.mimeType || { jpg:'image/jpeg', mov:'video/quicktime', m4v:'video/mp4', mp3:'audio/mpeg', m4a:'audio/mp4' }[ext] || `${kind}/${ext}`
    const tool = { video:'node:setVideo', image:'node:setImage', audio:'node:setAudio' }[kind]
    await this.call('getNodeTools', { nodeIds: [nodeId], names: [tool] }, target)
    await this.call('nodeTools', { nodeId, name: tool, args: { path:file, mimeType } }, target)
    return nodeId
  }

  async stageCanvasReference(store,target,asset,fingerprint) {
    const filename = await importCanvasAsset(resolve(target.directory,'deepoperation'),store,asset.src,asset.kind,undefined,fingerprint)
    return {path:'deepoperation/' + filename,mimeType:asset.mimeType}
  }

  async applyPhotoEdit(store,target,{nodeId,original,src,mimeType}) {
    const file = await importCanvasAsset(resolve(target.directory,'deepoperation'),store,src,'image')
    const {details} = await this.call('nodeTools',{nodeId,name:'node:applyPhotoEdit',args:{original,path:`deepoperation/${file}`,mimeType}},target)
    if (!details?.applied) throw new Error('画布未确认保存图片结果，请检查原节点。')
  }

  async syncCanvasVideoHistory(store, item, shot, index, node, target, directory = target.directory) {
    const versions = getShotVideoVersions(shot)
    const agentSteps = (item.creativeRuns || []).filter(run=>(run.canvasId || item.videoProject.toonflow?.canvasId) === target.canvasId)
      .flatMap(run => run.steps || []).filter(step => step.nodeId === node && step.requestId && step.recipe?.kind === 'video')
    const agentStep = agentSteps.findLast(step => ['submitting','generating','unknown'].includes(step.status)) ||
      agentSteps.find(step => step.status === 'queued') || agentSteps.at(-1)
    const currentAgentTask = agentStep && ['queued','submitting','generating','unknown','failed'].includes(agentStep.status)
      ? {requestId:agentStep.requestId,status:agentStep.status,...(agentStep.error && {error:agentStep.error.slice(0,600)})} : null
    const syncAgentTask = async () => {
      if (!agentSteps.length) return
      const { details } = await this.call('getNodeTools', { nodeIds:[node],names:['node:setAgentVideoTask'] }, target)
      if (details?.nodeTools?.some(tool => tool.name === 'node:setAgentVideoTask')) {
        const {details:view} = await this.call('nodeTools',{nodeId:node,name:'node:setAgentVideoTask',args:{task:currentAgentTask,trackSources:true}},target)
        if (view?.sourceKey != null) {
          const selection = view.viewingTask && currentAgentTask ? {requestId:currentAgentTask.requestId} : {activeId:view.activeId}
          return {selection,sourceKey:view.sourceKey}
        }
      }
    }
    if (!versions.length) return {view:await syncAgentTask()}
    const activeId = getActiveVideoVersionId(shot)
    const folder = resolve(directory, 'deepoperation')
    const canvasVersions = []
    for (const version of versions) {
      const match = /^media-desk\/files\/([\w.-]+\.(mp4|mov|webm))$/i.exec(version.src || '')
      const sourceFile = match && resolve(store.filesDir, match[1])
      const destination = match && resolve(folder, match[1])
      const fileInfo = file => stat(file).catch(error => { if (error.code !== 'ENOENT') throw error })
      const usable = info => info?.isFile() && info.size > 0 && info.size <= 100 * 1024 * 1024
      const imported = destination && await fileInfo(destination)
      let available = usable(imported)
      if (!imported && sourceFile && usable(await fileInfo(sourceFile))) {
        await mkdir(folder, { recursive: true, mode: 0o700 })
        try { await copyFile(sourceFile, destination, constants.COPYFILE_EXCL) }
        catch (error) { if (error.code !== 'EEXIST') throw error }
        available = usable(await fileInfo(destination))
      }
      const ext = match?.[2].toLowerCase() || 'mp4'
      const createdAt = Date.parse(version.updatedAt)
      canvasVersions.push({ id: version.id, url: available ? `deepoperation/${match[1]}` : '', mimeType: ext === 'mov' ? 'video/quicktime' : `video/${ext}`,
        ...(!available ? { unavailable: true } : {}),
        ...(Number.isFinite(createdAt) && createdAt >= 0 ? { createdAt } : {}) })
    }
    const warning = canvasVersions.some(version => version.unavailable) && `第 ${index + 1} 镜有视频版本缺失或超过画布的 100 MB 限制。`
    if (!canvasVersions.some(version => version.id === activeId)) return {warning,view:await syncAgentTask()}
    const args = { source: { itemId:item.id, index }, activeId, selectionRevision:shot.videoSelectionRevision ?? 0, versions: canvasVersions }
    await this.call('nodeTools', { nodeId: node, name: 'node:setVideoVersions', args: { ...args, expectedPrompt: shot.prompt || shot.visual || '' } }, target)
    return {warning,view:await syncAgentTask()}
  }

  async importStoryboard(store, id, { connectionId, reveal = true, restoreCanvasId, workflowCanvasId, workflowSourcesOnly = false, expectedActiveCanvasId, imageOutput } = {}) {
    while (this.importing) await this.importing
    let release
    this.importingScope = {itemId:id,connectionId}
    this.importing = new Promise(resolve => { release = resolve })
    try {
      let state = await store.read()
      let item = state.items.find(row => row.id === id)
      if (!item) throw new Error('找不到这条灵感。')
      if (!item.videoProject) {
        state = await store.mutate('初始化项目画布', draft => {
          const current = draft.items.find(row => row.id === id)
          if (!current) throw new Error('找不到这条灵感。')
          current.videoProject ||= { ratio: '9:16', seconds: 5, style: '', shots: [], status: 'storyboard', createdAt: new Date().toISOString() }
          return draft
        }, { undoable: false })
        item = state.items.find(row => row.id === id)
      }
      let app, connection
      for (let attempt = 0; attempt < 25; attempt++) {
        app = await this.call('getAppState')
        if (connectionId !== undefined) {
          connection = app.connections?.find(row => row.id === connectionId)
        } else {
          if (app.connections?.length > 1) throw new Error('检测到多个视频画布，请只保留一个后重试。')
          connection = app.connections?.[0]
        }
        if (connection) break
        await new Promise(resolve => setTimeout(resolve, 400))
      }
      if (!connection) throw new Error('视频画布尚未连接，请等待页面加载后重试。')
      const directory = resolve(app.workspaceRoot, id.replace(/[^a-zA-Z0-9_-]/g, '_'))
      await mkdir(directory, { recursive: true, mode: 0o700 })
      const target = { connectionId: connection.id, directory }
      const shotLayoutRevision = item.videoProject.toonflow?.shotLayoutRevision
      const checkpoint = async update => store.mutate('视频画布进度', draft => {
        const current = draft.items.find(row => row.id === id)?.videoProject
        if (!current) throw new Error('视频项目已不存在。')
        if (current.toonflow?.shotLayoutRevision !== shotLayoutRevision) throw new Error('分镜顺序已更新，请同步最新画布。')
        current.toonflow ||= { directory, shots: {} }
        update(current.toonflow)
      }, { undoable: false })
      let graph = item.videoProject.toonflow
      const alreadyOpen = connection.state?.directory === directory
      const activeCanvas = alreadyOpen ? connection.state?.canvasId : null
      const warnings = []
      if (expectedActiveCanvasId && activeCanvas !== expectedActiveCanvasId) return {deferred:true,warnings}
      const imageNodes = (canvasId)=>graph.imageSetOutputs?.[canvasId]
      const saveImageNode = async (canvasId,src,nodeId,ready) => {
        const update = row => {
          row.imageSetOutputs ||= {}
          row.imageSetOutputs[canvasId] ||= {}
          row.imageSetOutputs[canvasId][src] = {nodeId,ready}
          if (row.canvasId === canvasId) {
            row.imageNodes ||= {}
            row.imageNodes[src] = nodeId
            if (ready) {
              row.mediaReady ||= {}
              row.mediaReady[src] = nodeId
            }
          }
        }
        update(graph)
        await checkpoint(update)
      }
      const findImageOutput = async (scope,src,query) => {
        const path = 'deepoperation/' + basename(src)
        let cursor
        do {
          const {details} = await this.call('findCanvasNodes',{query,types:['remote-imageNode'],cursor,limit:20},scope)
          const candidates = details.nodes.filter(node=>!query || node.id === query)
          if (candidates.length) {
            const {details:resolved} = await this.call('getCanvasNodes',{nodeIds:candidates.map(node=>node.id),fields:['outputs']},scope)
            const match = resolved.nodes.find(node=>node.outputs?.image?.value?.url === path)
            if (match) return match.id
            if (query) return
          }
          cursor = details.hasMore ? details.nextCursor : undefined
        } while (cursor)
      }
      const writeImageOutput = async (scope,asset,position) => {
        const {src} = asset
        const recorded = imageNodes(scope.canvasId)?.[src]
        const legacy = !recorded && graph.imageNodes?.[src]
        let nodeId = recorded?.nodeId || legacy
        if (recorded?.ready || legacy) {
          const known = await findImageOutput(scope,src,nodeId)
          // Older projects kept the latest node for each file regardless of canvas.
          nodeId = known || await findImageOutput(scope,src)
          if (nodeId) {
            if (!recorded?.ready || recorded.nodeId !== nodeId) await saveImageNode(scope.canvasId,src,nodeId,true)
            return nodeId
          }
        } else if (nodeId) {
          const {details} = await this.call('findCanvasNodes',{query:nodeId,types:['remote-imageNode']},scope)
          if (!details.nodes.some(node=>node.id === nodeId)) nodeId = undefined
        }
        nodeId = await this.writeCanvasAsset(store,scope,asset,position,nodeId,id=>saveImageNode(scope.canvasId,src,id,false))
        await saveImageNode(scope.canvasId,src,nodeId,true)
        return nodeId
      }
      const writeMediaAsset = async (scope,asset,position,nodeId) => {
        const {kind,src} = asset
        const field = {video:'materialVideoNodes',image:'imageNodes',audio:'audioNodes'}[kind]
        const bound = await this.writeCanvasAsset(store,scope,asset,position,nodeId,async created => {
          graph[field] ||= {}
          graph[field][src] = created
          await checkpoint(row => { row[field] ||= {}; row[field][src] = created })
        })
        graph.mediaReady ||= {}
        graph.mediaReady[src] = bound
        await checkpoint(row => { row.mediaReady ||= {}; row.mediaReady[src] = bound })
        return bound
      }
      if (imageOutput) {
        const {setId,threadId} = imageOutput
        const set = item.creativeImageSets?.find(row=>row.id === setId && row.threadId === threadId)
        if (!set || !state.chat.some(row=>row.id === setId && row.role === 'assistant' && inConversation(row,id,threadId))) {
          throw Object.assign(new Error('请打开组图所在的原项目和对话。'),{status:404})
        }
        const image = set?.images.find(row=>row.number === imageOutput.number && row.status === 'completed' && row.src === imageOutput.src)
        const canvasId = set?.canvasId || graph?.canvasId
        if (!image || !canvasId || !graph?.canvasId || !activeCanvas) return {deferred:true,warnings}
        const folder = resolve(directory,'deepoperation')
        const file = await importCanvasAsset(folder,store,image.src,'image')
        const bytes = await readFile(resolve(folder,file))
        if (createHash('sha256').update(bytes).digest('hex') !== imageOutput.checksum) {
          throw Object.assign(new Error('画布中的同名图片已变化。原图仍可在组图卡引用或下载。'),{status:409})
        }
        if (activeCanvas !== canvasId) await this.call('switchCanvas',{canvasId},{...target,canvasId:activeCanvas})
        const scope = {...target,canvasId}
        const {details:{viewport:{x,y,zoom}}} = await this.call('getCanvas',{},scope)
        const nodeId = await writeImageOutput(scope,{kind:'image',title:image.title,src:image.src},{x:(130-x)/zoom,y:(130-y)/zoom})
        return {nodeId,canvasId}
      }
      const syncCanvasMedia = async (canvasId, includeLegacy = false) => {
        const scope = { ...target, canvasId }
        const runs = (item.workflowRuns || []).filter(run => run.canvasId === canvasId || (includeLegacy && !run.canvasId))
        const nodeRuns = new Map()
        for (const run of runs) {
          if (!run.nodeId) continue
          if (!nodeRuns.has(run.nodeId)) nodeRuns.set(run.nodeId, [])
          nodeRuns.get(run.nodeId).push(run)
        }
        const syncRun = async (nodeId, run, { importOutputs, historyOnly, beforeVersionId }) => {
          try {
            const media = {}
            for (const asset of importOutputs ? run.outputs || [] : []) {
              const files = media[asset.kind] ||= []
              if (files.length >= 32) continue
              const file = await importCanvasAsset(resolve(directory, 'deepoperation'), store, asset.src, asset.kind, 512 * 1024 * 1024)
              files.push({ url:`deepoperation/${file}`, mimeType:asset.mimeType, name:`产物 ${files.length + 1}` })
            }
            await this.call('nodeTools', { nodeId, name:'node:updateWorkflow', args:{ run:{ requestId:run.requestId, workflowId:run.workflowId, name:run.name.slice(0, 180), status:run.status,
              ...(run.error && { error:run.error.slice(0, 600) }), ...(run.configuration && { configuration:run.configuration }) },
              ...(importOutputs && { media }), ...(historyOnly && { historyOnly }), ...(beforeVersionId && { beforeVersionId }) } }, scope)
            if (run.outputs?.[0]) {
              await checkpoint(row => {
                row.mediaReady ||= {}
                row.mediaReady[run.outputs[0].src] = nodeId
              })
            }
            return true
          } catch (error) { warnings.push(`工作流节点未同步：${error.message}`) }
        }
        for (const [nodeId, ordered] of nodeRuns) {
          try {
            const { details } = await this.call('getCanvasNodes', { nodeIds:[nodeId], fields:['type'] }, scope)
            if (details.nodes?.[0]?.type !== 'remote-comfyuiWorkflowNode') continue
            const syncState = async () => (await this.call('nodeTools', { nodeId, name:'node:workflowSyncState', args:{} }, scope)).details
            const synced = await syncState()
            const syncSelectedSources = typeof synced.sourceKey === 'string' && this.syncVideoSources &&
              (ordered.some(run=>run.sourceManifest?.some(source=>!source.direct)) || graph.agentInputLinks?.[JSON.stringify([canvasId,nodeId])]) &&
              (async selection=>{
                const selected = ordered.find(run=>run.requestId === selection.sourceRequestId)
                warnings.push(...await this.syncVideoSources(item,graph,scope,nodeId,{
                  sourceKey:selection.sourceKey,references:selected?.sourceManifest?.filter(source=>!source.direct) || [],
                }))
              })
            if (workflowSourcesOnly) {
              if (syncSelectedSources) await syncSelectedSources(synced)
              continue
            }
            const known = new Map(synced.versions.map(version => [version.id, version]))
            const latest = ordered.at(-1)
            let beforeVersionId = known.has(latest.requestId) ? latest.requestId : undefined
            let updated = false
            for (let index = ordered.length - 2; index >= 0; index--) {
              const run = ordered[index]
              if (run.status !== 'completed' || !run.outputs?.length) continue
              const prior = known.get(run.requestId)
              const restored = (!prior || run.configuration && !prior.hasConfiguration) &&
                await syncRun(nodeId, run, { importOutputs:!prior, historyOnly:true, beforeVersionId })
              if (restored) updated = true
              if (prior || restored) beforeVersionId = run.requestId
            }
            const current = synced.current
            const output = known.get(latest.requestId)
            const alreadySynced = current && current.requestId === latest.requestId && current.status === latest.status &&
                (current.error || '') === (latest.error?.slice(0, 600) || '') && (!latest.configuration || current.hasConfiguration) &&
                (latest.status !== 'completed' || synced.outputId === latest.requestId && output &&
                    (!latest.configuration || output.hasConfiguration))
            if (!alreadySynced && await syncRun(nodeId, latest, { importOutputs:latest.status === 'completed' })) updated = true
            if (syncSelectedSources) await syncSelectedSources(updated ? await syncState() : synced)
          } catch (error) { warnings.push(`工作流节点未同步：${error.message}`) }
        }
        if (workflowSourcesOnly) return
        if (this.syncAuxiliaryVideoTakes) warnings.push(...await this.syncAuxiliaryVideoTakes(item,scope))
        if (this.syncWorkflowDrafts) warnings.push(...await this.syncWorkflowDrafts(item,scope,graph))
        const images = (item.creativeImageSets || []).filter(set=>(set.canvasId || graph.canvasId) === canvasId)
          .flatMap((set,group)=>set.images.filter(row=>row.status === 'completed' && row.src)
            .map(row=>({kind:'image',imageSetOutput:true,title:row.title,src:row.src,group,slot:row.number-1})))
        const audio = (item.creativeAudioProductions || []).filter(row=>row.output?.src && (row.canvasId || graph.canvasId) === canvasId)
          .map(row=>({kind:'audio',title:row.title,src:row.output.src}))
        const assets = [...runs.filter(run => !run.nodeId).flatMap(run => run.outputs || []),...images,...audio]
          .filter(asset=>!(asset.imageSetOutput ? imageNodes(canvasId)?.[asset.src]?.ready : graph.mediaReady?.[asset.src]))
        if (!assets.length) return
        const { details } = await this.call('getCanvas', {}, scope)
        const { x, y, zoom } = details.viewport
        for (const [index, asset] of assets.entries()) {
          const { kind, src } = asset
          const field = { video:'materialVideoNodes', image:'imageNodes', audio:'audioNodes' }[kind]
          try {
            const position = {x:(130-x)/zoom + (asset.slot ?? index) * 320,
              y:(130-y)/zoom + (asset.group === undefined ? 0 : (asset.group+1)*340)}
            if (asset.imageSetOutput) await writeImageOutput(scope,asset,position)
            else await writeMediaAsset(scope,asset,position,graph[field]?.[src])
          } catch (error) { warnings.push(`生成结果未添加到画布：${error.message}`) }
        }
      }
      if (workflowCanvasId) {
        if (!graph?.canvasId || activeCanvas !== workflowCanvasId) return { deferred:true,warnings }
        await syncCanvasMedia(activeCanvas)
        return { canvasId:activeCanvas,warnings }
      }
      if (item.exploreProjectId && graph?.canvasId && !graph.textNode && !item.videoProject.shots.length) {
        if (!alreadyOpen) await this.call('openProject', { directory }, { connectionId: target.connectionId })
        let canvasId = restoreCanvasId || activeCanvas || graph.canvasId
        if (canvasId !== activeCanvas) {
          try { await this.call('switchCanvas', { canvasId }, target) }
          catch (error) {
            if (canvasId === graph.canvasId) throw error
            await this.call('switchCanvas', { canvasId: graph.canvasId }, target)
            canvasId = graph.canvasId
            warnings.push('原辅助画布暂不可打开，已显示项目主画布。')
          }
        }
        await syncCanvasMedia(canvasId, canvasId === graph.canvasId)
        return { graph, canvasId: graph.canvasId, count: item.videoProject.shots.length, warnings }
      }
      if (!reveal && graph?.canvasId && activeCanvas !== graph.canvasId) {
        if (activeCanvas) await syncCanvasMedia(activeCanvas)
        return { deferred: true, canvasId: graph.canvasId, warnings }
      }
      if (!alreadyOpen) await this.call('openProject', { directory }, { connectionId: target.connectionId })
      const newCanvas = !graph?.canvasId
      let overview
      if (!graph?.canvasId) {
        overview = await this.call('getCanvas', { include: ['nodeTypes'] }, target)
        const canvasId = overview?.details?.id
        if (!canvasId) throw new Error('项目画布尚未就绪，请重试。')
        await checkpoint(row => { row.canvasId = canvasId })
        graph = { directory, canvasId, shots: {} }
      } else if (activeCanvas !== graph.canvasId) {
        await this.call('switchCanvas', { canvasId: graph.canvasId }, target)
      }
      target.canvasId = graph.canvasId
      await syncCanvasMedia(graph.canvasId)
      overview ||= await this.call('getCanvas', { include: ['nodeTypes'] }, target)
      const types = overview?.details?.availableNodeTypes || []
      if (!['remote-textNode', 'remote-videoGenerationNode'].every(type => types.some(row => row.type === type))) throw new Error('视频或文本节点不可用，请检查画布节点。')
      const listed = async (tool, field, options) => {
        const rows = []
        let cursor
        do {
          const { details } = await this.call(tool, { ...options, limit: 100, cursor }, target)
          rows.push(...details[field])
          cursor = details.hasMore ? details.nextCursor : undefined
        } while (cursor)
        return rows
      }
      const liveNodes = new Map((await listed('findCanvasNodes', 'nodes', {})).map(row=>[row.id,row]))
      const liveNode = node => liveNodes.has(node) ? node : null
      const archived = Object.values(item.videoProject.storyboardArchive || {}).flatMap(row=>{
        const nodeId = row.graph?.shots
        const label = liveNodes.get(nodeId)?.label
        return /^第\s*\d+\s*镜$/.test(label || '') ? [{nodeId,label:'已归档 · ' + label}] : []
      })
      for (let index = 0; index < archived.length; index += 64) {
        await this.call('renameNodes',{renames:archived.slice(index,index+64)},target)
      }
      graph.textNode = liveNode(graph.textNode)
      const sourceText = [item.title, item.body].filter(Boolean).join('\n\n')
      const signature = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
      const briefRevision = signature(sourceText)
      const isNewTextNode = !graph.textNode
      if (!graph.textNode) {
        const created = await this.call('addNode', { type: 'remote-textNode', position: { x: 0, y: 0 }, label: '创作简报' }, target)
        graph.textNode = created?.details?.node?.id
        if (!graph.textNode) throw new Error('未能确定灵感节点。')
        graph.textInitialized = false
        await checkpoint(row => { row.textNode = graph.textNode; row.textInitialized = false })
      }
      const briefUninitialized = isNewTextNode || graph.textInitialized === false
      if (briefUninitialized || (graph.briefRevision && graph.briefRevision !== briefRevision)) {
        let canUpdate = briefUninitialized
        if (!canUpdate) {
          try {
            let text = ''
            let offset = 0
            for (;;) {
              const { details } = await this.call('nodeTools', { nodeId: graph.textNode, name: 'node:getText', args: { offset, limit: 8000 } }, target)
              if (typeof details?.text !== 'string') break
              text += details.text
              if (details.nextOffset === null) { canUpdate = signature(text) === graph.briefRevision; break }
              if (details.nextOffset !== text.length || !details.text.length) break
              offset = details.nextOffset
            }
          } catch { /* Keep a brief whose existing content cannot be verified. */ }
        }
        if (canUpdate) {
          await this.call('getNodeTools', { nodeIds: [graph.textNode], names: ['node:setText'] }, target)
          await this.call('nodeTools', { nodeId: graph.textNode, name: 'node:setText', args: { text: sourceText } }, target)
        }
        graph.textInitialized = true
        await checkpoint(row => { row.textInitialized = true })
      }
      const initialMediaReady = JSON.stringify(graph.mediaReady || {})
      const scopedOutputs = new Set((item.workflowRuns || []).filter(run => run.canvasId).flatMap(run => (run.outputs || []).map(asset => asset.src)))
      for (const job of item.creativeAudioProductions || []) {
        if (job.canvasId && job.canvasId !== graph.canvasId && job.output?.src) scopedOutputs.add(job.output.src)
      }
      const imageSetOutputs = new Set((item.creativeImageSets || []).filter(set=>set.canvasId && set.canvasId !== graph.canvasId)
        .flatMap(set=>set.images.map(row=>row.src).filter(Boolean)))
      const usedInStoryboard = new Set(item.videoProject.shots.flatMap(shot=>shot.referenceMaterials?.map(row=>row.src) || []))
      const media = projectMedia(item).filter(asset => usedInStoryboard.has(asset.src) ||
        !scopedOutputs.has(asset.src) && !imageSetOutputs.has(asset.src))
      const mediaNodes = {video:'materialVideoNodes',image:'imageNodes',audio:'audioNodes'}
      for (const [index, asset] of media.entries()) {
        const { src, kind } = asset
        const field = mediaNodes[kind]
        graph[field] ||= {}
        let node = liveNode(graph[field][src])
        if (node && graph.mediaReady?.[src] === node) continue
        try {
          node = await this.writeCanvasAsset(store, target, asset, { x:0, y:380 + index * 300 }, node, async nodeId => {
            graph[field][src] = nodeId
            await checkpoint(row => { row[field] ||= {}; row[field][src] = nodeId })
          })
        } catch (error) { warnings.push(`「${asset.title || `参考素材 ${index + 1}`}」未导入到画布：${error.message}`); continue }
        graph.mediaReady ||= {}
        graph.mediaReady[src] = node
      }
      const previousRevisions = graph.shotRevisions || {}
      const shotRevisions = { ...previousRevisions }
      let referenceLinksPending = false
      const connected = new Set((await listed('getCanvasEdges', 'edges', { nodeIds: [graph.textNode], direction: 'outgoing' })).map(edge => edge.target))
      graph.shots ||= {}
      if (!graph.initialized) {
        graph.initialized = Object.fromEntries(Object.keys(graph.shots).map(key => [key, true]))
        await checkpoint(row => { row.initialized ||= { ...graph.initialized } })
      }
      const totalShots = item.videoProject.shots.length
      const shotPosition = index => {
        if (totalShots <= 6) return { x: 440, y: index * 380 }
        const groupIdx = Math.floor(index / 6)
        const inGroup = index % 6
        const col = inGroup % 3
        const row = Math.floor(inGroup / 3)
        return { x: 440 + col * 420 + (groupIdx % 2) * 1420, y: Math.floor(groupIdx / 2) * 900 + row * 400 }
      }
      for (const [index, shot] of item.videoProject.shots.entries()) {
        const key = String(index)
        let node = await liveNode(graph.shots[key])
        const isNewNode = !node
        if (!node) {
          const created = await this.call('addNode', { type: 'remote-videoGenerationNode', position: shotPosition(index), label: `第 ${index + 1} 镜` }, target)
          node = created?.details?.node?.id
          if (!node) throw new Error(`未能确定第 ${index + 1} 镜的节点。`)
          graph.shots[key] = node
          await checkpoint(row => { row.shots[key] = node })
        }
        const revision = signature([sourceText, shot.prompt || shot.visual, shot.seconds, item.videoProject.ratio])
        const changed = previousRevisions[key] && previousRevisions[key] !== revision
        const rebind = graph.pendingShotBindings?.includes(node)
        if ((isNewNode || !graph.initialized[key] || changed || rebind) && !['submitting', 'processing', 'waiting', 'unknown'].includes(getShotVideoTask(shot)?.status)) {
          const toolInfo = await this.call('getNodeTools', { nodeIds: [node], names: ['node:setPrompt', 'node:getConfig', 'node:setConfig'] }, target)
          if (!toolInfo?.details?.nodeTools?.some(row => row.name === 'node:setPrompt')) throw new Error(`第 ${index + 1} 镜的提示词工具不可用。`)
          // The canvas can register its nodes before its asynchronous model list arrives.
          let available = false
          let configuration
          for (let attempt = 0; attempt < 20 && !available; attempt++) {
            configuration = await this.call('nodeTools', { nodeId: node, name: 'node:getConfig', args: {} }, target)
            available = (configuration?.details?.models || []).some(model => model.providerId === 'deepoperation' && model.modelId === 'default')
            if (!available && attempt < 19) await new Promise(resolveWait => setTimeout(resolveWait, 500))
          }
          if (!available) throw new Error('视频画布无法找到 deepOperation 视频模型桥接。')
          const existing = configuration?.details?.config
          if (!isNewNode && graph.initialized[key] && (!existing?.modelId || existing.providerId !== 'deepoperation')) throw new Error(`第 ${index + 1} 镜所选模型不可用，请在画布重新选择。`)
          const initializePrompt = isNewNode || !graph.initialized[key]
          const currentPrompt = initializePrompt ? undefined : (await this.call('getCanvasNodes', { nodeIds: [node], fields: ['data'], dataKeys: ['prompt'] }, target)).details?.nodes?.[0]?.data?.prompt
          if (initializePrompt || currentPrompt === existing?.other?.expectedPrompt) {
            await this.call('nodeTools', { nodeId: node, name: 'node:setPrompt', args: { prompt: shot.prompt || shot.visual } }, target)
          }
          const modelId = existing?.providerId === 'deepoperation' && existing.modelId ? existing.modelId : 'default'
          const model = configuration?.details?.models?.find(model => model.providerId === 'deepoperation' && model.modelId === modelId)
          const tiers = model?.durationResolutionMap
          const inheritedSeconds = existing?.other?.expectedDuration
          const duration = existing?.duration && inheritedSeconds === shot.seconds ? existing.duration : shot.seconds
          const compatible = !tiers || tiers.some(tier => tier.duration.includes(duration))
          if (!compatible) warnings.push(`第 ${index + 1} 镜的时长超出所选模型范围，请在画布的分镜设置中调整。`)
          if (model?.unavailableReason) {
            const warning = model.unavailableReason + '。分镜和画稿已保留，请在生成视频前选择可用模型。'
            if (!warnings.includes(warning)) warnings.push(warning)
          } else {
            await this.call('nodeTools', { nodeId: node, name: 'node:setConfig', args: { providerId: 'deepoperation', modelId,
            ...(compatible ? { duration } : {}), ratio: existing?.ratio && existing.other?.expectedRatio === item.videoProject.ratio ? existing.ratio : item.videoProject.ratio,
            other: { itemId: id, index, expectedRatio: item.videoProject.ratio, expectedDuration: shot.seconds, sourceText: [item.title, item.body].filter(Boolean).join('\n\n'),
              expectedPrompt:shot.prompt || shot.visual,...(shot.storyboardKey && {expectedShotKey:shot.storyboardKey}) } } }, target)
            shotRevisions[key] = revision
            graph.initialized[key] = true
            if (rebind && /^(?:已归档 · )?第\s*\d+\s*镜$/.test(liveNodes.get(node)?.label || '')) {
              await this.call('renameNodes',{renames:[{nodeId:node,label:`第 ${index+1} 镜`}]},target)
            }
            await checkpoint(row => {
              row.initialized ||= {}
              row.initialized[key] = true
              if (rebind) row.pendingShotBindings = row.pendingShotBindings.filter(id=>id !== node)
            })
            if (rebind) graph.pendingShotBindings = graph.pendingShotBindings.filter(id=>id !== node)
          }
        }
        if (!previousRevisions[key] && graph.initialized[key]) shotRevisions[key] = revision
        if (!connected.has(node)) {
          const ports = await this.call('getCanvasNodes', { nodeIds: [graph.textNode, node], fields: ['ports'] }, target)
          const nodes = ports?.details?.nodes || []
          const source = nodes.find(row => row.id === graph.textNode)?.ports?.find(port => port.type === 'source' && port.dataType === 'STRING')
          const input = nodes.find(row => row.id === node)?.ports?.find(port => port.type === 'target' && (Array.isArray(port.dataType) ? port.dataType.includes('STRING') : port.dataType === 'STRING'))
          if (!source || !input) throw new Error(`第 ${index + 1} 镜没有兼容的文本输入。`)
          await this.call('connectNodes', { connections: [{ source: graph.textNode, sourceHandle: source.id, target: node, targetHandle: input.id }] }, target)
        }
        const image = shot.src && graph.imageNodes?.[shot.src]
        if (image && graph.shotImages?.[key] !== image) {
          const edges = await listed('getCanvasEdges', 'edges', { nodeIds: [node], direction: 'incoming' })
          if (!edges.some(edge => edge.source === image && edge.target === node && edge.targetHandle === 'in')) {
            const { details } = await this.call('getCanvasNodes', { nodeIds: [image, node], fields: ['ports'] }, target)
            const source = details?.nodes?.find(row => row.id === image)?.ports?.find(port => port.type === 'source' && port.dataType === 'IMAGE')
            const input = details?.nodes?.find(row => row.id === node)?.ports?.find(port => port.type === 'target' && (Array.isArray(port.dataType) ? port.dataType.includes('IMAGE') : port.dataType === 'IMAGE'))
            if (!source || !input) throw new Error(`第 ${index + 1} 镜的现有画稿无法连接到视频输入。`)
            await this.call('connectNodes', { connections: [{ source: image, sourceHandle: source.id, target: node, targetHandle: input.id }] }, target)
          }
          graph.shotImages ||= {}
          graph.shotImages[key] = image
          await checkpoint(row => { row.shotImages ||= {}; row.shotImages[key] = image })
        }
        if (shot.referenceMaterials?.length || graph.shotReferenceLinks?.[key]) {
          try {
            await syncStoryboardLinks({
              nodeId:node,references:shot.referenceMaterials,previous:graph.shotReferenceLinks?.[key],
              mediaNode:({kind,src}) => graph[mediaNodes[kind]]?.[src] === graph.mediaReady?.[src] ? graph.mediaReady?.[src] : undefined,
              call:(name,args) => this.call(name,args,target),
              listEdges:nodeId => listed('getCanvasEdges','edges',{nodeIds:[nodeId],direction:'incoming'}),
              save:async links => {
                await checkpoint(row => { (row.shotReferenceLinks ||= {})[key] = links })
                graph.shotReferenceLinks ||= {}
                graph.shotReferenceLinks[key] = links
              },
            })
          } catch (error) {
            referenceLinksPending = true
            warnings.push(`第 ${index + 1} 镜参考素材未连线：${error.message}`)
          }
        }
        const history = await this.syncCanvasVideoHistory(store,item,shot,index,node,target,directory)
        if (history?.warning) warnings.push(history.warning)
        if (this.syncVideoSources) {
          const referenceWarnings = await this.syncVideoSources(item,graph,target,node,{index,...history?.view})
          if (referenceWarnings.length) referenceLinksPending = true
          warnings.push(...referenceWarnings)
        }
      }
      if (graph.briefRevision !== briefRevision || JSON.stringify(previousRevisions) !== JSON.stringify(shotRevisions) || initialMediaReady !== JSON.stringify(graph.mediaReady || {})) {
        await checkpoint(row => { row.briefRevision = briefRevision; row.shotRevisions = shotRevisions; row.mediaReady = graph.mediaReady || {} })
      }
      const view = overview?.details?.viewport
      if (newCanvas || (view?.zoom === 1 && view.x === 0 && view.y === 0)) await this.call('fitCanvas', {}, target)
      if (restoreCanvasId && restoreCanvasId !== graph.canvasId) {
        try { await this.call('switchCanvas', { canvasId:restoreCanvasId }, target) }
        catch { warnings.push('原辅助画布暂不可打开，已显示项目主画布。') }
      }
      return { graph: { directory, canvasId: graph.canvasId, textNode: graph.textNode, shots: graph.shots, shotImages: graph.shotImages, videoNodes: graph.videoNodes, imageNodes: graph.imageNodes, audioNodes: graph.audioNodes, materialVideoNodes: graph.materialVideoNodes }, canvasId: graph.canvasId, count: item.videoProject.shots.length, warnings, referenceLinksPending }
    } finally { this.importing = null; this.importingScope = undefined; release() }
  }

  async generateVideo(id, index) {
    if (!Number.isInteger(index) || index < 0 || index >= MAX_STORYBOARD_SHOTS) throw new Error('分镜编号无效。')
    const state = await this.store.read()
    const item = state.items.find(row => row.id === id)
    const project = item?.videoProject
    const shot = project?.shots?.[index]
    const nodeId = project?.toonflow?.shots?.[String(index)]
    if (!shot || !nodeId) throw new Error('请等待视频画布完成导入。')
    if (shot.video && shot.video.status !== 'failed') throw new Error('这一镜已有视频或任务未确认，请先查看当前状态。')
    const previousUpdatedAt = shot.video?.updatedAt
    const target = await this.canvasTarget(id, project.toonflow.canvasId)
    await prepareShotVideo({ bridge:this, target, store:this.store, item, index, nodeId, instruction:'生成这一镜的视频', requireProjectOutput:true, receipts:[] })
    const result = await this.call('nodeTools', { nodeId, name: 'node:generateVideo', args: {} }, target)
    for (let attempt = 0; attempt < 40; attempt++) {
      const current = (await this.store.read()).items.find(row => row.id === id)?.videoProject?.shots?.[index]?.video
      if (current && (current.status !== 'failed' || current.updatedAt !== previousUpdatedAt)) return result
      const status = await this.call('nodeTools', { nodeId, name: 'node:getGenerationStatus', args: {} }, target)
      if (status?.details?.status === 'failed') throw new Error(status.details.error || '视频节点启动失败。')
      await new Promise(resolve => setTimeout(resolve, 250))
    }
    throw new Error('视频节点已启动但任务尚未确认，请在画布中查看状态，勿重复提交。')
  }

  stop() {
    this.child?.kill()
    this.child = null
    this.ready = null
    this.broker?.close()
    this.broker = null
  }
}
