import { execFile } from 'node:child_process'
import { constants } from 'node:fs'
import { access, readdir, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import desktopRuntime from '../../src/desktop-runtime.cjs'
import accountBrowser from '../../src/cache-account-browser.cjs'
import { chromium } from 'playwright-core'

const exec = promisify(execFile)
const playwrightDir = path.dirname(createRequire(import.meta.url).resolve('playwright-core/package.json'))
const mirror = 'https://registry.npmmirror.com/-/binary/playwright'
let installation

async function executable(file) {
  if (!file) return false
  try {
    await access(file, constants.X_OK)
    return (await stat(file)).isFile()
  } catch { return false }
}

// The installer creates this marker after extraction. A second Harness process can
// see the executable earlier, while its supporting files are still being written.
async function playwrightBrowser() {
  const file = chromium.executablePath()
  const versionDir = file.match(/^(.*[/\\]chromium-\d+)[/\\]/)?.[1]
  if (versionDir && !await stat(path.join(versionDir, 'INSTALLATION_COMPLETE')).catch(() => null)) return
  return await executable(file) ? file : undefined
}

async function legacyBrowser(profileDir, platform) {
  const runtime = path.join(profileDir, 'xiaohongshu-mcp', 'runtime')
  const roots = platform === 'darwin' ? [path.join(runtime, 'Library', 'Caches')]
    : platform === 'win32' ? [runtime, path.join(runtime, 'cache')] : [path.join(runtime, 'cache')]
  for (const root of roots) {
    const base = path.join(root, 'xiaohongshu-mcp', 'browser')
    const versions = await readdir(base).catch(() => [])
    for (const version of versions.filter(v => /^\d+(\.\d+)*$/.test(v)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))) {
      const dir = path.join(base, version)
      const names = platform === 'darwin' ? ['Chromium.app/Contents/MacOS/Chromium']
        : platform === 'win32' ? ['chrome.exe', 'browser/chrome.exe', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe'] : ['chrome']
      for (const name of [...names, ...names.map(name => path.join('runtime', name))]) {
        const file = path.join(dir, name)
        if (await executable(file)) return file
      }
    }
  }
}

export async function installedBrowser(profileDir, { platform = process.platform, env = process.env, home = homedir() } = {}) {
  if (env.DEEPOPERATION_BROWSER_PATH) {
    const file = env.DEEPOPERATION_BROWSER_PATH
    if (path.isAbsolute(file) && await executable(file)) return file
    throw new Error('DEEPOPERATION_BROWSER_PATH 无效，请填写浏览器可执行文件的绝对路径。')
  }
  const cached = await legacyBrowser(profileDir, platform)
  if (cached) return cached
  const candidates = []
  if (platform === 'darwin') {
    for (const root of ['/Applications', path.join(home, 'Applications')]) {
      for (const app of ['Google Chrome', 'Microsoft Edge', 'Chromium']) candidates.push(path.join(root, app + '.app', 'Contents', 'MacOS', app))
    }
  } else if (platform === 'win32') {
    for (const root of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean)) {
      candidates.push(path.join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), path.join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    }
  } else {
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge')
  }
  for (const file of candidates) if (await executable(file)) return file
  return playwrightBrowser()
}

async function runInstaller(env) {
  try {
    await exec(process.execPath, [path.join(playwrightDir, 'cli.js'), 'install', '--no-shell', 'chromium'], {
      env, windowsHide: true, timeout: 600000, maxBuffer: 4 * 1024 * 1024,
    })
  } catch (error) {
    // Account login can use the completed browser if a later optional download failed.
    if (!await playwrightBrowser()) throw error
  }
}

export async function installAccountBrowser(env = process.env, install = runInstaller) {
  const sources = env.PLAYWRIGHT_DOWNLOAD_HOST || env.PLAYWRIGHT_CHROMIUM_DOWNLOAD_HOST
    ? [env.PLAYWRIGHT_DOWNLOAD_HOST] : [mirror, undefined]
  for (const source of sources) {
    const childEnv = { ...env, ...(process.versions.electron && { ELECTRON_RUN_AS_NODE: '1' }) }
    if (source) childEnv.PLAYWRIGHT_DOWNLOAD_HOST = source
    try {
      await install(childEnv)
    } catch (error) {
      const detail = String(error.stderr || '') + String(error.stdout || '')
      if (/ENOSPC|no space left/i.test(detail)) throw new Error('浏览器安装空间不足，请释放磁盘空间后重试。')
      if (/EACCES|EPERM|permission denied/i.test(detail)) throw new Error('无法写入浏览器安装目录，请检查目录权限后重试。')
      continue
    }
    const file = await playwrightBrowser()
    if (file) return file
    throw new Error('浏览器安装后未找到可执行文件，请检查浏览器缓存目录，或设置 DEEPOPERATION_BROWSER_PATH。')
  }
  throw new Error('浏览器下载失败。请检查网络或 HTTPS_PROXY 后重试，也可以安装 Chrome 或 Edge，或用 DEEPOPERATION_BROWSER_PATH 指定本机浏览器。')
}

export async function findBrowser(profileDir) {
  if (desktopRuntime.packaged && !process.env.DEEPOPERATION_BROWSER_PATH) return accountBrowser.prepare(profileDir)
  if (installation) return installation
  const local = await installedBrowser(profileDir)
  if (local) return local
  // Playwright locks its cache across processes. Share the in-process download across accounts as well.
  installation ??= installAccountBrowser().finally(() => { installation = undefined })
  return installation
}
