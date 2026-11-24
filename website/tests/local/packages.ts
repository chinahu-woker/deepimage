import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const root = await mkdtemp(path.join(tmpdir(), 'deepoperation-website-test-'))
process.env.DATABASE_URL = `file:${path.join(root, 'test.db')}`
process.env.PACKAGE_STORAGE_DIR = path.join(root, 'packages')
process.env.PAYLOAD_SECRET = randomBytes(32).toString('hex')
process.env.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3000'
const { getPayload } = await import('payload')
const { default: config } = await import('../../src/payload.config')
const payload = await getPayload({ config })
try {
  // A valid empty ZIP is sufficient to exercise upload, checksum and download visibility.
  const bytes = Buffer.alloc(22)
  bytes.writeUInt32LE(0x06054b50)
  const base = { title: 'Test installer', version: '1.0.0', kind: 'installer' as const, edition: 'both' as const, platform: 'macos' as const }
  const draft = await payload.create({ collection: 'packages', data: { ...base, published: false }, file: { data: bytes, mimetype: 'application/zip', name: 'draft.zip', size: bytes.length } })
  const published = await payload.create({ collection: 'packages', data: { ...base, title: 'Published installer', published: true }, file: { data: bytes, mimetype: 'application/zip', name: 'published.zip', size: bytes.length } })
  assert.equal(published.sha256, createHash('sha256').update(bytes).digest('hex'), 'checksum must match uploaded bytes')
  const publicResults = await payload.find({ collection: 'packages', overrideAccess: false })
  assert.deepEqual(publicResults.docs.map(doc => doc.id), [published.id], 'anonymous users only see published packages')
  await assert.rejects(payload.findByID({ collection: 'packages', id: draft.id, overrideAccess: false }))
  await assert.rejects(payload.create({ collection: 'packages', data: { ...base, published: true }, overrideAccess: false, file: { data: bytes, mimetype: 'application/zip', name: 'anonymous.zip', size: bytes.length } }))
  console.log('Package upload, SHA-256, publication visibility, and anonymous write protection verified.')
} finally {
  await payload.destroy()
  await rm(root, { recursive: true, force: true })
}
