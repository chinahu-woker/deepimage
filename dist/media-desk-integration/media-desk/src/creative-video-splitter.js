// Automatic reference-video inspection, storyboard-aligned splitting, and scene grouping.
import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { stat } from 'node:fs/promises'
import { delimiter, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { creativeShotAsset, renderLocalClip } from './creative-quality.js'

const exec = promisify(execFile)
export const VIDEO_REFERENCE_MAX_BYTES = 24 * 1024 * 1024
export const VIDEO_REFERENCE_MAX_SECONDS = 15

function mediaEnv() {
  const env = { ...process.env }
  if (process.platform === 'darwin') {
    env.PATH = [env.PATH, '/opt/homebrew/bin', '/usr/local/bin', '/opt/local/bin'].filter(Boolean).join(delimiter)
  }
  return env
}

function localFilePath(store, src) {
  if (typeof src !== 'string') return null
  const prefix = src.startsWith('/media-desk/files/') ? '/media-desk/files/'
    : src.startsWith('media-desk/files/') ? 'media-desk/files/' : null
  if (!prefix) return null
  const name = src.slice(prefix.length)
  if (!name || name.includes('/') || name.includes('\\') || name.startsWith('.')) return null
  const full = resolve(store.filesDir, name)
  return full.startsWith(resolve(store.filesDir) + '/') ? full : null
}

/**
 * Probe a local project media file and evaluate whether it exceeds video-model reference limits.
 */
export async function inspectMediaFile(store, src, signal) {
  const path = localFilePath(store, src)
  if (!path) throw Object.assign(new Error('仅支持检查本地项目媒体文件。'), { status: 400 })
  const info = await stat(path)
  const { stdout } = await exec('ffprobe', [
    '-v', 'error', '-protocol_whitelist', 'file',
    '-format_whitelist', 'mov,matroska,webm,mp3,wav,aac,ogg,flac,aiff,ac3,amr',
    '-show_entries', 'stream=codec_type,codec_name,width,height,duration,avg_frame_rate:format=duration,size,format_name',
    '-of', 'json', path,
  ], { env: mediaEnv(), signal, timeout: 15_000, windowsHide: true })
  const parsed = JSON.parse(stdout || '{}')
  const streams = Array.isArray(parsed.streams) ? parsed.streams : []
  const video = streams.find(s => s.codec_type === 'video')
  const audio = streams.find(s => s.codec_type === 'audio')
  const duration = Math.round(Number(parsed.format?.duration || video?.duration || audio?.duration || 0) * 100) / 100
  const bytes = info.size
  const width = Number(video?.width || 0)
  const height = Number(video?.height || 0)
  const exceedsVideoBytes = Boolean(video && bytes > VIDEO_REFERENCE_MAX_BYTES)
  const exceedsVideoDuration = Boolean(video && duration > VIDEO_REFERENCE_MAX_SECONDS)
  return {
    src,
    kind: video ? 'video' : audio ? 'audio' : 'unknown',
    bytes,
    sizeMB: Math.round((bytes / (1024 * 1024)) * 100) / 100,
    duration,
    width,
    height,
    hasAudio: Boolean(audio),
    exceedsVideoBytes,
    exceedsVideoDuration,
    needsSplit: exceedsVideoBytes || exceedsVideoDuration,
    recommendation: exceedsVideoBytes || exceedsVideoDuration
      ? '视频超出单镜参考上限（24 MB / 15 秒），建议按分镜时间码自动切片后再按镜绑定，或仅用于剧本与节奏拆解。'
      : '素材大小和时长符合单镜参考要求。',
  }
}

/**
 * Group storyboard shots by primary scene/environment anchor, capping each group to maxGroupSize.
 */
export function groupStoryboardShots(shots = [], { maxGroupSize = 6, environments = [] } = {}) {
  const limit = Math.max(1, Math.min(20, Number(maxGroupSize) || 6))
  const envNames = new Set(
    environments
      .map(env => (typeof env === 'string' ? env : env?.name || env?.id || ''))
      .filter(Boolean)
  )
  const sceneKeyOf = (shot, index) => {
    if (shot?.scene) return String(shot.scene).trim()
    const refs = Array.isArray(shot?.visualRefs) ? shot.visualRefs : []
    const matchedEnv = refs.find(ref => envNames.has(ref))
    if (matchedEnv) return matchedEnv
    if (refs.length) return String(refs[refs.length - 1]).trim()
    return `片段组 ${Math.floor(index / limit) + 1}`
  }

  const groups = []
  let current = null
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i]
    const number = Number(shot?.no || shot?.number || i + 1)
    const scene = sceneKeyOf(shot, i)
    const shouldStartNew = !current || current.scene !== scene || current.shotNumbers.length >= limit
    if (shouldStartNew) {
      current = {
        groupIndex: groups.length + 1,
        scene,
        title: `第 ${groups.length + 1} 组 · ${scene}`,
        shotNumbers: [],
        totalSeconds: 0,
      }
      groups.push(current)
    }
    current.shotNumbers.push(number)
    current.totalSeconds = Math.round((current.totalSeconds + Math.max(1, Number(shot?.seconds || 5))) * 10) / 10
  }
  return groups.map(group => ({
    ...group,
    range: group.shotNumbers.length === 1
      ? `第 ${group.shotNumbers[0]} 镜`
      : `第 ${group.shotNumbers[0]}–${group.shotNumbers[group.shotNumbers.length - 1]} 镜`,
  }))
}

