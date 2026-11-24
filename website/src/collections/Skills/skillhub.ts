import type { PayloadRequest } from 'payload'
import { unpackSkill } from './validate-archive.mjs'

const api = 'https://api.skillhub.cn'
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const maxArchive = 20 * 1024 * 1024

function skillIcon(raw: unknown) {
  if (typeof raw !== 'string' || raw.length > 2048) return undefined
  try { const url = new URL(raw); const host = url.hostname.toLowerCase(); return url.protocol === 'https:' && !url.username && !url.password && !url.port && (host === 'api.skillhub.cn' || host.endsWith('.skillhub.cn') || host.endsWith('.myqcloud.com') || host.endsWith('.qpic.cn') || host === 'avatars.githubusercontent.com') ? url.href : undefined } catch { return undefined }
}
function trusted(url: URL) {
  return url.protocol === 'https:' && !url.username && !url.password && !url.port && (url.hostname === 'api.skillhub.cn' || url.hostname.endsWith('.skillhub.cn') || url.hostname.endsWith('.myqcloud.com'))
}
async function request(url: URL, limit: number, redirects = 0): Promise<Buffer> {
  if (!trusted(url)) throw new Error('上游下载地址不受信任。')
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000), headers: { Accept: 'application/json, application/zip' } })
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location')
    await response.body?.cancel()
    if (!location || redirects >= 3) throw new Error('上游下载重定向无效。')
    return request(new URL(location, url), limit, redirects + 1)
  }
  if (!response.ok) throw new Error(`SkillHub 请求失败（HTTP ${response.status}）。`)
  if (Number(response.headers.get('content-length')) > limit || !response.body) throw new Error('上游响应过大或为空。')
  const chunks: Uint8Array[] = []; let size = 0
  const reader = response.body.getReader()
  try { while (true) { const { value, done } = await reader.read(); if (done) break; size += value.length; if (size > limit) { await reader.cancel(); throw new Error('上游响应超过大小限制。') }; chunks.push(value) } } finally { reader.releaseLock() }
  return Buffer.concat(chunks)
}
const json = async (url: URL) => JSON.parse((await request(url, 1024 * 1024)).toString('utf8'))
const errorResponse = (error: unknown) => Response.json({ error: error instanceof Error ? error.message : '同步失败。' }, { status: 400 })

export async function searchSkillHub(req: PayloadRequest) {
  if (!req.user) return Response.json({ error: '请先登录管理后台。' }, { status: 401 })
  try {
    const query = new URL(req.url || 'http://localhost/').searchParams.get('query')?.trim() || ''
    if (query.length > 100) throw new Error('搜索词过长。')
    const rawPage = new URL(req.url || 'http://localhost/').searchParams.get('page') || '1'
    const page = Number(rawPage)
    if (!Number.isInteger(page) || page < 1 || page > 10000) throw new Error('页码无效。')
    const url = new URL('/api/skills', api)
    url.search = new URLSearchParams({ keyword: query, page: String(page), pageSize: '6', sortBy: 'downloads', order: 'desc' }).toString()
    const data = await json(url)
    if (data.code !== 0 || !Array.isArray(data.data?.skills)) throw new Error('上游目录格式无效。')
    const items = data.data.skills.filter((item: any) => typeof item.slug === 'string' && item.slug.length <= 64 && slugPattern.test(item.slug) && item.version && item.ownerName).map((item: any) => ({ slug: item.slug, title: String(item.name || item.slug).slice(0, 100), summary: String(item.description_zh || item.description || '').slice(0, 8000), iconUrl: skillIcon(item.iconUrl), version: String(item.version).slice(0, 32), owner: String(item.ownerName).slice(0, 120) }))
    return Response.json({ items, page, hasNextPage: page * 6 < (Number(data.data.total) || 0) })
  } catch (error) { return errorResponse(error) }
}

export async function importSkillHub(req: PayloadRequest) {
  if (!req.user) return Response.json({ error: '请先登录管理后台。' }, { status: 401 })
  try {
    const body = await req.json?.()
    const { slug, owner, version } = body || {}
    if (typeof slug !== 'string' || slug.length > 64 || !slugPattern.test(slug) || typeof owner !== 'string' || !owner || owner.length > 120 || typeof version !== 'string' || !/^[0-9a-z][0-9a-z.+_-]{0,31}$/i.test(version)) throw new Error('技能标识、作者或版本无效。')
    const detail = await json(new URL('/api/v1/skills/' + encodeURIComponent(slug), api))
    if (detail.skill?.slug !== slug || detail.owner?.handle !== owner || detail.latestVersion?.version !== version) throw new Error('技能来源或版本已变化，请重新搜索。')
    const existing = await req.payload.find({ collection: 'skills', where: { slug: { equals: slug } }, limit: 1, overrideAccess: false, req })
    const current = existing.docs[0]
    if (current && current.skillhubSlug !== slug) throw new Error('官网已存在相同标识的其他技能，未覆盖。')
    if (current && current.skillhubOwner !== owner) throw new Error('技能作者与已同步记录不同，未覆盖。')
    const url = new URL('/api/v1/download', api)
    url.search = new URLSearchParams({ slug, version, source: 'dsh' }).toString()
    const bytes = await request(url, maxArchive)
    await unpackSkill(bytes, slug)
    const file = { data: bytes, mimetype: 'application/zip', name: `${slug}.zip`, size: bytes.length }
    const title = String(detail.skill?.displayName || slug).slice(0, 100)
    const summary = String(detail.skill?.summary_zh || detail.skill?.summary || `来自 SkillHub 的技能 ${slug}`).slice(0, 240)
    if (current) {
      await req.payload.update({ collection: 'skills', id: current.id, data: { version }, file, overrideAccess: false, req })
    } else {
      await req.payload.create({ collection: 'skills', data: { title, slug, version, summary, description: summary, published: false, skillhubSlug: slug, skillhubOwner: owner }, file, overrideAccess: false, req })
    }
    return Response.json({ ok: true, updated: !!current, message: current ? '已同步新版本，原有可见性和介绍保持不变。' : '已同步为隐藏技能，请检查后在官网后台公开。' })
  } catch (error) { return errorResponse(error) }
}
