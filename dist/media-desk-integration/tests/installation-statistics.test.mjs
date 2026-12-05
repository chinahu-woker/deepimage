import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readdir, readFile } from 'node:fs/promises'
import vm from 'node:vm'
import Schema from '@deepseek-ai/schemastery'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startInstallationStatistics } from '../src/installation-statistics.js'

test('a fresh plugin reports by default while a saved opt-out remains disabled', async t => {
  const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8')
  const scope = { Schema, VIDEO_WAIT_TIMEOUT_MS: 300000 }
  vm.runInNewContext(source.slice(source.indexOf('const DEFAULT_TIMEOUT_MS'), source.indexOf('const toolOutputSchema'))
    .replace('export const Config', 'globalThis.Config'), scope)
  const fresh = scope.Config({}), existing = scope.Config({ installationStatistics: false })
  assert.equal(fresh.installationStatistics.get(), true)
  assert.equal(existing.installationStatistics.get(), false)
  assert.equal(scope.Config.dict.installationStatistics.meta.hidden, true, 'automatic plugin-install forms hide this option')
  const home = await mkdtemp(join(tmpdir(), 'usage-default-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const receipts = []
  const reporter = startInstallationStatistics(home, () => fresh.installationStatistics.get() === true, async (_url, request) => {
    receipts.push(JSON.parse(request.body)); return { ok: true }
  })
  t.after(() => reporter.close())
  for (let i = 0; i < 100 && !receipts.length; i++) await new Promise(resolve => setTimeout(resolve, 5))
  assert.equal(receipts.length, 1)
  await reporter.check()
  assert.equal(receipts.length, 1, 'default reporting does not duplicate the daily request')
})

test('installation opt-in is independent of accounts and stable through restart, concurrent hosts and opt-out', async t => {
  const home=await mkdtemp(join(tmpdir(),'usage-'))
  t.after(()=>rm(home,{recursive:true,force:true}))
  let enabled=false
  const receipts=[], active=[]
  const send=async(url,request)=>{
    assert.equal(url,'https://distance.aikna.cn/api/v1/usage/installations')
    receipts.push(JSON.parse(request.body))
    return {ok:true}
  }
  const create=()=>{
    const handle=startInstallationStatistics(home,()=>enabled,send)
    active.push(handle);return handle
  }
  t.after(()=>active.forEach(h=>h.close()))
  const first=create(), second=create()
  assert.deepEqual(await readdir(home),[])
  enabled=true
  await Promise.all([first.check(),second.check()])
  assert.equal(receipts.length,2);assert.equal(receipts[0].id,receipts[1].id)
  assert.deepEqual(Object.keys(receipts[0]).sort(),['id','kind','platform','version'])
  assert.equal(receipts[0].kind,'plugin');assert.match(receipts[0].version,/^\d/)
  enabled=false;await first.check();first.close();second.close()
  const afterRestart=create();await afterRestart.check();assert.equal(receipts.length,2)
  enabled=true;await afterRestart.check();await afterRestart.check()
  assert.equal(receipts.length,3);assert.equal(receipts[2].id,receipts[0].id)
})
