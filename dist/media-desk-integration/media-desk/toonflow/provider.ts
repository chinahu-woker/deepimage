// Toonflow media provider. The configured secret authorizes only the local
// deepOperation broker; model credentials remain in the Harness host.
async function bridge(this: ProviderContext, data: ProviderTaskData, resume = false): Promise<MediaAsset[]> {
  const config = this.config as { endpoint?: string; token?: string }
  const endpoint = String(config.endpoint || '')
  const token = String(config.token || '')
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) || !token) throw new Error('deepOperation 本地视频桥接不可用')
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  const payload = { itemId: data.itemId, index: data.index, requestId: data.requestId, model: data.model, prompt: data.prompt, ratio: data.ratio, duration: data.duration, resolution: data.resolution, generateAudio: data.generateAudio, referenceMedia: data.referenceMedia, expectedPrompt: data.expectedPrompt, expectedRatio: data.expectedRatio, expectedDuration: data.expectedDuration, expectedSource: data.expectedSource, expectedActiveVersionId: data.expectedActiveVersionId, expectedSelectionRevision: data.expectedSelectionRevision, expectedShotKey:data.expectedShotKey }
  const request = async (path: string, method: string) => {
    const response = await this.tool.fetch(endpoint + path, { method, headers, ...(method === 'POST' ? { body: JSON.stringify(payload) } : {}), signal: this.signal })
    if (!response.ok) {
      const detail = await response.json().catch(() => ({})) as { error?: string; code?: string }
      const error = new Error(detail.error || `deepOperation 视频桥接失败（HTTP ${response.status}）`)
      if (detail.code === 'CANVAS_VIDEO_NOT_SUBMITTED' || (method === 'POST' && ([400, 403, 404, 413, 422].includes(response.status) || (response.status === 409 && detail.code === 'STALE_CANVAS_BINDING')))) {
        throw Object.assign(error, { code:'MEDIA_TASK_FAILED' })
      }
      throw error
    }
    return response
  }
  if (!resume) await request('/jobs', 'POST')
  for (;;) {
    this.signal?.throwIfAborted()
    const query = new URLSearchParams({ itemId: String(data.itemId), index: String(data.index), requestId: String(data.requestId) })
    if (resume) query.set('resume', '1')
    resume = false
    const state = await (await request(`/jobs?${query}`, 'GET')).json() as { status: string; message?: string; credentialRejected?: boolean }
    if (state.status === 'ready') {
      const file = await request(`/file?${query}`, 'GET')
      const mimeType = file.headers.get('content-type') || 'video/mp4'
      const buffer = await file.arrayBuffer()
      if (!buffer.byteLength || buffer.byteLength > 100 * 1024 * 1024) throw new Error('视频为空或超过画布的 100 MB 限制')
      return [{ type: 'binary', data: new Uint8Array(buffer), mimeType, mediaType: 'video' }]
    }
    if (state.status === 'failed') throw Object.assign(new Error(state.message || '视频生成失败'), { code: 'MEDIA_TASK_FAILED', credentialRejected: state.credentialRejected === true })
    if (state.status === 'unknown' || state.status === 'waiting') throw new Error(state.message || '任务状态未确认，请回到工作台查询原任务')
    await new Promise<void>((resolve, reject) => {
      const abort = () => { clearTimeout(timer); reject(this.signal?.reason) }
      const timer = setTimeout(() => { this.signal?.removeEventListener('abort', abort); resolve() }, 3000)
      this.signal?.addEventListener('abort', abort, { once: true })
    })
  }
}

