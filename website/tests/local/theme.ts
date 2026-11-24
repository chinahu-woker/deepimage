import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const root = await mkdtemp(path.join(tmpdir(), 'deepoperation-theme-test-'))
process.env.DATABASE_URL = `file:${path.join(root, 'test.db')}`
process.env.PACKAGE_STORAGE_DIR = path.join(root, 'packages')
process.env.PAYLOAD_SECRET = randomBytes(32).toString('hex')
process.env.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3000'
const { getPayload } = await import('payload')
const { default: config } = await import('../../src/payload.config')
const payload = await getPayload({ config })
try {
  const initial = await payload.findGlobal({ slug: 'site-appearance', overrideAccess: false })
  assert.equal(initial.homeTheme, 'warm-studio')
  await assert.rejects(payload.updateGlobal({ slug: 'site-appearance', data: { homeTheme: 'cosmos' }, overrideAccess: false }))
  const admin = await payload.create({ collection: 'users', data: { email: 'test@example.test', password: randomBytes(24).toString('hex') } })
  const user = { ...admin, collection: 'users' as const }
  await payload.updateGlobal({ slug: 'site-appearance', data: { homeTheme: 'cosmos' }, user, overrideAccess: false })
  assert.equal((await payload.findGlobal({ slug: 'site-appearance', overrideAccess: false })).homeTheme, 'cosmos')
  await payload.updateGlobal({ slug: 'site-appearance', data: { homeTheme: 'warm-studio' }, user, overrideAccess: false })
  assert.equal((await payload.findGlobal({ slug: 'site-appearance', overrideAccess: false })).homeTheme, 'warm-studio')
  console.log('Theme default, administrator switching, persistence, and anonymous write protection verified.')
} finally {
  await payload.destroy()
  await rm(root, { recursive: true, force: true })
}
