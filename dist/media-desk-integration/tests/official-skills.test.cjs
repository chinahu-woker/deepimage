const test = require('node:test')
const assert = require('node:assert/strict')
const { mkdtemp, readFile, writeFile, mkdir, rm } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { createHash } = require('node:crypto')
const { execFileSync } = require('node:child_process')

const skill = name => `---\nname: ${name}\ndescription: A useful skill\n---\nDo the work.\n`
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
async function archive(dir, entries) {
  const path = join(dir, `archive-${Math.random()}.zip`)
  execFileSync('python3', ['-c', 'import json,sys,zipfile\np, entries = sys.argv[1:]\nwith zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED) as z:\n for entry in json.loads(entries):\n  info=zipfile.ZipInfo(entry[0]); info.create_system=3; info.external_attr=(0o120777 if len(entry)>2 and entry[2] else 0o100644)<<16; z.writestr(info,entry[1])', path, JSON.stringify(entries)])
  return readFile(path)
}

test('installs a bundled skill and updates it without overwriting local edits', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepop-skills-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const { installSkill } = await import('../src/official-skills.js')
  const first = await archive(dir, [['example/SKILL.md', skill('example')], ['example/references/a.txt', 'version one']])
  await installSkill({ home: dir, slug: 'example', version: '1', sha256: hash(first), bytes: first })
  assert.equal(await readFile(join(dir, 'skills/example/references/a.txt'), 'utf8'), 'version one')
  const second = await archive(dir, [['SKILL.md', skill('example')], ['references/a.txt', 'version two']])
  await installSkill({ home: dir, slug: 'example', version: '2', sha256: hash(second), bytes: second })
  assert.equal(await readFile(join(dir, 'skills/example/references/a.txt'), 'utf8'), 'version two')
  await writeFile(join(dir, 'skills/example/references/a.txt'), 'local change')
  await assert.rejects(installSkill({ home: dir, slug: 'example', version: '1', sha256: hash(first), bytes: first }), /本地技能已被修改/)
  assert.equal(await readFile(join(dir, 'skills/example/references/a.txt'), 'utf8'), 'local change')
})

test('rejects unsafe archives and existing unrelated local skills', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepop-skills-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const { installSkill, unpackSkill } = await import('../src/official-skills.js')
  for (const entries of [
    [['SKILL.md', skill('example')], ['../escape', 'bad']],
    [['SKILL.md', skill('example')], ['link', '/etc/passwd', true]],
    [['SKILL.md', skill('wrong-name')]],
    [['SKILL.md', skill('example')], ['CON', 'bad']],
    [['SKILL.md', skill('example')], ['A.txt', 'one'], ['a.txt', 'two']],
  ]) await assert.rejects(unpackSkill(await archive(dir, entries), 'example'))
  const good = await archive(dir, [['SKILL.md', skill('example')]])
  await assert.rejects(installSkill({ home: dir, slug: 'example', version: '1', sha256: '0'.repeat(64), bytes: good }), /校验失败/)
  await mkdir(join(dir, 'skills/example'), { recursive: true })
  await writeFile(join(dir, 'skills/example/SKILL.md'), 'my local skill')
  await assert.rejects(installSkill({ home: dir, slug: 'example', version: '1', sha256: hash(good), bytes: good }), /同名本地技能/)
  assert.equal(await readFile(join(dir, 'skills/example/SKILL.md'), 'utf8'), 'my local skill')
})

test('官网目录与安装使用同一来源，能读取已安装状态', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepop-site-skill-'))
  const previousHome = process.env.DSH_HOME, previousFetch = global.fetch
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    global.fetch = previousFetch
    await rm(dir, { recursive: true, force: true })
  })
  const { DeepImageSkills } = await import('../src/official-skills.js')
  const zip = await archive(dir, [['SKILL.md', skill('example')], ['references/a.txt', 'reference']])
  const item = { published: true, slug: 'example', title: '示例', version: '1.0.0', summary: '示例技能', sha256: hash(zip), url: '/api/skills/file/example.zip', cover: { mimeType: 'image/jpeg', url: '/api/media/file/cover.jpg' } }
  global.fetch = async url => new URL(url).pathname === '/api/skills' ? Response.json({ docs: [item], hasNextPage: false }) : new Response(zip)
  process.env.DSH_HOME = dir
  const service = { ctx: { invocation: { peer: { principal: { kind: 'owner' } } } }, installing: false }
  service.catalog = DeepImageSkills.prototype.catalog
  const request = input => DeepImageSkills.prototype.request.call(service, input)
  assert.equal((await request({ action: 'list' }))[0].coverUrl, 'https://deepoperation.aikna.cn/api/media/file/cover.jpg')
  assert.equal((await request({ action: 'list' }))[0].installedVersion, null)
  await request({ action: 'install', slug: 'example' })
  assert.equal((await request({ action: 'list' }))[0].installedVersion, '1.0.0')
  assert.equal(await readFile(join(dir, 'skills/example/references/a.txt'), 'utf8'), 'reference')
  const { installedSkills } = await import('../src/skill-download.js')
  assert.equal((await installedSkills(join(dir, 'skills')))[0].source, 'official')
  assert.equal((await installedSkills(join(dir, 'skills')))[0].coverUrl, 'https://deepoperation.aikna.cn/api/media/file/cover.jpg')
  const { officialCoverUrl } = await import('../src/official-skills.js')
  assert.equal(officialCoverUrl({ mimeType: 'image/png', url: 'https://example.com/cover.png' }), undefined)
  assert.equal(officialCoverUrl({ mimeType: 'video/mp4', url: '/media/clip.mp4' }), undefined)
})

test('技能目录跨页读取并且始终排除隐藏技能', async t => {
  const previousFetch = global.fetch
  t.after(() => { global.fetch = previousFetch })
  const { DeepImageSkills } = await import('../src/official-skills.js')
  const item = { published: true, slug: 'example', title: '公开', version: '1', sha256: 'a'.repeat(64), url: '/api/skills/file/example.zip' }
  let pages = []
  global.fetch = async url => {
    const page = Number(new URL(url).searchParams.get('page')); pages.push(page)
    return Response.json(page === 1 ? { docs: [item, { ...item, slug: 'hidden', published: false }], hasNextPage: true } : { docs: [{ ...item, slug: 'next' }], hasNextPage: false })
  }
  assert.deepEqual((await DeepImageSkills.prototype.catalog()).map(x => x.slug), ['example', 'next'])
  assert.deepEqual(pages, [1, 2])
})
