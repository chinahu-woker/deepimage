import { execFile } from 'node:child_process'
import { constants, createWriteStream } from 'node:fs'
import { access, link, mkdtemp, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { delimiter, dirname, isAbsolute, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { douyinVideoUrl } from './douyin-video-url.js'
import { isDouyinPlaybackUrl } from './douyin-video-material.js'
import { bilibiliVideoUrl, isBilibiliPlaybackUrl } from './video-source-url.js'
import { responseFor } from './public-video-request.js'
import { ffmpegPath, prepareMediaTools, openFilmEnv } from './openfilm-runtime.js'

const exec = promisify(execFile)
export const MAX_REFERENCE_BYTES = 200 * 1024 * 1024
const error = (message, status = 422) => Object.assign(new Error(message), { status })

async function executable() {
  const file = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
  const folders = [...(process.env.PATH || '').split(delimiter), join(homedir(), '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin']
  for (const folder of folders.filter(isAbsolute)) {
    const path = join(folder, file)
    try { await access(path, constants.X_OK); return path } catch {}
  }
  throw error('未安装可选解析器 yt-dlp。可用 uv tool install yt-dlp 安装，或上传本地视频。', 503)
}

export function selectPublicStreams(info, validate) {
  if (!info || info.is_live || ['is_live', 'is_upcoming'].includes(info.live_status) || info._type === 'playlist') throw error('请提供已发布的单条视频。')
  const formats = (info.formats || []).filter(f => f && !f.has_drm && !f.fragments && !f.manifest_url &&
    f.protocol === 'https' && validate(f.url) && ['mp4', 'm4a'].includes(f.ext))
  const quality = (a,b) => b.height - a.height ||
    Number(/^avc/.test(b.vcodec)) - Number(/^avc/.test(a.vcodec)) ||
    (b.fps || 0) - (a.fps || 0) || (b.tbr || 0) - (a.tbr || 0)
  const estimate = f => f ? Number(f.filesize || f.filesize_approx || 0) : 0
  const videos = formats.filter(f => f.vcodec && f.vcodec !== 'none' && f.height > 0 && f.height <= 1080).sort(quality)
  const audio = formats.filter(f => f.vcodec === 'none' && f.acodec && f.acodec !== 'none').sort((a,b) => (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0))[0]
  if (!videos.length) throw error('未找到可下载的公开 MP4 视频流（最高 1080p）。')
  const fitting = videos.filter(f => estimate(f) + (f.acodec === 'none' ? estimate(audio) : 0) <= MAX_REFERENCE_BYTES)
  if (!fitting.length) throw error('可用视频流均超过 200 MB，请上传较短的片段。', 413)
  const video = audio ? fitting[0] : (fitting.find(f => f.acodec && f.acodec !== 'none') || fitting[0])
  return { url: video.url, audioUrl: video.acodec === 'none' ? audio?.url : undefined, title: String(info.title || '').slice(0, 180) }
}

export async function extractReferenceStreams(raw, signal) {
  const douyin = douyinVideoUrl(raw)
  const url = douyin?.url || bilibiliVideoUrl(raw).url
  const bin = await executable()
  let info
  try {
    const { stdout } = await exec(bin, ['--ignore-config', '--no-plugin-dirs', '--no-cache-dir', '--no-playlist',
      '--skip-download', '--dump-single-json', '--socket-timeout', '10', '--retries', '1', '--extractor-retries', '1', '--', url],
      { env:openFilmEnv(), signal, timeout:35_000, maxBuffer:10_000_000, windowsHide:true })
    info = JSON.parse(stdout)
  } catch (cause) {
    signal.throwIfAborted()
    if (/cookies|log.?in|sign.?in|private|members.only|not available in your|geo.restricted/i.test(cause.stderr || '')) {
      throw error('yt-dlp 未取得匿名可读的视频流。请提供可公开播放的链接或上传原片。')
    }
    throw error('yt-dlp 未能解析这条公开视频。请检查链接或上传原片。')
  }
  return { ...selectPublicStreams(info, douyin ? isDouyinPlaybackUrl : isBilibiliPlaybackUrl),
    referer: douyin ? 'https://www.douyin.com/' : 'https://www.bilibili.com/' }
}

export async function saveResponse(response, path, signal, limit = MAX_REFERENCE_BYTES) {
  const tooLarge = () => error('参考视频超过 200 MB，请上传较短的片段。', 413)
  if (Number(response.headers['content-length']) > limit) { response.destroy(); throw Object.assign(tooLarge(), {code:'DECLARED_SIZE_LIMIT'}) }
  let size = 0
  await pipeline(response, async function* (chunks) {
    for await (const chunk of chunks) {
      size += chunk.byteLength
      if (size > limit) throw tooLarge()
      yield chunk
    }
  }, createWriteStream(path, { flags:'wx', mode:0o600 }), { signal })
  return size
}

export async function savePlatformMedia(media, target, signal, validate) {
  const dir = await mkdtemp(join(dirname(target), '.streams-'))
  try {
    async function track(url, name, limit) {
      const { response } = await responseFor(url, { referer:media.referer, 'user-agent':'Mozilla/5.0' }, signal, validate)
      if (/text\/|json|xml|mpegurl/i.test(response.headers['content-type'] || '')) {
        response.destroy()
        throw error('播放地址没有返回视频或音频数据。')
      }
      return saveResponse(response, join(dir, name), signal, limit)
    }
    const video = join(dir, 'video')
    const size = await track(media.url, 'video', MAX_REFERENCE_BYTES)
    let output = video
    if (media.audioUrl) {
      await track(media.audioUrl, 'audio', MAX_REFERENCE_BYTES - size)
      await prepareMediaTools()
      const input = ['-protocol_whitelist','file','-f','mov','-i']
      output = join(dir, 'combined.mp4')
      await exec(ffmpegPath, ['-nostdin','-v','error',...input, video,...input, join(dir,'audio'),
        '-map','0:V:0','-map','1:a:0','-c','copy', output], { signal, timeout:45_000, windowsHide:true })
    }
    signal.throwIfAborted()
    await link(output, target)
    return media.title
  } finally { await rm(dir, {recursive:true,force:true}) }
}

// Try the existing anonymous Bilibili route first. Douyin share links often have
// a usable direct format even when the official embedded player is unavailable.
export async function downloadPlatformReference(url, target, signal, { native, extract = extractReferenceStreams, save = savePlatformMedia }) {
  const douyin = douyinVideoUrl(url)
  const validate = douyin ? isDouyinPlaybackUrl : isBilibiliPlaybackUrl
  const routes = douyin ? [extract, native] : [native, extract]
  const failures = []
  for (const route of routes) {
    signal.throwIfAborted()
    try { return await save(await route(url, signal), target, signal, validate) }
    catch (cause) {
      signal.throwIfAborted()
      if (cause.code === 'EEXIST' || (cause.status === 413 && cause.code !== 'DECLARED_SIZE_LIMIT') || cause.terminal || ['ENOSPC','EACCES','EROFS'].includes(cause.code)) throw cause
      failures.push(cause.message)
    }
  }
  throw error(failures.join(' '))
}