/**
 * Compute clip windows [from, duration] from storyboard shots or equal segments.
 */
export function planSplitWindows(totalDuration, { shots = [], maxClipSeconds = 10, maxClips = 60 } = {}) {
  const safeTotal = Math.max(0, Number(totalDuration) || 0)
  if (safeTotal <= 0) return []
  const capSeconds = Math.max(1, Math.min(VIDEO_REFERENCE_MAX_SECONDS, Number(maxClipSeconds) || 10))
  const capClips = Math.max(1, Math.min(120, Number(maxClips) || 60))
  const windows = []

  if (Array.isArray(shots) && shots.length) {
    let cursor = 0
    for (let i = 0; i < shots.length && windows.length < capClips && cursor < safeTotal - 0.1; i++) {
      const shot = shots[i]
      const number = Number(shot?.no || shot?.number || i + 1)
      const explicitFrom = Number.isFinite(Number(shot?.sourceFrom)) ? Number(shot.sourceFrom) : cursor
      const desired = Math.min(capSeconds, Math.max(1, Number(shot?.seconds || 5)))
      const from = Math.max(0, Math.min(safeTotal - 0.5, explicitFrom))
      const duration = Math.round(Math.min(desired, safeTotal - from) * 100) / 100
      if (duration < 0.5) break
      windows.push({ index: windows.length + 1, shotNumber: number, from: Math.round(from * 100) / 100, duration })
      cursor = from + duration
    }
    return windows
  }

  let cursor = 0
  while (cursor < safeTotal - 0.1 && windows.length < capClips) {
    const duration = Math.round(Math.min(capSeconds, safeTotal - cursor) * 100) / 100
    if (duration < 0.5) break
    windows.push({ index: windows.length + 1, shotNumber: windows.length + 1, from: Math.round(cursor * 100) / 100, duration })
    cursor += duration
  }
  return windows
}

/**
 * Split an oversized local reference video into per-shot clips, save them into project materials,
 * and return the created clips along with scene groups.
 */
