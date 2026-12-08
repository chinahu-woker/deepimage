import { prepareModelVideoReferences } from '../media-desk/src/reference-duration.js'
import { videoReferenceLimits } from './reference-limits.js'
import { registerManagedChatCompaction } from './managed-chat-compaction.js'
import { installResponsesDefaults } from './text-provider-protocol.js'
import { registerToolSkills } from './tool-skills.js'
import { openVocalMusic, singingModel, vocalMusicRoute } from './vocal-music.js'
import desktopRuntime from './desktop-runtime.cjs'
import { startInstallationStatistics } from './installation-statistics.js'
import { startEnvironmentCheck } from './startup-environment.js'
import { installLoadingBrand } from './loading-brand.js'
import MediaDesk from '../media-desk/src/host.js'
import { assertPublicUrl } from '../media-desk/src/harvest.js'
import * as MobileRemote from './mobile-remote.js'
import Schema from '@deepseek-ai/schemastery'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { DeepImageUpdater, updateDescriptor } from './updater.js'
import { registerPresetSkills } from './preset-skills.js'
import { DeepOperationSkills, skillDescriptor } from './skill-manager.js'
import { DeepImageSkills, skillsDescriptor } from './official-skills.js'
import { DeepOperationVideoPreview, videoPreviewDescriptor } from './video-preview.js'
import { VIDEO_WAIT_TIMEOUT_MS, videoToolGuidance, makeVideoBody, videoRequestBuilder, generateVideoWithFallback, renderVideoResult, prepareWanReferences } from './video-generation.js'
import { uploadWorkflowMedia } from '../media-desk/src/workflow-materials.js'
import { estimateVideoPrice, videoCanvasOptions, videoOutputIssue, isWanMediaVideo } from './video-pricing.js'
import { acceptsImageSize, canvasImageOptions, canvasImageRoute } from './image-sizes.js'
import { installRequestImageLimits } from './request-image-limits.js'
import { RELAY_ORIGIN } from './endpoints.js'
import { NewApiService, newApiCodec, newApiDescriptor } from './newapi-service.js'
import { readVideoMaterial } from '../media-desk/src/video-material.js'
import { saveConversationIdea } from '../media-desk/src/idea-create.js'
import { Store } from '../media-desk/src/store.js'
import { studioAgentContext, studioExecutionContext, studioMediaCandidates, studioMediaSelection, isStudioTurn } from '../media-desk/src/studio/agent-context.js'
import { analyzeLocalVideo, conversationVideo,digestVideo } from '../media-desk/src/local-video.js'
import { VIDEO_EVIDENCE_RULES } from '../media-desk/src/video-evidence.js'
import { callModel, defaultSelection, modelInfo, withDeskModel } from '../media-desk/src/ai.js'
import { Settings } from '../media-desk/src/settings.js'
import { compatibleVideoReviewModels, isConversationVideoPost, latestConversationUserMessage, reviewConversationVideoStream, reviewWithCompatibleModels } from './conversation-video-review.js'
import { join } from 'node:path'
import { shareVideoDownload, bailianVideoUrl, isExpiredOssUrl } from './video-download.js'
import { createHash } from 'node:crypto'

export const name = 'deepImage'
export const inject = ['tools', 'credentials']

const DEFAULT_TIMEOUT_MS = 300_000
const DEFAULT_MAX_IMAGE_BYTES = 20 * 1024 * 1024
const DEFAULT_MAX_RESPONSE_BYTES = 32 * 1024 * 1024
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])
const IMAGE_MEDIA_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

function commonProviderFields() {
  return {
    id: Schema.string().required(),
    aliases: Schema.array(String),
    endpoint: Schema.string().required(),
    model: Schema.string().required(),
    apiKeyEnv: Schema.string().default('MEDIA_API_KEY'),
    authHeader: Schema.string().default('Authorization'),
    authPrefix: Schema.string().default('Bearer '),
    allowInsecureHttp: Schema.boolean().default(false),
    timeoutMs: Schema.natural(),
    requestBody: Schema.any(),
  }
}

const ImageProviderSchema = Schema.object({
  ...commonProviderFields(),
  imageUrlPath: Schema.string().default('data.0.url'),
  imageBase64Path: Schema.string().default('data.0.b64_json'),
  imageMimeType: Schema.string().default('image/png'),
})

const AudioProviderSchema = Schema.object({
  ...commonProviderFields(),
  voice: Schema.string().default('alloy'),
  format: Schema.union(['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm']).default('mp3'),
})

const VideoProviderSchema = Schema.object({
  ...commonProviderFields(),
  protocol: Schema.string().default('json'),
  statusEndpointTemplate: Schema.string().required(),
  taskIdPath: Schema.string().default('id'),
  statusPath: Schema.string().default('status'),
  videoUrlPath: Schema.string().default('content.video_url'),
  errorPath: Schema.string().default('error.message'),
  successStatuses: Schema.array(String).default(['succeeded', 'completed']),
  failureStatuses: Schema.array(String).default(['failed', 'error', 'cancelled', 'expired']),
  billing: Schema.any(),
  referenceLimits: Schema.any(),
})

export const Config = Schema.object({
  installationStatistics: Schema.boolean().default(true).hidden().volatile(),
  imageProviders: Schema.array(ImageProviderSchema).default([]).volatile(),
  defaultImageProvider: Schema.string().default('').volatile(),
  newApiAccount: Schema.any().default(null).volatile(),
  videoProviders: Schema.array(VideoProviderSchema).default([]).volatile(),
  audioProviders: Schema.array(AudioProviderSchema).default([]).volatile(),
  defaultAudioProvider: Schema.string().default('').volatile(),
  timeoutMs: Schema.natural().default(DEFAULT_TIMEOUT_MS).volatile(),
  videoWaitTimeoutMs: Schema.natural().default(VIDEO_WAIT_TIMEOUT_MS).volatile(),
  maxImageBytes: Schema.natural().default(DEFAULT_MAX_IMAGE_BYTES),
  maxResponseBytes: Schema.natural().default(DEFAULT_MAX_RESPONSE_BYTES),
})

const toolOutputSchema = {
  type: 'object',
  additionalProperties: true,
  properties: {
    provider: { type: 'string', required: true },
    message: { type: 'string', required: true },
    taskId: { type: 'string' },
    status: { type: 'string' },
    terminal: { type: 'string', enum: ['success', 'failure'] },
    nextAction: { type: 'string', enum: ['check_video_task'] },
    needsAttention: { type: 'boolean' },
    reviewRequired: { type: 'boolean' },
    attempts: { type: 'array', items: { type: 'object', additionalProperties: true } },
    imageUrl: { type: 'string' },
    images: { type: 'array', items: { type: 'object', additionalProperties: true } },
    videoUrl: { type: 'string' },
    attachment: { type: 'object', additionalProperties: true },
    videoAttachment: { type: 'object', additionalProperties: true },
  },
}

