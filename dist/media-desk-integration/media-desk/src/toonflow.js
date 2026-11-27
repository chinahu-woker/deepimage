import { setTimeout as delay } from 'node:timers/promises'
import { prepareShotVideo } from './prepare-shot-video.js'
import { defaultVideoRoute } from './video-runner.js'
import { spawn } from 'node:child_process'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { constants, createReadStream, createWriteStream } from 'node:fs'
import { createServer } from 'node:http'
import { access, copyFile, mkdir, rename, rm, stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import desktopRuntime from '../../src/desktop-runtime.cjs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { streamChat, textCatalog } from './toonflow-text.js'
import { pipeline } from 'node:stream/promises'
import { referenceLimitError } from '../../src/reference-limits.js'
import { squareImageSize } from '../../src/image-sizes.js'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { measureReference } from './reference-duration.js'
import { responseFor } from './openfilm-reference.js'
import { projectMedia } from './project-board.js'
import { MAX_STORYBOARD_SHOTS } from './settings.js'
import { VideoRunner } from './video-runner.js'
import { getActiveVideoVersionId, getShotVideoByRequest, getShotVideoTask, getShotVideoVersions } from './video-versions.js'

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const runtimeRoot = resolve(pluginRoot, '../toonflow-integration')
const bunPath = resolve(pluginRoot, '../toonflow-runtime/node_modules/.bin/bun')
export const mediaModelId = (kind, id) => `${kind}-${createHash('sha256').update(id).digest('hex').slice(0, 32)}`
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

async function importCanvasAsset(folder, store, src, kind) {
  const limit = 100 * 1024 * 1024
  const local = /^\/?media-desk\/(assets|files)\/([\w.-]+\.(jpe?g|png|webp|gif|mp4|mov|m4v|webm|mp3|wav|m4a|aac|ogg|opus|flac|pcm))$/i.exec(src)
  await mkdir(folder, { recursive: true, mode: 0o700 })
  if (local) {
    const source = resolve(local[1] === 'files' ? store.filesDir : resolve(pluginRoot, 'media-desk/assets'), local[2])
    const info = await stat(source)
    const localLimit = local[1] === 'files' && /^wf-[a-f0-9]{64}\./.test(local[2]) ? 512 * 1024 * 1024 : limit
    if (!info.isFile() || info.size > localLimit) throw new Error('文件缺失或超过 ' + (localLimit / 1024 / 1024) + ' MB。')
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
  constructor(root, { store, video, ctx, settings, activeCatalog, imageAdapter } = {}) {
    this.data = resolve(root, 'toonflow')
    this.store = store
    this.video = video
    this.ctx = ctx
    this.activeCatalog = activeCatalog
    this.settings = settings
    this.imageAdapter = imageAdapter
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
  }

  async start() {
    if (this.ready && this.child && this.child.exitCode === null) return this.publicInfo()
    if (this.starting) return this.starting
    this.starting = this.launch().catch(error => { this.stop(); throw error }).finally(() => { this.starting = null })
    return this.starting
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
    if (!this.store || !this.video) throw new Error('工作台视频服务不可用。')
    this.brokerToken = randomBytes(32).toString('hex')
    const expected = Buffer.from(`Bearer ${this.brokerToken}`)
    const server = createServer(async (req, res) => {
      const send = (status, value) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(value)) }
      try {
        const actual = Buffer.from(req.headers.authorization || '')
        if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '') || req.headers.origin || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
          return send(403, { error: '未授权' })
        }
        const url = new URL(req.url || '/', 'http://127.0.0.1')
        if (req.method === 'GET' && url.pathname === '/models') {
          return send(200, { models: await textCatalog(this.ctx, this.settings, this.activeCatalog?.()) })
        }
        if (req.method === 'GET' && url.pathname === '/media-models') {
          const [images, videos, settings] = await Promise.all([this.imageAdapter?.listCanvas?.() ?? this.imageAdapter?.list?.() ?? [], this.listVideoModels(), this.settings.readRaw()])
          const defaultImage = await this.imageAdapter?.info(settings.modelDefaults?.image || '')
          const preferred = await this.pickVideoModel('default', videos)
          return send(200, {
            images: images.map(p => ({ id: mediaModelId('image', p.id), aliases: p.aliases?.map(id => mediaModelId('image', id)), label: p.label, icon: p.icon, description: p.description, route: p.route, imageRatios: p.imageRatios ?? Object.keys(squareImageSize), imageSizes: p.imageSizes ?? ['1K'], rules: p.rules ?? [] })),
            defaultImage: defaultImage?.ready && defaultImage.provider ? mediaModelId('image', defaultImage.provider) : null,
            videos: videos.map(p => ({ id: mediaModelId('video', p.id), aliases: p.aliases?.map(id => mediaModelId('video', id)), label: p.label, icon: p.icon, description: p.description, route: p.route, durationResolutionMap: p.durationResolutionMap, videoRatios: p.videoRatios, mode: p.mode, audio: p.audio, unavailableReason: p.unavailableReason })),
            defaultVideo: preferred ? mediaModelId('video', preferred.id) : null,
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
          const chunks = []; let size = 0
          for await (const chunk of req) { size += chunk.length; if (size > 32_768) return send(413, { error: '图片请求过大。' }); chunks.push(chunk) }
          const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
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
          const cancel = () => { if (!res.writableEnded) controller.abort() }
          res.once('close', cancel)
          let result
          try { result = await this.imageAdapter.generate(imageSettings, input.prompt, { size: sizes[input.ratio], quality: input.quality, background: input.background, signal: controller.signal }) }
          catch (error) {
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
        if (req.method === 'POST') {
          if (!video) {
            const expectedDuration = input.expectedDuration ?? input.duration
            if (!Number.isInteger(input.duration) || input.duration < 1 || input.duration > 60) return send(400, { error: '请选择有效的视频时长。' })
            const expectedRatio = input.expectedRatio || input.ratio
            if (shot && (expectedRatio !== project.ratio || expectedDuration !== shot.seconds)) return send(409, { error: '项目比例或分镜时长已变化，请重新同步画布。', code: 'STALE_CANVAS_BINDING' })
            const current = getShotVideoTask(shot)
            if (current && !['ready', 'failed'].includes(current.status)) return send(409, { error: '这一镜还有未确认的任务，请在工作台查看原任务。' })
            if (!standalone && (typeof input.expectedPrompt !== 'string' || typeof input.expectedSource !== 'string')) return send(400, { error: '请重新同步画布后再生成。' })
            const model = await this.pickVideoModel(input.model || 'default')
            if (!model) return send(400, { error: '请在节点里选择一个已同步的视频模型。' })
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
              const refs = input.referenceMedia
              if (!Array.isArray(refs) || refs.some(ref => !ref || !['image', 'video', 'audio'].includes(ref.kind))) return send(400, { error: '视频参考素材无效。' })
              const countError = referenceLimitError(refs.map(ref => ({ kind: ref.kind })), { requireDuration: false })
              if (countError) return send(400, { error: countError })
              if (refs.length && !model.mode?.some(mode => mode !== 'text')) return send(400, { error: '所选模型仅支持文生视频。' })
              const verified = []
              let publicVideos
              for (const ref of refs) {
                if (ref.kind === 'video') {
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
                  if (typeof src !== 'string' || !/^https?:\/\//i.test(src)) return send(400, { error: '请引用通过公开视频直链添加的视频素材。' })
                  verified.push({ kind: 'video', url: src, duration: await measureReference('video', { url: src }) })
                } else {
                  if (typeof ref.url !== 'string' || !ref.url.startsWith('data:' + ref.kind + '/') ||
                      !/^data:(?:image|audio)\/[a-z0-9.+-]+;base64,[a-zA-Z0-9+/]+=*$/.test(ref.url) ||
                      (ref.role && (ref.kind !== 'image' || !['first_frame', 'last_frame'].includes(ref.role)))) return send(400, { error: '视频参考素材无效。' })
                  const duration = ref.kind === 'audio' ? await measureReference('audio', { data: Buffer.from(ref.url.slice(ref.url.indexOf(',') + 1), 'base64') }) : undefined
                  verified.push({ kind: ref.kind, url: ref.url, ...(duration !== undefined ? { duration } : {}), ...(ref.role ? { role: ref.role } : {}) })
                }
                const error = referenceLimitError(verified, { requireVisual: false })
                if (error) return send(400, { error })
              }
              options.referenceMedia = verified
            }
            let expected = { ...options, prompt: input.expectedPrompt, source: input.expectedSource, ratio: expectedRatio, outputRatio: input.ratio, duration: expectedDuration, outputDuration: input.duration }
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
              expected = { ...options, prompt, source: '', ratio, duration }
            }
            const replacing = !standalone && shot?.video?.status === 'ready'
            await runner.start(id, index, requestId, replacing ? undefined : prompt, expected, model.id, replacing ? { prompt } : undefined)
          } else if (video.status === 'waiting' && video.taskId) {
            await runner.resume(id, index, video)
          }
          project = await lookup()
          shot = project?.shots?.[index]
          video = getShotVideoByRequest(shot, requestId)
        }
        if (req.method === 'GET' && !video) return send(409, { error: '视频任务已变化，请返回工作台查看。' })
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
      } catch (error) { if (!res.headersSent) send(error.status || 500, req.url?.startsWith('/v1/') ? { error: { message: error.message, type: 'invalid_request_error' } } : { error: error.message, ...(error.code === 'STALE_CANVAS_BINDING' ? { code: error.code } : {}) }); else res.end() }
    })
    await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen) })
    this.broker = server
    this.brokerUrl = `http://127.0.0.1:${server.address().port}`
  }

  listVideoModels() {
    const adapter = this.video?.adapter
    return adapter?.listCanvas?.() ?? adapter?.list?.() ?? []
  }

  async pickVideoModel(id, catalog) {
    if (typeof id !== 'string') return null
    const models = catalog ?? await this.listVideoModels()
    if (id !== 'default') return models.find(row => [row.id, ...(row.aliases || [])].some(alias => mediaModelId('video', alias) === id))
    const settings = await this.settings?.readRaw?.()
    const selected = settings?.modelDefaults?.video
    return defaultVideoRoute(models, selected) ?? null
  }

  publicInfo() {
    return { url: `http://127.0.0.1:${this.ready.port}/__deepoperation_connect?key=${this.bootstrap}` }
  }

  async call(name, args = {}, target) {
    if (!this.ready) throw new Error('视频画布尚未启动')
    const require = createRequire(resolve(this.root, 'packages/mcp/package.json'))
    const { Client, StreamableHTTPClientTransport } = await import(pathToFileURL(require.resolve('@modelcontextprotocol/client')).href)
    const client = new Client({ name: 'deepoperation', version: '1.0.0' })
    const transport = new StreamableHTTPClientTransport(new URL(this.ready.mcp), { requestInit: { headers: { Authorization: `Bearer ${this.ready.token}` } } })
    try {
      await client.connect(transport, { timeout: 15_000 })
      const result = await client.callTool({ name, arguments: name === 'getAppState' ? {} : { ...(target ? { target } : {}), args } }, { timeout: 120_000 })
      if (result.isError) throw new Error(result.content?.find(part => part.type === 'text')?.text || '视频画布操作失败')
      if (result.structuredContent) return result.structuredContent
      const text = result.content?.find(part => part.type === 'text')?.text
      return text ? JSON.parse(text) : null
    } finally {
      await client.close().catch(() => {})
    }
  }

  async canvasTarget(id, expectedCanvas, signal) {
    const deadline = Date.now() + (expectedCanvas ? 8000 : 0)
    do {
      signal?.throwIfAborted()
      if (this.ready && !this.importing) {
        const app = await this.call('getAppState').catch(error => { if (!expectedCanvas) throw error; return null })
        if (app) {
          const directory = resolve(app.workspaceRoot, id.replace(/[^a-zA-Z0-9_-]/g, '_'))
          const matches = (app.connections || []).filter(row => row.state?.directory === directory && row.state?.canvasId)
          if (matches.length > 1) throw new Error('当前项目打开了多个画布页面，请保留一个后重试。')
          const connection = matches[0]
          if (connection) {
            if (expectedCanvas && connection.state.canvasId !== expectedCanvas) throw new Error('发送消息后画布已切换。请回到原画布后重试。')
            return { connectionId:connection.id, directory, canvasId:connection.state.canvasId }
          }
        }
      }
      if (Date.now() >= deadline) break
      await delay(300,undefined,{signal})
    } while (true)
    if (this.importing) throw new Error('当前画布还在同步，请完成同步后再执行节点操作。')
    throw new Error(expectedCanvas ? '当前画布连接已中断，请等画布重连后重试节点操作。' : '当前项目画布尚未连接，请打开画布后重试。')
  }

  async createVideoNode(id, selectedProvider, canvasId) {
    const [target, models, settings] = await Promise.all([this.canvasTarget(id, canvasId), this.listVideoModels(), this.settings.readRaw()])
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

  async importStoryboard(store, id, { connectionId, sync = false, syncMaterials = false, reveal = true, restoreCanvasId } = {}) {
    while (this.importing) await this.importing
    let release
    this.importing = new Promise(resolve => { release = resolve })
    try {
      let state = await store.read()
      let item = state.items.find(row => row.id === id)
      if (!item) throw new Error('找不到这条灵感。')
      if (!item.videoProject) {
        state = await store.mutate('创建视频项目', draft => {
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
      const checkpoint = async update => store.mutate('视频画布进度', draft => {
        const current = draft.items.find(row => row.id === id)?.videoProject
        if (!current) throw new Error('视频项目已不存在。')
        current.toonflow ||= { directory, shots: {} }
        update(current.toonflow)
      }, { undoable: false })
      let graph = item.videoProject.toonflow
      const alreadyOpen = connection.state?.directory === directory
      const activeCanvas = alreadyOpen ? connection.state?.canvasId : null
      if (!reveal && graph?.canvasId && activeCanvas !== graph.canvasId) return { deferred: true, canvasId: graph.canvasId }
      if (!alreadyOpen) await this.call('openProject', { directory }, { connectionId: target.connectionId })
      const newCanvas = !graph?.canvasId
      if (!graph?.canvasId) {
        const created = await this.call('addCanvas', { name: '视频分镜' }, target)
        const canvasId = created?.details?.canvasId
        if (!canvasId) throw new Error('未能确定新画布，请检查视频画布。')
        await checkpoint(row => { row.canvasId = canvasId })
        graph = { directory, canvasId, shots: {} }
      } else if (activeCanvas !== graph.canvasId) {
        await this.call('switchCanvas', { canvasId: graph.canvasId }, target)
      }
      target.canvasId = graph.canvasId
      const overview = await this.call('getCanvas', { include: ['nodeTypes'] }, target)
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
      const liveIds = new Set((await listed('findCanvasNodes', 'nodes', {})).map(row => row.id))
      const liveNode = node => liveIds.has(node) ? node : null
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
      if (isNewTextNode || graph.textInitialized === false || sync || (graph.briefRevision && graph.briefRevision !== briefRevision)) {
        await this.call('getNodeTools', { nodeIds: [graph.textNode], names: ['node:setText'] }, target)
        await this.call('nodeTools', { nodeId: graph.textNode, name: 'node:setText', args: { text: sourceText } }, target)
        graph.textInitialized = true
        await checkpoint(row => { row.textInitialized = true })
      }
      const warnings = []
      const initialMediaReady = JSON.stringify(graph.mediaReady || {})
      const media = projectMedia(item)
      const mediaSources = media.map(row => row.src)
      const previousSources = [...Object.keys(graph.imageNodes || {}), ...Object.keys(graph.materialVideoNodes || {}), ...Object.keys(graph.audioNodes || {})]
      if (syncMaterials && previousSources.some(src => !mediaSources.includes(src))) warnings.push('已移除的素材副本仍可在画布中整理。')
      for (const [index, asset] of media.entries()) {
        const { src, kind } = asset
        const field = { video: 'materialVideoNodes', image: 'imageNodes', audio: 'audioNodes' }[kind]
        const tool = { video: 'node:setVideo', image: 'node:setImage', audio: 'node:setAudio' }[kind]
        graph[field] ||= {}
        let node = liveNode(graph[field][src])
        if (node && !sync && graph.mediaReady?.[src] === node) continue
        let file
        try { file = await importCanvasAsset(resolve(directory, 'deepoperation'), store, src, kind) }
        catch (error) { warnings.push(`第 ${index + 1} 份素材未导入：${error.message}`); continue }
        const ext = file.split('.').at(-1).toLowerCase()
        if (!node) {
          const created = await this.call('addNode', { type: `remote-${kind}Node`, position: { x: 0, y: 380 + index * 300 }, label: (asset.title || '参考素材').slice(0, 180) }, target)
          node = created?.details?.node?.id
          if (!node) throw new Error('未能确定参考素材节点。')
          graph[field][src] = node
          await checkpoint(row => { row[field] ||= {}; row[field][src] = node })
        }
        if (!sync && liveIds.has(node) && graph.mediaReady?.[src] === node) continue
        const mimeType = { jpg: 'image/jpeg', mov: 'video/quicktime', m4v: 'video/mp4', mp3: 'audio/mpeg', m4a: 'audio/mp4' }[ext] || `${kind}/${ext}`
        await this.call('getNodeTools', { nodeIds: [node], names: [tool] }, target)
        await this.call('nodeTools', { nodeId: node, name: tool, args: { path: `deepoperation/${file}`, mimeType } }, target)
        graph.mediaReady ||= {}
        graph.mediaReady[src] = node
      }
      const previousRevisions = graph.shotRevisions || {}
      const shotRevisions = { ...previousRevisions }
      const connected = new Set((await listed('getCanvasEdges', 'edges', { nodeIds: [graph.textNode], direction: 'outgoing' })).map(edge => edge.target))
      graph.shots ||= {}
      if (!graph.initialized) {
        graph.initialized = Object.fromEntries(Object.keys(graph.shots).map(key => [key, true]))
        await checkpoint(row => { row.initialized ||= { ...graph.initialized } })
      }
      if (sync && Object.keys(graph.shots).some(key => Number(key) >= item.videoProject.shots.length)) warnings.push('画布中超出当前分镜数量的旧节点已保留，请检查后手动删除。')
      for (const [index, shot] of item.videoProject.shots.entries()) {
        const key = String(index)
        let node = await liveNode(graph.shots[key])
        const isNewNode = !node
        if (!node) {
          const created = await this.call('addNode', { type: 'remote-videoGenerationNode', position: { x: 440, y: index * 380 }, label: `第 ${index + 1} 镜` }, target)
          node = created?.details?.node?.id
          if (!node) throw new Error(`未能确定第 ${index + 1} 镜的节点。`)
          graph.shots[key] = node
          await checkpoint(row => { row.shots[key] = node })
        }
        const revision = signature([sourceText, shot.prompt || shot.visual, shot.seconds, item.videoProject.ratio])
        const changed = previousRevisions[key] && previousRevisions[key] !== revision
        if ((isNewNode || !graph.initialized[key] || sync || changed) && !['submitting', 'processing', 'waiting', 'unknown'].includes(getShotVideoTask(shot)?.status)) {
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
          const currentPrompt = changed && !sync ? (await this.call('getCanvasNodes', { nodeIds: [node], fields: ['data'], dataKeys: ['prompt'] }, target)).details?.nodes?.[0]?.data?.prompt : null
          if (currentPrompt == null || currentPrompt === existing?.other?.expectedPrompt || currentPrompt === shot.prompt) {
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
            other: { itemId: id, index, expectedRatio: item.videoProject.ratio, expectedDuration: shot.seconds, sourceText: [item.title, item.body].filter(Boolean).join('\n\n'), expectedPrompt: shot.prompt || shot.visual } } }, target)
            shotRevisions[key] = revision
            graph.initialized[key] = true
            await checkpoint(row => { row.initialized ||= {}; row.initialized[key] = true })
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
          if (!edges.some(edge => edge.source === image && edge.target === node)) {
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
        const versions = getShotVideoVersions(shot)
        if (!versions.length) continue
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
        if (canvasVersions.some(version => version.unavailable)) warnings.push(`第 ${index + 1} 镜有视频版本缺失或超过画布的 100 MB 限制。`)
        if (!canvasVersions.some(version => version.id === activeId)) continue
        const args = { source: { itemId: id, index }, activeId, versions: canvasVersions }
        await this.call('nodeTools', { nodeId: node, name: 'node:setVideoVersions', args: { ...args, expectedPrompt: shot.prompt || shot.visual || '' } }, target)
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
      return { graph: { directory, canvasId: graph.canvasId, textNode: graph.textNode, shots: graph.shots, shotImages: graph.shotImages, videoNodes: graph.videoNodes, imageNodes: graph.imageNodes, audioNodes: graph.audioNodes, materialVideoNodes: graph.materialVideoNodes }, canvasId: graph.canvasId, count: item.videoProject.shots.length, warnings }
    } finally { this.importing = null; release() }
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
    await prepareShotVideo({ bridge:this, target, item, index, nodeId, instruction:'生成这一镜的视频', requireProjectOutput:true, receipts:[] })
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
