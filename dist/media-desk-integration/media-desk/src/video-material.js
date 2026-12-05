import desktopRuntime from '../../src/desktop-runtime.cjs'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { createVideoIndexEngine, videoKeyOf } from '#video-index'
import { douyinVideoUrl, readDouyinVideoMaterial } from './douyin-video-material.js'
import { resolveVideoShare } from './public-video-request.js'
import { bilibiliVideoUrl, isBilibiliPlaybackUrl } from './video-source-url.js'
export { bilibiliVideoUrl, canonicalVideoMaterialUrl, isVideoMaterialUrl } from './video-source-url.js'

const MAX_BYTES = 2_000_000
const MAX_AUDIO_BYTES = 24 * 1024 * 1024
const HEADERS = { referer: 'https://www.bilibili.com/', 'user-agent': 'Mozilla/5.0' }
const exec = promisify(execFile)
const swiftSource = fileURLToPath(new URL('./transcribe-video.swift', import.meta.url))
const pending = new Map()

async function readJson(url, fetchImpl, signal) {
  const response = await fetchImpl(url, {
    redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(15000)].filter(Boolean)),
    headers: { ...HEADERS, accept: 'application/json' },
  })
  if (!response.ok || !response.body) throw new Error(`视频资料读取失败（HTTP ${response.status}）。`)
  let size = 0
  const chunks = []
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > MAX_BYTES) { await response.body.cancel().catch(() => {}); throw new Error('视频资料超过大小限制。') }
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export async function bilibiliReferenceMedia(raw, signal) {
  const { id, page } = bilibiliVideoUrl(raw)
  const view = await readJson(`https://api.bilibili.com/x/web-interface/view?bvid=${id}`, fetch, signal)
  if ([-403, -404, -10403].includes(view.code)) throw Object.assign(new Error('无法匿名访问这个 B 站作品。'), {terminal:true, status:422})
  const cid = view.data?.pages?.[page - 1]?.cid || (page === 1 ? view.data?.cid : null)
  if (!Number.isSafeInteger(cid) || cid < 1) throw new Error('这个 B 站分 P 没有可读取的公开视频。')
  const playback = await readJson(`https://api.bilibili.com/x/player/playurl?bvid=${id}&cid=${cid}&qn=80&fnval=1&platform=html5`, fetch, signal)
  const streams = playback.data?.durl
  if (streams?.length !== 1) throw new Error('B 站没有返回可直接读取的单文件视频，请上传本地文件。')
  const media = new URL(streams[0].url)
  if (!isBilibiliPlaybackUrl(media)) throw new Error('B 站返回了不受支持的视频地址。')
  return { url: media.href, referer: 'https://www.bilibili.com/', title: view.data?.pages?.length > 1 ? view.data.pages[page - 1]?.part : view.data?.title }
}

export function segmentText(rows, limit) {
  if (!rows.length) return ''
  const format = row => {
    const seconds = Math.floor(row.startMs / 1000)
    return `[${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}] ${row.text}`
  }
  const full = rows.map(format).join('\n')
  if (full.length <= limit) return full
  return Array.from({ length: 8 }, (_, index) => {
    const start = Math.floor(index * rows.length / 8)
    const end = Math.floor((index + 1) * rows.length / 8)
    return rows.slice(start, end).map(format).join('\n').slice(0, Math.floor(limit / 8) - 8)
  }).join('\n…\n')
}

export async function transcriptionTool(directory, signal) {
  if (desktopRuntime.packaged) return (await desktopRuntime.prepare()).transcribe
  const tool = join(directory, 'transcribe')
  await exec('/usr/bin/swiftc', ['-parse-as-library', swiftSource, '-o', tool], { timeout: 45_000, signal })
  return tool
}

export async function transcribeAudioFile(path, directory, signal, language, {timed = false, captions = false} = {}) {
  const tool = await transcriptionTool(directory, signal)
  const mode = captions ? '--captions' : timed ? '--timed-audio' : '--audio'
  const { stdout } = await exec(tool, language ? [mode, path, language] : [path], { timeout: 180_000, signal, maxBuffer: MAX_BYTES })
  return JSON.parse(stdout)
}

