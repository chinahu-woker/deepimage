import { execFile } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { lstat, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { responseFor } from './openfilm-reference.js'

const exec = promisify(execFile)
const maxRemoteBytes = 100 * 1024 * 1024
const unreadable = kind => Object.assign(new Error('无法读取参考' + (kind === 'video' ? '视频' : '音频') + '的时长，请选择可播放的素材。'), { status: 400 })

async function inspect(path, kind) {
  const env = { ...process.env }
  if (process.platform === 'darwin') env.PATH = [env.PATH, '/opt/homebrew/bin', '/usr/local/bin', '/opt/local/bin'].filter(Boolean).join(delimiter)
  try {
    if (!(await lstat(path)).isFile()) throw unreadable(kind)
    const { stdout } = await exec('ffprobe', ['-v', 'error', '-protocol_whitelist', 'file',
      '-format_whitelist', 'mov,matroska,webm,mp3,wav,aac,ogg,flac,aiff,ac3,amr', '-show_entries',
      'stream=codec_type,duration:stream_disposition=attached_pic:format=duration', '-of', 'json', path], { env, timeout: 15000, windowsHide: true })
    const { format, streams } = JSON.parse(stdout)
    const tracks = streams.filter(s => s.codec_type === kind && !s.disposition?.attached_pic)
    const durations = [format?.duration, ...tracks.map(s => s.duration)].map(Number).filter(n => Number.isFinite(n) && n > 0)
    if (tracks.length && durations.length) return Math.max(...durations)
  } catch (error) {
    if (error.code === 'ENOENT' && error.syscall?.startsWith('spawn')) throw Object.assign(new Error('读取参考素材时长需要 FFprobe，请安装后重试。'), { status: 503 })
  }
  throw unreadable(kind)
}

export async function measureReference(kind, { file, url, data }) {
  if (file) return inspect(file, kind)
  const dir = await mkdtemp(join(tmpdir(), 'dop-reference-'))
  const path = join(dir, 'clip')
  try {
    if (data) await writeFile(path, data, { mode: 0o600 })
    else {
      const signal = AbortSignal.timeout(30000)
      const { response } = await responseFor(url, { accept: kind + '/*, application/octet-stream' }, signal)
      const tooLarge = () => Object.assign(new Error('远程参考素材超过 100 MB，请选择较小的片段。'), { status: 413 })
      if (Number(response.headers['content-length']) > maxRemoteBytes) { response.destroy(); throw tooLarge() }
      await pipeline(response, async function* (source) {
        let size = 0
        for await (const chunk of source) {
          size += chunk.length
          if (size > maxRemoteBytes) throw tooLarge()
          yield chunk
        }
      }, createWriteStream(path, { mode: 0o600 }), { signal })
    }
    return await inspect(path, kind)
  } finally { await rm(dir, { recursive: true, force: true }) }
}
