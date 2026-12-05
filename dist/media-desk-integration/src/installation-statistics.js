import { randomUUID } from 'node:crypto'
import { link, mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DISTANCE_ORIGIN } from './endpoints.js'

async function installationId(home) {
  const dir = join(home, 'deepoperation-usage'), file = join(dir, 'installation-id')
  try { return await readFile(file, 'utf8') } catch (err) { if (err.code !== 'ENOENT') throw err }
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const id = randomUUID(), temp = join(dir, id)
  await writeFile(temp, id, { mode: 0o600, flag: 'wx' })
  try { await link(temp, file) } catch (err) { if (err.code !== 'EEXIST') throw err }
  finally { await unlink(temp) }
  return readFile(file, 'utf8')
}

export function startInstallationStatistics(home, enabled, send = fetch) {
  let next = 0, stopped = false, active, timer
  function schedule() {
    clearTimeout(timer)
    if (stopped || !enabled() || !next) return
    timer = setTimeout(check, Math.max(0, next - Date.now()))
    timer.unref?.()
  }
  async function check() {
    if (stopped || !enabled()) { clearTimeout(timer); active?.abort(); next = 0; return }
    if (active) return
    if (Date.now() < next) { schedule(); return }
    const request = new AbortController()
    active = request
    try {
      const platform = { win32: 'windows', darwin: 'macos', linux: 'linux' }[process.platform]
      if (!platform) return
      const [id, manifest] = await Promise.all([installationId(home), readFile(new URL('../package.json', import.meta.url), 'utf8')])
      if (stopped || !enabled() || request.signal.aborted) return
      const response = await send(DISTANCE_ORIGIN + '/api/v1/usage/installations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
        body: JSON.stringify({ id, version: JSON.parse(manifest).version, kind: 'plugin', platform }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)]),
      })
      if (!request.signal.aborted) next = Date.now() + (response.ok ? 86400_000 : 900_000)
    } catch {
      if (!request.signal.aborted) next = Date.now() + 900_000
    } finally {
      active = undefined
      if (request.signal.aborted && !stopped && enabled()) void check()
      else schedule()
    }
  }
  void check()
  return { check, close() { stopped = true; clearTimeout(timer); active?.abort() } }
}
