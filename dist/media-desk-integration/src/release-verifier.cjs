'use strict'

const { createHash, createPublicKey, verify } = require('node:crypto')
const { createGunzip } = require('node:zlib')
const { Readable, Transform } = require('node:stream')
const { pipeline } = require('node:stream/promises')
const tar = require('tar-stream')
const trustedKeys = require('../security/trusted-release-keys.json')

const SIGNATURE_FILE = 'release.signature.json'
const MAX_ARCHIVE = 40 * 1024 * 1024
const MAX_EXPANDED = 160 * 1024 * 1024
const MAX_METADATA = 1024 * 1024
const MIN_VERSION = '0.2.5'
function versionParts(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) throw new Error('发布版本格式无效。')
  const parts = value.split('.').map(Number)
  if (!parts.every(Number.isSafeInteger)) throw new Error('发布版本格式无效。')
  return parts
}
function compareVersions(a, b) {
  const x = versionParts(a), y = versionParts(b)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1
  return 0
}
function validPath(name) {
  return typeof name === 'string' && name.length <= 240 && !/[\\\x00-\x1f\x7f:<>"|?*]/.test(name) &&
    name.split('/').every(part => part && !/[. ]$/.test(part) && !/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]) *(?:\.|$)/i.test(part))
}
function verifyEnvelope(envelope, keys = trustedKeys) {
  if (!envelope || envelope.schema !== 1 || envelope.algorithm !== 'Ed25519' || !Object.hasOwn(keys, envelope.keyId) || typeof envelope.payload !== 'string' || envelope.payload.length > MAX_METADATA * 2 || typeof envelope.signature !== 'string') throw new Error('发布签名缺失或签名密钥不受信任。')
  const payload = Buffer.from(envelope.payload, 'base64')
  const signature = Buffer.from(envelope.signature, 'base64')
  if (payload.length > MAX_METADATA || payload.toString('base64') !== envelope.payload || signature.length !== 64 || signature.toString('base64') !== envelope.signature) throw new Error('发布签名格式无效。')
  const key = createPublicKey(keys[envelope.keyId])
  if (key.asymmetricKeyType !== 'ed25519' || !verify(null, payload, key, signature)) throw new Error('发布签名验证失败，请重新下载官方安装包。')
  let manifest
  try { manifest = JSON.parse(payload.toString('utf8')) } catch { throw new Error('发布清单格式无效。') }
  if (manifest.schema !== 1 || manifest.product !== 'dsh-media-generation' || manifest.edition !== 'integrated' || !Number.isSafeInteger(manifest.sequence) || manifest.sequence <= 0 || !Array.isArray(manifest.files) || manifest.files.length === 0 || manifest.files.length > 4096) throw new Error('发布清单内容无效。')
  if (compareVersions(manifest.version, MIN_VERSION) < 0 || manifest.archive !== `deepoperation-integrated-${manifest.version}.tgz`) throw new Error('发布清单版本无效。')
  return manifest
}
async function verifyReleaseArchive(bytes, options = {}) {
  if (!Buffer.isBuffer(bytes) || !bytes.length || bytes.length > MAX_ARCHIVE) throw new Error('发布包大小无效。')
  const entries = new Map(), seen = new Set()
  let count = 0, expanded = 0
  const extractor = tar.extract()
  extractor.on('entry', (header, stream, next) => {
    ;(async () => {
      if (++count > 8192 || !['file', 'directory'].includes(header.type)) throw new Error('发布包包含不允许的文件类型。')
      const full = header.type === 'directory' ? header.name.replace(/\/$/, '') : header.name
      if (!validPath(full) || (full !== 'package' && !full.startsWith('package/'))) throw new Error('发布包路径无效。')
      const folded = full.toLowerCase()
      if (seen.has(folded)) throw new Error('发布包包含重复路径。')
      seen.add(folded)
      if (!Number.isSafeInteger(header.size) || header.size < 0 || header.size > MAX_EXPANDED || header.linkname) throw new Error('发布包条目无效。')
      if (header.type === 'directory') {
        if (header.size !== 0) throw new Error('发布包目录条目无效。')
        stream.resume(); next(); return
      }
      const name = full.slice('package/'.length)
      if (!name) throw new Error('发布包文件路径无效。')
      const metadata = name === SIGNATURE_FILE || name === 'package.json'
      if (metadata && header.size > MAX_METADATA) throw new Error('发布包元数据过大。')
      const digest = createHash('sha256'), chunks = []
      let size = 0
      for await (const chunk of stream) {
        size += chunk.length
        if (size > header.size || size > MAX_EXPANDED) throw new Error('发布包条目超过大小限制。')
        digest.update(chunk)
        if (metadata) chunks.push(chunk)
      }
      if (size !== header.size || (header.mode & 0o7000)) throw new Error('发布包条目大小或权限无效。')
      entries.set(name, { size, sha256: digest.digest('hex'), executable: !!(header.mode & 0o111), ...(metadata ? { data: Buffer.concat(chunks) } : {}) })
      next()
    })().catch(error => extractor.destroy(error))
  })
  const limiter = new Transform({ transform(chunk, _encoding, callback) {
    expanded += chunk.length
    callback(expanded > MAX_EXPANDED ? new Error('发布包解压后超过大小限制。') : null, chunk)
  } })
  await pipeline(Readable.from([bytes]), createGunzip(), limiter, extractor)
  let envelope, pkg
  try { envelope = JSON.parse(entries.get(SIGNATURE_FILE)?.data.toString('utf8')); pkg = JSON.parse(entries.get('package.json')?.data.toString('utf8')) } catch { throw new Error('发布包缺少有效签名或版本信息。') }
  const manifest = verifyEnvelope(envelope, options.trustedKeys || trustedKeys)
  if (options.expectedVersion && manifest.version !== options.expectedVersion) throw new Error('发布包版本与更新信息不匹配。')
  if (options.currentVersion && compareVersions(manifest.version, options.currentVersion) < 0) throw new Error('拒绝安装旧版本发布包。')
  if (options.minimumSequence && manifest.sequence < options.minimumSequence) throw new Error('拒绝回退到旧的发布序号。')
  if (pkg.name !== manifest.product || pkg.deepImageEdition !== manifest.edition || pkg.version !== manifest.version || pkg.deepOperationRelease?.sequence !== manifest.sequence || pkg.engines?.dsh !== manifest.harness) throw new Error('签名清单与插件信息不匹配。')
  const expected = new Set()
  for (const file of manifest.files) {
    if (!file || !validPath(file.path) || file.path === SIGNATURE_FILE || expected.has(file.path.toLowerCase()) || !Number.isSafeInteger(file.size) || file.size < 0 || !/^[a-f0-9]{64}$/.test(file.sha256) || typeof file.executable !== 'boolean') throw new Error('签名清单文件条目无效。')
    expected.add(file.path.toLowerCase())
    const actual = entries.get(file.path)
    if (!actual || actual.size !== file.size || actual.sha256 !== file.sha256 || actual.executable !== file.executable) throw new Error(`发布包内容校验失败：${file.path}`)
  }
  if (expected.size + 1 !== entries.size) throw new Error('发布包包含未签名文件。')
  return { version: manifest.version, sequence: manifest.sequence, keyId: envelope.keyId, files: expected.size }
}
module.exports = { verifyReleaseArchive, verifyEnvelope, compareVersions, SIGNATURE_FILE }
