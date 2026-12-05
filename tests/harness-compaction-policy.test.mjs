import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { compactionConfig } from '../integrations/harness-compaction/policy.mjs'

test('a million-token model receives an early compaction policy, not a smaller model capacity', () => {
  const value = compactionConfig({ provider: 'client-provider' })
  assert.equal(value.auto, true)
  const [policy] = value.modelPolicies
  assert.equal(Math.floor(policy.thresholdRatio * 1_000_000), 65536)
  assert.equal(policy.retainTokens, 16384)
  assert.equal(policy.maxTokens, 4096)
  assert.ok(!JSON.stringify(value).includes('contextWindow'))
  assert.deepEqual(compactionConfig({provider: ' client-provider ', model: ' qwen3.8-max '}), value)
})

test('merging preserves unrelated model policies, defaults and the caller-owned object', () => {
  const config = { auto: false, thresholdRatio: 0.7, summarizationProvider: 'fast', summarizationModel: 'existing',
    modelPolicies: [{ provider: 'client-provider', model: 'qwen3.8-max', retainRatio: 0.16, compactionRetries: 0 },
      { provider: 'other', model: 'qwen3.8-max', retainTokens: 9000 }] }
  const before = structuredClone(config)
  const value = compactionConfig({ provider: 'client-provider', config })
  assert.deepEqual(config, before)
  assert.deepEqual(value.modelPolicies.find(row => row.provider === 'other'), config.modelPolicies[1])
  const policy = value.modelPolicies.find(row => row.provider === 'client-provider')
  assert.equal(policy.compactionRetries, 0)
  assert.ok(!('retainRatio' in policy))
  assert.equal(value.summarizationProvider, 'fast')
  assert.equal(value.summarizationModel, 'existing')
  assert.deepEqual(compactionConfig({ provider: 'client-provider', config: value }), value)
})

test('smaller model policies keep retention and headroom within the available budget', () => {
  for (const contextWindow of [8192,32768,128000,1000000,1048576]) {
    const [p] = compactionConfig({provider: 'client-provider', contextWindow}).modelPolicies
    const threshold = Math.floor(contextWindow * p.thresholdRatio)
    assert.ok(p.retainTokens < threshold)
    assert.ok(p.headroomTokens + p.maxTokens < contextWindow)
    assert.ok(p.thresholdRatio > 0 && p.thresholdRatio < 1)
  }
})

test('missing client identity and duplicate existing policies are rejected', () => {
  assert.throws(() => compactionConfig({provider: ''}), /服务商 ID/)
  assert.throws(() => compactionConfig({provider: 'client-provider', contextWindow: 0}), /上下文窗口/)
  const row = {provider: 'client-provider', model: 'qwen3.8-max'}
  assert.throws(() => compactionConfig({provider: 'client-provider', config: {modelPolicies: [row,row]}}), /重复/)
})

test('the CLI produces a separate mergeable config and never overwrites its input or an existing output', async t => {
  const root = await mkdtemp(join(tmpdir(), 'harness-policy-'))
  t.after(() => rm(root, {recursive: true, force: true}))
  const source = join(root, 'current.json'), output = join(root, 'proposed.json')
  const original = JSON.stringify({auto: false, compactionRetries: 0})
  await writeFile(source, original)
  const script = fileURLToPath(new URL('../integrations/harness-compaction/policy.mjs', import.meta.url))
  const args = [script, '--provider', 'client-provider', '--config', source, '--out', output]
  const first = spawnSync(process.execPath, args, {encoding: 'utf8'})
  assert.equal(first.status, 0, first.stderr)
  const proposed = await readFile(output, 'utf8')
  assert.equal(JSON.parse(proposed).modelPolicies[0].provider, 'client-provider')
  assert.equal(JSON.parse(proposed).compactionRetries, 0)
  assert.notEqual(spawnSync(process.execPath, args, {encoding: 'utf8'}).status, 0)
  assert.equal(await readFile(output, 'utf8'), proposed)
  assert.equal(await readFile(source, 'utf8'), original)
})
