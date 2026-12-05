import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { readFile, readdir, stat } from 'node:fs/promises'
import { officialCoverUrl } from './official-skills.js'

const maxFile = 1024 * 1024
const safeSlug = slug => typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]{0,127}$/i.test(slug)
const skillName = name => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)
const skillsRoot = () => join(resolve(process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')), 'skills')

export function creativeVideoPreview(src) {
  if (typeof src !== 'string' || !/^\/?media-desk\/files\/[\w-][\w.-]{0,240}\.(?:mp4|webm|mov|m4v)$/i.test(src)) return undefined
  return {kind:'video',src:'/'+src.replace(/^\//,'')}
}

export function creativeSkillMetadata(content) {
  const block = /^```deepoperation-video\r?\n(\{[^\n]+\})\r?\n```(?:\r?\n|$)/m.exec(content || '')
  if (!block || block.index > 800) return null
  try {
    const { label, defaults } = JSON.parse(block[1])
    if (typeof label !== 'string' || !label.trim() || label.length > 80) return null
    return { label, defaults, body:content.slice(0,block.index) + content.slice(block.index + block[0].length) }
  } catch { return null }
}
export function skillHubCoverUrl(raw) {
  if (typeof raw !== 'string' || raw.length > 2048) return undefined
  try {
    const url = new URL(raw)
    const host = url.hostname.toLowerCase()
    const trusted = host === 'api.skillhub.cn' || host.endsWith('.skillhub.cn') || host.endsWith('.myqcloud.com') || host.endsWith('.qpic.cn') || host === 'avatars.githubusercontent.com'
    return url.protocol === 'https:' && trusted && !url.username && !url.password && !url.port && !url.hash ? url.href : undefined
  } catch { return undefined }
}

function readHeader(content) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content)
  const field = key => {
    const lines = (match?.[1] || '').split(/\r?\n/)
    const index = lines.findIndex(line => line.startsWith(key + ':'))
    if (index < 0) return ''
    const raw = lines[index].slice(key.length + 1).trim()
    if (/^[>|][+-]?$/.test(raw)) {
      const body = []
      for (const line of lines.slice(index + 1)) {
        if (line.trim() && !/^\s/.test(line)) break
        body.push(line.trim())
      }
      return body.join(raw[0] === '>' ? ' ' : '\n').trim()
    }
    return raw.replace(/^(['"])(.*)\1$/, '$2')
  }
  const name = field('name'), description = field('description')
  if (!skillName(name) || name.length > 128 || !description) throw new Error('技能元数据不符合 Harness 格式（需要 name 和 description）。')
  if (/^(false|no|off|0)$/i.test(field('user-invocable'))) throw new Error('该技能未开放用户调用。')
  return { name, description, content: content.slice(match[0].length) }
}

export async function installedSkills(root = skillsRoot()) {
  let dirs
  try { dirs = await readdir(root, { withFileTypes: true }) } catch (error) { if (error.code === 'ENOENT') return []; throw error }
  const items = []
  for (const dir of dirs) {
    const folder = dir.isDirectory() && safeSlug(dir.name)
    const flat = dir.isFile() && /^[a-z0-9][a-z0-9_-]{0,127}\.md$/i.test(dir.name)
    if (!folder && !flat) continue
    try {
      const base = join(root, dir.name), path = folder ? join(base, 'SKILL.md') : base
      if ((await stat(path)).size > maxFile) continue
      const file = await readFile(path, 'utf8')
      const header = readHeader(file)
      const authored = /^creative-[a-f\d]{32}$/.test(header.name) && creativeSkillMetadata(header.content)
      let meta
      if (folder) { try { meta = JSON.parse(await readFile(join(base, '.deepoperation-meta.json'), 'utf8')) } catch {} }
      const isSkillhub = meta?.slug === dir.name && meta?.name === header.name
      let official
      if (folder && !isSkillhub) { try { official = JSON.parse(await readFile(join(base, '.deepoperation-skill.json'), 'utf8')) } catch {} }
      const isOfficial = official?.slug === dir.name && official?.slug === header.name
      const coverUrl = isSkillhub ? skillHubCoverUrl(meta.coverUrl) : isOfficial ? officialCoverUrl({ mimeType: 'image/unknown', url: official.coverUrl }) : undefined
      const preview = authored && folder
        ? await readFile(join(base,'.deepoperation-preview.json'),'utf8').then(value => creativeVideoPreview(JSON.parse(value).src)).catch(() => undefined)
        : undefined
      items.push({ ...(preview && {preview}), name: header.name, description: header.description, content: header.content, source: isSkillhub ? 'skillhub' : isOfficial ? 'official' : 'user-dsh', ...(isSkillhub || isOfficial ? { version: String((isSkillhub ? meta : official).version || '') } : {}), ...(coverUrl ? { coverUrl } : {}), ...(authored && {label:authored.label}) })
    } catch { /* A deleted or damaged installation is not advertised. */ }
  }
  return items
}
