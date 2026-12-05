import assert from 'node:assert/strict'
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { recentEvents } from '../integrations/honeypot/monitor.mjs'

test('recent evidence is bounded, newest first, and excludes raw credentials and incomplete appends', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'monitor-'))
  t.after(() => rm(dir, { recursive:true, force:true }))
  const at = '2026-12-03T12:00:00Z'
  const row = {at, realTcpIp:'192.0.2.5', method:'GET', triggerReason:'bait_path', path:'/private-secret', query:'private-secret', attemptedUser:'private-secret'}
  const file = join(dir, 'evidence-2026-12-03.jsonl')
  await writeFile(file, Array.from({length:75}, (_,i) => JSON.stringify({...row, at:new Date(Date.parse(at)+i).toISOString()})).join('\n')+'\nunknown\n{"partial"')
  const data = await recentEvents(dir, Date.parse(at))
  assert.equal(data.items.length, 50)
  assert.equal(data.items[0].at, new Date(Date.parse(at)+74).toISOString())
  assert.equal(data.skipped, 1)
  assert.equal(JSON.stringify(data).includes('private-secret'),false)
  await rm(file)
  await symlink('/dev/null', file)
  await assert.rejects(recentEvents(dir, Date.parse(at)))
})
