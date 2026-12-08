import { authorH3Prompt, isH3VideoModel, H3_WRITING_GUIDE } from './h3-video-prompt.js'
import { referenceLimitError, videoReferenceLimits, referenceVideoBudget } from './reference-limits.js'
import { arkCanvasAudio, arkCanvasReferences, isWanMixedVideo, isWanMediaVideo, videoOutputIssue } from './video-pricing.js'

// A generation timeout is not a failed generation. Only definite rejections or
// terminal failures may advance to another model; GET retries keep the task ID.
export const VIDEO_WAIT_TIMEOUT_MS = 30 * 60 * 1000

export const videoToolGuidance = 'For video generation, first ask the user what resolution or quality and duration they want if either preference is missing, in one concise question. If the user delegates the choice, choose sensible supported values. Use list_media_providers for actual provider IDs. generate_video automatically monitors for up to 30 minutes and switches to another configured model after a definite rejection or terminal failure, with at most 3 attempts. Set allowFallback=false if the user requires only one specific model. All routine polling, retries and downloads happen inside the tool without model turns. Do not implement a model-driven polling loop. Keep the requested duration, aspect ratio and quality when switching. When invoking through run_code, use its supported maximum timeout and collect any background job until finished. check_video_task also waits by default; use wait=false only when the user asks for a single status check. Only if the tool returns after its monitoring deadline, resume it with one waiting check_video_task call on the exact provider/taskId. If needsAttention=true, explain the concrete problem instead of repeatedly calling the tool. Never resubmit an uncertain, timed-out or still-running task. Only report success after receiving the completed video URL or attachment.' + '\n' + H3_WRITING_GUIDE

function seedanceReferences(provider, references) {
  if (!references?.length) return undefined
  if (!arkCanvasReferences(provider) && (provider.protocol !== 'newapi-video' || !/^doubao-seedance-2-[05](?:-|$)/i.test(provider.model))) {
    throw new Error(`视频模型 ${provider.model} 的当前接口无法接收参考媒体。请选择支持参考媒体的 Seedance 2.x，或移除参考媒体。`)
  }
  const frames = references.filter(item => item.role === 'first_frame' || item.role === 'last_frame')
  if (frames.length && (!arkCanvasReferences(provider) || frames.length !== 2 || frames.length !== references.length ||
      frames[0].role !== 'first_frame' || frames[1].role !== 'last_frame' || frames.some(item => item.kind !== 'image'))) {
    throw new Error('首尾帧需要按顺序提供两张图片。')
  }
  const content = references.map(({ kind, url, role }) => {
    if (!['image', 'video', 'audio'].includes(kind) || typeof url !== 'string') throw new Error('视频参考素材无效。')
    const type = `${kind}_url`
    return { type, [type]: { url }, role: role === 'first_frame' || role === 'last_frame' ? role : `reference_${kind}` }
  })
  return content
}