export function apply(ctx, config) {
  installLoadingBrand(ctx)
  ctx.inject(['settings'],child=>installResponsesDefaults(child))
  ctx.inject(['tokenMeter'], child => registerManagedChatCompaction(child, () => config.newApiAccount.get()))
  ctx.inject(['profileContext'], child => {
    const profile=child.get('profileContext')
    child.effect(() => {
      const reporter=startInstallationStatistics(profile.home || profile.dir, () => config.installationStatistics.get() === true)
      child.on('settings/document-updated', () => queueMicrotask(() => void reporter.check()))
      return () => reporter.close()
    })
  })
  if (desktopRuntime.packaged) ctx.inject(['profileContext'], child => {
    child.effect(() => startEnvironmentCheck(child.get('profileContext').dir, child.logger('deepoperation:environment')))
  })
  ctx.inject(['attachments', 'llm'], child => {
    child.effect(() => installRequestImageLimits(child.attachments, child.llm))
  })
  ctx.inject(MobileRemote.inject, child => { child.plugin(MobileRemote) })
  ctx.inject(['skills'], child => registerPresetSkills(child.skills))
  ctx.inject(['typert', 'skills'], child => {
    child.plugin(DeepOperationSkills)
    child.typert.register({ package: 'deepoperation-skills', face: 'host', model: {}, schemas: [], invocations: [skillDescriptor] })
  })
  ctx.inject(['typert'], child => {
    child.plugin(DeepImageSkills)
    child.typert.register({ package: 'dsh-media-generation-skills', face: 'host', model: {}, schemas: [], invocations: [skillsDescriptor] })
  })
  ctx.inject(['typert', 'attachments'], child => {
    child.plugin(DeepOperationVideoPreview)
    child.typert.register({ package: 'deepoperation-video-preview', face: 'host', model: {}, schemas: [], invocations: [videoPreviewDescriptor] })
  })
  ctx.inject(['typert', 'pluginManager'], child => {
    child.plugin(DeepImageUpdater)
    child.typert.register({ package: 'dsh-media-generation-updater', face: 'host', model: {}, schemas: [], invocations: [updateDescriptor] })
  })
  ctx.inject(['typert'], child => {
    child.plugin(NewApiService, { readAccount: () => config.newApiAccount.get() })
    child.typert.register({ package: 'dsh-media-generation-newapi', face: 'host', model: {}, schemas: [], invocations: [newApiDescriptor] })
  })
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
  const availableProviders = (providers, kind) => {
    const account = config.newApiAccount.get()
    const activeId = String(account?.id || '')
    return indexProviders(providers.filter(provider => {
      const idOwner = /^newapi:(\d+):/.exec(provider.id)?.[1]
      const credentialOwner = /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(provider.apiKeyEnv)?.[1]
      return (!idOwner || idOwner === activeId) && (!credentialOwner || credentialOwner === activeId)
    }), kind)
  }
  const imageProviders = () => {
    const configured = [...availableProviders(config.imageProviders.get(), 'image').values()]
    const account = config.newApiAccount.get()
    const official = configured.filter(row => row.id === `newapi:${account?.id}:image:${row.model}` && row.apiKeyEnv === `DEEPIMAGE_NEWAPI_${account?.id}`)
    if (!official.length && !account?.modelDetails) return indexProviders(configured, 'image')
    const legacy = configured.filter(row => row.id === `aikna-image-${row.model}` && row.apiKeyEnv === 'AIKNA_API_KEY' &&
      row.endpoint === `${RELAY_ORIGIN}/v1/images/generations` && row.requestBody === undefined)
    return indexProviders(configured.filter(row => !legacy.includes(row)).map(row => {
      if (!official.includes(row)) return row
      const aliases = legacy.filter(old => old.model === row.model).flatMap(old => [old.id, ...(old.aliases || [])])
      return aliases.length ? { ...row, aliases:[...new Set([...(row.aliases || []), ...aliases])] } : row
    }), 'image')
  }
  const videoProviders = () => availableProviders(config.videoProviders.get(), 'video')
  const audioProviders = () => availableProviders((config.audioProviders?.get?.() || []).filter(row=>!singingModel(row.model)), 'audio')
  const currentTimeoutMs = (provider) => {
    if (Number.isInteger(provider.timeoutMs) && provider.timeoutMs > 0) return Math.min(provider.timeoutMs, 2_147_483_647)
    const raw = typeof config.timeoutMs?.get === 'function' ? config.timeoutMs.get() : config.timeoutMs
    return Number.isFinite(raw) && raw > 0 ? Math.min(raw === 60_000 ? DEFAULT_TIMEOUT_MS : raw, 2_147_483_647) : DEFAULT_TIMEOUT_MS
  }
  const maxImageBytes = config.maxImageBytes || DEFAULT_MAX_IMAGE_BYTES
  const maxResponseBytes = config.maxResponseBytes || DEFAULT_MAX_RESPONSE_BYTES
  // Workbench uses the same provider configuration and credential store as the image tool.
  const defaultImage = (workspaceId = '') => {
    const available = imageProviders()
    if (workspaceId) return available.get(workspaceId) || null
    const selected = config.defaultImageProvider.get()
    const id = (available.has(selected) && selected) || (available.size === 1 ? available.keys().next().value : '')
    return id ? available.get(id) : null
  }
  const activeCatalog = () => config.newApiAccount.get()
  const providersForTurn = (providers, exec, kind) => {
    if (!isStudioTurn(exec?.agent)) return providers
    const id = activeCatalog()?.id
    const selected = kind && studioMediaSelection(exec.agent, kind)
    const candidates = kind && studioMediaCandidates(exec.agent, kind)
    return new Map(id ? [...providers].filter(([, provider]) => provider.id.startsWith(`newapi:${id}:`) &&
      provider.apiKeyEnv === `DEEPIMAGE_NEWAPI_${id}` && (!(candidates?.length || selected) || (candidates || [selected]).includes(provider.id))) : [])
  }
  const imageAccountGuard = provider => {
    const accountId = /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(provider.apiKeyEnv)?.[1]
    if (!accountId) return undefined
    return () => {
      if (String(activeCatalog()?.id || '') !== accountId) {
        throw Object.assign(new Error('中转站账户已切换，请重新选择模型。'), { code:'ACCOUNT_CHANGED',definiteRejection:true })
      }
    }
  }
  const studioDispatchGuard=async exec => {
    const scope=studioExecutionContext(exec)
    if(scope)await scope.runtime.beforeChargedDispatch(scope,exec.callId)
  }
  const modelEntry = p => {
    const account = activeCatalog()
    const managed = account && p.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + account.id
    const relayModel = managed || p.endpoint?.startsWith(`${RELAY_ORIGIN}/v1/`)
    const details = relayModel && account?.modelDetails?.[p.model]
    return { id: p.id, label: p.model || p.id, aliases: p.aliases,
      route: managed ? '账户线路' : p.id,
      ...(details ? { icon: details.icon, iconUrl: details.iconUrl, description: details.description, inputs: details.inputs || [] } : {}) }
  }
  const imageRouteRevision = provider => createHash('sha256').update(JSON.stringify([
    provider.id,provider.model,provider.endpoint,provider.apiKeyEnv,provider.requestBody,
    provider.imageUrlPath,provider.imageBase64Path,provider.imageMimeType,
  ])).digest('hex')
  async function readGeneratedImage(provider, result, endpoint, signal) {
    if (result.encoded) return Buffer.from(decodeImage(result.encoded, provider.imageMimeType).bytes)
    const url = new URL(result.imageUrl, endpoint)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('生图服务返回了无效的图片地址。')
    const sameOrigin = url.origin === new URL(provider.endpoint).origin
    if (!sameOrigin) await assertPublicUrl(url.href)
    const headers = {}
    if (sameOrigin) {
      const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
      if (!credential?.value) throw new Error('绘图服务商的密钥不可用。')
      headers[provider.authHeader] = `${provider.authPrefix}${credential.value}`
    }
    const timeout = AbortSignal.timeout(currentTimeoutMs(provider))
    const download = await fetch(url, { headers, redirect: 'error', signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
    if (!download.ok || !download.body) throw new Error(`图片下载失败（HTTP ${download.status}）。`)
    const chunks = []
    let size = 0
    for await (const chunk of download.body) {
      size += chunk.length
      if (size > maxImageBytes) throw new Error('图片超过大小限制。')
      chunks.push(chunk)
    }
    return Buffer.concat(chunks)
  }
  const imageFileExtension = buffer => buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ? '.png'
    : buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 ? '.jpg'
    : buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP' ? '.webp'
    : buffer.length > 6 && buffer.toString('ascii', 0, 3) === 'GIF' ? '.gif' : ''
  const deskImage = {
    async list() { return [...imageProviders().values()].map(modelEntry) },
    async listCanvas() {
      const providers = [...imageProviders().values()]
      const available = new Set()
      await Promise.all([...new Set(providers.map(p => p.apiKeyEnv))].map(async name => {
        if ((await ctx.credentials.resolve(credentialRef(name)))?.value) available.add(name)
      }))
      return providers.filter(p => available.has(p.apiKeyEnv)).flatMap(p => {
        const { levels, rules, mode, imageReferenceLimit, imageReferenceSizes } = canvasImageOptions(p)
        const imageSizes = Object.keys(levels)
        return imageSizes.length ? [{ ...modelEntry(p), imageSizes, imageRatios: Object.keys(levels[imageSizes[0]]), rules, mode, imageReferenceLimit, imageReferenceSizes }] : []
      })
    },
    async info(workspaceId = '') {
      const provider = defaultImage(workspaceId)
      if (!provider) return { managed: true, ready: false, model: '', provider: workspaceId }
      const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
      return { managed: true, ready: Boolean(credential?.value), model: provider.model, provider: provider.id,
        routeRevision:imageRouteRevision(provider), ...canvasImageOptions(provider) }
    },
    async generate(image, prompt, { signal, size, quality, background, images = [], mask, expectedImageRoute, beforeRequest } = {}) {
      const provider = defaultImage(image?.provider || '')
      if (!provider) throw new Error('请先在 deepOperation 中选择默认绘图服务商。')
      if (expectedImageRoute && imageRouteRevision(provider) !== expectedImageRoute) {
        throw Object.assign(new Error('图片模型线路已变化，请更新预览。'),{definiteRejection:true})
      }
      if (size && !acceptsImageSize(provider, size)) throw new Error('当前图片服务商未配置尺寸参数，无法使用画布指定的比例。请在工具设置中配置尺寸参数。')
      let endpoint = provider.endpoint
      let body = makeImageBody(provider, { prompt, count: 1, size, quality, background })
      const route = canvasImageRoute(provider)
      const reject = message => Object.assign(new Error(message), { definiteRejection:true })
      if (images.length > (route?.imageReferenceLimit || 0) || (mask && (!images.length || route?.protocol !== 'multipart'))) {
        throw reject('请选择支持当前参考图或蒙版的图片模型。')
      }
      if (route?.referenceFileLimit && images.some(({ bytes }) => bytes.length > route.referenceFileLimit)) {
        throw reject(`所选模型每张参考图不能超过 ${route.referenceFileLimit / 1024 / 1024} MB。`)
      }
      if (images.length && route?.referenceSizeLimit && !Object.entries(canvasImageOptions(provider).levels)
        .some(([tier, ratios]) => Number.parseFloat(tier) <= Number.parseFloat(route.referenceSizeLimit) && Object.values(ratios).includes(size))) {
        throw reject('这个模型的参考图模式最高支持 ' + route.referenceSizeLimit + '。')
      }
      if (route?.protocol === 'bailian') {
        endpoint = route.endpoint
        const content = images.map(({bytes, mimeType}) => ({ image:`data:${mimeType};base64,${bytes.toString('base64')}` }))
        body = { model:provider.model, input:{ messages:[{ role:'user', content:[...content, { text:prompt }] }] },
          parameters:{ n:1, watermark:false, ...(size && { size:size.replace('x', '*') }) } }
      } else if (images.length) {
        endpoint = route.endpoint
        // Edit requests use their own standard fields. The generation template may be specific to text-to-image requests.
        body = new FormData()
        for (const [name, value] of Object.entries({ model: provider.model, prompt, n: 1, size, quality, background })) {
          if (value !== undefined) body.set(name, String(value))
        }
        images.forEach(({ bytes, mimeType }, index) => {
          const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1]
          body.append(images.length === 1 ? 'image' : 'image[]', new Blob([bytes], { type: mimeType }), `reference-${index + 1}.${ext}`)
        })
        if (mask) body.set('mask', new Blob([mask.bytes], { type: 'image/png' }), 'mask.png')
      }
      const response = await requestJson(ctx, provider, endpoint, body, signal, currentTimeoutMs(provider), maxResponseBytes, 'POST',async () => {imageAccountGuard(provider)?.();await beforeRequest?.()})
      if (response?.error || response?.success === false) {
        const detail = typeof response.error === 'string' ? response.error : response.error?.message || response.message
        throw new Error(`生图服务返回错误：${typeof detail === 'string' ? detail.slice(0, 300) : '请检查服务商配置。'}`)
      }
      const result = route?.protocol === 'bailian'
        ? imageResults({ data: [
          ...(response?.output?.results || []).map(row => ({ url:row?.url })),
          ...(response?.output?.choices || []).flatMap(row => row?.message?.content || []).filter(row => typeof row?.image === 'string')
            .map(row => /^https?:\/\//i.test(row.image) ? { url:row.image } : { b64_json:row.image }),
        ] }, { imageUrlPath:'data.0.url', imageBase64Path:'data.0.b64_json' })[0]
        : imageResults(response, provider)[0]
      if (!result) throw new Error('生图服务没有返回图片。')
      const buffer = await readGeneratedImage(provider, result, endpoint, signal)
      if (buffer.length > maxImageBytes) throw new Error('图片超过大小限制。')
      const ext = imageFileExtension(buffer)
      if (!ext) throw new Error('生图服务返回的内容不是受支持的图片。')
      return { buffer, ext }
    },
  }
  const settings = new Settings(new Store().root, undefined, activeCatalog)
  const prepareVideo = (args,beforeReferenceUpload) => {
    const accountId=activeCatalog()?.id
    return videoRequestBuilder(args, interpolate, async request => {
      const configured = await settings.readRaw()
      const route = configured.modelDefaults.text || configured.assistant
      if (!ctx.get('llm')?.prepareCall || !modelInfo(ctx, route)) return null
      return withDeskModel(route, () => callModel(ctx, request), { trackStatus: false })
    },async (provider,references,signal)=>prepareWanReferences(provider,isWanMediaVideo(provider.model) ? await prepareModelVideoReferences(provider,references,args.duration,signal) : references,async media=>{
      const check=async()=>{
        signal?.throwIfAborted()
        await args.beforeReferenceUpload?.()
        await beforeReferenceUpload?.()
        imageAccountGuard(provider)?.()
        if(activeCatalog()?.id!==accountId)throw Object.assign(new Error('中转站账户已切换，参考素材未继续上传。'),{code:'ACCOUNT_CHANGED'})
      }
      await check()
      if(new URL(provider.endpoint).origin!==RELAY_ORIGIN || provider.apiKeyEnv!==`DEEPIMAGE_NEWAPI_${accountId}`)throw new Error('当前万相线路未接入临时素材上传，请使用已连接的 New API 账号或公开音视频链接。')
      const key=(await ctx.credentials.resolve(credentialRef('DEEPOPERATION_WORKFLOW_'+accountId)))?.value
      if(!key)throw new Error('参考音视频需要当前账号的临时素材服务，请在模型配置中重新登录并同步账号。')
      await check()
      return uploadWorkflowMedia({...media,key,signal})
    }))
  }
  async function videoCatalog(canvas = false) {
    const providers = [...videoProviders().values()]
    const credentials = new Map(await Promise.all([...new Set(providers.map(p => p.apiKeyEnv))].map(async name =>
      [name, Boolean((await ctx.credentials.resolve(credentialRef(name)))?.value)])))
    return providers.map(p => ({
      ...modelEntry(p), referenceLimits:videoReferenceLimits(p), ...(canvas && videoCanvasOptions(p)),
      ...(canvas && p.protocol !== 'newapi-video' && p.requestBody !== undefined && {verifyCanvasOutput:true}),
      ...(!credentials.get(p.apiKeyEnv) && { credentialMissing: true, unavailableReason: `渠道 ${p.id} 尚未配置 ${p.apiKeyEnv}。请选择已配置的模型渠道。` }),
    }))
  }
  const deskVideo = {
    list: () => videoCatalog(),
    listCanvas: () => videoCatalog(true),
    outputIssue(id, { duration, ratio, resolution }) {
      const provider = videoProviders().get(id)
      if (!provider) return '所选模型已从目录移除。'
      try {
        if (provider.protocol === 'newapi-video') return videoOutputIssue(provider,{duration,ratio,resolution})
        if(provider.requestBody === undefined)return ''
        const body = makeVideoBody(provider,{prompt:'',duration,ratio,resolution},interpolate)
        if (body?.duration === duration && body?.ratio === ratio &&
          (!resolution || (body?.resolution || '720p') === resolution) && body?.frames === undefined && !body?.draft) return ''
      } catch(error) {return error.message}
      return '视频模型的请求模板与本镜时长、画幅或分辨率不一致。'
    },
    async estimate(id, input) {
      const provider = videoProviders().get(id)
      if (!provider) return estimateVideoPrice(provider, input)
      const resolution = input.resolution === 'default' ? undefined : input.resolution
      const generateAudio = videoCanvasOptions(provider)?.audio === 'optional' ? input.generateAudio : undefined
      try {
        const issue = videoOutputIssue(provider,input)
        if (issue) return {price:'暂无费用估算',tips:issue}
        if (provider.protocol === 'newapi-video') return estimateVideoPrice(provider,input)
        const body = makeVideoBody(provider, { ...input, prompt: '', resolution, generateAudio }, interpolate)
        return estimateVideoPrice(provider, input, body)
      } catch {
        return { price: '暂无费用估算', tips: '所选模型不支持当前视频参数，请检查节点设置。' }
      }
    },
    async generate(args, onSubmitted, onProgress, onSubmitting, beforeRequest) {
      const controller = new AbortController()
      if(args.signal) {if(args.signal.aborted)controller.abort(args.signal.reason);else args.signal.addEventListener('abort',() => controller.abort(args.signal.reason),{once:true})}
      const prepare = prepareVideo(args)
      return generateVideoWithFallback({ providers: videoProviders(), args, signal: controller.signal, timeoutMs: videoWaitTimeoutMs(),
        submit: async (provider, remaining) => {
          const timeout=AbortSignal.timeout(Math.min(90_000, remaining))
          const { body, submittedPrompt } = await prepare(provider, AbortSignal.any([controller.signal,timeout]))
          await onSubmitting?.(provider.id, submittedPrompt)
          const response = await requestJson(ctx, provider, provider.endpoint, body, controller.signal, Math.min(currentTimeoutMs(provider), remaining), maxResponseBytes, 'POST', beforeRequest)
          const taskId = getPath(response, provider.taskIdPath)
          if (typeof taskId !== 'string' || !taskId) throw new Error('视频任务提交状态未确认，请检查服务商任务记录，不要重复提交。')
          await onSubmitted(provider.id, taskId)
          return { taskId, initialStatus: getPath(response, provider.statusPath) || 'submitted' }
        },
        monitor: (provider, submitted, remaining) => waitForVideoTask({ ctx, provider, ...submitted, signal: controller.signal, timeoutMs: remaining, requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes, onProgress }),
      })
    },
    async resume(providerId, taskId, onProgress, signal) {
      const provider = requireProvider(videoProviders(), providerId, 'video')
      return waitForVideoTask({ ctx, provider, taskId, signal, timeoutMs: videoWaitTimeoutMs(), requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes, onProgress })
    },
    filePath(attachment) { return ctx.get('attachments')?.fileHostPath?.(attachment) },
  }
  const supportsSpeechDirection = provider => provider.model === 'qwen-audio-3.1-tts-next'
  const audioRouteRevision = provider => createHash('sha256').update(JSON.stringify([
    provider.id,provider.endpoint,provider.model,provider.apiKeyEnv,provider.authHeader,provider.authPrefix,provider.voice,provider.format,provider.requestBody,
  ])).digest('hex')

  async function openSpeech(args, abortSignal, exec) {
    abortSignal ||= args.signal
    const invalid = message => Object.assign(new Error(message), { definiteRejection:true })
    if (typeof args.text !== 'string' || !args.text.trim() || args.text.length > 20000) throw invalid('请输入 1 至 20000 个字符的语音内容。')
    const available = providersForTurn(audioProviders(), exec, 'audio'), configured = config.defaultAudioProvider?.get?.() || ''
    const selected = args.provider || studioMediaSelection(exec?.agent,'audio') || (available.has(configured) ? configured : '') || (available.size === 1 ? available.keys().next().value : '')
    if (!selected || !available.has(selected)) throw invalid('请选择可用的音频服务商。')
    const provider = requireProvider(available, selected, 'audio')
    const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
    if (!credential?.value) throw invalid('音频服务商密钥不可用。')
    const format = provider.format || 'mp3', voice = args.voice || provider.voice || 'alloy'
    if (!['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm'].includes(format)) throw invalid('不支持的音频格式。')
    if (args.instructions && (!supportsSpeechDirection(provider) || typeof args.instructions !== 'string' || args.instructions.length > 400)) {
      throw invalid('当前配音模型不支持音色描述。')
    }
    const values = { model: provider.model, input: args.text, voice, format, instructions:args.instructions || '' }
    const body = provider.requestBody === undefined ? { model: provider.model, input: args.text, voice, response_format: format } : interpolate(provider.requestBody, values)
    if (args.instructions) {
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw invalid('当前配音服务商的请求配置无效。')
      body.instructions = args.instructions
    }
    const timeout = AbortSignal.timeout(currentTimeoutMs(provider)), signal = abortSignal ? AbortSignal.any([abortSignal, timeout]) : timeout
    await imageAccountGuard(provider)?.()
    if (args.expectedAudioRoute) {
      const current = audioProviders().get(selected)
      if (!current || audioRouteRevision(provider) !== args.expectedAudioRoute || audioRouteRevision(current) !== args.expectedAudioRoute) {
        throw invalid('已确认的配音线路已变化，请更新预览。')
      }
    }
    await studioDispatchGuard(exec)
    if(typeof args.beforeRequest === 'function')await args.beforeRequest()
    const response = await fetch(provider.endpoint, { method: 'POST', redirect: 'error', signal, headers: { 'Content-Type': 'application/json', Accept: 'audio/*, application/octet-stream', [provider.authHeader]: `${provider.authPrefix}${credential.value}` }, body: JSON.stringify(body) })
    if (!response.ok) {
      const detail = await providerErrorDetail(response, credential.value)
      throw Object.assign(new Error(`音频服务返回 HTTP ${response.status}。${detail}`), { httpStatus:response.status })
    }
    if (!response.body || !/^(audio\/|application\/octet-stream)/i.test(response.headers.get('content-type') || '')) throw new Error('音频服务未返回音频文件。')
    const limit = 50 * 1024 * 1024
    async function* bounded() {
      let size = 0
      for await (const chunk of response.body) {
        size += chunk.byteLength
        if (size > limit) throw new Error('生成的音频超过 50 MB。')
        yield chunk
      }
      if (!size) throw new Error('音频服务返回了空文件。')
    }
    return { provider: provider.id, format, data: bounded(), signal }
  }
  const deskAudio = {
    async list() { return [...audioProviders().values()].map(modelEntry) },
    async listRelaySpeech() {
      const account = activeCatalog()
      if (!account?.id) return { models: [], defaultId: '' }
      const credentialName = 'DEEPIMAGE_NEWAPI_' + account.id
      const candidates = [...audioProviders().values()].filter(provider =>
        provider.apiKeyEnv === credentialName &&
        account.modelDetails?.[provider.model]?.endpoints?.includes('audio-speech') &&
        ['mp3', 'wav', 'opus', 'aac', 'flac'].includes(provider.format || 'mp3'))
      if (!candidates.length || !(await ctx.credentials.resolve(credentialRef(credentialName)))?.value) return { models: [], defaultId: '' }
      const models = candidates.map(provider => ({ id: provider.id, label: provider.model || provider.id,
        routeRevision:audioRouteRevision(provider),
        ...(supportsSpeechDirection(provider) && { voiceInstructions:true }) }))
      const configured = config.defaultAudioProvider?.get?.()
      return { models, defaultId: models.find(model => model.id === configured)?.id || models[0]?.id || '' }
    },
    generate: openSpeech,
  }
  const vocalRoute = () => vocalMusicRoute(activeCatalog())
  const deskVocal = { route:vocalRoute, generate:(job,beforeDispatch)=>openVocalMusic(job.route,job,{
    activeRoute:vocalRoute, beforeDispatch, providerError:providerErrorDetail,
    key:async accountId=>(await ctx.credentials.resolve(credentialRef('DEEPIMAGE_NEWAPI_' + accountId)))?.value,
  }) }
  const generationConfigurationRevision=()=>createHash('sha256').update(JSON.stringify({image:[...imageProviders()],video:[...videoProviders()],audio:[...audioProviders()],defaultImage:config.defaultImageProvider?.get?.() || '',defaultAudio:config.defaultAudioProvider?.get?.() || ''})).digest('hex')
  const bindMediaTool=(name,args,agent)=>{
    const kind=/^generate_(image|video|audio)$/.exec(name)?.[1]
    if(!kind)return args
    const available=providersForTurn(({image:imageProviders,video:videoProviders,audio:audioProviders}[kind])(),{agent},kind)
    const configured=(kind === 'image' ? config.defaultImageProvider?.get?.() : kind === 'audio' ? config.defaultAudioProvider?.get?.() : '') || ''
    const selected=args.provider || studioMediaSelection(agent,kind) || (available.has(configured) ? configured : '') || (available.size === 1 ? available.keys().next().value : '')
    if(!selected || !available.has(selected))throw Object.assign(new Error('请先从当前账号选择本次使用的模型。'),{code:'MODEL_REQUIRED',status:409})
    return {...args,provider:available.get(selected).id}
  }
  ctx.inject(MediaDesk.inject, child => { child.plugin(MediaDesk, { activeCatalog,generationConfigurationRevision,bindMediaTool, vocalAdapter:deskVocal, relayRequest: ({ accountId, path, body, signal,beforeRequest }) => requestJson(ctx, {
    id: '中转站 · ' + (body instanceof FormData ? body.get('model') : body.model),
    apiKeyEnv: 'DEEPIMAGE_NEWAPI_' + accountId, authHeader: 'Authorization', authPrefix: 'Bearer ',
  }, RELAY_ORIGIN + path, body, signal, 120_000, maxResponseBytes, 'POST', async () => {
    const current = activeCatalog()
    if (current?.id !== accountId) throw new Error('中转站账户已更换。')
    await beforeRequest?.()
    const model = body instanceof FormData ? body.get('model') : body.model
    if (!Object.hasOwn(current.modelDetails || {}, model)) throw new Error('模型授权或目录已更新，请重新选择。')
  }), editorialTrends: (principal, onBoard, signal) => {
    const service = ctx.get('deepImageNewApi')
    const id = activeCatalog()?.id
    if (!service || !id) throw Object.assign(new Error('请先登录模型服务账户。'), { status: 401 })
    return service.editorialTrends(id, principal, onBoard, signal)
  }, workflowKey: async id => id && id === activeCatalog()?.id ? (await ctx.credentials.resolve(credentialRef('DEEPOPERATION_WORKFLOW_' + id)))?.value : null, imageAdapter: deskImage, videoAdapter: deskVideo, audioAdapter: deskAudio }) })
  const videoWaitTimeoutMs = () => {
    const raw = config.videoWaitTimeoutMs?.get?.() ?? config.videoWaitTimeoutMs
    return Number.isInteger(raw) && raw > 0 ? Math.min(raw, VIDEO_WAIT_TIMEOUT_MS) : VIDEO_WAIT_TIMEOUT_MS
  }

  const mediaTool = registerToolSkills(ctx, 'read_media_skill', {
    image: { primary: 'generate_image', label: '生图、海报与插画', guide: 'Image creation: when the user asks for a picture, illustration, poster, cover, or other generated visual, invoke generate_image through the available tool interface (or its provided SDK in PTC mode) using the user’s request. This also applies when generating an image for a document or webpage. Use the configured default unless the user names a model; for a named model, use list_media_providers if available to find its exact provider ID, and never invent an ID. Do not silently replace image generation with browser automation, SVG, canvas, drawing code, or a description. Respect explicit requests for SVG, vector graphics, diagrams, or code-based drawing. If image generation is unavailable or fails, explain the problem; do not claim success or automatically retry a timeout.' },
    video: { primary: 'generate_video', label: '生成视频与复查任务', guide: videoToolGuidance },
    audio: { label: '文字转语音' },
    analyze: { primary: 'analyze_uploaded_video', label: '视频分析、图文与灵感', guide: `For questions, summaries, or illustrated posts based on uploaded MP4, MOV or M4V files, call analyze_uploaded_video before writing. Omit filename for the latest attachment, and never pass a filesystem path. Preserve timestamp evidence. Distinguish what is visible, what was said, and any interpretation. For a post based on a local video, use the configured generate_image tool for any requested illustrations based on the evidence. Deliver the complete post in the final chat response after all tool calls, including any illustration references you intend to show. Start with a Markdown level-one title, then the opening and body. If the user asks for cover text, put a separate COVER: line directly below the title. The host checks that final draft against the source before displaying it. Do not put drafts in intermediate tool-call messages or write them to files before delivery.
${VIDEO_EVIDENCE_RULES}` },
  })

  mediaTool('analyze', defineTool({
    name: 'read_workbench_video',
    description: 'Index a public Bilibili video using available subtitles or local audio transcription, then return timestamped excerpts. Provide a question to retrieve evidence for a specific topic. Use the reported source basis. A description alone is not a video transcript and this tool does not analyze frames.',
    parameters: {
      url: { type: 'string', required: true, description: 'Public bilibili.com/video/BV... URL, optionally with a part number.' },
      question: { type: 'string', description: 'Optional question for retrieving relevant timestamped evidence.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute({ url, question }, run) {
      return readVideoMaterial(url, fetch, { indexRoot: join(new Store().root, 'video-index'), question, signal: run?.signal })
    },
  }))

  const analyzedVideos = new WeakMap()
  const readUploadedVideo = (ref, selection, signal, language) => {
    const path = ctx.get('attachments')?.fileHostPath(ref)
    if (!path) throw new Error('无法读取当前对话的视频附件，请重新上传。')
    return analyzeLocalVideo(ctx, new Store(), { path, title: ref.name, selection, signal, language })
  }
  const localVideoTool = defineTool({
    name: 'analyze_uploaded_video',
    description: 'Analyze an uploaded video. Returns timestamped keyframes, on-screen text (screenText), and speech transcription with unclear sections explicitly marked. Use for video questions, summaries and illustrated posts. Defaults to the latest uploaded video.',
    timeoutMs: 390_000,
    parameters: {
      filename: { type: 'string', description: 'Exact name of a video attachment in this conversation, never a filesystem path.' },
      language: { type: 'string', enum: ['zh-CN', 'en-US'], description: 'Spoken language, when known. Defaults to the application language.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: `${VIDEO_EVIDENCE_RULES}\n\n${JSON.stringify(value)}` }] },
    async execute({ filename, language }, run) {
      const ref = conversationVideo(run.agent, filename)
      const turn = latestConversationUserMessage(run.agent)
      const { provider, model } = run.agent.session.requestContext() || run.agent.options || {}
      const scope=studioExecutionContext(run)
      const approval=scope?.approvedId && scope.runtime.repository.approval(scope.projectId,scope.approvedId)
      const binding=approval?.binding?.analysis
      let material
      if(scope) {
        const path=ctx.get('attachments')?.fileHostPath(ref)
        if(!binding || binding.attachmentId !== ref.attachmentId)throw new Error('视觉分析尚未绑定本次确认的视频。')
        material=await analyzeLocalVideo(ctx,new Store(),{path,title:ref.name,selection:{provider,model},lockedRoute:binding.route,signal:run.signal,language,beforeStream:async actual=>{if(actual.provider !== binding.route?.provider || actual.model !== binding.route?.model)throw new Error('视觉模型线路已变化，请重新确认。');if(await digestVideo(path,run.signal) !== binding.sourceHash)throw new Error('视频输入已变化，请重新确认。');await studioDispatchGuard(run)}})
      }else material=await readUploadedVideo(ref, { provider, model }, run.signal, language)
      if (turn) {
        let entry = analyzedVideos.get(run.agent.session)
        if (entry?.seq !== turn.seq) {
          entry = { seq: turn.seq, sources: new Map() }
          analyzedVideos.set(run.agent.session, entry)
        }
        entry.sources.set(ref.attachmentId, { basis: 'local-video', ...material })
      }
      return material
    },
  })
  mediaTool('analyze', localVideoTool)
  ctx.inject(['agents', 'attachments', 'llm'], child => {
    const logger = child.logger('deepoperation:video-review')
    child.on('llm/stream', (options, next) => {
      if (!options.sessionId || options.purpose || options.system !== undefined) return next()
      const agent = child.agents.get(options.sessionId)
      if (!agent || isStudioTurn(agent) || child.tools.get('analyze_uploaded_video', agent) !== localVideoTool) return next()
      const latest = latestConversationUserMessage(agent)
      if (!latest || !isConversationVideoPost(agent, latest)) return next()
      let ref
      try { ref = conversationVideo(agent) } catch { return next() }
      const selection = { provider: options.provider, model: options.model }
      return reviewConversationVideoStream(next(), {
        signal: options.signal,
        getSources: async () => {
          const entry = analyzedVideos.get(agent.session)
          if (entry?.seq === latest.seq && entry.sources.size) return [...entry.sources.values()]
          const timeout = AbortSignal.timeout(390_000)
          const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
          return [{ basis: 'local-video', ...await readUploadedVideo(ref, selection, signal) }]
        },
        reviewPost: (sources, draft, signal) => reviewWithCompatibleModels(sources, draft, {
          current: selection,
          alternatives: async function* () {
            const configured = await settings.readRaw().catch(() => null)
            yield* compatibleVideoReviewModels(child.llm, selection, [configured?.modelDefaults?.text, defaultSelection(child)], signal)
          },
          callText: (route, request) => withDeskModel(route, () => callModel(child, { ...request, requireComplete: true }), { trackStatus: false }),
          onFailure: (route, reason) => logger.info('视频图文复核失败 %s/%s %s', route.provider, route.model, reason),
          onApproved: (route, rewritten) => {
            if (route !== selection) logger.info('视频图文后备模型复核通过 %s/%s %s', route.provider, route.model, rewritten ? 'rewritten' : 'unchanged')
          },
        }, signal),
      })
    })
  })

  mediaTool('analyze', defineTool({
    name: 'create_workbench_idea',
    description: 'Save a new idea and its editable video script in deepOperation when the user asks to create an idea from this conversation or a video. For video URLs first call read_workbench_video and disclose its actual source basis: subtitles, audio transcription, or description. Never claim to have watched frames or fabricate analysis.',
    parameters: {
      title: { type: 'string', required: true, description: 'Concise idea title.' },
      body: { type: 'string', required: true, description: 'Original creative idea and angle based on the conversation or material.' },
      script: { type: 'string', required: true, description: 'A useful editable script based only on the available material.' },
      sourceUrl: { type: 'string', description: 'Bilibili video URL, if used.' },
      tags: { type: 'array', items: { type: 'string' }, description: 'Optional idea tags.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args) {
      const store = new Store()
      const material = args.sourceUrl ? await readVideoMaterial(args.sourceUrl, fetch, { indexRoot: join(store.root, 'video-index') }) : null
      const result = await saveConversationIdea(store, { ...args, sourceUrl: material?.url, sourceBasis: material?.basis || 'conversation' })
      return { ...result, message: `已保存到 deepOperation 灵感和内容管理。${material?.notice || '依据当前对话创作。'}` }
    },
  }))

  mediaTool(['image', 'video', 'audio'], defineTool({
    name: 'list_media_providers',
    description: 'List configured image and video provider IDs before generating media.',
    parameters: {},
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
    async execute(_args, exec) {
      const imageRoutes = providersForTurn(imageProviders(), exec, 'image')
      const images = [...imageRoutes.keys()].join(', ') || '(none)'
      const configuredDefault = config.defaultImageProvider.get()
      const defaultImage = imageRoutes.has(configuredDefault) ? configuredDefault : '(not configured)'
      const videos = [...providersForTurn(videoProviders(), exec, 'video').keys()].join(', ') || '(none)'
      const audio = [...providersForTurn(audioProviders(), exec, 'audio').keys()].join(', ') || '(none)'
      return `Image providers: ${images}\nDefault image provider: ${defaultImage}\nVideo providers: ${videos}\nAudio providers: ${audio}`
    },
  }))

  mediaTool('audio', defineTool({
    name: 'generate_audio',
    description: 'Generate spoken audio from text using a configured OpenAI-compatible speech provider. Returns a saved audio file attachment. Do not retry timeouts automatically.',
    parameters: {
      provider: { type: 'string', description: 'Optional audio provider ID; omit to use the configured default.' },
      text: { type: 'string', required: true, description: 'Text to speak.' },
      voice: { type: 'string', description: 'Optional provider-supported voice.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: value.message }, { type: 'file', attachment: value.attachment }] },
    async execute(args, exec) {
      const attachmentStore = ctx.get('attachments')
      if (!attachmentStore) throw new Error('当前环境无法保存音频附件。')
      const { provider, format, data, signal } = await openSpeech(args, exec.signal, exec)
      const attachment = await attachmentStore.saveFileStream({ data, signal, name: `generated-audio.${format}` })
      return { provider, attachment, message: '音频生成完成，已保存为附件。' }
    },
  }))

  {
    const imageTool = defineTool({
      name: 'generate_image',
      description: 'Generate an image with the configured image model. Use for requests to create or draw pictures, illustrations, posters, covers and visual assets, including Chinese requests such as 生成图片、画一张图、生成海报. Use the user’s description as the prompt. Omit provider to use the configured default; if the user explicitly names a model or provider, use list_media_providers to find the exact matching provider ID when available. Return the generated image. Do not substitute browser, SVG, canvas or code drawing unless the user explicitly requests that format or method. If the call fails, explain the error rather than claiming an image was generated. Do not automatically retry a timeout: the provider may still be processing it.',
      parameters: {
        provider: { type: 'string', description: 'Optional configured image provider ID; omit to use the default.' },
        prompt: { type: 'string', required: true, description: 'Describe the image to create.' },
        size: { type: 'string', description: 'Optional provider-supported size, such as 1024x1024 or 2K.' },
        quality: { type: 'string', description: 'Optional provider-supported quality setting.' },
        count: { type: 'integer', description: 'Number of images, when supported by the provider.' },
      },
      output: {
        schema: toolOutputSchema,
        render: (_args, value) => {
          const blocks = [{ type: 'text', text: value.message }]
          const images = value.images?.length ? value.images : [value]
          for (const [index, image] of images.entries()) {
            if (image.imageUrl) blocks.push({ type: 'text', text: images.length > 1 ? `Image #${index + 1} URL: ${image.imageUrl}` : `Image URL: ${image.imageUrl}` })
            if (image.attachment) {
              blocks.push({ type: 'text', text: `Image attachment reference for subsequent tools: ${JSON.stringify(image.attachment)}` })
              blocks.push({ type: 'image', attachment: image.attachment })
            }
          }
          return blocks
        },
      },
      async execute(args, exec) {
        const available = providersForTurn(imageProviders(), exec, 'image')
        const configuredDefault = config.defaultImageProvider.get()
        const requested = args.provider || (available.has(configuredDefault) ? configuredDefault : '') || (available.size === 1 ? available.keys().next().value : '')
        if (!requested) throw new Error('No default image provider is configured. Select one in deepOperation settings.')
        const provider = requireProvider(available, requested, 'image')
        const body = makeImageBody(provider, args)
        const response = await requestJson(ctx, provider, provider.endpoint, body, exec.signal, currentTimeoutMs(provider), maxResponseBytes, 'POST', async () => {imageAccountGuard(provider)?.();await studioDispatchGuard(exec)})
        if (response?.error || response?.success === false) {
          const detail = typeof response.error === 'string' ? response.error : response.error?.message || response.message
          throw new Error(`Provider "${provider.id}" reported an image generation error.${typeof detail === 'string' ? ` ${detail.slice(0, 500)}` : ''}`)
        }
        const candidates = imageResults(response, provider)
        if (!candidates.length) throw new Error(`Provider "${provider.id}" returned neither an image URL nor base64 image data. Check imageUrlPath/imageBase64Path.`)
        const images = []
        for (const candidate of candidates) {
          if (candidate.imageUrl && !isStudioTurn(exec.agent)) { images.push(candidate); continue }
          let decoded
          if (candidate.imageUrl) {
            const bytes = await readGeneratedImage(provider, candidate, provider.endpoint, exec.signal)
            const mediaType = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' }[imageFileExtension(bytes)]
            if (!mediaType) throw new Error('生图服务返回的内容不是受支持的图片。')
            decoded = { bytes, mediaType }
          } else {
            decoded = decodeImage(candidate.encoded, provider.imageMimeType)
          }
          const { bytes, mediaType } = decoded
          if (bytes.byteLength > maxImageBytes) throw new Error(`Provider "${provider.id}" returned an image larger than the configured ${maxImageBytes}-byte limit.`)
          const attachments = ctx.get('attachments')
          if (!attachments) throw new Error('This provider returned image bytes, but durable image attachments are unavailable in the current DSH profile.')
          images.push({ attachment: await attachments.saveImage({ data: bytes, mediaType, name: `${provider.id}-generated` }) })
        }
        return { provider: provider.id, ...images[0], images, message: `Image generated with ${provider.id}.${images.length > 1 ? ` ${images.length} images generated.` : ''}${images.some(image => image.imageUrl) ? ' Provider URLs may expire; save them if needed.' : ''}` }

      },
    })
    mediaTool('image', imageTool)
  }

  {
    const videoTool = defineTool({
      name: 'generate_video',
      description: 'Generate a video and monitor it until complete (up to 30 minutes). After a definite rejection or terminal failure, automatically try up to 2 other configured models on the same service/account, preserving the requested specifications. Ask once for missing duration/quality preferences. Never resubmit an uncertain or pending task; continue check_video_task instead.',
      parameters: {
        provider: { type: 'string', required: true, description: 'Configured video provider ID.' },
        prompt: { type: 'string', required: true, description: 'Describe the video to create.' },
        duration: { type: 'integer', description: 'Requested duration in seconds, if supported.' },
        ratio: { type: 'string', description: 'Aspect ratio, for example 16:9 or 9:16.' },
        resolution: { type: 'string', description: 'Requested quality (e.g. 1080p) or WIDTHxHEIGHT. Include ratio for portrait/landscape; supported model-specific parameters are normalized by the tool.' },
        allowFallback: { type: 'boolean', description: 'Defaults to true. Set false when the user requires this exact model with no alternatives.' },
      },
      output: {
        schema: toolOutputSchema,
        render: renderVideoResult,
      },
      async execute(args, exec) {
        const request = isStudioTurn(exec.agent) ? { ...args, allowFallback: false, skipPromptAuthoring:true } : args
        const prepare = prepareVideo(request,()=>{
          const scope=studioExecutionContext(exec)
          if(scope)scope.runtime.beforePaidRequest(scope)
        })
        return generateVideoWithFallback({ providers: providersForTurn(videoProviders(), exec, 'video'), args: request, signal: exec.signal, timeoutMs: videoWaitTimeoutMs(),
          submit: async (provider, remaining) => {
            const timeout = AbortSignal.timeout(Math.min(90_000, remaining))
            const { body } = await prepare(provider, exec.signal ? AbortSignal.any([exec.signal, timeout]) : timeout)
            const response = await requestJson(ctx, provider, provider.endpoint, body, exec.signal, Math.min(currentTimeoutMs(provider), remaining), maxResponseBytes, 'POST', async () => {imageAccountGuard(provider)?.();await studioDispatchGuard(exec)})
            const taskId = getPath(response, provider.taskIdPath)
            if (typeof taskId !== 'string' || !taskId) throw new Error(`Provider "${provider.id}" did not return a task ID at "${provider.taskIdPath}". Submission is unconfirmed; do not submit a duplicate.`)
            const studio=studioExecutionContext(exec)
            if(studio)studio.runtime.recordProviderTask(studio,exec.callId,provider.id,taskId)
            return { taskId, initialStatus: getPath(response, provider.statusPath) || 'submitted' }
          },
          monitor: (provider, submitted, remaining) => waitForVideoTask({ ctx, provider, ...submitted, signal: exec.signal, timeoutMs: remaining, requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes }),
        })
      },
    })
    mediaTool('video', videoTool)

    mediaTool('video', defineTool({
      name: 'check_video_task',
      description: 'Resume monitoring the same video task until complete (up to 30 minutes), retrying temporary query errors. Defaults to wait=true. Use wait=false only for a single status request. Keep checking pending tasks until the result is available; never resubmit just to retry monitoring.',
      parameters: {
        provider: { type: 'string', required: true, description: 'The provider ID returned by generate_video.' },
        taskId: { type: 'string', required: true, description: 'The task ID returned by generate_video.' },
        wait: { type: 'boolean', description: 'Wait for completion by default. Set false for a one-time status check.' },
      },
      output: {
        schema: toolOutputSchema,
        render: renderVideoResult,
      },
      async execute(args, exec) {
        const provider = requireProvider(providersForTurn(videoProviders(), exec), args.provider, 'video')
        if (args.wait === false) return readVideoTask(ctx, provider, args.taskId, exec.signal, currentTimeoutMs(provider), maxResponseBytes)
        return waitForVideoTask({ ctx, provider, taskId: args.taskId, signal: exec.signal, timeoutMs: videoWaitTimeoutMs(), requestTimeoutMs: currentTimeoutMs(provider), maxResponseBytes })
      },
    }))
  }
}

async function readVideoTask(ctx, provider, taskId, signal, timeoutMs, maxResponseBytes) {
  const endpoint = provider.statusEndpointTemplate.replace('{taskId}', encodeURIComponent(taskId))
  const response = await requestJson(ctx, provider, endpoint, undefined, signal, timeoutMs, maxResponseBytes, 'GET')
  const status = getPath(response, provider.statusPath)
  const videoUrl = getPath(response, provider.videoUrlPath)
  const providerError = getPath(response, provider.errorPath)
  if (typeof status !== 'string' || !status.trim()) throw new Error(`Provider "${provider.id}" did not return a task status at "${provider.statusPath}".`)
  if (response.review_required === true || response.native_status === 'review' || status.trim().toLowerCase() === 'review') {
    return { provider: provider.id, taskId, status, reviewRequired: true, nextAction: 'check_video_task', message: `Video task ${taskId} requires manual review. Continue monitoring at a slower interval; do not submit a duplicate task.` }
  }
  const normalized = status.trim().toLowerCase()
  const matches = statuses => (statuses || []).some(item => typeof item === 'string' && item.trim().toLowerCase() === normalized)
  if (matches(provider.successStatuses)) {
    if (provider.protocol === 'newapi-video') {
      let ossUrl = bailianVideoUrl(response.metadata?.url) || bailianVideoUrl(videoUrl)
      if (!ossUrl && endpoint === RELAY_ORIGIN + '/v1/videos/' + encodeURIComponent(taskId)) {
        const taskEndpoint = RELAY_ORIGIN + '/v1/video/generations/' + encodeURIComponent(taskId)
        try {
          const receipt = await requestJson(ctx, provider, taskEndpoint, undefined, signal, timeoutMs, maxResponseBytes, 'GET')
          const task = receipt.data
          if (receipt.code === 'success' && task?.task_id === taskId && task.status === 'SUCCESS' && task.platform === 'alibaba') {
            ossUrl = bailianVideoUrl(task.result_url)
          }
        } catch (error) {
          if (signal?.aborted || [401, 403].includes(error.httpStatus)) throw error
        }
      }
      let attachment
      try {
        attachment = await saveNewApiVideo(ctx, provider, taskId, signal, timeoutMs, ossUrl)
      } catch (error) {
        if (signal?.aborted) throw error
        if (error.code === 'VIDEO_DOWNLOAD_EXPIRED') {
          return { provider: provider.id, taskId, status, needsAttention: true,
            message: '视频已生成，下载链接已过期。请检查已保存的本地附件。' }
        }
        error.videoDownloadFailed = true
        throw error
      }
      const path = ctx.get('attachments')?.fileHostPath?.(attachment)
      return { provider: provider.id, taskId, status, videoAttachment: attachment, terminal: 'success', message: `Video generation completed with ${provider.id}. The video is saved as an attachment.${path ? ` Host file path: ${path}` : ''}` }
    }
    if (typeof videoUrl !== 'string' || !videoUrl) throw new Error(`Task ${taskId} succeeded, but no video URL was found at "${provider.videoUrlPath}".`)
    return { provider: provider.id, taskId, status, videoUrl, terminal: 'success', message: `Video generation completed with ${provider.id}.` }
  }
  if (matches(provider.failureStatuses)) {
    const cause = [providerError?.message, providerError?.detail, providerError?.reason, providerError?.msg, providerError,
      response.fail_reason, response.failure_reason, response.error?.message, response.error?.detail, response.error?.reason, response.error,
      response.data?.fail_reason, response.data?.failure_reason, response.data?.error?.message, response.data?.error?.detail, response.data?.error,
      response.detail, response.message, response.data?.message]
      .find(value => typeof value === 'string' && value.trim())
    const detail = cause ? ` Provider error: ${sanitizeProviderDetail(cause)}` : ''
    return { provider: provider.id, taskId, status, terminal: 'failure', message: `Video task ${taskId} ended with status "${status}".${detail}` }
  }
  const pending = ['queued', 'pending', 'submitted', 'created', 'processing', 'running', 'in_progress', 'in-progress'].includes(normalized)
  return { provider: provider.id, taskId, status, ...(typeof response.progress === 'number' && response.progress >= 0 && response.progress <= 100 ? { progress: response.progress } : {}), nextAction: 'check_video_task', message: `Video task ${taskId} ${pending ? `is still ${status}` : `reported an unrecognized status "${status}"`}.${typeof response.progress === 'number' && response.progress >= 0 && response.progress <= 100 ? ` Progress: ${response.progress}%.` : ''} Continue monitoring with check_video_task; do not end the creation request while this task is pending.` }
}

export async function waitForVideoTask({ ctx, provider, taskId, signal, timeoutMs, requestTimeoutMs = 30000, maxResponseBytes, initialStatus = 'submitted', pollIntervalMs = 5000, reviewPollIntervalMs = 300000, onProgress }) {
  const timeout = AbortSignal.timeout(timeoutMs)
  const active = signal ? AbortSignal.any([signal, timeout]) : timeout
  let status = initialStatus
  let lastResult, lastError, failures = 0, downloadFailures = 0
  while (!active.aborted) {
    let delayMs = pollIntervalMs
    try {
      const result = await readVideoTask(ctx, provider, taskId, active, Math.min(requestTimeoutMs, 30000), maxResponseBytes)
      status = result.status
      lastResult = result
      lastError = undefined
      failures = 0
      if (result.terminal || (result.needsAttention && !result.nextAction)) return result
      if (onProgress) { try { await onProgress(result) } catch { /* 状态展示写入失败不影响同一任务的查询 */ } }
      if (result.reviewRequired) delayMs = reviewPollIntervalMs
    } catch (error) {
      if (signal?.aborted) throw signal.reason || error
      if (timeout.aborted) break
      if (error.videoDownloadFailed && ++downloadFailures >= 2) {
        return { provider: provider.id, taskId, status: 'completed', needsAttention: true, nextAction: 'check_video_task',
          message: '视频已生成，自动下载两次失败。请稍后重试下载同一任务。' }
      }
      // Query/download errors do not authorize a fresh generation. Auth or
      // permanent HTTP errors need intervention; transient failures back off.
      if (error.httpStatus && error.httpStatus < 500 && ![408, 429].includes(error.httpStatus)) return { provider: provider.id, taskId, status, nextAction: 'check_video_task', needsAttention: true, message: `Video task ${taskId} was submitted, but monitoring needs attention: ${error.message}. Resolve the query error and check the same task; do not submit it again.` }
      lastError = error.message
      delayMs = Math.min(pollIntervalMs * 2 ** Math.min(++failures, 4), 60000)
    }
    await new Promise(resolve => {
      if (active.aborted) return resolve()
      const done = () => { clearTimeout(timer); active.removeEventListener('abort', done); resolve() }
      const timer = setTimeout(done, delayMs)
      active.addEventListener('abort', done, { once: true })
    })
  }
  if (signal?.aborted) throw signal.reason || new Error('Video monitoring cancelled.')
  return { ...lastResult, provider: provider.id, taskId, status, nextAction: 'check_video_task', message: `Video task ${taskId} is still ${status} or its status could not be confirmed. Automatic monitoring timed out; continue check_video_task for the same task until its result is available. Do not submit it again.${lastError ? ` Last query error: ${lastError}` : ''}` }
}

async function saveNewApiVideo(ctx, provider, taskId, signal, timeoutMs, ossUrl) {
  const attachments = ctx.get('attachments')
  if (!attachments) throw new Error('Video attachments are unavailable in the current DSH profile.')
  const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
  if (!credential?.value) throw new Error(`No API key is configured for provider "${provider.id}".`)
  const url = provider.statusEndpointTemplate.replace('{taskId}', encodeURIComponent(taskId)) + '/content'
  const key = createHash('sha256').update(JSON.stringify([url, provider.authHeader, credential.value])).digest('hex')
  return shareVideoDownload(ctx, attachments, key, signal, async sharedSignal => {
    if (isExpiredOssUrl(ossUrl)) {
      if (url !== RELAY_ORIGIN + '/v1/videos/' + encodeURIComponent(taskId) + '/content') {
        throw Object.assign(new Error('视频下载链接已过期'), { code: 'VIDEO_DOWNLOAD_EXPIRED' })
      }
      ossUrl = undefined
    }
    const headers = ossUrl ? {} : { [provider.authHeader]: provider.authPrefix + credential.value }
    return downloadVideoAttachment(attachments, provider, taskId, ossUrl || url, headers, sharedSignal,
      timeoutMs === 30000 ? DEFAULT_TIMEOUT_MS : timeoutMs)
  })
}

async function downloadVideoAttachment(attachments, provider, taskId, url, headers, signal, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = AbortSignal.any([signal, timeoutSignal])
  const downloadFailure = error => {
    const failure = requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs, `Video download timed out after ${timeoutMs} ms.`)
    if (requestSignal.aborted && requestSignal.reason !== timeoutSignal.reason) return failure
    return new Error(`Video task ${taskId} completed, but the download failed: ${failure.message} Check the same task again to download it.`)
  }
  let response
  try { response = await fetch(url, { headers, signal: requestSignal, redirect: 'error', credentials: 'omit' }) }
  catch (error) { throw downloadFailure(error) }
  if (response.status !== 200 || !response.body) {
    if (response.status === 410 && url === RELAY_ORIGIN + '/v1/videos/' + encodeURIComponent(taskId) + '/content') {
      await response.body?.cancel()
      throw Object.assign(new Error('视频下载链接已过期'), { code: 'VIDEO_DOWNLOAD_EXPIRED' })
    }
    await response.body?.cancel()
    throw downloadFailure(new Error(response.status === 408 || response.status === 504 ? `The provider or gateway reported a timeout (HTTP ${response.status}).` : `HTTP ${response.status}.`))
  }
  const type = (response.headers.get('content-type') || '').toLowerCase()
  if (!type.startsWith('video/') && !type.startsWith('application/octet-stream')) { await response.body.cancel(); throw new Error('The video endpoint did not return a video file.') }
  const limit = 200 * 1024 * 1024
  const length = Number(response.headers.get('content-length'))
  if (Number.isFinite(length) && length > limit) { await response.body.cancel(); throw new Error('Generated video exceeds the 200 MB download limit.') }
  async function* chunks() {
    let total = 0
    for await (const chunk of response.body) {
      total += chunk.byteLength
      if (total > limit) throw new Error('Generated video exceeds the 200 MB download limit.')
      yield chunk
    }
    if (!total || (length > 0 && !response.headers.get('content-encoding') && length !== total)) throw new Error('Incomplete video download.')
  }
  try { return await attachments.saveFileStream({ data: chunks(), signal: requestSignal, name: 'generated-video.mp4' }) }
  catch (error) { throw downloadFailure(error) }
}

function indexProviders(providers, kind) {
  const aliases = new Map()
  class ProviderIndex extends Map {
    get(id) { return super.get(id) ?? super.get(aliases.get(id)) }
    has(id) { return super.has(id) || aliases.has(id) }
  }
  const indexed = new ProviderIndex()
  for (const provider of providers) {
    validateEndpoint(provider.endpoint, `${kind} provider "${provider.id}" endpoint`, provider.allowInsecureHttp)
    if (indexed.has(provider.id)) throw new Error(`Duplicate ${kind} provider ID: ${provider.id}`)
    if (!provider.id.trim()) throw new Error(`${kind} provider IDs must not be empty.`)
    if (!provider.apiKeyEnv.trim()) throw new Error(`${kind} provider "${provider.id}" needs apiKeyEnv.`)
    if (kind === 'video') {
      const sample = provider.statusEndpointTemplate.replace('{taskId}', 'sample-task')
      if (sample === provider.statusEndpointTemplate) throw new Error(`Video provider "${provider.id}" statusEndpointTemplate must contain {taskId}.`)
      validateEndpoint(sample, `video provider "${provider.id}" status endpoint`, provider.allowInsecureHttp)
    }
    indexed.set(provider.id, provider)
  }
  for (const provider of providers) {
    for (const alias of provider.aliases || []) if (!indexed.has(alias)) aliases.set(alias, provider.id)
  }
  return indexed
}

function requireProvider(indexed, id, kind) {
  const provider = indexed.get(id)
  if (!provider) throw new Error(`Unknown ${kind} provider "${id}". Choose one of: ${[...indexed.keys()].join(', ') || '(none configured)'}.`)
  return provider
}

function validateEndpoint(value, label, allowInsecureHttp = false) {
  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error(`${label} must be an absolute HTTP(S) URL.`)
  }
  const localHttp = url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname)
  if (url.protocol !== 'https:' && !localHttp && !(url.protocol === 'http:' && allowInsecureHttp === true)) {
    throw new Error(`${label} must use HTTPS unless insecure HTTP is explicitly enabled for this provider.`)
  }
  if (url.username || url.password || url.hash) {
    throw new Error(`${label} must not include URL credentials or a fragment.`)
  }
}

function requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs, timeoutMessage) {
  if (requestSignal.aborted) {
    if (timeoutSignal.aborted && requestSignal.reason === timeoutSignal.reason) return new Error(timeoutMessage || `Provider "${provider.id}" request timed out after ${timeoutMs} ms. The remote task may still be running.`)
    return requestSignal.reason || error
  }
  if (error instanceof TypeError) return new Error(`Connection to provider "${provider.id}" failed while sending or reading the response.`)
  return error
}

async function requestJson(ctx, provider, endpoint, body, signal, timeoutMs, maxResponseBytes, method = 'POST', beforeRequest) {
  const credential = await ctx.credentials.resolve(credentialRef(provider.apiKeyEnv))
  if (!credential?.value) throw Object.assign(new Error(`渠道 ${provider.id} 缺少凭据 ${provider.apiKeyEnv}，本次请求尚未发出。`), { code: 'MISSING_PROVIDER_CREDENTIAL', definiteRejection: true })

  const headers = {
    Accept: 'application/json',
    [provider.authHeader]: `${provider.authPrefix}${credential.value}`,
  }
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
  const init = {
    method,
    headers,
    redirect: 'error',
    signal: requestSignal,
  }
  if (body instanceof FormData) init.body = body
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let response
  try {
    if (beforeRequest) await beforeRequest()
    response = await fetch(endpoint, init)
  } catch (error) {
    throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs)
  }
  if (!response.ok) {
    let detail = ''
    try { detail = await providerErrorDetail(response, credential.value) }
    catch (error) { if (requestSignal.aborted) throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs) }
    const uncertain = response.status === 408 || response.status === 504
    const error = new Error(`Provider "${provider.id}" ${uncertain ? `or its gateway reported a timeout (HTTP ${response.status}); the remote task may still be running.` : `returned HTTP ${response.status}.`}${detail ? ` Provider error: ${detail}` : ' Check its API key, endpoint, quota, and request format.'}`)
    error.httpStatus = response.status
    error.definiteRejection = [400, 404, 405, 422].includes(response.status) || /^model_not_found(?:\s|$)/i.test(detail)
    throw error
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.toLowerCase().includes('json')) {
    throw new Error(`Provider "${provider.id}" returned a non-JSON response.`)
  }
  const contentLength = Number(response.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxResponseBytes) {
    await response.body?.cancel()
    throw new Error(`Provider "${provider.id}" response exceeds the configured ${maxResponseBytes}-byte limit.`)
  }
  try {
    const reader = response.body?.getReader()
    if (!reader) throw new Error('Empty response body')
    const chunks = []
    let totalBytes = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > maxResponseBytes) {
        await reader.cancel()
        throw new Error(`Provider "${provider.id}" response exceeds the configured ${maxResponseBytes}-byte limit.`)
      }
      chunks.push(value)
    }
    const bytes = new Uint8Array(totalBytes)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    try { return JSON.parse(new TextDecoder().decode(bytes)) }
    catch (error) { if (error instanceof SyntaxError) throw new Error(`Provider "${provider.id}" returned invalid JSON.`); throw error }
  } catch (error) {
    throw requestFailure(error, provider, requestSignal, timeoutSignal, timeoutMs)
  }
}

