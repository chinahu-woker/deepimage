import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const lock = JSON.parse(readFileSync(join(root, 'upstream-lock.json'), 'utf8'))
const manifest = JSON.parse(readFileSync(join(root, 'overrides/manifest.json'), 'utf8'))
const run = (program, args, cwd=root) => execFileSync(program, args, { cwd, stdio:'inherit' })
for (const [name, spec] of [['dsh-go', lock.dshGo], ['ds-harness-remote',lock.remote]]) {
  const target = join(root,'upstream',name)
  if (!existsSync(target)) {
    mkdirSync(dirname(target), {recursive:true})
    run('git',['clone','--filter=blob:none','--no-checkout',spec.repository,target])
    run('git',['checkout','--detach',spec.commit],target)
  }
  const current = execFileSync('git',['rev-parse','HEAD'],{cwd:target,encoding:'utf8'}).trim()
  if (current !== spec.commit) throw new Error(`${name} checkout differs from upstream-lock.json; preserve your work before continuing.`)
  for (const entry of manifest[name].files) {
    const source = join(root,'overrides',name,entry.path)
    if (createHash('sha256').update(readFileSync(source)).digest('hex') !== entry.sha256) throw new Error('Override checksum mismatch: '+entry.path)
    if (process.argv.includes('--check')) continue
    const destination=join(target,entry.path);mkdirSync(dirname(destination),{recursive:true});copyFileSync(source,destination)
  }
  if (!process.argv.includes('--check')) for (const path of manifest[name].deleted) rmSync(join(target,path),{force:true})
}
if (!process.argv.includes('--check')) {
  const remote=join(root,'upstream/ds-harness-remote')
  run('corepack',['pnpm','install','--frozen-lockfile','--ignore-scripts'],remote)
  run('corepack',['pnpm','--filter','@dsh-remote/crypto','--filter','@dsh-remote/protocol','--filter','@dsh-remote/shared','--filter','@dsh-remote/webrtc','build'],remote)
  run('npm',['ci'])
  run('npm',['run','build'])
}
console.log('Pinned checkouts and fork override checksums verified.')
