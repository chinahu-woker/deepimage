export const REFERENCE_LIMITS = Object.freeze({ image: 9, video: 3, audio: 3, media: 12, seconds: 15 })
export const MAX_DOCUMENT_REFERENCES = 8
const displaySeconds = seconds => String(Number(seconds.toFixed(3)))
const soundtrackMime = {mp3:'audio/mpeg',wav:'audio/wav',opus:'audio/ogg',aac:'audio/aac',ogg:'audio/ogg',m4a:'audio/mp4'}
export const soundtrackAudioTypes = new Set(Object.values(soundtrackMime))

export function soundtrackFileType(src) {
  const ext = /^\/?media-desk\/files\/[\w.-]+\.([a-z0-9]+)$/i.exec(src || '')?.[1]?.toLowerCase()
  return Object.hasOwn(soundtrackMime,ext) ? soundtrackMime[ext] : undefined
}

// Documents and ordinary web links use their own quota. Only actual media count here.
export function referenceLimitError(rows, { requireDuration = true, requireVisual = true } = {}) {
  const images = rows.filter(row => row.kind === 'image')
  const videos = rows.filter(row => row.kind === 'video')
  const audio = rows.filter(row => row.kind === 'audio')
  if (images.length > REFERENCE_LIMITS.image) return '参考图像最多 9 张。'
  if (videos.length > REFERENCE_LIMITS.video) return '参考视频最多 3 段。'
  if (audio.length > REFERENCE_LIMITS.audio) return '参考音频最多 3 段。'
  if (images.length + videos.length + audio.length > REFERENCE_LIMITS.media) return '图像、视频和音频合计最多 12 个。'
  if (requireVisual && audio.length && !images.length && !videos.length) return '参考音频需要搭配至少一张图像或一段视频。'
  for (const [kind, clips] of [['视频', videos], ['音频', audio]]) {
    let seconds = 0
    for (const clip of clips) {
      if (!Number.isFinite(clip.duration) || clip.duration <= 0) {
        if (requireDuration) return '无法读取参考' + kind + '的时长，请重新选择可播放的素材。'
        continue
      }
      if (clip.duration > REFERENCE_LIMITS.seconds) return '每段参考' + kind + '最长 15 秒，当前有一段实测 ' + displaySeconds(clip.duration) + ' 秒。'
      seconds += clip.duration
    }
    // Account only for floating-point addition of up to three measured durations.
    if (seconds - REFERENCE_LIMITS.seconds > Number.EPSILON * REFERENCE_LIMITS.seconds) return '参考' + kind + '累计时长不能超过 15 秒，当前实测 ' + displaySeconds(seconds) + ' 秒。'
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
export function referenceChangeError(before, next, removing) {
  const options = { requireDuration: false }
  const issue = selectionLimitError(next, options)
  if (!issue || !removing || !selectionLimitError(before, options)) return issue
  const visual = row => row.kind === 'image' || row.kind === 'video'
  return before.some(visual) && !next.some(visual) && next.some(row => row.kind === 'audio') ? issue : ''
}