function prepareVideoTask(request: VideoRequest): ProviderTaskData {
  const itemId = String(request.other?.itemId || '')
  const index = itemId ? Number(request.other?.index) : 0
  if (!Number.isInteger(index) || index < 0) throw new Error('画布分镜编号无效，请重新同步画布。')
  const referenceMedia: { kind: string; url?: string; sourceFile?: string; role?: string }[] = []
  let size = 0
  const attach = (input: MediaInput, kind: string, role?: string) => {
    if (input.type !== 'base64') throw new Error('请使用画布中的本地参考素材。')
    size += input.data.length
    if (size > 32 * 1024 * 1024) throw new Error('本地参考素材总量不能超过 24 MB。')
    referenceMedia.push({ kind, url: 'data:' + input.mimeType + ';base64,' + input.data, ...(role ? { role } : {}) })
  }
  if (request.firstFrame) attach(request.firstFrame, 'image', 'first_frame')
  if (request.lastFrame) attach(request.lastFrame, 'image', 'last_frame')
  for (const image of request.images || []) attach(image, 'image')
  for (const video of request.videos || []) {
    if (video.type === 'url') referenceMedia.push({ kind: 'video', url: video.url })
    else {
      const name = String(video.name || '').split(/[\\/]/).pop() || ''
      if (/^public-[a-f0-9]{64}\.(?:mp4|mov|webm)$/.test(name)) referenceMedia.push({ kind: 'video', sourceFile: name })
      else attach(video, 'video')
    }
  }
  for (const audio of request.audios || []) attach(audio, 'audio')
  const text = String(request.prompt || '')
  const originalSource = String(request.other?.sourceText || '')
  const sourceText = originalSource.trim()
  // The runner includes the current brief separately. A shot can reference just its own document.
  const prompt = text.split(/(?=(?:^|\n\n)参考 \d+：\n)/)
    .filter(block => {
      const heading = /^(?:\n\n)?参考 \d+：\n/.exec(block)
      return !heading || !sourceText || block.slice(heading[0].length) !== sourceText
    })
    .join('').trim()
  if (!prompt && !sourceText) throw new Error('请填写视频提示词。')
  if (prompt.length > 8000) throw new Error(`视频提示词和引用文本共 ${prompt.length} 字，超过 8000 字。请缩短后再生成。`)
  const agentRequestId = request.other?.agentRequestId
  const requestId = typeof agentRequestId === 'string' && /^[a-f0-9-]{36}$/.test(agentRequestId) ? agentRequestId : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const data = { itemId, index, requestId, model: request.model, prompt, ratio: request.ratio || '', duration: request.duration || 0,
    resolution: request.resolution === 'default' ? undefined : request.resolution, generateAudio: request.generateAudio,
    expectedRatio: String(request.other?.expectedRatio || ''), expectedDuration: Number(request.other?.expectedDuration) || undefined, expectedPrompt: String(request.other?.expectedPrompt || ''), expectedSource: originalSource.slice(0, 4000),
    expectedShotKey:typeof request.other?.expectedShotKey === 'string' && request.other.expectedShotKey || undefined,
    expectedActiveVersionId: typeof request.other?.expectedActiveVersionId === 'string' ? request.other.expectedActiveVersionId : undefined,
    expectedSelectionRevision: typeof request.other?.expectedSelectionRevision === 'number' ? request.other.expectedSelectionRevision : undefined }
  return Object.fromEntries(Object.entries({ ...data, referenceMedia }).filter(([, value]) => value !== undefined)) as ProviderTaskData
}

