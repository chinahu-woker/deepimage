import yauzl from 'yauzl'
import { parseDocument } from 'yaml'
const maxArchive = 20 * 1024 * 1024
const maxUnpacked = 50 * 1024 * 1024
const markerName = '.deepoperation-skill.json'
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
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