async function providerErrorDetail(response, secret) {
  const reader = response.body?.getReader()
  if (!reader) return ''
  const chunks = []
  let length = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > 8192) { await reader.cancel(); return '' }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  let body
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return '' }
  const detail = [body.error?.code, body.error?.message, typeof body.error === 'string' ? body.error : '', body.message, body.detail, body.base_resp?.status_msg].filter(v => typeof v === 'string').join(' ')
  return sanitizeProviderDetail(secret ? detail.split(secret).join('[redacted]') : detail)
}

function sanitizeProviderDetail(detail) {
  return detail.replace(/Bearer\s+\S+/gi, 'Bearer [redacted]').replace(/\bsk-[\w-]+/g, '[redacted]').replace(/https?:\/\/[^\s"<>]+/gi, '[provider URL]').slice(0, 600)
}

function imageResults(response, provider) {
  const urlPath = (provider.imageUrlPath || '').replace(/\[(\d+)\]/g, '.$1')
  const base64Path = (provider.imageBase64Path || '').replace(/\[(\d+)\]/g, '.$1')
  const match = /^(.*)\.0\.([^.]*)$/.exec(urlPath) || /^(.*)\.0\.([^.]*)$/.exec(base64Path)
  const items = match && Array.isArray(getPath(response, match[1])) ? getPath(response, match[1]) : null
  const read = (path, index) => getPath(response, items ? path.replace(`${match[1]}.0.`, `${match[1]}.${index}.`) : path)
  const count = items ? items.length : 1
  const output = []
  for (let index = 0; index < count; index++) {
    const imageUrl = read(urlPath, index), encoded = read(base64Path, index)
    if (typeof imageUrl === 'string' && imageUrl) output.push({ imageUrl })
    else if (typeof encoded === 'string' && encoded) output.push({ encoded })
  }
  return output
}

function makeImageBody(provider, args) {
  const values = { model: provider.model, prompt: args.prompt, size: args.size, quality: args.quality, background: args.background, count: args.count }
  if (provider.requestBody !== undefined) return interpolate(provider.requestBody, values)
  return {
    model: provider.model,
    prompt: args.prompt,
    ...(args.size ? { size: args.size } : {}),
    ...(args.quality ? { quality: args.quality } : {}),
    ...(args.background ? { background: args.background } : {}),
    ...(args.count ? { n: args.count } : {}),
  }
}

function interpolate(value, values) {
  if (Array.isArray(value)) return value.map(item => interpolate(item, values))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .map(([key, item]) => [key, interpolate(item, values)])
      .filter(([, item]) => item !== undefined))
  }
  if (typeof value !== 'string') return value
  const exact = value.match(/^\{\{(model|prompt|size|quality|background|count|duration|ratio|resolution|input|voice|format)\}\}$/)
  if (exact) return values[exact[1]]
  return value.replace(/\{\{(model|prompt|size|quality|background|count|duration|ratio|resolution|input|voice|format)\}\}/g, (_match, key) => String(values[key] ?? ''))
}

function getPath(value, path) {
  if (!path) return undefined
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean)
  return parts.reduce((current, key) => current == null ? undefined : current[key], value)
}

function decodeImage(encoded, fallbackMimeType) {
  let data = encoded
  let mediaType = fallbackMimeType
  const dataUrl = encoded.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s)
  if (dataUrl) {
    mediaType = dataUrl[1].toLowerCase()
    data = dataUrl[2]
  }
  if (!IMAGE_MEDIA_TYPES.has(mediaType)) throw new Error(`Unsupported generated image type "${mediaType}".`)
  let bytes
  try {
    bytes = new Uint8Array(Buffer.from(data, 'base64'))
  } catch {
    throw new Error('Provider returned invalid base64 image data.')
  }
  if (bytes.byteLength === 0) throw new Error('Provider returned empty image data.')
  return { bytes, mediaType }
}
