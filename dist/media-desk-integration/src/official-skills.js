import { Service } from '@deepseek-ai/cordis'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { mkdir, mkdtemp, readFile, readdir, lstat, rename, rm, writeFile } from 'node:fs/promises'
import yauzl from 'yauzl'
import { parseDocument } from 'yaml'
import { WEBSITE_ORIGIN as origin } from './endpoints.js'

const maxArchive = 20 * 1024 * 1024
const maxUnpacked = 50 * 1024 * 1024
const markerName = '.deepoperation-skill.json'
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export function officialCoverUrl(cover) {
  if (!cover || typeof cover !== 'object' || typeof cover.mimeType !== 'string' || !cover.mimeType.startsWith('image/')) return undefined
  const raw = cover.sizes?.medium?.url || cover.sizes?.small?.url || cover.url
  if (typeof raw !== 'string') return undefined
  try {
    const url = new URL(raw, origin)
    return url.origin === origin && !url.username && !url.password && !url.hash ? url.href : undefined
  } catch { return undefined }
}
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export const skillsCodec = { mode: 'strict', typeSymbol: 'deepimage#skills-request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['action', 'slug'].includes(key)) || !['list', 'install'].includes(value.action) || (value.action === 'install' ? typeof value.slug !== 'string' || value.slug.length > 64 || !slugPattern.test(value.slug) : value.slug !== undefined)) throw new Error('无效的技能请求。')
  return value
} }) }
export const skillsDescriptor = { id: 'deepimage/skills-request', service: 'deepImageSkills', namespace: 'deepImageSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: skillsCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#skills-response', create: () => ({ parse: value => value }) } }

