import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const root = await mkdtemp(path.join(tmpdir(), 'deepoperation-skillhub-'))
process.env.DATABASE_URL = `file:${path.join(root, 'test.db')}`
process.env.SKILL_STORAGE_DIR = path.join(root, 'skills')
process.env.PAYLOAD_SECRET = randomBytes(32).toString('hex')
process.env.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3000'
const { getPayload, createLocalReq } = await import('payload')
const { default: config } = await import('../../src/payload.config')
const { checkFileAccess } = await import('../../node_modules/payload/dist/uploads/checkFileAccess.js')
const { importSkillHub, searchSkillHub } = await import('../../src/collections/Skills/skillhub')
const payload = await getPayload({ config })
const oldFetch = globalThis.fetch
try {
  const user = await payload.create({ collection: 'users', data: { email: 'sync-test@example.test', password: 'a-valid-test-password' } })
  const req = await createLocalReq({ user }, payload)
  const anonymous = await createLocalReq({}, payload)
  assert.equal((await searchSkillHub(anonymous)).status, 401)
  assert.equal((await importSkillHub(anonymous)).status, 401)
  const sample = path.join(root, 'sample')
  await mkdir(sample)
  await writeFile(path.join(sample, 'SKILL.md'), '---\nname: example-skill\ndescription: An example\n---\nFollow the instructions.\n')
  await writeFile(path.join(sample, 'extra.txt'), 'supporting file')
  execFileSync('zip', ['-q', path.join(root, 'sample.zip'), 'SKILL.md', 'extra.txt'], { cwd: sample })
  const archive = await readFile(path.join(root, 'sample.zip'))
  globalThis.fetch = async input => {
    const url = new URL(input.toString())
    if (url.pathname === '/api/skills') return Response.json({ code: 0, data: { skills: [{ slug: 'example-skill', name: 'Example', ownerName: 'author', version: '1.0.0', description: 'Example skill' }] } })
    if (url.pathname === '/api/v1/skills/example-skill') return Response.json({ skill: { slug: 'example-skill', displayName: 'Example', summary: 'Example skill' }, owner: { handle: 'author' }, latestVersion: { version: '1.0.0' } })
    if (url.pathname === '/api/v1/download') return new Response(archive, { headers: { 'content-type': 'application/zip' } })
    throw new Error('Unexpected upstream request')
  }
  const searchReq = Object.assign(req, { url: 'http://localhost/api/skills/skillhub/search?query=example' })
  assert.equal((await (await searchSkillHub(searchReq)).json()).items[0].slug, 'example-skill')
  const syncReq = Object.assign(req, { json: async () => ({ slug: 'example-skill', owner: 'author', version: '1.0.0' }) })
  const imported = await importSkillHub(syncReq)
  assert.equal(imported.status, 200, JSON.stringify(await imported.clone().json()))
  const stored = await payload.find({ collection: 'skills', where: { slug: { equals: 'example-skill' } } })
  assert.equal(stored.docs[0].published, false)
  assert.equal(stored.docs[0].skillhubOwner, 'author')
  assert.ok(stored.docs[0].sha256)
  assert.equal((await payload.find({ collection: 'skills', overrideAccess: false })).totalDocs, 0)
  await assert.rejects(payload.findByID({ collection: 'skills', id: stored.docs[0].id, overrideAccess: false }))
  await assert.rejects(checkFileAccess({ collection: payload.collections.skills, filename: stored.docs[0].filename!, req: anonymous }))
  const sharp = (await import('sharp')).default
  const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#aabbcc' } }).png().toBuffer()
  const mediaConfig = payload.collections.media.config.upload
  if (!mediaConfig) throw new Error('Media upload config missing')
  mediaConfig.staticDir = path.join(root, 'media')
  const cover = await payload.create({ collection: 'media', data: { alt: '技能封面' }, file: { data: image, mimetype: 'image/png', name: 'cover.png', size: image.length }, overrideAccess: false, req })
  await payload.update({ collection: 'skills', id: stored.docs[0].id, data: { published: true, title: 'Custom title', cover: cover.id }, overrideAccess: false, req })
  const updated = await importSkillHub(syncReq)
  assert.equal(updated.status, 200, JSON.stringify(await updated.clone().json()))
  const published = await payload.findByID({ collection: 'skills', id: stored.docs[0].id, overrideAccess: false })
  assert.equal(published.published, true)
  assert.ok(await checkFileAccess({ collection: payload.collections.skills, filename: published.filename!, req: anonymous }))
  assert.equal(published.title, 'Custom title')
  assert.equal(typeof published.cover === 'object' ? published.cover?.id : published.cover, cover.id)
  const hiddenAgain = await payload.update({ collection: 'skills', id: published.id, data: { published: false, summary: '更新后的简介', description: '更新后的详细介绍' }, overrideAccess: false, req })
  assert.equal(hiddenAgain.summary, '更新后的简介')
  assert.equal((await payload.find({ collection: 'skills', overrideAccess: false })).totalDocs, 0)
  await assert.rejects(checkFileAccess({ collection: payload.collections.skills, filename: hiddenAgain.filename!, req: anonymous }))
  const badReq = Object.assign(req, { json: async () => ({ slug: 'example-skill', owner: 'other', version: '1.0.0' }) })
  assert.equal((await importSkillHub(badReq)).status, 400)
  await payload.delete({ collection: 'skills', id: hiddenAgain.id, overrideAccess: false, req })
  assert.equal((await payload.find({ collection: 'skills' })).totalDocs, 0)
  console.log('SkillHub import, owner/version verification, private-by-default and visibility preservation verified.')
} finally {
  globalThis.fetch = oldFetch
  await payload.destroy()
  await rm(root, { recursive: true, force: true })
}
