import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AdminRepository } from '../src/admin-repository.js'
import { ManagedSearch } from '../src/managed-search.js'
import { NewApi } from '../src/newapi.js'

async function setup() {
  let active = true, calls = 0, sessionValid = true
  const repo = AdminRepository.memory(Buffer.alloc(32, 3))
  await repo.saveConfig(0, {searchEnabled: true, deepseekSearchApiKey: 'fixture-upstream-key', searchResultCount: 5})
  const api = {profile: async (access: string) => { if (!active || !sessionValid || access !== 'fixture-account-token') throw new Error('revoked'); return {owner: 'user:7'} }} as NewApi
  const service = new ManagedSearch(repo, api, 'https://relay.example', async owner => {assert.equal(owner,'user:7');if(!active)throw new Error('revoked')}, async (url, init) => {
    calls++
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer fixture-upstream-key')
    assert.equal(init?.redirect, 'error')
    const body = JSON.parse(String(init?.body))
    if (String(url).endsWith('/search')) {
      assert.equal(body.count, 5)
      return Response.json({results: [{url: 'https://example.com', title: 'Example', snippet: 'A result', date: null}], ignored: 'not returned'})
    }
    return Response.json({content: '# Page'})
  })
  return {repo, service, calls: () => calls, revoke: () => {active = false}, expireSession: () => {sessionValid = false}}
}

test('managed config never exposes upstream or account credentials; proxy clamps count and checks account on every request', async () => {
  const s = await setup()
  const config = await s.service.configuration('fixture-account-token')
  assert.equal(config.enabled, true)
  assert.equal(JSON.stringify(config).includes('fixture-upstream-key'), false)
  assert.equal(JSON.stringify(config).includes('fixture-account-token'), false)
  assert.equal(config.baseURL, 'https://relay.example/api/v1/mobile/web')
  assert.equal((await s.service.configuration('fixture-account-token')).token, config.token)
  const result = await s.service.request(config.token!, 'search', {query: 'test', count: 30, need_content: false})
  assert.deepEqual(result, {results: [{url: 'https://example.com', title: 'Example', snippet: 'A result', date: null}]})
  assert.deepEqual(await s.service.request(config.token!, 'fetch', {url: 'https://example.com'}), {content: '# Page'})
  s.revoke()
  await assert.rejects(s.service.request(config.token!, 'search', {query: 'test'}))
  assert.equal(s.calls(), 2)
})

test('unknown grants, malformed requests and disabled service cannot call upstream', async () => {
  const s = await setup()
  await assert.rejects(s.service.request('unknown', 'search', {query: 'test'}), (e: any) => e.status === 401)
  const config = await s.service.configuration('fixture-account-token')
  await assert.rejects(s.service.request(config.token!, 'search', {query: 'test', baseURL: 'https://evil.test'}))
  await assert.rejects(s.service.request(config.token!, 'fetch', {url: 'file:///etc/passwd'}))
  const current = await s.repo.config()
  await s.repo.saveConfig(current.revision, {searchEnabled: false})
  const disabled = await s.service.configuration('fixture-account-token')
  assert.equal(disabled.enabled, false)
  assert.equal('token' in disabled, false)
  await assert.rejects(s.service.request(config.token!, 'search', {query: 'test'}), (e: any) => e.status === 503)
  assert.equal(s.calls(), 0)
})

test('search secrets are encrypted, masked and mandatory before enable', async () => {
  const repo = AdminRepository.memory(Buffer.alloc(32, 4))
  await assert.rejects(repo.saveConfig(0, {searchEnabled: true}))
  const saved = await repo.saveConfig(0, {searchEnabled: true, deepseekSearchApiKey: 'fixture-secret'})
  assert.equal(saved.secrets.deepseekSearchApiKey, true)
  assert.equal(JSON.stringify(saved).includes('fixture-secret'), false)
  await repo.saveConfig(1, {deepseekSearchApiKey: ''})
  assert.equal((await repo.config()).value.deepseekSearchApiKey, 'fixture-secret')
})


test('management JWT expiry does not break an independently valid search grant; account revocation still blocks it', async () => {
  const s = await setup(), config = await s.service.configuration('fixture-account-token')
  s.expireSession()
  await assert.rejects(s.service.configuration('fixture-account-token'))
  await s.service.request(config.token!, 'search', {query: 'test', count: 5})
  assert.equal(s.calls(), 1)
  s.revoke()
  await assert.rejects(s.service.request(config.token!, 'search', {query: 'test', count: 5}))
  assert.equal(s.calls(), 1)
})
