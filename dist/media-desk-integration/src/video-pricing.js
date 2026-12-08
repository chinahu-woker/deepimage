import { videoReferenceLimits, referenceVideoBudget, referenceLimitError } from './reference-limits.js'
import { RELAY_ORIGIN } from './endpoints.js'

// Direct Ark uses its published pay-as-you-go rate. New API uses the
// synchronized instance expression and quota settings instead.
const seedance = new Map([
  ['doubao-seedance-2-0-260128', { '480p': 46, '720p': 46, '1080p': 51, '4k': 26 }],
  ['doubao-seedance-2-0-fast-260128', { '480p': 37, '720p': 37 }],
  ['doubao-seedance-2-0-mini-260615', { '480p': 23, '720p': 23 }],
  ['doubao-seedance-2-5-260628', { '480p': 70, '720p': 70, '1080p': 77, '4k': 31 }],
])

const arkPixels = {
  '480p': [864 * 496, 752 * 560, 640 * 640, 992 * 432],
  '720p': [1280 * 720, 1112 * 834, 960 * 960, 1470 * 630],
  '1080p': [1920 * 1080, 1664 * 1248, 1440 * 1440, 2206 * 946],
  '4k': [3840 * 2160, 3326 * 2494, 2880 * 2880, 4398 * 1886],
}
const reservePixels = { '480p': 854 * 480, '720p': 1280 * 720, '1080p': 1920 * 1080, '4k': 3840 * 2160 }
const ratioIndex = { '16:9': 0, '9:16': 0, '4:3': 1, '3:4': 1, '1:1': 2, '21:9': 3 }
const points = new Intl.NumberFormat('zh-CN')
const amount = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
const supportedResolutions = /^(?:480p|720p|1080p|4k)$/i
const storyboardDurations = Array.from({ length: 60 }, (_, index) => index + 1)
const seedance25 = 'doubao-seedance-2-5-260628'
const h3 = 'minimax-h3-full-1080p'
export const isWanMixedVideo = model => /^wan3\.0-video(?:-prime)?$/.test(model)
export const isWanMediaVideo = model => model === 'happywan' || isWanMixedVideo(model)
export const wanMixedRatios = ['adaptive', '16:9', '4:3', '1:1', '3:4', '9:16']
export function videoOutputIssue(provider,{ratio}) {
  const ratios = provider.model === 'happywan' ? [...wanMixedRatios, '21:9'] : wanMixedRatios
  return provider.protocol === 'newapi-video' && isWanMediaVideo(provider.model) && ratio && !ratios.includes(ratio)
    ? `当前 ${provider.model} 通道不支持 ${ratio}，可选画幅为 ${ratios.join('、')}。` : ''
}
const wanTextOptions = new Map([
  ['happywan', [['480p', '720p', '1080p'], storyboardDurations.slice(1, 45)]],
  ['wan3.0-video', [['480p', '720p', '1080p'], storyboardDurations.slice(1, 30)]],
  ['wan3.0-video-prime', [['480p', '720p', '1080p'], storyboardDurations.slice(1, 30)]],
  ['wan2.7-t2v', [['720p', '1080p'], storyboardDurations.slice(1, 15)]],
  ['wan2.6-t2v', [['720p', '1080p'], storyboardDurations.slice(1, 15)]],
  ['wan2.6-t2v-us', [['720p', '1080p'], [5, 10, 15]]],
  ['wan2.5-t2v-preview', [['480p', '720p', '1080p'], [5, 10]]],
  ['wan2.2-t2v-plus', [['480p', '1080p'], [5]]],
  ['wanx2.1-t2v-plus', [['720p'], [5]]],
  ['wanx2.1-t2v-turbo', [['480p', '720p'], [5]]],
])
// 模式和档位对应百炼任务插件。图生视频的画幅由图片决定。
const wanImageOptions = new Map([
  ['wan2.7-i2v', [['720p', '1080p'], storyboardDurations.slice(1, 15), 'endFrameOptional']],
  ['wan2.6-i2v', [['720p', '1080p'], storyboardDurations.slice(1, 15), 'singleImage']],
  ['wan2.6-i2v-flash', [['720p', '1080p'], storyboardDurations.slice(1, 15), 'singleImage']],
  ['wan2.6-i2v-us', [['720p', '1080p'], [5, 10, 15], 'singleImage']],
  ['wan2.5-i2v-preview', [['480p', '720p', '1080p'], [5, 10], 'singleImage']],
  ['wan2.2-i2v-flash', [['480p', '720p', '1080p'], [5], 'singleImage']],
  ['wan2.2-i2v-plus', [['480p', '1080p'], [5], 'singleImage']],
  ['wan2.2-kf2v-flash', [['480p', '720p', '1080p'], [5], 'endFrameOptional']],
  ['wanx2.1-i2v-plus', [['720p'], [5], 'singleImage']],
  ['wanx2.1-i2v-turbo', [['480p', '720p'], [3, 4, 5], 'singleImage']],
])
const noQuote = tips => ({ price: '暂无费用估算', tips })
const isDirectArk = provider => /^https:\/\/ark\.[a-z0-9-]+\.volces\.com\/api\/v3\/contents\/generations\/tasks$/.test(provider.endpoint)
export const arkCanvasAudio = provider => seedance.has(provider.model) && isDirectArk(provider) && provider.requestBody?.generate_audio === undefined
// Local canvas references are supplied as image/audio data URLs. Ark accepts video references by public URL only.
export const arkCanvasReferences = provider => /^doubao-seedance-2-0(?:-fast)?-260128$/.test(provider.model) && isDirectArk(provider) &&
  (!provider.requestBody || (Array.isArray(provider.requestBody.content) && provider.requestBody.content.every(part => part.type === 'text')))
