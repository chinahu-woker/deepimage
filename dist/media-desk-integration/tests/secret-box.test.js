import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LocalSecretBox, SessionSecrets } from '../src/secret-box.js'
test('AES-GCM protects values, uses unique nonces and authenticates account context', async () => {
  const key = randomBytes(32), box = new LocalSecretBox({ keyProvider: async () => key })
  const first = await box.seal('refresh-secret', 'account:1'), second = await box.seal('refresh-secret', 'account:1')
  assert.notEqual(first, second); assert.ok(!first.includes('refresh-secret'))
  assert.equal(await box.open(first, 'account:1'), 'refresh-secret')
  await assert.rejects(box.open(first, 'account:2'), /解密校验失败/)
  await assert.rejects(new LocalSecretBox({ keyProvider: async () => randomBytes(32) }).open(first, 'account:1'), /解密校验失败/)
  const bytes = Buffer.from(first.split(':')[2], 'base64'); bytes[28] ^= 1
  await assert.rejects(box.open('deepoperation:v1:' + bytes.toString('base64'), 'account:1'), /解密校验失败/)
  await assert.rejects(box.open('deepoperation:v2:unknown', 'account:1'), /格式无效/)
})
test('legacy sessions migrate only on successful write; failed key access preserves originals', async () => {
  const stored = new Map([['session', 'legacy-cookie']])
  const credentials = { resolve: async ref => ({ value: stored.get(ref) }), set: async (ref, value) => stored.set(ref, value), unset: async ref => stored.delete(ref) }
  const sessions = new SessionSecrets(credentials, new LocalSecretBox({ keyProvider: async () => Buffer.alloc(32, 5) }))
  assert.equal((await sessions.resolve('session')).value, 'legacy-cookie'); assert.equal(stored.get('session'), 'legacy-cookie')
  await sessions.set('session', 'rotated-cookie'); assert.match(stored.get('session'), /^deepoperation:v1:/)
  assert.equal((await sessions.resolve('session')).value, 'rotated-cookie')
  const previous = stored.get('session')
  const broken = new SessionSecrets(credentials, new LocalSecretBox({ keyProvider: async () => { throw new Error('key locked') } }))
  await assert.rejects(broken.set('session', 'replacement'), /key locked/)
  await assert.rejects(broken.resolve('session'), /key locked/)
  assert.equal(stored.get('session'), previous)
  await broken.unset('session'); assert.equal(stored.has('session'), false)
})
test('macOS creates key through stdin, never secret arguments; existing keys are reused', async () => {
  let saved, creations = 0
  const home = '/tmp/keychain-mock-' + randomBytes(8).toString('hex')
  const run = async (_command, args, input) => {
    if (args[0] === 'find-generic-password') { if (saved) return saved; throw Object.assign(new Error('missing'), { exitCode: 44 }) }
    assert.deepEqual(args, ['-i']); saved = input.match(/-w ([a-f0-9]{64})/)[1]; creations++; return ''
  }
  const first = new LocalSecretBox({ home, platform: 'darwin', run })
  const encrypted = await first.seal('secret', 'a')
  assert.equal(await new LocalSecretBox({ home, platform: 'darwin', run }).open(encrypted, 'a'), 'secret')
  assert.equal(creations, 1)
})
test('missing key during decryption is not silently regenerated', async () => {
  let calls = 0
  const run = async (_command, args) => { calls++; assert.equal(args[0], 'find-generic-password'); throw Object.assign(new Error('missing'), { exitCode: 44 }) }
  const box = new LocalSecretBox({ home: '/tmp/missing-' + randomBytes(8).toString('hex'), platform: 'darwin', run })
  await assert.rejects(box.open('deepoperation:v1:' + Buffer.alloc(28).toString('base64'), 'a'), /无法解锁/)
  assert.equal(calls, 1)
})
test('Windows persists only DPAPI-wrapped key and pipes secrets over stdin', async t => {
  const home = await mkdtemp(join(tmpdir(), 'dpapi-test-')); t.after(() => rm(home, { recursive: true, force: true }))
  let plain
  const run = async (_command, args, input) => {
    const script = Buffer.from(args.at(-1), 'base64').toString('utf16le')
    assert.match(script, /DataProtectionScope\]::CurrentUser/)
    assert.ok(!args.includes(input))
    if (script.includes('::Unprotect')) { assert.equal(Buffer.from(input, 'base64').toString(), 'os-protected'); return plain.toString('base64') }
    plain = Buffer.from(input, 'base64'); return Buffer.from('os-protected').toString('base64')
  }
  const box = new LocalSecretBox({ home, platform: 'win32', run })
  const encrypted = await box.seal('session', 'a'); assert.equal(await box.open(encrypted, 'a'), 'session')
  const disk = await readFile(join(home, 'deepoperation-security/local-key-v1.dpapi'))
  assert.equal(disk.toString(), 'os-protected'); assert.notDeepEqual(disk, plain)
})
