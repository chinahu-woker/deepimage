import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { installedSkills } from '../src/skill-download.js'

test('此前从 SkillHub 下载的技能仍然可以在本地读取', async t => {
  const root = await mkdtemp(join(tmpdir(), 'deepoperation-existing-skill-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'legacy'))
  await writeFile(join(root, 'legacy/SKILL.md'), '---\nname: legacy\ndescription: A previously installed skill\n---\nInstructions')
  await writeFile(join(root, 'legacy/.deepoperation-meta.json'), JSON.stringify({ slug: 'legacy', name: 'legacy', version: '1.0', coverUrl: 'https://cdn.skillhub.cn/example.png' }))
  const result = await installedSkills(root)
  assert.equal(result[0].name, 'legacy')
  assert.equal(result[0].source, 'skillhub')
  assert.equal(result[0].content, 'Instructions')
})