export async function splitReferenceVideo(store, itemId, {
  src,
  shots,
  maxClipSeconds = 10,
  maxClips = 24,
  groupSize = 6,
  saveToProject = true,
  extractClip = async (st, opts) => {
    const asset = opts.asset || await creativeShotAsset(st, { src: opts.src })
    return renderLocalClip(st, { src: opts.src, asset, from: opts.from, duration: opts.duration }, opts.requestId, opts.check)
  },
} = {}, signal) {
  const probed = await inspectMediaFile(store, src, signal)
  if (probed.kind !== 'video') throw Object.assign(new Error('仅支持对视频素材进行分镜切片。'), { status: 400 })
  const state = await store.read()
  const item = state.items.find(row => row.id === itemId)
  if (!item) throw Object.assign(new Error('找不到指定的项目。'), { status: 404 })
  const activeShots = Array.isArray(shots) && shots.length ? shots : (item.videoProject?.shots || [])
  const windows = planSplitWindows(probed.duration, { shots: activeShots, maxClipSeconds, maxClips })
  if (!windows.length) throw Object.assign(new Error('未能计算出可切分的视频片段。'), { status: 422 })

  const clips = []
  for (const win of windows) {
    signal?.throwIfAborted()
    const requestId = randomUUID()
    const cut = await extractClip(store, {
      src,
      from: win.from,
      duration: win.duration,
      requestId,
      check: async () => { signal?.throwIfAborted() },
    })
    clips.push({
      id: 'split-' + requestId.slice(0, 8),
      shotNumber: win.shotNumber,
      from: win.from,
      duration: cut.duration ?? win.duration,
      src: cut.src,
      title: `原片切片 · 第 ${win.shotNumber} 镜 (${win.from}s-${Math.round((win.from + (cut.duration ?? win.duration)) * 10) / 10}s)`,
      splitFrom: src,
    })
  }

  if (saveToProject && clips.length) {
    await store.mutate('保存自动切片素材', draft => {
      const target = draft.items.find(row => row.id === itemId)
      if (!target) return
      target.materials ||= []
      for (const clip of clips) {
        target.materials.push({
          id: clip.id,
          kind: 'video',
          title: clip.title,
          src: clip.src,
          splitFrom: src,
          shotNumber: clip.shotNumber,
          duration: clip.duration,
          createdAt: new Date().toISOString(),
        })
      }
    }, { undoable: false })
  }

  const groups = groupStoryboardShots(
    activeShots.length ? activeShots : clips.map(c => ({ no: c.shotNumber, seconds: c.duration })),
    { maxGroupSize: groupSize, environments: item.videoProject?.visualDesign?.environments || [] }
  )

  return {
    source: probed,
    clipCount: clips.length,
    clips,
    groups,
    notice: `已将 ${probed.duration} 秒（${probed.sizeMB} MB）原片自动切分为 ${clips.length} 段短片段，并整理为 ${groups.length} 个场景组。`,
  }
}

/**
 * Diagnose why a planned shot failed route matching and propose concrete auto-fix actions.
 */
export function diagnoseShotRouteFailure(step, { sourceRefs = [], mediaIssue = '' } = {}) {
  const oversizedVideos = sourceRefs.filter(ref => ref.kind === 'video' && (ref.bytes > VIDEO_REFERENCE_MAX_BYTES || ref.duration > VIDEO_REFERENCE_MAX_SECONDS))
  if (oversizedVideos.length || /24\s*MB/.test(mediaIssue)) {
    return {
      code: 'oversized_reference_video',
      reason: mediaIssue || '参考视频超过单镜限制（24 MB / 15 秒）。',
      suggestion: '调用 splitReferenceVideo 按分镜切片，或将超长原片仅作为拆解参考而不绑定到单镜视频输入。',
      oversizedSources: oversizedVideos.map(v => ({ title: v.title, src: v.src, bytes: v.bytes })),
    }
  }
  if (step?.error && /请先完成第\s*\d+\s*镜/.test(step.error)) {
    return {
      code: 'missing_previous_take',
      reason: step.error,
      suggestion: '先解决前置镜头路由或将该镜切换为独立首帧生成。',
    }
  }
  return {
    code: 'no_matching_route',
    reason: mediaIssue || step?.error || '当前素材、时长与画幅没有匹配的生成路线。',
    suggestion: '检查本镜时长、画幅与参考素材数量，或先生成分镜首帧图再走图生视频。',
  }
}
