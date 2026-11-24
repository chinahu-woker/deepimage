import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { hostname } from 'node:os'
import { IdentityStore, withIdentityLock } from '../../upstream/ds-harness-remote/packages/plugin/src/identity-store.js'

/** Identity survives Harness profile/version changes; each relay/account stays isolated. */
export async function acquireComputerStorage(root: string, profileDirectory: string, origin: string, userId: number) {
  const scope = createHash('sha256').update(`${origin}\0${userId}`).digest('hex').slice(0, 24)
  const directory = join(root, scope, 'identity')
  const control = join(root, scope, 'control')
  await mkdir(control, { recursive: true, mode: 0o700 })
  const leasePath = join(root, scope, 'host-process.json')
  const nonce = randomUUID()
  await withIdentityLock(control, async () => {
    try {
      const previous = JSON.parse(await readFile(leasePath, 'utf8'))
      if (!Number.isSafeInteger(previous.pid) || previous.pid <= 0) throw new Error('Invalid host process record.')
      let alive = true
      try { process.kill(previous.pid, 0) } catch (error: any) { if (error.code === 'ESRCH') alive = false; else throw error }
      if (alive) throw new Error('这台电脑的另一 Harness 实例正在使用手机访问，请先关闭该实例的手机访问。')
    } catch (error: any) { if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error; if (error instanceof SyntaxError) throw new Error('电脑远程身份的进程记录无效。') }
    // Publish a complete migration atomically. Never copy locks or temporary files.
    let exists = false
    try { await stat(directory); exists = true } catch (error: any) { if (error.code !== 'ENOENT') throw error }
    if (!exists) {
      const legacyScope = createHash('sha256').update(origin).digest('hex').slice(0, 24)
      const legacy = join(profileDirectory, legacyScope)
      const stage = join(root, scope, `migration-${nonce}`)
      await mkdir(stage, { mode: 0o700 })
      try {
        for (const file of ['device.json', 'device.key', 'trusted-peers.json', 'server-credentials.json']) {
          try { await writeFile(join(stage, file), await readFile(join(legacy, file)), { mode: 0o600, flag: 'wx' }) }
          catch (error: any) { if (error.code !== 'ENOENT') throw error }
        }
        // Validates an existing key pair; incomplete/corrupt identities fail closed.
        await new IdentityStore({ directory: stage }).loadOrCreate(hostname())
        await rename(stage, directory)
      } finally { await rm(stage, { recursive: true, force: true }) }
    }
    await writeFile(leasePath, JSON.stringify({ pid: process.pid, nonce }), { mode: 0o600 })
  })
  let released = false
  return { directory, async release() {
    if (released) return
    await withIdentityLock(control, async () => {
      try {
        const current = JSON.parse(await readFile(leasePath, 'utf8'))
        if (current.nonce === nonce) await rm(leasePath)
      } catch (error: any) { if (error.code !== 'ENOENT') throw error }
    })
    released = true
  } }
}
