import { douyinVideoUrl, isDouyinShortLink } from './douyin-video-url.js'

export function bilibiliVideoUrl(raw) {
  let url
  try { url = new URL(raw) } catch { throw new Error('请输入有效的视频链接。') }
  if (url.protocol !== 'https:' || !['bilibili.com', 'www.bilibili.com', 'm.bilibili.com'].includes(url.hostname) || url.username || url.password || url.port) throw new Error('目前支持公开的 B 站视频链接，请提供 bilibili.com/video/ 链接。')
  const id = /^\/video\/(BV[0-9A-Za-z]{10})(?:\/|$)/.exec(url.pathname)?.[1]
  if (!id) throw new Error('B 站视频链接不完整，请提供 BV 视频地址。')
  const page = Number(url.searchParams.get('p') || 1)
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000) throw new Error('视频分 P 参数无效。')
  return { id, page, url: `https://www.bilibili.com/video/${id}/${page > 1 ? `?p=${page}` : ''}` }
}

export function isBilibiliShortLink(raw) {
  try {
    const url = new URL(raw)
    return url.origin === 'https://b23.tv' && !url.username && !url.password && /^\/[A-Za-z0-9]{2,64}\/?$/.test(url.pathname)
  } catch { return false }
}

export function isBilibiliPlaybackUrl(raw) {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.username || url.password) return false
    if (url.hostname.endsWith('.mcdn.bilivideo.cn') && url.port === '8082') return true
    if (url.hostname.endsWith('.edge.mountaintoys.cn') && url.port === '4483') return true
    return !url.port && ['bilivideo.com', 'bilivideo.cn', 'hdslb.com'].some(domain => url.hostname.endsWith('.' + domain))
  } catch { return false }
}

export function canonicalVideoMaterialUrl(raw) {
  if (!raw) return null
  if (isDouyinShortLink(raw) || isBilibiliShortLink(raw)) {
    const {origin, pathname} = new URL(raw)
    return origin + pathname
  }
  const douyin = douyinVideoUrl(raw)
  if (douyin) return douyin.url
  try { return bilibiliVideoUrl(raw).url } catch { return null }
}

export function isVideoMaterialUrl(raw) {
  return Boolean(canonicalVideoMaterialUrl(raw))
}

export function scriptSourceUrl(raw) {
  const canonical = canonicalVideoMaterialUrl(raw)
  if (canonical) return canonical
  try {
    const url = new URL(raw)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        /\.(?:mp4|webm|mov|m4v)$/i.test(url.pathname)) {
      url.hash = ''
      return url.href
    }
  } catch {}
  return null
}
