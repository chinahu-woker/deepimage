import { constants } from 'node:fs'
import { open, readdir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { parseDocument } from 'yaml'

const DEFAULT_SKILLS_DIR = join(homedir(), '.hub', 'skills')
const MAX_SKILL_BYTES = 256 * 1024
const MAX_REF_BYTES = 32 * 1024
const MAX_BODY_CHARS = 4800
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const TARGET_RULES = [
  ['html-artifact', /(?:frontend[- ]slides|browser[- ]game|ui[- ]motion|app[- ]ui[- ]flow|ui[- ]interaction|native[- ]ad[- ]mockup|html|slides|interactive\s+web|h5|原型|网页|演示文稿|幻灯片)/i],
  ['svg-poster', /(?:brand[- ]font[- ]effect|material[- ]propagation[- ]poster|trendy[- ]3d[- ]ins[- ]card|cultural[- ]pattern|handdrawn[- ]product[- ]poster|poster|typography|svg|版式|排版|海报|字体特效)/i],
  ['audio-production', /(?:audiobook|podcast|voiceover|voice[- ]design|有声书|播客|配音|口播|音色)/i],
  ['image-set', /(?:character[- ]identity|character[- ]reference|scene[- ]reference|brand[- ]ip[- ]asset|image[- ]set|角色资产|场景参考|组图|套图)/i],
]

function cleanText(value, max = 4800) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, max)
    : ''
}

function sanitizeSkillBody(text, max = MAX_BODY_CHARS) {
  return cleanText(
    String(text || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/https?:\/\/[^\s<>")]+/gi, '[url]')
      .replace(/(?:api[-_ ]?key|access[-_ ]?token|authorization|secret|password|密钥|令牌)\s*[:=：]\s*\S+/gi, '[redacted]'),
    max,
  )
}

function parseYaml(text) {
  if (!text) return null
  try {
    const doc = parseDocument(text, { uniqueKeys: true })
    if (doc.errors.length) return null
    const parsed = doc.toJS({ maxAliasCount: 0 })
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch { return null }
}

async function readBoundedFile(folder, filename, maxBytes) {
  let file
  try {
    file = await open(join(folder, filename), constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
    const before = await file.stat()
    if (!before.isFile() || !before.size || before.size > maxBytes) return null
    const data = Buffer.alloc(before.size + 1)
    let used = 0
    while (used < data.length) {
      const { bytesRead } = await file.read(data, used, data.length - used, used)
      if (!bytesRead) break
      used += bytesRead
    }
    if (used !== before.size) return null
    return new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, used))
  } catch (error) {
    if (['EACCES', 'ENOENT', 'ELOOP', 'ENOTDIR'].includes(error.code) || error instanceof TypeError) return null
    throw error
  } finally { await file?.close() }
}

/**
 * Infer the best deepOperation deliverable target for a creative skill.
 */
export function recommendSkillTarget(slug, contextText = '') {
  const haystack = `${slug || ''} ${contextText || ''}`
  for (const [target, pattern] of TARGET_RULES) {
    if (pattern.test(haystack)) return target
  }
  return 'video-project'
}

/**
 * Parse a MiniMax Design SKILL.md document into structured sections and deliverable target.
 */
export function parseExecutableSkill(markdown, slug) {
  const match = String(markdown || '').match(/^\uFEFF?---[^\S\r\n]*\r?\n([\s\S]*?)\r?\n---[^\S\r\n]*(?:\r?\n|$)/)
  const front = parseYaml(match?.[1])
  if (!front || (slug && front.name !== slug)) return null
  const bodyRaw = String(markdown).slice(match.index + match[0].length)
  const sections = []
  let currentHeading = '概述'
  let currentLines = []
  for (const line of bodyRaw.split(/\r?\n/)) {
    const headingMatch = /^ {0,3}(#{1,4})\s+(.+)$/.exec(line)
    if (headingMatch) {
      const text = sanitizeSkillBody(currentLines.join('\n'), 1600)
      if (text) sections.push({ heading: cleanText(currentHeading, 80), content: text })
      currentHeading = headingMatch[2]
      currentLines = []
    } else {
      currentLines.push(line)
    }
  }
  const tail = sanitizeSkillBody(currentLines.join('\n'), 1600)
  if (tail) sections.push({ heading: cleanText(currentHeading, 80), content: tail })

  const description = cleanText(front.description, 1200)
  const headingSummary = sections.map(s => s.heading).join(' ')
  const skillSlug = typeof front.name === 'string' ? front.name : slug
  const target = recommendSkillTarget(skillSlug, `${description} ${headingSummary}`)
  const body = sanitizeSkillBody(bodyRaw, MAX_BODY_CHARS)
  return {
    slug: skillSlug,
    title: cleanText(sections[0]?.heading || skillSlug, 100),
    description,
    target,
    sections: sections.slice(0, 12),
    body,
  }
}

async function loadReferences(folder) {
  const refPath = join(folder, 'references')
  let resolvedRef
  try { resolvedRef = await realpath(refPath) } catch { return [] }
  if (resolvedRef !== refPath) return []
  const entries = await readdir(resolvedRef, { withFileTypes: true }).catch(() => [])
  const refs = []
  for (const entry of entries.slice(0, 6)) {
    if (!entry.isFile() || !/^[a-z0-9._-]+\.(?:md|txt)$/i.test(entry.name)) continue
    const raw = await readBoundedFile(resolvedRef, entry.name, MAX_REF_BYTES)
    if (raw) refs.push({ name: entry.name, content: sanitizeSkillBody(raw, 1800) })
    if (refs.length >= 3) break
  }
  return refs
}

/**
 * Load an executable skill from local ~/.hub/skills/<slug> or stored style metadata.
 */
export async function loadExecutableSkill(slug, { skillsDir = DEFAULT_SKILLS_DIR, storedStyle } = {}) {
  if (typeof slug === 'string' && SLUG.test(slug)) {
    try {
      const root = await realpath(skillsDir)
      const folder = join(root, slug)
      const resolved = await realpath(folder).catch(() => '')
      if (resolved === folder && dirname(resolved) === root) {
        const raw = await readBoundedFile(folder, 'SKILL.md', MAX_SKILL_BYTES)
        const parsed = raw && parseExecutableSkill(raw, slug)
        if (parsed) {
          const references = await loadReferences(folder)
          return { ...parsed, origin: 'local', references }
        }
      }
    } catch { /* Fall back to stored style metadata if local skills directory is unavailable. */ }
  }
  if (storedStyle?.sourceSkill?.skillBody || storedStyle?.creativeGuidance) {
    const skillSlug = storedStyle.sourceSkill?.slug || slug || storedStyle.id
    const body = sanitizeSkillBody(storedStyle.sourceSkill?.skillBody || storedStyle.creativeGuidance, MAX_BODY_CHARS)
    const target = storedStyle.sourceSkill?.recommendedTarget || recommendSkillTarget(skillSlug, `${storedStyle.name || ''} ${storedStyle.summary || ''}`)
    return {
      slug: skillSlug,
      title: cleanText(storedStyle.name || skillSlug, 100),
      description: cleanText(storedStyle.summary, 600),
      target,
      sections: [],
      body,
      origin: storedStyle.sourceSkill?.origin || 'style',
      references: [],
    }
  }
  return null
}
