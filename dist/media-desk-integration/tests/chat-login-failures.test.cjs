const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const source = fs.readFileSync(path.join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    const chatRoutes = [')
const end = source.indexOf('    function newApiAccount(', start)
assert.ok(start >= 0 && end > start)
const responses = {
  '/api/pricing': { data: [{ model_name: 'chat', supported_endpoint_types: ['openai'], context_window: 131072 }, { model_name: 'image', supported_endpoint_types: ['image-generation'] }] },
  '/api/token/search?keyword=deepImage&page_size=100': { data: { items: [{ id: 1, name: 'deepImage', status: 1 }], total: 1 } },
  '/api/token/1/key': { data: { key: 'sk-test' } },
  '/v1/models': { data: [{ id: 'chat', max_output_tokens: 8192, input_modalities: ['text', 'image'] }, { id: 'image' }] },
  '/api/status': { data: {} },
}
let accountId = 43, failMedia = true
const scope = {
  crypto: require('node:crypto'), structuredClone, newApiBase: 'https://token.aikna.cn', Set, Number, String, Error, Array, Object, Promise,
  newApiSession: null,
  newApiRequest: async route => route === '/api/user/self' ? { data: { id: accountId } } : responses[route],
  defaults: () => ({}), newApiAccount: user => ({ id: user.id }),
}
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname, '../shared/chat-compaction-policy.js'), 'utf8').replace('export function', 'function'), scope)
vm.runInNewContext(source.slice(start, end) + '\nglobalThis.configureNewApi = configureNewApi', scope)
let modelRevision = 1
let providers = { 'deepimage-newapi-42-chat': { api: 'openai-completions', baseURL: 'https://token.aikna.cn/v1', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42', models: [{ id: 'old-chat' }] }, untouched: { apiKeyEnv: 'CUSTOM' } }
let storedProviders = providers
const modelForm = {
  getSnapshot: () => ({ status: 'ready', writable: true, revision: modelRevision, value: { providers }, user: { providers: storedProviders } }),
  async mutate(ops, rev) {
    if (rev !== modelRevision) return false
    for (const op of ops) {
      if (op.path.length === 1) {
        storedProviders = structuredClone(op.value)
        providers = Object.fromEntries(Object.entries(op.value).map(([id, row]) => [id, { defaultInput: ['text'], headers: {}, ...row }]))
      } else if (op.op === 'unset') { delete providers[op.path[1]]; delete storedProviders[op.path[1]] }
      else { storedProviders[op.path[1]] = structuredClone(op.value); providers[op.path[1]] = { defaultInput: ['text'], headers: {}, ...op.value } }
    }
    modelRevision++; return true
  },
}
const originalImage = { id: 'newapi:42:image:image', model: 'image', endpoint: 'https://custom.example/image', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42', requestBody: { custom: true } }
let account = { id: 42, chatSyncVersion: 1, chatRoutesManaged: true }
let mediaRevision = 1
const form = {
  getSnapshot: () => ({ status: 'ready', writable: true, revision: mediaRevision, value: { newApiAccount: account, imageProviders: [originalImage], videoProviders: [], defaultImageProvider: originalImage.id } }),
  async mutate(ops, rev) {
    if (rev !== mediaRevision || failMedia) return false
    for (const op of ops) if (op.path[0] === 'newApiAccount') account = op.value
    mediaRevision++; return true
  },
}
const credentials = { async set() { return { ok: true } } }
;(async () => {
  const conflict = { defaultInput: ['text'], baseURL: 'https://elsewhere.example/v1', apiKeyEnv: 'CUSTOM', headers: { 'X-Previous': 'test' } }
  providers['deepimage-newapi-43-chat'] = conflict
  await assert.rejects(() => scope.configureNewApi({ access_token: 'a', access_expires_at: 9999999999, user: { id: 43 } }, form, credentials, modelForm), /配置未保存/)
  assert.equal(account.id, 42)
  assert.ok(providers['deepimage-newapi-42-chat'])
  assert.deepEqual(providers['deepimage-newapi-43-chat'], conflict)
  assert.equal(providers.untouched.apiKeyEnv, 'CUSTOM')
  const concurrentRoute = { ...conflict, displayName: 'Edited on another page' }
  const concurrentForm = { ...form, async mutate() {
    await modelForm.mutate([{ op: 'set', path: ['providers', 'deepimage-newapi-43-chat'], value: concurrentRoute }], modelRevision)
    return false
  } }
  await assert.rejects(() => scope.configureNewApi({ access_token: 'a', user: { id: 43 } }, concurrentForm, credentials, modelForm), /配置未保存/)
  assert.deepEqual(providers['deepimage-newapi-43-chat'], concurrentRoute)
  assert.ok(providers['deepimage-newapi-42-chat'])
  failMedia = false
  await scope.configureNewApi({ access_token: 'a', access_expires_at: 9999999999, user: { id: 43 } }, form, credentials, modelForm)
  assert.equal(account.id, 43)
  assert.equal(providers.untouched, undefined)
  assert.equal(providers['deepimage-newapi-42-chat'], undefined)
  assert.deepEqual(providers['deepimage-newapi-43-chat'].headers, {})
  assert.equal(providers['deepimage-newapi-43-chat'].apiKeyEnv, 'DEEPIMAGE_NEWAPI_43')
  accountId = 42
  await scope.configureNewApi({ access_token: 'a', access_expires_at: 9999999999, user: { id: 42 } }, form, credentials, modelForm)
  await scope.configureNewApi({ access_token: 'a', user: { id: 42 } }, form, credentials, modelForm, 42)
  assert.equal(originalImage.endpoint, 'https://custom.example/image')
  assert.equal(originalImage.requestBody.custom, true)
  assert.equal(account.chatRoutesManaged, true)
  assert.equal(account.chatSyncVersion, vm.runInNewContext('currentChatSyncVersion', scope))
  const synced = providers['deepimage-newapi-42-chat'].models[0]
  assert.equal(synced.contextWindow, 131072)
  assert.equal(synced.maxTokens, 8192)
  assert.deepEqual(Array.from(synced.input), ['text', 'image'])
  responses['/api/pricing'].data[0] = { model_name: 'chat', supported_endpoint_types: ['openai'], tags: 'deepimage.context_window=65536,deepimage.max_output_tokens=4096,deepimage.input=text' }
  responses['/v1/models'].data[0] = { id: 'chat' }
  await scope.configureNewApi({ access_token: 'a', user: { id: 42 } }, form, credentials, modelForm, 42)
  const tagSynced = providers['deepimage-newapi-42-chat'].models[0]
  assert.equal(tagSynced.contextWindow, 65536)
  assert.equal(tagSynced.maxTokens, 4096)
  assert.deepEqual(Array.from(tagSynced.input), ['text'])
  account = null
  let savedCredential = false
  const readOnlyModels = { getSnapshot: () => ({ status: 'loading', writable: false, value: { providers } }) }
  await assert.rejects(() => scope.configureNewApi({ access_token: 'a', user: { id: 42 } }, form, { async set() { savedCredential = true; return { ok: true } } }, readOnlyModels), /对话模型配置暂不可写/)
  assert.equal(savedCredential, false)
  console.log('Chat login failure checks passed: account switch rollback and media configuration preservation.')
})().catch(error => { console.error(error); process.exitCode = 1 })
