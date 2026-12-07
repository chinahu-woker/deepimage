// Import reviewed text only; upstream scripts and agent configuration are never executed or bundled.
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import { parse } from 'yaml'

const commit = '301e6e72199f28b8ea82cd48ff06ab9ae49d0ee5'
const repository = 'https://github.com/kangarooking/director-skills'
const labels = {
  'seedance-motion-studio': '品牌、产品与解说视频导演',
  'travel-skill': '文旅电影导演',
  'travel-photo-to-video': '旅拍照片动态分镜',
  'cinematic-asset-prompts': '电影视觉资产设定',
  'action-fight-prompt': '动作场面与物理因果',
  'emotion-performance-director': '自然情绪与微表演',
  'miora-video-studio': '异步视频任务可靠性参考',
}
const root = resolve(process.argv[2] || '')
if (!process.argv[2]) throw new Error('Usage: node scripts/import-director-skills.mjs <reviewed checkout>')
const output = new URL('../media-desk/creative-reference/director-skills/', import.meta.url)
const license = await readFile(join(root, 'LICENSE'), 'utf8')
if (!license.includes('MIT License')) throw new Error('Expected upstream MIT license')
const hash = text => createHash('sha256').update(text).digest('hex')
const skills = []
for (const [id, label] of Object.entries(labels)) {
  const files = {}
  async function collect(directory, prefix) {
    for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
      if (entry.isSymbolicLink()) throw new Error('Upstream symlinks are not accepted')
      const name = prefix + entry.name
      if (entry.isDirectory()) await collect(join(directory, entry.name), name + '/')
      else if (/\.(?:md|csv|ya?ml|json|txt)$/i.test(name)) {
        const content = await readFile(join(directory, entry.name), 'utf8')
        if (Buffer.byteLength(content) > 256 * 1024) throw new Error('Oversized upstream document: ' + name)
        files[name] = { content, sha256: hash(content) }
      }
    }
  }
  const source = await readFile(join(root, id, 'SKILL.md'), 'utf8')
  const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source)
  if (!front) throw new Error('Missing frontmatter: ' + id)
  const meta = parse(front[1]); if (meta.name !== id || !meta.description) throw new Error('Invalid skill: ' + id)
  files['SKILL.md'] = { content: source, sha256: hash(source) }
  for (const directory of ['references', 'modules', 'templates', 'assets/templates']) {
    try { await collect(join(root, id, directory), directory + '/') } catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  skills.push({ id, label, description: meta.description, kind: 'video', sourcePath: id + '/SKILL.md', files,
    ...(id === 'miora-video-studio' && { execution: 'reference-only' }) })
}
await mkdir(output, { recursive: true })
await writeFile(new URL('LICENSE', output), license)
await writeFile(new URL('methods.json', output), JSON.stringify({ repository, commit, license: 'MIT', skills }, null, 2) + '\n')
console.log('Imported ' + skills.length + ' skills as inert, version-pinned text; no upstream executables.')