const number = String.raw`(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?`
const numericTerm = new RegExp(`^u\\("([a-z_]+)"\\)\\s*\\*\\s*(${number})(?:\\s*\\/\\s*(1000000))?$`, 'i')
const fixedTerm = new RegExp(`^${number}$`, 'i')

function syncedBilling(provider) {
  const owner = /^newapi:(\d+):video:(.+)$/.exec(provider.id || '')
  return owner && provider.protocol === 'newapi-video' && owner[2] === provider.model &&
    provider.apiKeyEnv === `DEEPIMAGE_NEWAPI_${owner[1]}` && provider.endpoint === `${RELAY_ORIGIN}/v1/videos` ? provider.billing : null
}

const wanModel = provider => provider.model.replace(/-\d{4}-\d{2}-\d{2}$/, '')
export const canvasVideoNeedsMedia = provider => /^(?:wanx?\d[\d.]*-(?:i2v|kf2v|s2v|r2v)(?:-|$)|doubao-seedance-.*-i2v(?:-|$))/i.test(provider.model)

export function videoCanvasOptions(provider) {
  const rates = seedance.get(provider.model)
  const billing = syncedBilling(provider)
  const rules = Array.isArray(billing?.rules) ? billing.rules : []
  const variants = rules.flatMap(rule => Array.isArray(rule.resolutions) ? rule.resolutions : [])
  const resolutions = [...new Set(variants.filter(value => typeof value === 'string' && supportedResolutions.test(value)).map(value => value.toLowerCase()))]
  if (rates && (billing || isDirectArk(provider) || provider.protocol === 'newapi-video')) {
    const is25 = provider.model === seedance25
    const options = Object.keys(rates).filter(key => !(is25 && provider.protocol === 'newapi-video' && key === '4k'))
    return {
      durationResolutionMap: [{ duration: storyboardDurations.slice(3, is25 ? 30 : 15), resolution: options }],
      ...(isDirectArk(provider) ? { videoRatios: ['adaptive', '16:9', '4:3', '1:1', '3:4', '9:16', '21:9'] } : {}),
      ...(arkCanvasAudio(provider) ? { audio: 'optional' } : {}),
      ...(arkCanvasReferences(provider) ? { mode: ['text', ['imageReference:9', 'videoReference:3', 'audioReference:3'], 'startEndRequired'] } :
        provider.protocol === 'newapi-video' ? { mode: ['text', ['imageReference:9', 'videoReference:3', 'audioReference:3']] } : {}),
    }
  }
  if (provider.model === h3 && provider.protocol === 'newapi-video') {
    return { videoRatios: ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9'], durationResolutionMap: [{ duration: storyboardDurations.slice(4, 15), resolution: ['1080p'] }] }
  }
  const wanImage = provider.protocol === 'newapi-video' && wanImageOptions.get(wanModel(provider))
  if (wanImage) {
    const [resolution, duration, mode] = wanImage
    return { mode: [mode], videoRatios: [], durationResolutionMap: [{ duration, resolution }], ...(provider.model === 'wan2.6-i2v-flash' ? { audio: 'optional' } : {}) }
  }
  if (canvasVideoNeedsMedia(provider)) {
    return { unavailableReason: provider.model === 'wan2.2-s2v' ? '需公网图片与音频链接，当前画布使用本地素材' : '当前画布尚未适配该型号的参考素材' }
  }
  const wan = provider.protocol === 'newapi-video' && wanTextOptions.get(wanModel(provider))
  if (wan) {
    const limited480 = wan[0].includes('480p') && /^(?:wan2\.[25]-t2v|wanx2\.1-t2v)/i.test(provider.model)
    const mixed = isWanMediaVideo(provider.model)
    const limits = videoReferenceLimits(provider)
    return { ...(mixed ? { referenceLimits: limits, mode: ['text', [`imageReference:${limits.image}`, `videoReference:${limits.video}`, `audioReference:${limits.audio}`], 'startEndRequired'], audio: 'optional', videoRatios: provider.model === 'happywan' ? [...wanMixedRatios, '21:9'] : [...wanMixedRatios] } : {}), durationResolutionMap: limited480 ? [
      { duration: wan[1], resolution: ['480p'], ratios: ['16:9', '1:1', '9:16'] },
      { duration: wan[1], resolution: wan[0].filter(key => key !== '480p') },
    ] : [{ duration: wan[1], resolution: wan[0] }] }
  }
  const implicitRatio = provider.protocol === 'newapi-video' && !/^wanx?\d|^doubao-seedance-/i.test(provider.model)
  return resolutions.length ? {
    ...(implicitRatio ? { videoRatios: [] } : {}),
    durationResolutionMap: [{ duration: storyboardDurations, resolution: resolutions }],
  } : implicitRatio ? { videoRatios: [] } : null
}

// Describe inputs accepted by the relay adapter only for models whose modes we know.
export function relayVideoInputs(model) {
  const provider = { model, protocol: 'newapi-video' }
  const options = videoCanvasOptions(provider)
  if (!options?.durationResolutionMap) return []
  const modes = (options.mode || []).flat()
  const inputs = ['text']
  if (modes.some(mode => /image|frame|startEnd/i.test(mode))) inputs.push('image')
  if (modes.some(mode => /audioReference/.test(mode))) inputs.push('audio')
  if (modes.some(mode => /videoReference/.test(mode))) inputs.push('video')
  return inputs
}

// Only the gateway's canonical task tiers are accepted. Never execute rules
// from the catalog or substitute zero for an unknown usage field.
export function taskVideoPrice(expression, facts) {
  if (typeof expression !== 'string' || !expression || expression.length > 12_000 || expression.includes('|||')) return null
  const branches = expression.trim().replace(/^v1:\s*/, '').split(/\s*:\s*(?=u\(|tier\()/)
  for (const branch of branches) {
    const leaves = branch.split(/\s*\?\s*/)
    if (leaves.length > 2) return null
    if (leaves.length === 2) {
      const conditions = leaves[0].split(/\s*&&\s*/).map(condition => /^u\("([a-z_]+)"\)\s*==\s*("[\w.-]+"|true|false)$/.exec(condition.trim()))
      if (conditions.some(condition => !condition || !Object.hasOwn(facts, condition[1]))) return null
      if (!conditions.every(([, key, value]) => facts[key] === JSON.parse(value))) continue
    }
    const tier = /^tier\("[^"\\]*"\s*,\s*([\s\S]+)\)$/.exec(leaves.at(-1).trim())
    if (!tier) return null
    let cost = 0
    for (const part of tier[1].split(/(?<![eE])\+/)) {
      const term = part.trim()
      const variable = numericTerm.exec(term)
      if (fixedTerm.test(term)) cost += Number(term)
      else if (variable && Number.isFinite(facts[variable[1]])) cost += facts[variable[1]] * Number(variable[2]) / (variable[3] ? 1_000_000 : 1)
      else return null
    }
    return Number.isFinite(cost) && cost >= 0 ? cost : null
  }
  return null
}

export function matchesVideoQuote(current,expected) {
  const actual = current?.cost
  const cost = expected.cost
  if (cost && cost.high > cost.low && actual?.unit === cost.unit && actual.low >= cost.low && actual.high <= cost.high) return true
  return (current?.price || '暂无费用估算') === expected.price &&
    (!cost || actual?.unit === cost.unit && actual.low === cost.low && actual.high === cost.high)
}

export function estimateVideoPrice(provider, { duration, resolution, ratio, hasReferences, referenceVideoSeconds, referenceMedia } = {}, body) {
  if (!provider) return noQuote('请先选择已同步的视频模型。')
  if (!Number.isInteger(duration) || duration < 1 || duration > 60) return noQuote('请选择有效的视频时长。')
  const limits = videoReferenceLimits(provider)
  const budget = referenceVideoBudget(provider,duration)
  if (referenceMedia?.length) {
    const issue = referenceLimitError(referenceMedia,{limits,allowVideoTrim:true,requireDuration:false,videoBudget:budget})
    if (issue) return noQuote(issue)
    const videos = referenceMedia.filter(row=>row.kind === 'video')
    if (videos.every(row=>Number.isFinite(row.duration) && row.duration > 0)) referenceVideoSeconds = videos.reduce((sum,row)=>sum+row.duration,0)
  }
  const needsTrim = Number.isFinite(referenceVideoSeconds) && referenceVideoSeconds > budget
  if (Number.isFinite(referenceVideoSeconds) && referenceVideoSeconds > 0) {
    if (budget <= 0) return noQuote('参考视频与输出时长没有可用额度。')
    referenceVideoSeconds = Math.min(referenceVideoSeconds,budget)
  }
  const wanEdit = hasReferences && isWanMixedVideo(provider.model) && provider.protocol === 'newapi-video' &&
    Number.isFinite(referenceVideoSeconds) && referenceVideoSeconds >= 0 && referenceVideoSeconds <= budget && duration + referenceVideoSeconds <= limits.totalVideoSeconds
  const happywan = provider.model === 'happywan' && provider.protocol === 'newapi-video'
  const happyReferences = happywan && hasReferences && Number.isFinite(referenceVideoSeconds) && referenceVideoSeconds >= 0 && referenceVideoSeconds <= budget
  if (hasReferences && !wanEdit && !happyReferences || canvasVideoNeedsMedia(provider)) return noQuote('当前参考素材的计费数据不足。')
  const resolutionKey = typeof resolution === 'string' && supportedResolutions.test(resolution) ? resolution.toLowerCase() : ''
  const options = videoCanvasOptions(provider)?.durationResolutionMap
  if (options && !options.some(tier => tier.duration.includes(duration) && (!resolutionKey || tier.resolution.includes(resolutionKey)))) {
    return noQuote('请选择该模型支持的时长和分辨率。')
  }
  const rates = seedance.get(provider.model)
  if (rates && isDirectArk(provider)) {
    const key = resolutionKey || '720p'
    if (body && (body.model !== provider.model || body.duration !== duration || body.ratio !== ratio ||
        (body.resolution || '720p').toLowerCase() !== key || body.frames !== undefined || body.draft ||
        !Array.isArray(body.content) || body.content.some(part => part?.type !== 'text'))) {
      return noQuote('这个方舟请求模板与当前生成参数不一致，无法按节点设置估价。')
    }
    if (ratio === 'adaptive') return noQuote('自适应比例由模型决定，费用按最终画幅结算。')
    const index = ratioIndex[ratio]
    const pixels = provider.model === seedance25 && key === '480p' && index === 0 ? reservePixels[key] : arkPixels[key]?.[index]
    if (!rates[key] || !pixels) return noQuote('请选择该模型支持的分辨率和比例。')
    const cny = pixels * 24 * duration / 1024 / 1_000_000 * rates[key]
    const micros = Math.round(cny * 1_000_000)
    return { price: `约 ¥${amount.format(cny)}`, cost:{unit:'cny',low:micros,high:micros},
      tips: `火山方舟刊例估算 · ${key} · ${ratio} · ${duration} 秒。实际按方舟账单结算。` }
  }
  if (provider.protocol !== 'newapi-video') return noQuote('该服务商暂无可用的计费数据。')
  const billing = syncedBilling(provider)
  if (!billing) return noQuote('在 deepOperation 点击「同步模型」，可读取中转站的定价与分组倍率。')
  const wan = wanTextOptions.get(wanModel(provider))
  const key = resolutionKey || (rates ? (rates['1080p'] ? '1080p' : '720p') : provider.model === h3 ? '1080p' : wan?.[0].at(-1))
  const chargeableSeconds = happyReferences ? (needsTrim || referenceMedia?.some(row=>row.kind==='video') ? [duration,duration + referenceVideoSeconds] : [duration + referenceVideoSeconds]) : wanEdit ? [duration,duration + referenceVideoSeconds] : [duration]
  const costs = Array.isArray(billing.rules) ? billing.rules.flatMap(rule => chargeableSeconds.map(seconds => {
    const facts = { seconds }
    if (wanEdit) Object.assign(facts,{input_video_duration:referenceVideoSeconds,output_video_duration:duration})
    const variantResolution = rule.resolutions?.find(value => value.toLowerCase() === key)
    const seedanceRoute = rates && (!rule.plugin || rule.plugin === 'doubao')
    if (variantResolution || (key && seedanceRoute)) facts.resolution = variantResolution || key
    if (seedanceRoute && rule.videoInput) facts.video_input = 'none'
    if (seedanceRoute && reservePixels[key]) facts.tokens = duration * reservePixels[key] * 24 / 1024
    return taskVideoPrice(rule.expression, facts)
  })) : []
  const ratios = Array.isArray(billing.ratios) ? billing.ratios : []
  if (!costs.length || costs.some(value => value === null) || !ratios.length || !ratios.every(rate => Number.isFinite(rate) && rate >= 0) || !(billing.quotaPerUnit > 0)) {
    return noQuote('这条线路的定价规则或分组信息不足，实际费用以账单为准。')
  }
  const low = Math.round(Math.min(...costs) * Math.min(...ratios) * billing.quotaPerUnit)
  const high = Math.round(Math.max(...costs) * Math.max(...ratios) * billing.quotaPerUnit)
  if (!Number.isSafeInteger(low) || !Number.isSafeInteger(high)) return noQuote('价格数据异常，请重新同步模型。')
  const cny = billing.cnyRate > 0 ? ` · ${low === high ? `约 ¥${amount.format(low / billing.quotaPerUnit * billing.cnyRate)}` : `约 ¥${amount.format(low / billing.quotaPerUnit * billing.cnyRate)}–${amount.format(high / billing.quotaPerUnit * billing.cnyRate)}`}` : ''
  return {
    price: `约 ${points.format(low)}${high === low ? '' : `–${points.format(high)}`} 积分`,
    cost:{unit:'credits',low,high},
    tips: `账户同步定价 · ${duration} 秒${key ? ` · ${key}` : ''}${cny}。${wanEdit ? '按只计输出与输入输出合计时长估出范围。' : ''}积分为站点原始额度，实际扣费以结算为准。`,
  }
}
