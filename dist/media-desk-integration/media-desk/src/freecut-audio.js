const audioPath = '/freecut-audio/'
const uploadLimit = 25 * 1024 * 1024
const inputFormats = new Set(['wav', 'mp3', 'mp4', 'm4a', 'ogg', 'webm', 'flac', 'opus', 'aac', 'amr', 'mpeg', 'mpg', 'mov', 'avi', 'mkv', 'flv', 'wma', 'wmv'])
const audioMime = { mp3: 'audio/mpeg', wav: 'audio/wav', opus: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac' }

function reject(status, message) {
  throw Object.assign(new Error(message), { status })
}

async function readBody(req, limit) {
  const chunks = []
  let size = 0
  // Keep the request open long enough to return the 413 response to the caller.
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) {
      req.resume()
      reject(413, '上传内容过大。语音转写单个文件上限为 25 MB。')
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

function timedRows(rows, key, duration) {
  if (!Array.isArray(rows)) return []
  return rows.flatMap(row => {
    const { start, end } = row || {}
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start || start >= duration) return []
    if (typeof row[key] !== 'string' || !row[key].trim()) return []
    return [{ text: row[key], start, end: Math.min(end, duration) }]
  }).sort((a, b) => a.start - b.start)
}

export async function serveFreeCutAudio(toonflow, path, req, res, send) {
  const account = toonflow.activeCatalog?.()
  const scope = account?.id == null ? null : String(account.id)
  const speech = scope ? await toonflow.audioAdapter?.listRelaySpeech?.() : null
  const asr = scope && toonflow.relayRequest
    ? Object.entries(account.modelDetails || {}).flatMap(([id, info]) =>
      info.category === 'asr' && info.endpoints?.includes('audio-transcription') ? [{ id, label: id }] : [])
    : []
  const ensureAccount = () => {
    if (toonflow.activeCatalog?.()?.id !== account?.id) reject(409, '工作台中转站账号已切换，请刷新模型后重试。')
  }
  ensureAccount()
  if (req.method === 'GET' && path === audioPath + 'models') {
    return send(200, { scope, speech: speech?.models || [], defaultSpeech: speech?.defaultId || '', asr })
  }
  if (req.method !== 'POST' || ![audioPath + 'speech', audioPath + 'transcriptions'].includes(path)) return send(404, { error: '剪辑模型接口不存在。' })
  if (!scope) return send(401, { error: '请先在工作台登录中转站。' })
  const controller = new AbortController()
  res.once('close', () => { if (!res.writableEnded) controller.abort() })

  if (path === audioPath + 'speech') {
    let input
    try { input = JSON.parse(await readBody(req, 128 * 1024)) }
    catch (error) { if (error.status) throw error; reject(400, '配音参数无效。') }
    if (!input || input.scope !== scope) reject(409, '工作台中转站账号已切换，请刷新模型后重试。')
    if (!speech?.models.some(model => model.id === input.model)) reject(409, '配音模型已失效，请刷新模型列表。')
    if (typeof input.text !== 'string' || !input.text.trim() || input.text.length > 20000) reject(400, '请输入 1 至 20000 个字符的配音文案。')
    ensureAccount()
    return sendSpeech(toonflow.audioAdapter,input.model,input.text.trim(),controller.signal,res,ensureAccount)
  }

  const contentType = req.headers['content-type'] || ''
  if (!contentType.startsWith('multipart/form-data;')) reject(400, '请上传用于语音转写的音视频文件。')
  const bytes = await readBody(req, uploadLimit + 65536)
  const form = await new Response(bytes, { headers: { 'content-type': contentType } }).formData().catch(() => reject(400, '音视频上传格式无效。'))
  if (form.get('scope') !== scope) reject(409, '工作台中转站账号已切换，请重新打开语音转写。')
  const model = form.get('model')
  if (!asr.some(entry => entry.id === model)) reject(409, '转写模型已失效，请刷新模型列表。')
  const file = form.get('file')
  const extension = file?.name?.split('.').at(-1)?.toLowerCase()
  if (!(file instanceof Blob) || !file.size || !inputFormats.has(extension)) reject(400, '请选择受支持的音视频文件。')
  if (file.size > uploadLimit) reject(413, '语音转写单个文件上限为 25 MB。')
  const language = form.get('language')
  const requestedDuration = Number(form.get('duration'))
  const duration = Number.isFinite(requestedDuration) && requestedDuration > 0 ? requestedDuration : Infinity
  const upstream = new FormData()
  upstream.set('file', file, 'reference.' + extension)
  upstream.set('model', model)
  upstream.set('response_format', 'verbose_json')
  upstream.append('timestamp_granularities[]', 'word')
  upstream.append('timestamp_granularities[]', 'segment')
  if (typeof language === 'string' && /^[a-z]{2,3}(-[A-Za-z]{2,8})?$/.test(language)) upstream.set('language', language)
  ensureAccount()
  const result = await toonflow.relayRequest({ accountId: account.id, path: '/v1/audio/transcriptions', body: upstream, signal: controller.signal }).catch(error => {
    if (error.httpStatus === 400 && /Supported transcript formats: json, text\./i.test(error.message)) {
      reject(502, '中转站转写接口需要升级后才能返回字幕时间轴。')
    }
    throw error
  })
  ensureAccount()
  const segments = timedRows(result?.segments, 'text', duration)
  const words = timedRows(result?.words, 'word', duration)
  const text = typeof result?.text === 'string' ? result.text : ''
  if (!segments.length && !words.length && (text.trim() || !Array.isArray(result?.segments))) {
    reject(502, '中转站没有返回字幕时间轴，请检查转写模型是否支持带时间戳的输出。')
  }
  send(200, { model, segments, words, text })
}

async function sendSpeech(adapter,provider,text,signal,res,ensureAccount) {
  const {data,format} = await adapter.generate({provider,text},signal)
  if (!Object.hasOwn(audioMime,format)) reject(502,'中转站返回了不受支持的音频格式。')
  const chunks = []
  for await (const chunk of data) chunks.push(chunk)
  ensureAccount?.()
  if (res.destroyed) return
  const bytes = Buffer.concat(chunks)
  res.writeHead(200,{'content-type':audioMime[format],'content-length':bytes.length,'x-audio-format':format,'cache-control':'no-store'})
  return res.end(bytes)
}

export async function serveCanvasSpeech(toonflow,req,res,scopeModelId) {
  const accountId = toonflow.activeCatalog?.()?.id
  const ensureAccount = ()=>{
    if (toonflow.activeCatalog?.()?.id !== accountId) reject(409,'工作台中转站账号已切换，请重新选择配音模型。')
  }
  let input
  try { input = JSON.parse(await readBody(req,128 * 1024)) }
  catch (error) { if (error.status) throw error; reject(400,'配音参数无效。') }
  if (typeof input?.text !== 'string' || !input.text.trim() || input.text.length > 20000) reject(400,'请输入 1 至 20000 个字符的配音文案。')
  if (!accountId) reject(401,'请先在工作台登录中转站。')
  const speech = await toonflow.audioAdapter?.listRelaySpeech?.()
  const model = speech?.models.find(row=>scopeModelId(accountId,row.id) === input.model)
  if (!model) reject(409,'所选配音模型已失效，请重新选择。')
  ensureAccount()
  const controller = new AbortController()
  res.once('close',()=>{ if (!res.writableEnded) controller.abort() })
  req.once('aborted',()=>controller.abort())
  try {
    return await sendSpeech(toonflow.audioAdapter,model.id,input.text.trim(),controller.signal,res)
  } catch (error) {
    if (error.definiteRejection) reject(422,error.message)
    if ([400,401,403,404,413,415,422,429].includes(error.httpStatus)) reject(error.httpStatus,error.message)
    throw error
  }
}