function wanReferenceInput(model, refs = []) {
  if (!refs.length) {
    if (/-(?:i2v|kf2v|s2v)(?:-|$)/.test(model)) throw new Error('所选万相型号需要参考素材。')
    return undefined
  }
  const [first, last] = refs
  const multi = isWanMediaVideo(model)
  const frames = /^wan2\.7-i2v|^wan2\.2-kf2v/.test(model)
  if (!refs.every(ref => typeof ref.url === 'string' && ref.url && (ref.kind === 'image' ||
      (multi && ['video', 'audio'].includes(ref.kind) && /^https:\/\//i.test(ref.url))))) throw new Error('所选万相型号无法接收当前参考素材。')
  if (multi && refs.some(ref => ref.role) && (refs.length !== 2 || refs.some(ref => ref.kind !== 'image') || first.role !== 'first_frame' || last.role !== 'last_frame')) {
    throw new Error('首尾帧需要按顺序提供两张图片。')
  }
  if (multi) return { media: refs.map(ref => ({ type: ref.role || `reference_${ref.kind}`, url: ref.url })) }
  if (frames) {
    if (refs.length > 2 || (first.role && first.role !== 'first_frame') || (last?.role && last.role !== 'last_frame')) throw new Error('请按首帧、尾帧顺序添加图片。')
    return { first_frame_url: first.url, ...(last ? { last_frame_url: last.url } : {}) }
  }
  if (/-i2v(?:-|$)/.test(model) && refs.length === 1) return { img_url: first.url }
  throw new Error('该万相型号不支持当前参考图片组合。')
}

// Wan accepts inline images, but audio/video must be fetched by the provider.
// Keep the actual bytes and measured durations; only exchange the transport URL.
export async function prepareWanReferences(provider, references, upload) {
  if(provider?.protocol !== 'newapi-video' || !isWanMediaVideo(provider.model) || !references?.length)return references
  const issue=referenceLimitError(references,{limits:videoReferenceLimits(provider)})
  if(issue)throw Object.assign(new Error(issue),{definiteRejection:true})
  const result=[]
  for(const reference of references) {
    if(!['audio','video'].includes(reference.kind) || !reference.url?.startsWith('data:')){result.push(reference);continue}
    const match=/^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/.exec(reference.url)
    const supported={audio:['audio/mpeg','audio/wav'],video:['video/mp4']}
    if(!match || !supported[reference.kind].includes(match[1]))throw Object.assign(new Error('当前临时素材服务支持 MP3/WAV 参考音频和 MP4 参考视频；MOV 请先导出 MP4 参考副本。'),{definiteRejection:true})
    const body=Buffer.from(match[2],'base64'),limit=(reference.kind==='audio' ? 15 : 100)*1024*1024
    if(!body.length || body.length>limit || body.toString('base64')!==match[2])throw Object.assign(new Error('参考素材编码或大小无效。'),{definiteRejection:true})
    const url=await upload({body,mime:match[1],bytes:body.length})
    if(typeof url!=='string' || !url.startsWith('https://'))throw Object.assign(new Error('素材上传没有返回可供模型读取的 HTTPS 地址。'),{definiteRejection:true})
    result.push({...reference,url})
  }
  return result
}

export function makeVideoBody(provider, args, interpolate) {
  const outputIssue=videoOutputIssue(provider,args)
  if(outputIssue)throw Object.assign(new Error(outputIssue),{code:'UNSUPPORTED_RATIO',status:422,definiteRejection:true})
  if (args.referenceMedia) {
    const error = referenceLimitError(args.referenceMedia,{limits:videoReferenceLimits(provider),videoBudget:referenceVideoBudget(provider,args.duration)})
    if (error) throw Object.assign(new Error(error), { status: 400, definiteRejection: true })
  }
  const wan = provider.protocol === 'newapi-video' && (isWanMediaVideo(provider.model) || /^wanx?\d/i.test(provider.model))
  const references = !wan && seedanceReferences(provider, args.referenceMedia)
  if (provider.protocol === 'newapi-video') {
    let size = args.resolution
    if (provider.model === 'minimax-h3-full-1080p') {
      const sizes = { '1920x1080': '16:9', '1080x1920': '9:16', '1080x1080': '1:1', '1920x1088': '16:9', '1088x1920': '9:16', '1088x1088': '1:1', '1440x1088': '4:3', '2048x896': '21:9' }
      const ratios = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16']
      if (size && !sizes[size] && !/^1080p$/i.test(size) && !ratios.includes(size)) throw new Error('This video model uses a fixed 1080p resolution and supported aspect ratios.')
      const inferred = sizes[size] || (ratios.includes(size) ? size : undefined)
      if (args.ratio && !ratios.includes(args.ratio)) throw new Error('This video model does not support the requested aspect ratio.')
      if (args.ratio && inferred && args.ratio !== inferred) throw new Error('Video dimensions conflict with the requested aspect ratio.')
      size = args.ratio || inferred
      if (args.duration !== undefined && (args.duration < 5 || args.duration > 15)) throw new Error('This video model requires a duration between 5 and 15 seconds.')
    }
    const metadata = references ? { content: references } : {}
    if (wan) {
      const input = wanReferenceInput(provider.model, args.referenceMedia)
      if (isWanMixedVideo(provider.model) && args.referenceMedia?.filter(ref => ref.kind === 'video').reduce((sum, ref) => sum + ref.duration, 0) + args.duration > 30) {
        throw new Error('万相 3.0 的参考视频和输出视频合计最多 30 秒。')
      }
      if (input) metadata.input = input
    }
    if (wan && (args.ratio || typeof args.generateAudio === 'boolean')) {
      if (/^(?:wan2\.[25]-t2v|wanx2\.1-t2v)/i.test(provider.model) && /^480p$/i.test(size) && ['4:3', '3:4'].includes(args.ratio)) {
        throw new Error('这个万相型号的 480p 仅支持 16:9、9:16 和 1:1。')
      }
      const fixedByImage = /-(?:i2v|kf2v|s2v)(?:-|$)/.test(provider.model)
      const parameters = { ...(args.ratio && !fixedByImage ? { ratio: args.ratio } : {}), ...(typeof args.generateAudio === 'boolean' ? { audio: args.generateAudio } : {}) }
      if (Object.keys(parameters).length) metadata.parameters = parameters
    }
    if (/^doubao-seedance-/i.test(provider.model)) {
      let resolution = args.resolution?.toLowerCase()
      let ratio = args.ratio
      const dimensions = /^(\d+)x(\d+)$/i.exec(resolution || '')
      if (dimensions) {
        const width = Number(dimensions[1]), height = Number(dimensions[2])
        const short = Math.min(width, height)
        resolution = short >= 2160 ? '4k' : short >= 1080 ? '1080p' : short >= 720 ? '720p' : '480p'
        const gcd = (a, b) => b ? gcd(b, a % b) : a
        const divisor = gcd(width, height)
        if (!divisor) throw new Error('Video dimensions must be positive.')
        const inferred = `${width / divisor}:${height / divisor}`
        if (ratio && ratio !== inferred) throw new Error('Video dimensions conflict with the requested aspect ratio.')
        ratio ||= inferred
      } else size = undefined
      if (resolution) metadata.resolution = resolution
      if (ratio) metadata.ratio = ratio
    }
    return { model: provider.model, prompt: args.prompt, ...(args.duration !== undefined ? { seconds: String(args.duration) } : {}), ...(size ? { size } : {}), ...(Object.keys(metadata).length ? { metadata } : {}) }
  }
  const values = { model: provider.model, prompt: args.prompt, duration: args.duration, ratio: args.ratio, resolution: args.resolution }
  const body = provider.requestBody !== undefined ? interpolate(provider.requestBody, values) : { model: provider.model, content: [{ type: 'text', text: args.prompt }], ...(args.duration !== undefined ? { duration: args.duration } : {}), ...(args.ratio ? { ratio: args.ratio } : {}), ...(args.resolution ? { resolution: args.resolution } : {}) }
  if (references && arkCanvasReferences(provider)) body.content = [...body.content, ...references]
  if (typeof args.generateAudio === 'boolean' && arkCanvasAudio(provider)) return { ...body, generate_audio: args.generateAudio }
  return body
}

// Bound to one generation: a retry with the same H3 family reuses its authored prompt.
export function videoRequestBuilder(args, interpolate, write, prepareReferences) {
  let h3Prompt
  const references=new Map()
  return async (provider, signal) => {
    try {
      signal?.throwIfAborted()
      let request=args
      if(prepareReferences && args.referenceMedia?.length) {
        const key=JSON.stringify([provider.id,provider.model,provider.endpoint,provider.apiKeyEnv])
        if(!references.has(key))references.set(key,prepareReferences(provider,args.referenceMedia,signal))
        request={...args,referenceMedia:await references.get(key)}
        signal?.throwIfAborted()
      }
      const body = makeVideoBody(provider, request, interpolate)
      if (!isH3VideoModel(provider.model) || args.skipPromptAuthoring) return { body }
      h3Prompt ??= authorH3Prompt(request, write, signal)
      const prompt = await h3Prompt
      signal?.throwIfAborted()
      return { body: makeVideoBody(provider, { ...request, prompt }, interpolate), submittedPrompt: prompt }
    } catch (error) {
      // All validation and writing here happens before the first video POST.
      error.definiteRejection = true
      throw error
    }
  }
}

export function maySwitchVideoModel(detail) {
  return !/content.?policy|moderation|safety|sensitive|content.?filter|insufficient.?quota|quota|balance|credit|unauthori[sz]ed|forbidden|invalid.?api.?key|cancel|余额|额度|审核|敏感|违规/i.test(detail || '')
}

export async function generateVideoWithFallback({ providers, args, signal, submit, monitor, timeoutMs }) {
  const preferred = providers.get(args.provider)
  if (!preferred) throw new Error(`Unknown video provider "${args.provider}". Choose one of: ${[...providers.keys()].join(', ')}.`)
  // Automatic switching stays within the same configured account and service.
  const candidates = [preferred, ...(args.allowFallback === false ? [] : [...providers.values()].filter(p => p.id !== preferred.id && p.model !== preferred.model && p.apiKeyEnv === preferred.apiKeyEnv && new URL(p.endpoint).origin === new URL(preferred.endpoint).origin))].slice(0, 3)
  const attempts = [], deadline = Date.now() + timeoutMs
  let result
  for (const provider of candidates) {
    signal?.throwIfAborted()
    if (Date.now() >= deadline) break
    let submitted
    try { submitted = await submit(provider, Math.max(1, deadline - Date.now())) }
    catch (error) {
      if (signal?.aborted || ['VIDEO_PROMPT_INVALID','RUN_STOPPED','RUNTIME_CLOSING','APPROVAL_REQUIRED','APPROVAL_STALE','ACCOUNT_CHANGED','GENERATION_PERMISSION_REVOKED'].includes(error.code) || !error.definiteRejection || !maySwitchVideoModel(error.message)) throw error
      attempts.push({ provider: provider.id, status: 'rejected', message: error.message })
      result = { provider: provider.id, status: 'rejected', terminal: 'failure', message: error.message, definiteRejection:true }
      continue
    }
    result = await monitor(provider, submitted, Math.max(1, deadline - Date.now()))
    attempts.push({ provider: provider.id, taskId: result.taskId, status: result.status, message: result.message })
    if (result.terminal !== 'failure' || !maySwitchVideoModel(result.message)) break
  }
  if (!result) throw new Error('Video generation deadline expired before submission. No task was submitted.')
  return { ...result, attempts, message: `${result.message}${attempts.length > 1 ? ` Tried ${attempts.length} models: ${attempts.map(a => a.provider).join(' → ')}.` : ''}` }
}

export function renderVideoResult(_args, value) {
  const identity = value.taskId ? `\nProvider: ${value.provider}\nTask ID: ${value.taskId}` : ''
  const continuation = value.nextAction === 'check_video_task' ? `\nContinue check_video_task with provider="${value.provider}", taskId="${value.taskId}", wait=true. Do not submit a new task.` : ''
  return [{ type: 'text', text: value.message + identity + continuation }, { type: 'text', text: `Video outcome: ${value.terminal || 'pending'}` }, ...(value.attempts?.length > 1 ? [{ type: 'text', text: `Generation attempts: ${JSON.stringify(value.attempts)}` }] : []), ...(value.videoUrl ? [{ type: 'text', text: `Video URL: ${value.videoUrl}` }] : []), ...(value.videoAttachment ? [{ type: 'file', attachment: value.videoAttachment }] : [])]
}
