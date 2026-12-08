const test = require('node:test')
const assert = require('node:assert/strict')
const { createHash, generateKeyPairSync, sign } = require('node:crypto')
const { gzipSync } = require('node:zlib')
const tar = require('tar-stream')
const { verifyReleaseArchive } = require('../src/release-verifier.cjs')
const pair = generateKeyPairSync('ed25519')
const trustedKeys = { test: pair.publicKey.export({ type: 'spki', format: 'pem' }) }
const options = { trustedKeys, expectedVersion: '0.2.5', currentVersion: '0.2.4', minimumSequence: 8 }
async function fixture(change = {}) {
  const pkg = { name: 'dsh-media-generation', version: '0.2.5', deepImageEdition: 'integrated', engines: { dsh: '>=0.2.1-rc.5 <0.3.0' }, deepOperationRelease: { sequence: 9 } }
  const files = [{ path: 'package.json', data: Buffer.from(JSON.stringify(pkg)) }, { path: 'src/index.js', data: Buffer.from('export const name = "protected"') }]
  const manifest = { schema: 1, product: pkg.name, edition: 'integrated', version: pkg.version, sequence: 9, archive: 'deepoperation-integrated-0.2.5.tgz', harness: pkg.engines.dsh, files: files.map(f => ({ path: f.path, size: f.data.length, sha256: createHash('sha256').update(f.data).digest('hex'), executable: false })) }
  const payload = Buffer.from(JSON.stringify(manifest))
  const envelope = { schema: 1, algorithm: 'Ed25519', keyId: 'test', payload: payload.toString('base64'), signature: sign(null, payload, change.foreignKey || pair.privateKey).toString('base64') }
  if (change.signature) envelope.signature = Buffer.alloc(64).toString('base64')
  if (change.content) files[1].data = Buffer.from('export const name = "malicious"')
  const entries = files.map(f => ({ name: `package/${f.path}`, data: f.data, mode: 0o644, type: 'file' }))
  if (!change.unsigned) entries.push({ name: 'package/release.signature.json', data: Buffer.from(JSON.stringify(envelope)), mode: 0o644, type: 'file' })
  if (change.extra) entries.push(change.extra)
  const pack = tar.pack(), chunks = []
  const collected = (async () => { for await (const chunk of pack) chunks.push(chunk) })()
  for (const entry of entries) await new Promise((resolve, reject) => pack.entry({ ...entry, size: entry.data?.length || 0 }, entry.data || Buffer.alloc(0), error => error ? reject(error) : resolve()))
  pack.finalize(); await collected
  return gzipSync(Buffer.concat(chunks))
}
test('accepts a complete signed package and rejects version or sequence rollback', async () => {
  const bytes = await fixture()
  assert.equal((await verifyReleaseArchive(bytes, options)).version, '0.2.5')
  await assert.rejects(verifyReleaseArchive(bytes, { ...options, expectedVersion: '0.2.6' }), /不匹配/)
  await assert.rejects(verifyReleaseArchive(bytes, { ...options, currentVersion: '0.2.6' }), /旧版本/)
  await assert.rejects(verifyReleaseArchive(bytes, { ...options, minimumSequence: 10 }), /发布序号/)
})
test('rejects modified files, forged signatures, foreign keys and unsigned packages', async () => {
  for (const change of [{ content: true }, { signature: true }, { unsigned: true }, { foreignKey: generateKeyPairSync('ed25519').privateKey }]) await assert.rejects(verifyReleaseArchive(await fixture(change), options), /校验失败|签名/)
})
test('rejects extra, duplicate, traversing and linked archive entries', async () => {
  for (const extra of [
    { name: 'package/extra.js', data: Buffer.from('extra'), type: 'file' },
    { name: 'package/SRC/INDEX.JS', data: Buffer.from('duplicate'), type: 'file' },
    { name: 'package/../outside', data: Buffer.from('escape'), type: 'file' },
    { name: 'package/link', type: 'symlink', linkname: '/etc/passwd' },
    { name: '/package/absolute', data: Buffer.from('escape'), type: 'file' },
    { name: 'package/assets/CON.txt', data: Buffer.from('invalid on Windows'), type: 'file' },
    { name: 'package/assets/invalid?.png', data: Buffer.from('invalid on Windows'), type: 'file' },
  ]) await assert.rejects(verifyReleaseArchive(await fixture({ extra }), options), /未签名|重复|路径|不允许/)
})
test('rejects truncation, invalid gzip and oversized input', async () => {
  const bytes = await fixture()
  await assert.rejects(verifyReleaseArchive(bytes.subarray(0, bytes.length - 10), options))
  await assert.rejects(verifyReleaseArchive(Buffer.from('invalid'), options))
  await assert.rejects(verifyReleaseArchive(Buffer.alloc(40 * 1024 * 1024 + 1), options), /大小/)
})
