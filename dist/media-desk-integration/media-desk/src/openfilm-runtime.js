import desktopRuntime from '../../src/desktop-runtime.cjs'
import { execFile } from 'node:child_process'
import { constants } from 'node:fs'
import { access } from 'node:fs/promises'
import { delimiter, isAbsolute, join } from 'node:path'
import { promisify } from 'node:util'

const exec = promisify(execFile)
export let ffmpegPath
export let ffprobePath
let mediaDirectory
let preparation

export function prepareMediaTools() {
  preparation ||= (async () => {
    const suffix = process.platform === 'win32' ? '.exe' : ''
    const path = process.env.PATH || process.env.Path || ''
    const bundled = desktopRuntime.packaged ? [(await desktopRuntime.prepare()).bin] : []
    const extra = process.platform === 'darwin' ? ['/opt/homebrew/bin', '/usr/local/bin', '/opt/local/bin'] : []
    for (const directory of new Set([...bundled, ...path.split(delimiter), ...extra].filter(isAbsolute))) {
      const encoder = join(directory, 'ffmpeg' + suffix)
      const probe = join(directory, 'ffprobe' + suffix)
      try {
        await Promise.all([access(encoder, constants.X_OK), access(probe, constants.X_OK)])
        const { stdout } = await exec(encoder, ['-version'], { timeout: 5000, windowsHide: true })
        if (Number(/^ffmpeg version n?(\d+)\./.exec(stdout)?.[1]) >= 6) {
          ffmpegPath = encoder
          ffprobePath = probe
          mediaDirectory = directory
          return
        }
      } catch { /* Keep looking for a working FFmpeg and FFprobe pair. */ }
    }
    throw Object.assign(new Error('OpenFilm 需要 FFmpeg 6 或更新版本及 FFprobe。请把两者安装到 PATH 后重试。'), { status: 503 })
  })().catch(error => { preparation = undefined; throw error })
  return preparation
}

export function openFilmEnv() {
  const env = {}
  for (const key of ['HOME', 'USERPROFILE', 'SYSTEMROOT', 'SystemRoot', 'WINDIR', 'LOCALAPPDATA', 'APPDATA', 'TMPDIR', 'TEMP', 'TMP', 'LANG', 'LC_ALL', 'PLAYWRIGHT_BROWSERS_PATH', 'ELECTRON_RUN_AS_NODE']) {
    if (process.env[key]) env[key] = process.env[key]
  }
  return { ...env, ...(process.versions.electron && { ELECTRON_RUN_AS_NODE: '1' }), PATH: [mediaDirectory, process.env.PATH || process.env.Path].filter(Boolean).join(delimiter) }
}