export default {
  id: 'deepoperation',
  label: 'deepOperation 工作台模型',
  version: '1.0.0',
  rules: [
    { type: 'input', field: 'endpoint', title: '本地桥接地址', value: '' },
    { type: 'input', field: 'token', title: '本地桥接凭证', value: '', props: { type: 'password' } },
  ],
  models: /* WORKBENCH_MODELS_BEGIN */ [{
    id: 'image-default', label: '工作台默认图片模型', type: 'image', mode: ['text'],
    imageRatios: ['1:1'], imageSizes: ['1K'],
  }, {
    id: 'default', label: '工作台默认视频模型', type: 'video', mode: ['text'], audio: false,
    imageRatios: ['9:16', '16:9'],
    durationResolutionMap: [{ duration: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60], resolution: [] }],
    rules: [
      { type: 'hidden', field: 'itemId', value: '' },
      { type: 'hidden', field: 'index', value: 0 },
      { type: 'hidden', field: 'sourceText', value: '' },
      { type: 'hidden', field: 'expectedPrompt', value: '' },
      { type: 'hidden', field: 'expectedRatio', value: '' },
      { type: 'hidden', field: 'expectedDuration', value: 0 },
      { type: 'hidden', field: 'expectedShotKey', value: '' },
    ],
  }] /* WORKBENCH_MODELS_END */,
  async getPrice(this: ProviderContext, request: ProviderPriceRequest): Promise<ProviderPrice | null> {
    if (request.type !== 'video') return null
    const config = this.config as { endpoint?: string; token?: string }
    const endpoint = String(config.endpoint || ''), token = String(config.token || '')
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) || !token) throw new Error('deepOperation 本地估价不可用')
    const hasReferences = Boolean(request.images?.length || request.videos?.length || request.audios?.length || request.firstFrame || request.lastFrame)
    const body = { model: request.model, duration: request.duration, resolution: request.resolution, ratio: request.ratio, expectedRatio: request.other?.expectedRatio,
      generateAudio: request.generateAudio, itemId: request.other?.itemId, index: request.other?.index, hasReferences }
    const response = await this.tool.fetch(`${endpoint}/video-price`, { method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: this.signal })
    if (!response.ok) throw new Error(`读取费用估算失败（HTTP ${response.status}）`)
    return await response.json() as ProviderPrice
  },
  async generateImage(this: ProviderContext, request: ImageRequest): Promise<MediaAsset[]> {
    const reject = (message: string) => Object.assign(new Error(message), { code:'MEDIA_TASK_FAILED' })
    if ((request.n && request.n !== 1) || request.outputFormat) throw reject('工作台每次生成一张图片，输出格式由服务商决定')
    const config = this.config as { endpoint?: string; token?: string }
    const endpoint = String(config.endpoint || ''), token = String(config.token || '')
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) || !token) throw reject('deepOperation 本地图片桥接不可用')
    const images = request.images || []
    if (images.length > 16) throw reject('最多可连接 16 张参考图。')
    if (request.mask && !images.length) throw reject('蒙版需要搭配参考图。')
    let encodedBytes = 0
    const reference = (input: MediaInput, mask = false) => {
      if (input.type !== 'base64' || !(mask ? /^image\/png$/i : /^image\/(png|jpeg|webp)$/i).test(input.mimeType)) {
        throw reject(mask ? '请使用 PNG 蒙版。' : '请使用 PNG、JPG 或 WebP 参考图。')
      }
      encodedBytes += input.data.length
      if (encodedBytes > Math.ceil(20 * 1024 * 1024 / 3) * 4 + 128) throw reject('参考图和蒙版合计不能超过 20 MB。')
      return { mimeType:input.mimeType.toLowerCase(), data:input.data }
    }
    const body = { model:request.model, prompt:request.prompt, ratio:request.ratio, size:request.size, quality:request.quality ?? request.other?.quality,
      background:request.other?.background, images:images.map(input => reference(input)), ...(request.mask && { mask:reference(request.mask, true) }) }
    const response = await this.tool.fetch(`${endpoint}/image`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: this.signal })
    if (!response.ok) {
      const detail = await response.json().catch(() => ({})) as { error?: string; credentialRejected?: boolean }
      const error = new Error(detail.error || `图片生成失败（HTTP ${response.status}）`)
      if ([400, 401, 403, 404, 413, 415, 422].includes(response.status)) throw Object.assign(error, { code:'MEDIA_TASK_FAILED', credentialRejected:detail.credentialRejected === true })
      throw error
    }
    const data = new Uint8Array(await response.arrayBuffer())
    if (!data.byteLength) throw new Error('图片模型未返回有效图片')
    return [{ type: 'binary', data, mimeType: response.headers.get('content-type') || 'image/png', mediaType: 'image' }]
  },
  async generateAudio(this: ProviderContext, request: AudioRequest): Promise<MediaAsset[]> {
    const reject = (message: string) => Object.assign(new Error(message), { code:'MEDIA_TASK_FAILED' })
    if (request.images?.length || request.audios?.length) throw reject('当前配音模型只接收朗读文本。参考音色请使用支持音频输入的 ComfyUI 工作流。')
    const text = (request.text || request.prompt || '').trim()
    if (!text || text.length > 20000) throw reject('请输入 1 至 20000 个字符的配音文案。')
    const config = this.config as { endpoint?: string; token?: string }
    const endpoint = String(config.endpoint || ''), token = String(config.token || '')
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) || !token) throw reject('deepOperation 本地配音桥接不可用')
    const response = await this.tool.fetch(`${endpoint}/audio`,{method:'POST',signal:this.signal,
      headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({model:request.model,text})})
    if (!response.ok) {
      const detail = await response.json().catch(()=>({})) as { error?: string }
      const message = detail.error || `音频生成失败（HTTP ${response.status}）`
      throw [400,401,403,404,409,413,415,422,429].includes(response.status) ? reject(message) : new Error(message)
    }
    const data = new Uint8Array(await response.arrayBuffer())
    const mimeType = response.headers.get('content-type') || ''
    if (!data.length || !mimeType.startsWith('audio/')) throw new Error('供应商没有返回有效的音频。')
    return [{type:'binary',data,mimeType,mediaType:'audio'}]
  },
  async generateVideo(this: ProviderContext, request: VideoRequest): Promise<MediaAsset[]> {
    let task: ProviderTaskData
    try { task = prepareVideoTask(request) }
    catch (error) { throw Object.assign(error as Error, { code: 'MEDIA_TASK_FAILED' }) }
    await this.saveTaskData?.(task)
    return bridge.call(this, task)
  },
  async resumeTask(this: ProviderContext, data: ProviderTaskData): Promise<MediaAsset[]> {
    return bridge.call(this, data, true)
  },
}
