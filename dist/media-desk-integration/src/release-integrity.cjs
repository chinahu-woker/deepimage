'use strict'

const { createHash } = require('node:crypto')
const { createReadStream } = require('node:fs')
const { lstat, readFile, realpath } = require('node:fs/promises')
const { resolve, sep } = require('node:path')
const { fileURLToPath } = require('node:url')
const { verifyEnvelope } = require('./release-verifier.cjs')

// Run before importing the protected implementation. Runtime dependencies are
// installed separately; only the publisher's signed executable graph is read.
async function verifyInstalledRelease(directory, options = {}) {
  const root = await realpath(directory instanceof URL ? fileURLToPath(directory) : directory)
  const signature = resolve(root, 'release.signature.json')
  const info = await lstat(signature)
  if (!info.isFile() || info.isSymbolicLink() || info.size > 1024 * 1024) throw new Error('插件发布签名无效，请重新安装官方插件。')
  const manifest = verifyEnvelope(JSON.parse(await readFile(signature, 'utf8')), options.trustedKeys)
  const critical = manifest.files.filter(file => file.path === 'package.json' || /^(?:src|shared|vendor|xiaohongshu-plugin\/src|media-desk\/src)\//.test(file.path))
  const names = new Set()
  for (const file of manifest.files) {
    if (typeof file.path !== 'string' || !file.path || /[\\\x00-\x1f]/.test(file.path) || file.path.split('/').some(part => !part || part === '.' || part === '..') ||
        resolve(root, file.path).startsWith(root + sep) !== true || names.has(file.path.toLowerCase()) ||
        !Number.isSafeInteger(file.size) || file.size < 0 || !/^[a-f0-9]{64}$/.test(file.sha256)) throw new Error('插件签名文件清单无效。')
    names.add(file.path.toLowerCase())
  }
  for (const required of ['package.json', 'src/index.js', 'src/protected-entry.js', 'src/release-integrity.cjs', 'src/release-verifier.cjs']) {
    if (!names.has(required)) throw new Error('插件保护组件不完整，请重新安装官方插件。')
  }
  let cursor = 0
  await Promise.all(Array.from({ length: Math.min(8, critical.length) }, async () => {
    while (cursor < critical.length) {
      const file = critical[cursor++], target = resolve(root, file.path)
      const stat = await lstat(target)
      if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== file.size || await realpath(target) !== target) throw new Error('插件核心文件校验失败：' + file.path)
      const hash = createHash('sha256')
      for await (const bytes of createReadStream(target)) hash.update(bytes)
      if (hash.digest('hex') !== file.sha256) throw new Error('插件核心文件校验失败：' + file.path)
    }
  }))
  const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
  if (pkg.name !== manifest.product || pkg.version !== manifest.version || pkg.deepImageEdition !== manifest.edition ||
      pkg.deepOperationRelease?.sequence !== manifest.sequence || pkg.deepOperationRelease?.protected !== true) throw new Error('插件版本与发布签名不匹配。')
  return { version: manifest.version, sequence: manifest.sequence, files: critical.length }
}

module.exports = { verifyInstalledRelease }