async function limitedBody(response, limit) {
  const size = Number(response.headers.get('content-length'))
  if (Number.isFinite(size) && size > limit) throw new Error('技能数据超过大小限制。')
  if (!response.body) throw new Error('技能服务返回空内容。')
  const chunks = []; let length = 0
  for await (const chunk of response.body) {
    length += chunk.length
    if (length > limit) throw new Error('技能数据超过大小限制。')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
async function fetchSite(path, limit) {
  const url = new URL(path, origin)
  if (url.origin !== origin || url.username || url.password || url.hash) throw new Error('技能下载地址不受信任。')
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000), headers: { Accept: 'application/json, application/zip, application/octet-stream' } })
  if (!res.ok) throw new Error(`技能服务请求失败（HTTP ${res.status}）。`)
  return limitedBody(res, limit)
}
function validateEntryName(name) {
  if (!name || name.length > 240 || name.includes('\\') || name.includes('\0') || name.startsWith('/') || /^[a-z]:/i.test(name)) throw new Error('技能包包含无效路径。')
  const parts = name.replace(/\/$/, '').split('/')
  if (parts.some(part => !part || part === '.' || part === '..' || /[\x00-\x1f<>:"|?*]/.test(part) || /[. ]$/.test(part) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) throw new Error('技能包包含无效路径。')
  return parts
}
export async function unpackSkill(bytes, slug) {
  if (!Buffer.isBuffer(bytes) || bytes.length > maxArchive || !slugPattern.test(slug)) throw new Error('技能包无效。')
  const zip = await new Promise((ok, fail) => yauzl.fromBuffer(bytes, { lazyEntries: true, autoClose: false, validateEntrySizes: true, strictFileNames: true }, (error, value) => error ? fail(error) : ok(value)))
  const entries = []; let total = 0
  try {
    while (true) {
      const entry = await new Promise((ok, fail) => {
        const onError = error => { zip.off('end', onEnd); zip.off('entry', onEntry); fail(error) }
        const onEnd = () => { zip.off('error', onError); zip.off('entry', onEntry); ok(null) }
        const onEntry = value => { zip.off('error', onError); zip.off('end', onEnd); ok(value) }
        zip.once('error', onError); zip.once('end', onEnd); zip.once('entry', onEntry); zip.readEntry()
      })
      if (!entry) break
      if (++total > 500) throw new Error('技能包文件过多。')
      const parts = validateEntryName(entry.fileName)
      const mode = entry.externalFileAttributes >>> 16
      const type = mode & 0o170000
      if (type && type !== 0o100000 && type !== 0o040000) throw new Error('技能包不能包含链接或特殊文件。')
      if (entry.generalPurposeBitFlag & 1) throw new Error('不支持加密技能包。')
      if (entry.fileName.endsWith('/')) continue
      if (entry.uncompressedSize > 10 * 1024 * 1024) throw new Error('技能包文件过多或单个文件过大。')
      entries.push({ entry, parts })
    }
    const roots = entries.filter(item => item.parts.at(-1) === 'SKILL.md' && item.parts.length <= 2)
    if (roots.length !== 1) throw new Error('技能包必须包含一个根目录下的 SKILL.md。')
    const prefix = roots[0].parts.length === 2 ? roots[0].parts[0] : null
    const files = new Map(), names = new Set(); let unpacked = 0
    for (const { entry, parts } of entries) {
      if (prefix && (parts[0] !== prefix || parts.length < 2)) throw new Error('技能包只能包含一个技能目录。')
      const relative = (prefix ? parts.slice(1) : parts).join('/')
      const normalized = relative.toLowerCase()
      if (normalized === markerName.toLowerCase() || names.has(normalized)) throw new Error('技能包包含重复或保留文件。')
      names.add(normalized)
      unpacked += entry.uncompressedSize
      if (unpacked > maxUnpacked) throw new Error('解压后的技能包超过大小限制。')
      const stream = await new Promise((ok, fail) => zip.openReadStream(entry, (error, value) => error ? fail(error) : ok(value)))
      const chunks = []; let size = 0
      for await (const chunk of stream) { size += chunk.length; if (size > entry.uncompressedSize || size > maxUnpacked) throw new Error('技能包解压大小无效。'); chunks.push(chunk) }
      if (size !== entry.uncompressedSize) throw new Error('技能包文件不完整。')
      files.set(relative, Buffer.concat(chunks))
    }
    const skill = files.get('SKILL.md')?.toString('utf8')
    const match = skill?.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!match) throw new Error('SKILL.md 缺少 YAML 头部。')
    const front = parseDocument(match[1], { uniqueKeys: true, maxAliasCount: 0 })
    if (front.errors.length) throw new Error('SKILL.md 的 YAML 头部无效。')
    const meta = front.toJS({ maxAliasCount: 0 })
    if (!meta || meta.name !== slug || typeof meta.description !== 'string' || !meta.description.trim()) throw new Error('SKILL.md 的 name 必须与商店标识一致，并填写 description。')
    return files
  } finally { zip.close() }
}
async function treeHashes(root, relative = '') {
  const result = {}
  for (const item of await readdir(join(root, relative), { withFileTypes: true })) {
    const name = relative ? `${relative}/${item.name}` : item.name
    if (name === markerName) continue
    const stat = await lstat(join(root, name))
    if (stat.isSymbolicLink()) throw new Error('本地技能包含链接，无法自动覆盖。')
    if (stat.isDirectory()) Object.assign(result, await treeHashes(root, name))
    else if (stat.isFile()) result[name] = digest(await readFile(join(root, name)))
    else throw new Error('本地技能包含特殊文件，无法自动覆盖。')
  }
  return result
}
function equalHashes(a, b) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return false
  const keys = Object.keys(a).sort(); const other = Object.keys(b).sort()
  return keys.length === other.length && keys.every((key, index) => key === other[index] && a[key] === b[key])
}
export async function installSkill({ home, slug, version, sha256, bytes, coverUrl }) {
  if (!slugPattern.test(slug) || !/^[a-f0-9]{64}$/.test(sha256) || digest(bytes) !== sha256) throw new Error('技能包校验失败。')
  const files = await unpackSkill(bytes, slug)
  const root = join(home, 'skills'), target = join(root, slug)
  await mkdir(root, { recursive: true, mode: 0o700 })
  let stat
  try { stat = await lstat(target) } catch (error) { if (error.code !== 'ENOENT') throw error }
  const existing = Boolean(stat)
  if (stat) {
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('同名本地技能已存在，无法自动覆盖。')
    let marker
    try { marker = JSON.parse(await readFile(join(target, markerName), 'utf8')) } catch { throw new Error('同名本地技能不是由商店安装的，无法自动覆盖。') }
    if (marker.slug !== slug || !equalHashes(marker.files, await treeHashes(target))) throw new Error('本地技能已被修改，无法自动覆盖。')
  }
  const staging = await mkdtemp(join(home, '.deepoperation-skill-'))
  let backup
  try {
    const hashes = {}
    for (const [name, content] of files) {
      const file = resolve(staging, name)
      if (!file.startsWith(staging + sep)) throw new Error('技能包包含无效路径。')
      await mkdir(resolve(file, '..'), { recursive: true, mode: 0o700 })
      await writeFile(file, content, { flag: 'wx', mode: 0o600 })
      hashes[name] = digest(content)
    }
    await writeFile(join(staging, markerName), JSON.stringify({ slug, version, sha256, files: hashes, ...(coverUrl ? { coverUrl } : {}) }), { flag: 'wx', mode: 0o600 })
    if (existing) { backup = `${staging}-previous`; await rename(target, backup) }
    try { await rename(staging, target) } catch (error) { if (backup) await rename(backup, target); throw error }
    if (backup) await rm(backup, { recursive: true, force: true })
    return { slug, version, path: target }
  } finally { await rm(staging, { recursive: true, force: true }) }
}
export class DeepImageSkills extends Service {
  constructor(ctx) { super(ctx, 'deepImageSkills'); this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name }); this.installing = false }
  async catalog() {
    const docs = []
    for (let page = 1; page <= 100; page++) {
      const data = JSON.parse((await fetchSite(`/api/skills?where[published][equals]=true&limit=100&depth=1&page=${page}`, 1024 * 1024)).toString('utf8'))
      if (!Array.isArray(data.docs)) throw new Error('技能目录无效。')
      docs.push(...data.docs)
      if (!data.hasNextPage) break
      if (page === 100) throw new Error('技能目录过大，请联系管理员。')
    }
    return docs.filter(item => item.published === true && typeof item.slug === 'string' && item.slug.length <= 64 && slugPattern.test(item.slug) && typeof item.title === 'string' && typeof item.version === 'string' && typeof item.sha256 === 'string' && /^[a-f0-9]{64}$/.test(item.sha256) && typeof item.url === 'string')
  }
  async request(input) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('技能安装仅对本机用户开放。')
    skillsCodec.create().parse(input)
    const items = await this.catalog()
    const home = process.env.DSH_HOME || join(homedir(), '.dsh')
    if (input.action === 'list') return Promise.all(items.map(async item => {
      let installed = null
      try { const marker = JSON.parse(await readFile(join(home, 'skills', item.slug, markerName), 'utf8')); if (marker.slug === item.slug) installed = marker } catch {}
      return { slug: item.slug, title: item.title, version: item.version, summary: item.summary, coverUrl: officialCoverUrl(item.cover), installedVersion: installed?.version || null, updateAvailable: Boolean(installed && installed.sha256 !== item.sha256) }
    }))
    if (this.installing) throw new Error('正在安装其他技能，请稍后再试。')
    this.installing = true
    try {
      const item = items.find(value => value.slug === input.slug)
      if (!item) throw new Error('技能不存在或已下架。')
      const url = new URL(item.url, origin)
      if (url.origin !== origin || !url.pathname.startsWith('/api/skills/file/') || url.search || url.hash) throw new Error('技能下载地址无效。')
      const bytes = await fetchSite(url.href, maxArchive)
      return await installSkill({ home, slug: item.slug, version: item.version, sha256: item.sha256, bytes, coverUrl: officialCoverUrl(item.cover) })
    } finally { this.installing = false }
  }
}
