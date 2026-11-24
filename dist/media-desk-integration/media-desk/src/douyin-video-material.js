import { homedir } from 'node:os'
import { join } from 'node:path'
import { findBrowser } from '../../xiaohongshu-plugin/src/account-browser.js'
import { chromium } from 'playwright-core'
import { assertPublicUrl } from './harvest.js'
import { douyinVideoUrl } from './douyin-video-url.js'

export { douyinVideoUrl } from './douyin-video-url.js'

const RESOURCE_DOMAINS = ['douyin.com', 'iesdouyin.com', 'douyinstatic.com', 'byteimg.com', 'bytedance.com', 'bytegoofy.com', 'zijieapi.com']
const STATIC_HOSTS = new Set([
  'lf3-short.ibytedapm.com', 'lf-static.applogcdn.com', 'lf-c-flwb.bytetos.com', 'lf-cdn-tos.bytescm.com',
  'lf-headquarters-speed.yhgfb-cn-static.com', 'lf-ucenter-web.yhgfb-cn-static.com', 'lf3-static.bytednsdoc.com', 'lf-developer-cdn.open-douyin.com',
])
const matchesDomain = (host, domain) => host === domain || host.endsWith('.' + domain)

function isEmbed(url, videoId) {
  return url.origin === 'https://open.douyin.com' && url.pathname === '/player/video' && url.searchParams.get('vid') === videoId
}

export function isDouyinPlaybackUrl(raw) {
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && matchesDomain(url.hostname, 'douyinvod.com')
  } catch { return false }
}

function publicBrowserRequest(request, videoId, playback) {
  const url = new URL(request.url())
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return false
  if (request.method() === 'POST') {
    return playback && url.origin === 'https://open.douyin.com' && url.pathname === '/api/douyin/v1/open/auth/embed_video/'
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) return false
  if (request.isNavigationRequest()) return playback ? isEmbed(url, videoId) : douyinVideoUrl(url)?.id === videoId
  if (playback && isDouyinPlaybackUrl(url)) return true
  if (['image', 'font', 'media'].includes(request.resourceType())) return false
  return STATIC_HOSTS.has(url.hostname) || RESOURCE_DOMAINS.some(domain => matchesDomain(url.hostname, domain))
}

async function withPublicPage(videoId, url, { signal, playback = false }, read) {
  signal?.throwIfAborted()
  await assertPublicUrl(url)
  const profile = join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'profiles', 'desktop')
  const executablePath = await findBrowser(profile)
  const browser = await chromium.launch({ executablePath, headless: true, chromiumSandbox: true, timeout: 10_000, args: ['--mute-audio'] }).catch(() => {
    throw Object.assign(new Error('用于读取抖音作品的 Chrome 启动失败。'), { status: 503 })
  })
  const abort = () => { void browser.close().catch(() => {}) }
  signal?.addEventListener('abort', abort, { once: true })
  try {
    signal?.throwIfAborted()
    const context = await browser.newContext({ locale: 'zh-CN', acceptDownloads: false, serviceWorkers: 'block' })
    await context.routeWebSocket('**/*', socket => socket.close())
    await context.route('**/*', async route => {
      const request = route.request()
      if (!publicBrowserRequest(request, videoId, playback)) return route.abort()
      if (!playback || (!request.isNavigationRequest() && request.method() !== 'POST')) return route.continue()
      // Do not let the player navigation or its public embed authorization follow redirects.
      const response = await route.fetch({ maxRedirects: 0, timeout: 10_000 }).catch(() => null)
      if (!response) return route.abort()
      try {
        if (!response.ok()) return await route.abort()
        await route.fulfill({ response })
      } finally { await response.dispose() }
    })
    const page = await context.newPage()
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12_000 })
    return await read(page)
  } finally {
    signal?.removeEventListener('abort', abort)
    await browser.close().catch(() => {})
  }
}

export async function readDouyinVideoMaterial(video, { signal } = {}) {
  try {
    return await withPublicPage(video.id, video.page, { signal }, async page => {
      const snapshot = await page.waitForFunction(() => {
        const title = document.title.trim()
        const caption = title.replace(/\s*[-－]\s*抖音(?:精选)?\s*$/, '').trim()
        if (caption === title || caption.length < 4 || /^(?:抖音|精选|登录|验证|访问受限|视频不存在|视频已删除|快来看看|打开抖音)/.test(caption)) return null
        const heading = Array.from(document.querySelectorAll('h1')).map(el => el.textContent.trim()).find(text => text && caption.startsWith(text))
        return { heading, caption }
      }, null, { timeout: 12_000 })
      if (douyinVideoUrl(page.url())?.id !== video.id) throw new Error('抖音没有返回指定作品。')
      const { heading, caption } = await snapshot.jsonValue()
      const description = caption.slice(0, 4_000)
      return {
        url: video.url,
        title: (heading || description.split(/[\n。！？]/)[0] || description).slice(0, 80),
        description,
        basis: 'description',
        notice: '已读取抖音作品公开简介。可用参考视频仿制分析公开播放的视频。',
      }
    })
  } catch (error) {
    signal?.throwIfAborted()
    if (error.status === 503) throw error
    throw new Error('抖音未返回可读取的作品简介。')
  }
}

export async function douyinReferenceMedia(video, signal) {
  const timeout = AbortSignal.timeout(10_000)
  const query = new URL('https://open.douyin.com/api/douyin/v1/video/get_iframe_by_video')
  query.searchParams.set('video_id', video.id)
  const response = await fetch(query, { redirect: 'error', signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
  if (!response.ok) throw Object.assign(new Error('抖音官方播放器暂时无法读取，请稍后重试。'), { status: 422 })
  const { err_no: code, data } = await response.json()
  const src = /<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i.exec(data?.iframe_code || '')?.[1]?.replaceAll('&amp;', '&')
  if (code === 28003004) {
    throw Object.assign(new Error('这条抖音作品未开放公开视频播放，无法直接分析原片。'), { status: 422 })
  }
  if (code !== 0 || !src || !URL.canParse(src) || !isEmbed(new URL(src), video.id)) {
    throw Object.assign(new Error('抖音未返回这条作品的公开播放器。'), { status: 422 })
  }
  const player = new URL(src)
  player.searchParams.set('autoplay', '0')
  try {
    return await withPublicPage(video.id, player.href, { signal, playback: true }, async page => {
      const ready = await page.waitForFunction(() => {
        const video = document.querySelector('video')
        return video?.readyState >= 1 && video.videoWidth && Number.isFinite(video.duration) && video.duration > 0 &&
          !video.mediaKeys && video.currentSrc.startsWith('https:') ? video.currentSrc : null
      }, null, { timeout: 14_000 })
      const media = await ready.jsonValue()
      if (!isEmbed(new URL(page.url()), video.id) || !isDouyinPlaybackUrl(media)) throw new Error('未获得可用的视频源。')
      return { url: media, referer: player.origin + '/', title: String(data.video_title ?? '').trim().slice(0, 80) }
    })
  } catch (error) {
    signal?.throwIfAborted()
    if (error.status === 503) throw error
    throw Object.assign(new Error('抖音官方播放器未提供可读取的公开原片。'), { status: 422 })
  }
}
