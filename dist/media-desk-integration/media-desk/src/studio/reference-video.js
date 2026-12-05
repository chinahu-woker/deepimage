import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { renameSync, statSync } from 'node:fs'
import { mkdtemp, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { downloadReferenceVideo, inspectVideo } from '../openfilm-reference.js'
import { ffmpegPath, openFilmEnv } from '../openfilm-runtime.js'
import { MAX_REFERENCE_BYTES } from '../reference-extractor.js'
import { scriptSourceUrl, canonicalVideoMaterialUrl } from '../video-source-url.js'
import { studioError } from './repository.js'

const exec = promisify(execFile)
const invalid = message => studioError('INVALID_ARGUMENT', message, 422)

function checkRange(start, end) {
  if (!Number.isFinite(start) || start < 0 || (end != null && (!Number.isFinite(end) || end <= start))) {
    throw invalid('开始秒数必须为非负数，结束秒数必须大于开始秒数。')
  }
}

export async function cutReferenceVideo(input, output, {startSeconds = 0, endSeconds, mute = false}, signal) {
  checkRange(startSeconds, endSeconds)
  const { args, ...source } = await inspectVideo(input, signal)
  const end = endSeconds ?? source.duration
  if (startSeconds >= source.duration || end > source.duration + 0.001) throw invalid('截取范围超出了原片时长 ' + source.duration + ' 秒。')
  const length = end - startSeconds
  await exec(ffmpegPath, ['-nostdin','-v','error','-threads','2','-filter_threads','1', ...args,
    '-ss',String(startSeconds),'-i',input,'-t',String(length),'-map','0:V:0',
    ...(mute ? ['-an'] : ['-map','0:a:0?','-c:a','aac']),
    '-vf','setpts=PTS-STARTPTS,pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-threads:v','2','-preset','veryfast','-pix_fmt','yuv420p',
    '-map_metadata','-1','-movflags','+faststart','-fs',String(MAX_REFERENCE_BYTES),'-n',output],
    {signal,env:openFilmEnv(),timeout:160_000,windowsHide:true})
  const {args: _args, ...clip} = await inspectVideo(output, signal)
  const bytes = (await stat(output)).size
  if (!clip.width || !clip.height || Math.abs(clip.duration-length) > Math.max(0.05, 1 / (clip.frameRate || 24)) ||
      clip.hasAudio !== (!mute && source.hasAudio) || bytes >= MAX_REFERENCE_BYTES) {
    throw studioError('INCOMPLETE_EXPORT','截取结果未通过时长、音轨或文件大小检查。请缩短范围后重试。',422)
  }
  return {source,clip,bytes}
}

export async function importReferenceVideo(service, projectId, args, runId, signal, download = downloadReferenceVideo) {
  const url = scriptSourceUrl(args.url)
  if (!url) throw invalid('请提供 B 站、抖音的公开视频链接，或 HTTPS 视频文件直链。')
  const { startSeconds = 0, endSeconds, mute = false } = args
  checkRange(startSeconds, endSeconds)
  const key = createHash('sha256').update(JSON.stringify([projectId,runId,url,startSeconds,endSeconds ?? null,mute])).digest('hex').slice(0,40)
  const assetId = 'ref-' + key
  const filename = assetId + '.mp4'
  const workspace = service.workspace
  const output = join(workspace.filesDir, filename)
  const receipt = async asset => {
    const {path}=await service.canvasFiles.materializeAsset(projectId,asset.id)
    return {assetId,filePath:asset.filePath,path,canvasPath:path,...asset.meta.reference,
      artifacts:[service.objects.captureAsset(projectId,asset)]}
  }
  function savedAsset() {
    const existing = workspace.getAsset(assetId)
    if (existing && statSync(output, {throwIfNoEntry:false})?.size !== existing.bytes) {
      throw studioError('MISSING_REFERENCE', '已登记的片段文件缺失或大小有变，请重新导入为新素材。', 409)
    }
    return existing
  }
  signal.throwIfAborted()
  const existing = savedAsset()
  if (existing) return receipt(existing)

  const dir = await mkdtemp(join(workspace.filesDir, '.reference-'))
  try {
    const source = join(dir, 'source')
    const clipFile = join(dir, 'clip.mp4')
    const title = await download(url, source, signal)
    const { source:media, clip, bytes } = await cutReferenceVideo(source, clipFile, { startSeconds, endSeconds, mute }, signal)
    const sourceUrl = canonicalVideoMaterialUrl(url)
    const metadata = { ...(sourceUrl && {sourceUrl}), source:media, clip, startSeconds, endSeconds:endSeconds ?? media.duration, mute }
    const range = startSeconds || endSeconds != null ? ' · ' + startSeconds + '–' + metadata.endSeconds + ' 秒' : ''
    signal.throwIfAborted()
    // Serialize publication across workers. If a process died after the rename
    // but before SQLite committed, a retry replaces its unregistered file.
    const asset = workspace.transaction(() => {
      const winner = savedAsset()
      if (winner) return winner
      renameSync(clipFile, output)
      return workspace.addAsset(projectId, { id:assetId, kind:'video', title:(title || '参考视频') + range,
        filePath:'media-desk/files/' + filename, mimeType:'video/mp4', bytes, durationSec:clip.duration,
        width:clip.width, height:clip.height, hasAudio:clip.hasAudio, meta:{ reference:metadata } })
    })
    return receipt(asset)
  } finally { await rm(dir, {recursive:true,force:true}) }
}