async function transcribeAudio(video, cid, fetchImpl, signal) {
  const result = await readJson(`https://api.bilibili.com/x/player/playurl?bvid=${video.id}&cid=${cid}&fnval=16`, fetchImpl, signal)
  const tracks = (result.data?.dash?.audio || []).filter(row => Number.isFinite(row.bandwidth)).sort((a, b) => a.bandwidth - b.bandwidth)
  const urls = tracks.flatMap(track => [track.baseUrl || track.base_url, ...(track.backupUrl || track.backup_url || [])]).flatMap(raw => {
    try {
      const url = new URL(raw)
      return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        ['bilivideo.com', 'bilivideo.cn', 'hdslb.com'].some(domain => url.hostname.endsWith('.' + domain)) ? [url] : []
    } catch { return [] }
  })
  if (!urls.length) throw new Error('B 站没有返回可读取的公开音轨。')
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-video-'))
  try {
    const path = join(directory, 'source.m4a')
    const downloadSignal = AbortSignal.any([signal, AbortSignal.timeout(60_000)].filter(Boolean))
    let response
    for (const url of urls.slice(0, 4)) {
      const candidate = await fetchImpl(url, { headers: HEADERS, redirect: 'error', signal: downloadSignal }).catch(() => null)
      downloadSignal.throwIfAborted()
      if (candidate?.ok && candidate.body) { response = candidate; break }
      await candidate?.body?.cancel()
    }
    if (!response) throw new Error('无法下载 B 站公开音轨。')
    await pipeline(response.body, async function* (chunks) {
      let size = 0
      for await (const chunk of chunks) {
        size += chunk.byteLength
        if (size > MAX_AUDIO_BYTES) throw new Error('视频音轨超过 24 MB。')
        yield chunk
      }
    }, createWriteStream(path), { signal: downloadSignal })
    return (await transcribeAudioFile(path, directory, signal)).map(row => ({ ...row, sourceType: 'asr' }))
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

export async function readVideoMaterial(raw, fetchImpl = fetch, { indexRoot, question, signal, allowTranscription = true } = {}) {
  raw = await resolveVideoShare(raw, signal)
  const douyin = douyinVideoUrl(raw)
  if (douyin) return readDouyinVideoMaterial(douyin, { signal })
  const video = bilibiliVideoUrl(raw)
  if (!indexRoot) {
    const { segments, ...material } = await readSource(video, fetchImpl, { signal })
    return material
  }
  const source = { kind: 'bilibili', url: video.url, partId: `p${video.page}` }
  const key = videoKeyOf(source)
  const engine = createVideoIndexEngine({ rootDir: indexRoot, adapters: {
    bilibiliSource: { async resolve(input) { return input.prepared } },
  } })
  let view = engine.loadQueryableIndex(key)
  if (!view.ok && !allowTranscription) {
    const { segments, ...material } = await readSource(video, fetchImpl, { signal })
    return material
  }
  if (!view.ok) {
    const jobKey = JSON.stringify([indexRoot, key])
    let job = pending.get(jobKey)
    if (!job) {
      job = (async () => {
        const material = await readSource(video, fetchImpl, { signal, transcribe: true })
        if (!material.segments.length) return material
        const metadata = { title: material.title, part: material.part, description: material.description, durationMs: material.durationMs, webpage_url: video.url, sourceBasis: material.basis }
        const prepared = {
          videoKey: key, metadata, subtitles: material.segments,
          mediaRef: { kind: 'bilibili', url: video.url, path: null, cached: false },
          fingerprint: createHash('sha256').update(JSON.stringify([video.url, material.segments])).digest('hex'),
          provenance: { adapter: 'deepoperation-bilibili', version: '1' },
        }
        await engine.index({ source: { ...source, prepared } }, { skipStoryboard: true, capabilities: { asr: 'off', storyboard: 'off' }, signal })
        return material
      })().finally(() => pending.delete(jobKey))
      pending.set(jobKey, job)
    }
    const material = await job
    if (!material.segments.length) {
      const { segments, ...publicMaterial } = material
      return publicMaterial
    }
    view = engine.loadQueryableIndex(key)
    if (!view.ok) throw new Error('视频已读取，但未能保存索引，请重试。')
  }
  const { metadata, utterances = [] } = view.index
  const basis = metadata.sourceBasis === 'transcript' ? 'transcript' : 'subtitle'
  const notice = basis === 'transcript' ? '依据本机音频转写。专名和数字可能需要核对。' : '依据公开视频字幕和简介，未直接观看画面。'
  const result = question?.trim() ? engine.query({ videoKey: key, question: question.trim().slice(0, 500), mode: 'text', budget: { maxContextTokens: 2200, maxUtterances: 18 } }) : null
  return {
    url: video.url, title: metadata.title, part: metadata.part, description: metadata.description,
    durationMs: metadata.durationMs, basis, notice,
    ...(result?.ok && result.context?.utterances?.length
      ? { evidence: segmentText(result.context.utterances, 7000), citations: result.citations?.slice(0, 20) }
      : { transcript: segmentText(utterances, 14_000) }),
  }
}

async function readSource(video, fetchImpl, { signal, transcribe } = {}) {
  const result = await readJson(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(video.id)}`, fetchImpl, signal)
  if (result.code !== 0 || !result.data) throw new Error(`无法读取 B 站视频：${String(result.message || result.code || '未知错误').slice(0, 150)}`)
  const data = result.data
  const pages = Array.isArray(data.pages) ? data.pages : []
  if (pages.length && video.page > pages.length) throw new Error('视频没有这个分 P。')
  const part = pages[video.page - 1]
  const cid = part?.cid || (video.page === 1 ? data.cid : null)
  const durationMs = Math.round(Number(part?.duration || data.duration) * 1000) || 0
  let segments = []
  let basis = 'description'
  let unavailable = ''
  if (cid) {
    try {
      const player = await readJson(`https://api.bilibili.com/x/player/v2?bvid=${encodeURIComponent(video.id)}&cid=${encodeURIComponent(cid)}`, fetchImpl, signal)
      const subtitles = player.data?.subtitle?.subtitles || []
      const track = subtitles.find(s => /^zh/i.test(s.lan || '')) || subtitles[0]
      if (track?.subtitle_url) {
        const subtitleUrl = new URL(track.subtitle_url.startsWith('//') ? `https:${track.subtitle_url}` : track.subtitle_url)
        if (subtitleUrl.protocol !== 'https:' || !(subtitleUrl.hostname === 'hdslb.com' || subtitleUrl.hostname.endsWith('.hdslb.com')) || subtitleUrl.username || subtitleUrl.password || subtitleUrl.port) throw new Error('字幕地址不受支持。')
        const subtitle = await readJson(subtitleUrl, fetchImpl, signal)
        segments = (subtitle.body || []).map(row => ({ startMs: Math.round(Number(row.from) * 1000) || 0, endMs: Math.round(Number(row.to) * 1000) || 0, text: typeof row.content === 'string' ? row.content.trim() : '' })).filter(row => row.text)
        if (segments.length) basis = 'subtitle'
      }
    } catch { /* Public subtitles can be unavailable; disclose the fallback below. */ }
  }
  signal?.throwIfAborted()
  if (!segments.length && transcribe && cid) {
    if (process.platform !== 'darwin') unavailable = '当前系统未配置音频转写。'
    else if (durationMs > 45 * 60_000) unavailable = '视频超过本机单次转写的 45 分钟上限。'
    else {
      try {
        segments = await transcribeAudio(video, cid, fetchImpl, signal)
        if (segments.length) basis = 'transcript'
      } catch {
        signal?.throwIfAborted()
        unavailable = '本机未能完成音频转写。'
      }
    }
  }
  const description = typeof data.desc === 'string' ? data.desc.trim().slice(0, 12000) : ''
  const title = String(data.title || '').trim().slice(0, 300)
  if (!segments.length && !description && !title) throw new Error('视频没有可读取的公开字幕或简介，请提供视频字幕或内容摘要。')
  const transcript = segments.map(row => row.text).join('\n').slice(0, 50000)
  return {
    url: video.url, title, part: String(part?.part || '').slice(0, 300), description, transcript, durationMs, basis, segments,
    notice: basis === 'transcript' ? '依据本机音频转写。专名和数字可能需要核对。'
      : basis === 'subtitle' ? '依据公开视频字幕和简介，未直接观看画面。'
      : `未获取到视频字幕。${unavailable}可参考公开标题和简介。`,
  }
}
