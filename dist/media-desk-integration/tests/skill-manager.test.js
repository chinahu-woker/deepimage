import test from 'node:test'
import assert from 'node:assert/strict'
import { DeepOperationSkills, skillCodec } from '../src/skill-manager.js'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('技能管理只向所有者提供可调用技能，详情来自注册表', async t => {
  const previous = process.env.DSH_HOME
  const home = await mkdtemp(join(tmpdir(), 'deepoperation-skill-test-'))
  process.env.DSH_HOME = home
  t.after(async () => { if (previous === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = previous; await rm(home, { recursive: true, force: true }) })
  const skill = { name: 'sample', description: '示例', content: '技能内容', source: 'runtime', invocation: { userInvocable: true } }
  const hidden = { ...skill, name: 'hidden', invocation: { userInvocable: false } }
  const registry = { async list() { return [skill, hidden] }, async get(name) { return [skill, hidden].find(item => item.name === name) } }
  const request = DeepOperationSkills.prototype.request
  const context = { ctx: { skills: registry, invocation: { peer: { principal: { kind: 'owner' } } } } }
  assert.deepEqual(await request.call(context, { action: 'list' }), [{ name: 'sample', description: '示例', source: 'runtime' }])
  assert.equal((await request.call(context, { action: 'get', name: 'sample' })).content, '技能内容')
  await assert.rejects(request.call(context, { action: 'get', name: 'hidden' }), /不可查看/)
  await assert.rejects(request.call({ ctx: { skills: registry } }, { action: 'list' }), /所有者/)
  assert.throws(() => skillCodec.create().parse({ action: 'get', name: '../secret' }), /无效/)
})

test('本地技能接口拒绝直接访问第三方目录或安装', () => {
  assert.throws(() => skillCodec.create().parse({ action: 'search', query: '海报', page: 1 }), /无效/)
  assert.throws(() => skillCodec.create().parse({ action: 'install', name: 'demo', owner: 'author', version: '1.0.0' }), /无效/)
})
