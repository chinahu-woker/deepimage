const VIDEO_HOSTS = new Set(['www.douyin.com', 'douyin.com', 'm.douyin.com', 'jingxuan.douyin.com', 'www.iesdouyin.com', 'iesdouyin.com'])

export function douyinVideoUrl(raw) {
  try {
    const source = new URL(raw)
    if (source.protocol !== 'https:' || !VIDEO_HOSTS.has(source.hostname) || source.username || source.password || source.port) return null
    const modal = /^\/(?:jingxuan\/?|discover\/?)?$/.test(source.pathname) ? source.searchParams.get('modal_id') : null
    const direct = /^\/(?:m\/|share\/)?video\/(\d+)\/?$/.exec(source.pathname)?.[1]
    const id = modal || direct
    if (!/^\d{15,20}$/.test(id || '')) return null
    const url = `https://www.douyin.com/video/${id}`
    return { id, url, page: modal ? `https://www.douyin.com/jingxuan?modal_id=${id}` : url }
  } catch { return null }
}

export function isDouyinShortLink(raw) {
  try {
    const url = new URL(raw)
    return url.origin === 'https://v.douyin.com' && !url.username && !url.password && /^\/[A-Za-z0-9_-]{2,64}\/?$/.test(url.pathname)
  } catch { return false }
}
