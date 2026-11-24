import { generateKeyPairSync, createPublicKey } from 'node:crypto'
import { mkdir, readFile, writeFile, lstat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const file = process.env.DEEPOPERATION_SIGNING_KEY_FILE
if (!file || !process.env.DEEPOPERATION_SIGNING_KEY_ID) throw new Error('Set the signing key file and key ID explicitly.')
const target = resolve(file)
await mkdir(dirname(target), { recursive: true, mode: 0o700 })
let privateKey
try {
  const stat = await lstat(target)
  if (!stat.isFile() || stat.isSymbolicLink() || (stat.mode & 0o077)) throw new Error('Signing key must be an owner-only regular file.')
  privateKey = await readFile(target, 'utf8')
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  privateKey = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' })
  await writeFile(target, privateKey, { mode: 0o600, flag: 'wx' })
}
const publicKey = createPublicKey(privateKey)
if (publicKey.asymmetricKeyType !== 'ed25519') throw new Error('Expected an Ed25519 signing key.')
await mkdir(new URL('../security/', import.meta.url), { recursive: true })
const keyFile = new URL('../security/trusted-release-keys.json', import.meta.url)
let keys = {}
try { keys = JSON.parse(await readFile(keyFile, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
const id = process.env.DEEPOPERATION_SIGNING_KEY_ID
if (!/^[a-z0-9-]{1,64}$/.test(id)) throw new Error('Invalid key ID.')
const pem = publicKey.export({ type: 'spki', format: 'pem' })
if (keys[id] && keys[id] !== pem) throw new Error('Refusing to replace an existing trusted key ID.')
keys[id] = pem
await writeFile(keyFile, JSON.stringify(keys, null, 2) + '\n')
console.log(`Trusted public key registered: ${id}. Private key stays outside the source and release package.`)
