const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const source = fs.readFileSync(path.join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    const chatRoutes = [')
const end = source.indexOf('    async function configureNewApi', start)
assert.ok(start >= 0 && end > start)
const scope = { newApiBase: 'https://token.aikna.cn', Set, Number, String, Error, Array, Object }
vm.runInNewContext(source.slice(start, end) + '\nglobalThis.writeChatRoutes = writeChatRoutes', scope)
const providerConfig = { userexisting: { baseURL: 'https://example.com/v1', apiKeyEnv: 'USER_KEY' } }
let revision = 1
const form = {
  getSnapshot: () => ({ status: 'ready', writable: true, revision, value: { providers: providerConfig } }),
  async mutate(ops, expected) {
    if (expected !== revision) return false
    for (const op of ops) {
      if (op.op === 'set') providerConfig[op.path[1]] = op.value
      else if (op.op === 'unset') delete providerConfig[op.path[1]]
      else throw Error('Unexpected mutation')
    }
    revision++
    return true
  },
}
const items = [
  { model_name: 'chat-a', supported_endpoint_types: ['openai'] },
  { model_name: 'chat-a', supported_endpoint_types: ['openai'] },
  { model_name: 'chat-b', supported_endpoint_types: ['openai', 'openai-response'] },
  { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  { model_name: 'image', supported_endpoint_types: ['image-generation'] },
  { model_name: 'video', supported_endpoint_types: ['openai-video'] },
]
;(async () => {
  assert.equal(await scope.writeChatRoutes(form, 42, items), 3)
  const chat = providerConfig['deepimage-newapi-42-chat']
  const responses = providerConfig['deepimage-newapi-42-responses']
  assert.equal(chat.api, 'openai-completions')
  assert.equal(chat.baseURL, 'https://token.aikna.cn/v1')
  assert.equal(chat.apiKeyEnv, 'DEEPIMAGE_NEWAPI_42')
  assert.equal(chat.timeoutMs, 300000)
  assert.equal(chat.streamIdleTimeoutMs, 300000)
  assert.deepEqual(Array.from(chat.models, item => item.id), ['chat-a', 'chat-b'])
  assert.equal(responses.api, 'openai-responses')
  assert.deepEqual(Array.from(responses.models, item => item.id), ['responses-only'])
  assert.equal(providerConfig.userexisting.apiKeyEnv, 'USER_KEY')
  chat.models[0] = { id: 'chat-a', contextWindow: 16384, maxTokens: 2048, input: ['text'], name: '自定义名称' }
  const enriched = [
    { model_name: 'chat-a', supported_endpoint_types: ['openai'], context_window: 131072, input_modalities: ['text', 'image'], _deepImageModel: { max_output_tokens: 8192 } },
    { model_name: 'chat-b', supported_endpoint_types: ['openai'], _deepImageModel: { context_length: 64000, limit: { output: 4096 }, architecture: { input_modalities: ['text'] } } },
    { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  ]
  await scope.writeChatRoutes(form, 42, enriched)
  const updated = providerConfig['deepimage-newapi-42-chat'].models
  assert.equal(updated[0].contextWindow, 131072)
  assert.equal(updated[0].maxTokens, 8192)
  assert.deepEqual(Array.from(updated[0].input), ['text', 'image'])
  assert.equal(updated[0].name, '自定义名称')
  assert.equal(updated[1].contextWindow, 64000)
  assert.equal(updated[1].maxTokens, 4096)
  assert.deepEqual(Array.from(updated[1].input), ['text'])
  await scope.writeChatRoutes(form, 42, [
    { model_name: 'chat-a', supported_endpoint_types: ['openai'], context_window: -1, max_tokens: '9999', input_modalities: ['text', 'unrecognized'] },
    { model_name: 'chat-b', supported_endpoint_types: ['openai'] },
    { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  ])
  const preserved = providerConfig['deepimage-newapi-42-chat'].models
  assert.equal(preserved[0].contextWindow, 131072)
  assert.equal(preserved[0].maxTokens, 8192)
  assert.deepEqual(Array.from(preserved[0].input), ['text', 'image'])
  assert.equal(preserved[1].contextWindow, 64000)
  assert.deepEqual(Array.from(preserved[1].input), ['text'])
  await scope.writeChatRoutes(form, 42, [
    { model_name: 'chat-a', supported_endpoint_types: ['openai'], max_prompt_tokens: 65536, max_completion_tokens: 4096, input_modalities: ['text'] },
    { model_name: 'chat-b', supported_endpoint_types: ['openai'] },
    { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  ])
  const changed = providerConfig['deepimage-newapi-42-chat'].models[0]
  assert.equal(changed.contextWindow, 65536)
  assert.equal(changed.maxTokens, 4096)
  assert.deepEqual(Array.from(changed.input), ['text'])
  await scope.writeChatRoutes(form, 42, [
    { model_name: 'chat-a', supported_endpoint_types: ['openai'], tags: '普通标签,deepimage.context_window=262144,deepimage.max_output_tokens=16384,deepimage.input=text+image' },
    { model_name: 'chat-b', supported_endpoint_types: ['openai'], tags: 'deepimage.context_window=131072,deepimage.context_window=32768,deepimage.max_output_tokens=abc,deepimage.input=vision' },
    { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  ])
  const tagged = providerConfig['deepimage-newapi-42-chat'].models
  assert.equal(tagged[0].contextWindow, 262144)
  assert.equal(tagged[0].maxTokens, 16384)
  assert.deepEqual(Array.from(tagged[0].input), ['text', 'image'])
  assert.equal(tagged[1].contextWindow, 64000)
  assert.equal(tagged[1].maxTokens, 4096)
  assert.deepEqual(Array.from(tagged[1].input), ['text'])
  await scope.writeChatRoutes(form, 42, [
    { model_name: 'chat-a', supported_endpoint_types: ['openai'], context_window: 100000, input_modalities: ['text'], tags: 'deepimage.context_window=262144,deepimage.input=text+image' },
    { model_name: 'chat-b', supported_endpoint_types: ['openai'] },
    { model_name: 'responses-only', supported_endpoint_types: ['openai-response'] },
  ])
  assert.equal(providerConfig['deepimage-newapi-42-chat'].models[0].contextWindow, 100000)
  assert.deepEqual(Array.from(providerConfig['deepimage-newapi-42-chat'].models[0].input), ['text'])
  providerConfig['deepimage-newapi-42-chat'].timeoutMs = 450000
  await scope.writeChatRoutes(form, 42, items)
  assert.equal(providerConfig['deepimage-newapi-42-chat'].timeoutMs, 450000)
  const nativeUser = 98
  const previousClaude = { id: 'claude-example', name: 'My Claude', maxTokens: 2000 }
  providerConfig['deepimage-newapi-98-chat'] = { ...chat, apiKeyEnv: 'DEEPIMAGE_NEWAPI_98', models: [previousClaude] }
  const mixed = [
    { model_name: 'claude-example', supported_endpoint_types: ['openai','anthropic'] },
    { model_name: 'gpt-example', supported_endpoint_types: ['openai','openai-response'] },
    { model_name: 'gpt-chat-only', supported_endpoint_types: ['openai'] },
    { model_name: 'Qwen/Qwen3-VL-Reranker-8B', supported_endpoint_types: ['openai'] },
    { model_name: 'Qwen/Qwen3-Embedding-4B', supported_endpoint_types: ['openai'] },
    { model_name: 'opaque', supported_endpoint_types: ['openai'], task: 'feature-extraction', input_modalities: ['text', 'image'] },
  ]
  for (let pass = 0; pass < 2; pass++) {
    assert.equal(await scope.writeChatRoutes(form, nativeUser, mixed), 3)
    const native = providerConfig['deepimage-newapi-98-anthropic']
    assert.equal(native.api, 'anthropic-messages')
    assert.equal(native.baseURL, 'https://token.aikna.cn')
    assert.deepEqual(JSON.parse(JSON.stringify(native.models)), [previousClaude])
    assert.deepEqual(Array.from(providerConfig['deepimage-newapi-98-responses'].models, m => m.id), ['gpt-example'])
    assert.deepEqual(Array.from(providerConfig['deepimage-newapi-98-chat'].models, m => m.id), ['gpt-chat-only'])
  }
  const catalog = scope.catalogDetails(mixed, {})
  assert.equal(catalog['Qwen/Qwen3-VL-Reranker-8B'].category, 'rerank')
  assert.deepEqual(Array.from(catalog['Qwen/Qwen3-VL-Reranker-8B'].inputs), ['text','image','video'])
  assert.equal(catalog.opaque.category, 'embedding')
  assert.deepEqual(Array.from(catalog.opaque.inputs), ['text','image'])
  assert.deepEqual(Array.from(catalog['Qwen/Qwen3-Embedding-4B'].inputs), ['text'])
  assert.deepEqual(Array.from(catalog['gpt-chat-only'].inputs), [])
  const google = [{ model_name: 'gemini-example', supported_endpoint_types: ['gemini', 'openai'] }]
  for (const hasNative of [false, true]) {
    vm.runInNewContext('hostSupportsGoogle = () => ' + hasNative, scope)
    await scope.writeChatRoutes(form, 97, google)
    const profile = providerConfig['deepimage-newapi-97-' + (hasNative ? 'gemini' : 'chat')]
    assert.equal(profile.api, hasNative ? 'google-generative-ai' : 'openai-completions')
    assert.equal(profile.baseURL, hasNative ? 'https://token.aikna.cn/v1beta' : 'https://token.aikna.cn/v1')
  }
  const migrationStart = source.indexOf('    async function ensureChatTimeouts(')
  const migrationEnd = source.indexOf('    async function clearExpiredNewApiAccount(', migrationStart)
  vm.runInNewContext(source.slice(migrationStart, migrationEnd) + '\nglobalThis.ensureChatTimeouts = ensureChatTimeouts', scope)
  delete providerConfig['deepimage-newapi-42-chat'].streamIdleTimeoutMs
  delete providerConfig['deepimage-newapi-42-responses'].timeoutMs
  await scope.ensureChatTimeouts({ getSnapshot: () => ({ value: { newApiAccount: { id: 42 } } }) }, form, 42)
  assert.equal(providerConfig['deepimage-newapi-42-chat'].timeoutMs, 450000)
  assert.equal(providerConfig['deepimage-newapi-42-chat'].streamIdleTimeoutMs, 300000)
  assert.equal(providerConfig['deepimage-newapi-42-responses'].timeoutMs, 300000)
  await scope.writeChatRoutes(form, 43, items)
  assert.equal(providerConfig['deepimage-newapi-43-chat'].apiKeyEnv, 'DEEPIMAGE_NEWAPI_43')
  await scope.writeChatRoutes(form, 42, [], true)
  assert.ok(providerConfig['deepimage-newapi-43-chat'])
  assert.equal(providerConfig['deepimage-newapi-42-chat'], undefined)
  await scope.writeChatRoutes(form, 43, [], true)
  assert.equal(providerConfig['deepimage-newapi-43-chat'], undefined)
  assert.equal(providerConfig['deepimage-newapi-43-responses'], undefined)
  assert.equal(providerConfig.userexisting.apiKeyEnv, 'USER_KEY')
  const stale = { baseURL: 'https://elsewhere.example/v1', apiKeyEnv: 'USER_KEY', headers: { 'X-Old': 'private' }, models: [{ id: 'chat-a', name: 'stale' }] }
  providerConfig['deepimage-newapi-42-chat'] = stale
  providerConfig['deepimage-newapi-42-gemini'] = { ...stale, baseURL: chat.baseURL, apiKeyEnv: 'DEEPIMAGE_NEWAPI_43' }
  await scope.writeChatRoutes(form, 42, [], true)
  assert.equal(providerConfig['deepimage-newapi-42-chat'], stale)
  for (let pass = 0; pass < 2; pass++) {
    await scope.writeChatRoutes(form, 42, items)
    const replacement = providerConfig['deepimage-newapi-42-chat']
    assert.equal(replacement.baseURL, chat.baseURL)
    assert.equal(replacement.apiKeyEnv, 'DEEPIMAGE_NEWAPI_42')
    assert.equal(replacement.headers, undefined)
    assert.equal(replacement.models[0].name, undefined)
    assert.equal(providerConfig['deepimage-newapi-42-gemini'], undefined)
    assert.equal(providerConfig.userexisting.apiKeyEnv, 'USER_KEY')
  }
  let account = { id: 42, chatSyncVersion: 0, chatRoutesManaged: false }
  let accountRevision = 1, failFinal = true
  const accountForm = {
    getSnapshot: () => ({ revision: accountRevision, value: { newApiAccount: account } }),
    async mutate(ops, expected) {
      if (expected !== accountRevision || (failFinal && ops[0].value.chatSyncVersion === 2)) return false
      account = ops[0].value; accountRevision++; return true
    },
  }
  const credentials = { async set() { return { ok: true } } }
  const syncStart = source.indexOf('    async function syncExistingChat(')
  const syncEnd = source.indexOf('    function newApiAccount(', syncStart)
  assert.ok(syncStart >= 0 && syncEnd > syncStart)
  vm.runInNewContext(source.slice(syncStart, syncEnd) + '\nglobalThis.syncExistingChat = syncExistingChat', scope)
  await assert.rejects(() => scope.syncExistingChat({}, accountForm, credentials, form, { userId: 42, key: 'test', eligible: items }), /同步状态未保存/)
  assert.equal(account.chatRoutesManaged, true)
  assert.equal(account.chatSyncVersion, 0)
  assert.ok(providerConfig['deepimage-newapi-42-chat'])
  failFinal = false
  assert.equal(await scope.syncExistingChat({}, accountForm, credentials, form, { userId: 42, key: 'test', eligible: items }), 3)
  assert.equal(account.chatSyncVersion, 2)
  console.log('Chat model sync checks passed: protocols, deduplication, account switching, logout and conflicts.')
})().catch(error => { console.error(error); process.exitCode = 1 })
