import type { Payload, PayloadRequest } from 'payload'

export type PackageDownloadSettings = {
  source?: 'server' | 'cdn' | 'oss' | null
  cdnBaseURL?: string | null
  ossBaseURL?: string | null
}

/** A public directory URL, never a signed URL or a URL containing credentials. */
export function normalizeDownloadBase(value: string): string {
  const url = new URL(value.trim())
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.search || url.hash) {
    throw new Error('下载目录必须使用 HTTPS，且不能包含账号、密码、查询参数或锚点。')
  }
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/`
  return url.href
}

export function packageDownloadURL(filename: string, settings: PackageDownloadSettings): string {
  const name = encodeURIComponent(filename)
  const source = settings.source ?? 'server'
  if (source === 'server') return `/api/packages/file/${name}`
  const base = source === 'cdn' ? settings.cdnBaseURL : settings.ossBaseURL
  if (!base?.trim()) throw new Error('当前下载方式尚未配置下载目录。')
  const directory = normalizeDownloadBase(base)
  const offline = /^deepOperation-installer-(?:macOS|Windows)-(\d+\.\d+\.\d+)-offline\.zip$/.exec(filename)
  if (source === 'cdn' && offline) {
    return new URL(`/deepoperation-releases/${offline[1]}/${name}`, directory).href
  }
  return `${directory}${name}`
}

export async function getPackageDownloadSettings(payload: Payload, req?: PayloadRequest) {
  // Public download handlers need only these non-secret URL settings. The global
  // itself stays administrator-only, including inactive provider addresses.
  return payload.findGlobal({ slug: 'download-settings', depth: 0, overrideAccess: true, req })
}
