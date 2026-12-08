export const REFERENCE_LIMITS = Object.freeze({ image: 9, video: 3, audio: 3, media: 12, seconds: 15 })
// Published reference limits, kept independently of billing and output duration.
// https://help.aliyun.com/zh/model-studio/{wan3,happywan}-video-generation-api-reference
const official = {
  wan3: Object.freeze({image:10,video:5,audio:5,media:20,seconds:15,minSeconds:1,totalVideoSeconds:30,requireVisual:false}),
  happywan: Object.freeze({image:50,video:10,audio:10,media:70,seconds:45,minSeconds:2,requireVisual:false}),
}
// Project/chat selections are not yet assigned to one generator. Route validation
// applies the selected model's limits later, without deleting stored selections.
export const REFERENCE_SELECTION_LIMITS = Object.freeze({...official.happywan,seconds:Infinity,minSeconds:0})
export function videoReferenceLimits(provider) {
  const model = typeof provider === 'string' ? provider : provider?.model || provider?.label || ''
  const base = model === 'happywan' ? official.happywan
    : /^wan3\.0-video(?:-prime)?$/.test(model) ? official.wan3 : REFERENCE_LIMITS
  const saved = typeof provider === 'object' && provider?.referenceLimits
  if (!saved || saved.model !== model || saved.version !== 1) return {...base,model,version:1}
  const limits = {...base,model,version:1}
  for (const key of ['image','video','audio','media','seconds','totalVideoSeconds']) {
    if (Number.isFinite(saved[key]) && saved[key] > 0 && (!base[key] || saved[key] <= base[key])) limits[key] = saved[key]
  }
  return limits
}
export function syncedVideoReferenceLimits(model, declared) {
  const value = videoReferenceLimits({model,referenceLimits:{...declared,model,version:1}})
  return {...value,model,version:1}
}
export function referenceVideoBudget(provider, duration) {
  const limits = videoReferenceLimits(provider)
  return limits.totalVideoSeconds ? Math.max(0,Math.min(limits.seconds,limits.totalVideoSeconds-(Number.isFinite(duration) ? duration : 5))) : limits.seconds
}
export const MAX_DOCUMENT_REFERENCES = 8
const displaySeconds = seconds => String(Number(seconds.toFixed(3)))
const soundtrackMime = {mp3:'audio/mpeg',wav:'audio/wav',opus:'audio/ogg',aac:'audio/aac',ogg:'audio/ogg',m4a:'audio/mp4'}
export const soundtrackAudioTypes = new Set(Object.values(soundtrackMime))

export function soundtrackFileType(src) {
  const ext = /^\/?media-desk\/files\/[\w.-]+\.([a-z0-9]+)$/i.exec(src || '')?.[1]?.toLowerCase()
  return Object.hasOwn(soundtrackMime,ext) ? soundtrackMime[ext] : undefined
}

// Documents and ordinary web links use their own quota. Only actual media count here.
export function referenceLimitError(rows, { requireDuration = true, limits = REFERENCE_LIMITS, requireVisual = limits.requireVisual ?? true, allowVideoTrim = false, videoBudget = limits.seconds } = {}) {
  const images = rows.filter(row => row.kind === 'image')
  const videos = rows.filter(row => row.kind === 'video')
  const audio = rows.filter(row => row.kind === 'audio')
  if (images.length > limits.image) return `参考图像最多 ${limits.image} 张。`
  if (videos.length > limits.video) return `参考视频最多 ${limits.video} 段。`
  if (audio.length > limits.audio) return `参考音频最多 ${limits.audio} 段。`
  if (images.length + videos.length + audio.length > limits.media) return `图像、视频和音频合计最多 ${limits.media} 个。`
  if (videos.length && videoBudget < videos.length * (limits.minSeconds || 0)) return '当前输出时长剩余的参考视频额度不足，请缩短输出时长或减少参考视频。'
  if (requireVisual && audio.length && !images.length && !videos.length) return '参考音频需要搭配至少一张图像或一段视频。'
  for (const [kind, clips] of [['视频', videos], ['音频', audio]]) {
    let seconds = 0
    for (const clip of clips) {
      if (!Number.isFinite(clip.duration) || clip.duration <= 0) {
        if (requireDuration) return '无法读取参考' + kind + '的时长，请重新选择可播放的素材。'
        continue
      }
      if (limits.minSeconds && clip.duration < limits.minSeconds) return '每段参考' + kind + '至少 ' + limits.minSeconds + ' 秒。'
      if (!(kind === '视频' && allowVideoTrim) && clip.duration > limits.seconds) return '每段参考' + kind + '最长 ' + limits.seconds + ' 秒，当前有一段实测 ' + displaySeconds(clip.duration) + ' 秒。'
      seconds += clip.duration
    }
    // Tolerate only floating-point addition error, never a real over-limit clip.
    if (!(kind === '视频' && allowVideoTrim) && seconds - limits.seconds > Number.EPSILON * limits.seconds * Math.max(1,clips.length)) return '参考' + kind + '累计时长不能超过 ' + limits.seconds + ' 秒，当前实测 ' + displaySeconds(seconds) + ' 秒。'
  }
  return ''
}

export function documentReferenceError(rows) {
  return rows.filter(row => row.kind === 'link' || row.kind === 'text').length > MAX_DOCUMENT_REFERENCES ? '文档和网页链接合计最多 8 份。' : ''
}

export function selectionLimitError(rows, options) {
  return referenceLimitError(rows, options) || documentReferenceError(rows)
}

// Let an old over-limit selection shrink, but never introduce orphaned audio by removing its last visual.
export function referenceChangeError(before, next, removing, options = {}) {
  options = { requireDuration: false, ...options }
  const issue = selectionLimitError(next, options)
  if (!issue || !removing || !selectionLimitError(before, options)) return issue
  const visual = row => row.kind === 'image' || row.kind === 'video'
  return before.some(visual) && !next.some(visual) && next.some(row => row.kind === 'audio') ? issue : ''
}
