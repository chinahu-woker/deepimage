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
const { getPayload, createLocalReq } = await import('payload')
const { androidRelease } = await import('../../src/collections/Packages/androidRelease')
const { getPackageDownloadSettings, packageDownloadURL, normalizeDownloadBase } = await import('../../src/utilities/packageDownloads')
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
  const android = {
    title: 'Test Android App',
    version: '1.1.0',
    versionCode: 110,
    abi: 'arm64' as const,
    kind: 'android' as const,
    edition: 'both' as const,
    platform: 'android' as const,
  }
  // The upload workflow is tested with fixture bytes; it does not install the APK.
  const apk = { data: bytes, mimetype: 'application/vnd.android.package-archive', name: 'android.apk', size: bytes.length }
  await assert.rejects(payload.create({ collection: 'packages', data: { ...android, versionCode: 0 }, file: apk }), /versionCode/)
  await assert.rejects(payload.create({ collection: 'packages', data: base, file: apk }), /kind/)
  const androidDraft = await payload.create({ collection: 'packages', data: { ...android, published: false }, file: apk })
  assert.equal(androidDraft.sha256, createHash('sha256').update(bytes).digest('hex'))
  const findAndroid = () => payload.find({ collection: 'packages', where: { kind: { equals: 'android' } }, overrideAccess: false })
  assert.equal((await findAndroid()).totalDocs, 0, 'draft APKs must stay private')
  await payload.update({ collection: 'packages', id: androidDraft.id, data: { published: true } })
  const androidPublic = (await findAndroid()).docs[0]
  assert.equal(androidPublic?.versionCode, 110)
  assert.equal(androidPublic?.abi, 'arm64')
  assert.match(androidPublic?.url || '', /\/api\/packages\/file\/android\.apk$/)
  const feed = async (abi: string) => {
    const req = await createLocalReq({}, payload)
    req.routeParams = { abi }
    return androidRelease(req)
  }
  await payload.create({ collection: 'packages', data: { ...android, versionCode: 99, published: true }, file: { ...apk, name: 'older.apk' } })
  const manifest = await (await feed('arm64')).json()
  assert.equal(manifest.version, '1.1.0+110')
  assert.equal(manifest.assets.arm64.sha256, androidPublic?.sha256)
  assert.equal(manifest.assets.arm64.url, '/api/packages/file/android.apk')
  assert.equal((await feed('x64')).status, 404)

  const admin = await payload.create({ collection: 'users', data: { email: 'downloads@example.test', password: randomBytes(32).toString('hex') } })
  const adminReq = await createLocalReq({ user: admin }, payload)
  await assert.rejects(payload.findGlobal({ slug: 'download-settings', overrideAccess: false }), 'download configuration is not public')
  await assert.rejects(payload.updateGlobal({ slug: 'download-settings', data: { source: 'cdn', cdnBaseURL: 'https://cdn.example.test/' }, overrideAccess: false }), 'anonymous users cannot change the download source')
  assert.equal((await getPackageDownloadSettings(payload)).source, 'server')
  await assert.rejects(payload.updateGlobal({ slug: 'download-settings', req: adminReq, overrideAccess: false, data: { source: 'cdn', cdnBaseURL: '' } }))
  assert.equal((await getPackageDownloadSettings(payload)).source, 'server', 'a rejected save must leave the current source intact')
  await assert.rejects(payload.updateGlobal({ slug: 'download-settings', req: adminReq, overrideAccess: false, data: { source: 'cdn', cdnBaseURL: 'http://cdn.example.test/' } }))
  await payload.updateGlobal({ slug: 'download-settings', req: adminReq, overrideAccess: false, data: {
    source: 'cdn', cdnBaseURL: ' https://cdn.example.test/api/packages/file ', ossBaseURL: 'https://bucket.example.test/releases',
  } })
  const accelerated = await (await feed('arm64')).json()
  assert.equal(accelerated.assets.arm64.url, 'https://cdn.example.test/api/packages/file/android.apk')
  assert.equal(accelerated.assets.arm64.sha256, manifest.assets.arm64.sha256, 'changing providers must preserve the package digest')
  assert.equal(accelerated.assets.arm64.size, manifest.assets.arm64.size)
  assert.equal(packageDownloadURL('a b+中文.apk', await getPackageDownloadSettings(payload)), `https://cdn.example.test/api/packages/file/${encodeURIComponent('a b+中文.apk')}`)
  await payload.updateGlobal({ slug: 'download-settings', req: adminReq, overrideAccess: false, data: { source: 'oss' } })
  assert.equal((await (await feed('arm64')).json()).assets.arm64.url, 'https://bucket.example.test/releases/android.apk')
  await payload.updateGlobal({ slug: 'download-settings', req: adminReq, overrideAccess: false, data: { source: 'server' } })
  assert.equal((await (await feed('arm64')).json()).assets.arm64.url, '/api/packages/file/android.apk')
  assert.equal((await getPackageDownloadSettings(payload)).cdnBaseURL, 'https://cdn.example.test/api/packages/file/', 'switching sources keeps the inactive provider configuration')
  for (const invalid of ['http://example.test/', 'https://user:secret@example.test/', 'https://example.test/?key=secret', 'https://example.test/#part']) {
    assert.throws(() => normalizeDownloadBase(invalid), 'download URLs must not store credentials, signed queries or insecure transport')
  }
  await payload.update({ collection: 'packages', id: androidDraft.id, data: { published: false } })
  assert.equal((await (await feed('arm64')).json()).version, '1.1.0+99')
  console.log('Desktop/Android uploads, publication permissions, private download settings, source switching, URL validation and checksum preservation verified.')
} finally {
  await payload.destroy()
  await rm(root, { recursive: true, force: true })
}
