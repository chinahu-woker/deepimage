const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync(require('node:path').join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    const chatRoutes = [')
const end = source.indexOf('    function newApiAccount(', start)
const catalog = [
  { model_name: 'image-kept', supported_endpoint_types: ['image-generation'] },
  { model_name: 'image-new', supported_endpoint_types: ['image-generation'] },
  { model_name: 'video-new', supported_endpoint_types: ['openai-video'], enable_groups: ['a'], billing_plugin_variants: [{
    plugin_key: 'alibaba', billing_mode: 'tiered_expr', billing_expr: 'tier("video", u("seconds") * 0.1)', billing_usage_schema: { resolution: { enum: ['720P'] } },
  }] },
  { model_name: 'chat-kept', supported_endpoint_types: ['openai'] },
  { model_name: 'chat-new', supported_endpoint_types: ['openai'], input_modalities: ['text', 'image'] },
  { model_name: 'video-worker', model_type: 'video', supported_endpoint_types: ['openai'] },
  { model_name: 'scoring-worker', pipeline_tag: 'text_classification', supported_endpoint_types: ['openai'], output_modalities: ['text'] },
  { model_name: 'narrator', supported_endpoint_types: ['openai', 'audio-speech'] },
  { model_name: 'dictation', supported_endpoint_types: ['openai', 'audio-transcription'], output_modalities: ['text'] },
  { model_name: 'Qwen/Qwen3-ASR-1.7B', supported_endpoint_types: ['openai'] },
  { model_name: 'unavailable-voice', supported_endpoint_types: ['audio-speech'] },
]
const tokenOnly = [{ id: 'second-narrator', supported_endpoint_types: ['audio-speech'] }]
let failCatalog = false, expiredSelf = false, statusRequests = 0
const scope = {
  newApiBase: 'https://token.aikna.cn', Set, Number, String, Error, Array, Object, Promise, newApiSession: null,
  defaults: () => ({}), newApiAccount: user => ({ id: user.id, username: user.username }), isExpiredNewApiSession: error => error?.message === '登录会话已失效，请重新登录。',
  async newApiRequest(route) {
    if (route === '/api/pricing') { if (failCatalog) throw Error('catalog unavailable'); return { data: catalog, auto_groups: ['a', 'b'], group_ratio: { a: 1.2, b: 2 } } }
    if (route === '/api/token/search?keyword=deepImage&page_size=100') return { data: { items: [{ id: 1, name: 'deepImage', status: 1, group: 'auto' }], total: 1 } }
    if (route === '/api/token/1/key') return { data: { key: 'sk-test' } }
    if (route === '/v1/models') return { data: [...catalog.filter(item => item.model_name !== 'unavailable-voice').map(item => ({ id: item.model_name })), ...tokenOnly] }
    if (route === '/api/user/self') { if (expiredSelf) throw Error('登录会话已失效，请重新登录。'); return { data: { id: 42, username: 'test' } } }
    if (route === '/api/status') { statusRequests++; return { data: { quota_per_unit: 500_000, quota_display_type: 'CNY', usd_exchange_rate: 7 } } }
    throw Error('Unexpected request')
  },
}
vm.runInNewContext(source.slice(start, end) + '\nglobalThis.configureNewApi = configureNewApi', scope)
function createForm(value) {
  let revision = 1
  return {
    getSnapshot: () => ({ status: 'ready', writable: true, revision, value }),
    async mutate(ops, expected) {
      if (expected !== revision) return false
      for (const { op, path, value: next } of ops) {
        let target = value
        for (const part of path.slice(0, -1)) target = target[part]
        if (op === 'set') target[path.at(-1)] = next
        else if (op === 'unset') delete target[path.at(-1)]
      }
      revision++
      return true
    },
  }
}
const state = {
  newApiAccount: { id: 42, chatSyncVersion: 1, chatRoutesManaged: true },
  imageProviders: [
    { id: 'manual', model: 'manual', apiKeyEnv: 'CUSTOM' },
    { id: 'newapi:42:image:image-kept', model: 'image-kept', endpoint: 'https://custom.example', timeoutMs: 12345 },
    { id: 'newapi:42:image:removed', model: 'removed' },
    { id: 'renamed-revoked', model: 'removed', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' },
    { id: 'renamed-kept', model: 'image-kept', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' },
  ],
  videoProviders: [], defaultImageProvider: 'newapi:42:image:image-kept',
}
const models = { providers: {
  'deepimage-newapi-42-chat': { baseURL: 'https://token.aikna.cn/v1', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42', defaultContextWindow: 9999, models: [{ id: 'chat-kept', maxTokens: 777 }, { id: 'removed' }, { id: 'scoring-worker' }] },
  manual: { apiKeyEnv: 'CUSTOM' },
} }
const form = createForm(state), modelForm = createForm(models)
const credentials = { async set() { return { ok: true } } }
const bundle = { access_token: 'session', access_expires_at: 9999999999, user: { id: 42 } }
;(async () => {
  const result = await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.deepEqual([result.images, result.videos, result.chats, result.audios, result.chatError], [2, 1, 2, 2, ''])
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['narrator', 'second-narrator'])
  assert.equal(state.defaultAudioProvider, state.audioProviders[0].id)
  const manual = { id: 'manual-voice', model: 'custom', apiKeyEnv: 'CUSTOM' }
  const otherAccount = { id: 'newapi:24:audio:other', model: 'other', apiKeyEnv: 'DEEPIMAGE_NEWAPI_24' }
  state.audioProviders.push(manual, otherAccount)
  state.audioProviders[0].voice = 'my-voice'
  state.defaultAudioProvider = manual.id
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['custom', 'other', 'narrator', 'second-narrator'])
  assert.equal(state.defaultAudioProvider, manual.id)
  assert.equal(state.audioProviders[2].voice, 'my-voice')
  assert.equal(state.audioProviders[2].endpoint, 'https://token.aikna.cn/v1/audio/speech')
  assert.equal(state.audioProviders[2].apiKeyEnv, 'DEEPIMAGE_NEWAPI_42')
  assert.deepEqual(Array.from(state.imageProviders, x => x.id), ['manual', 'newapi:42:image:image-kept', 'newapi:42:image:image-new'])
  assert.equal(state.imageProviders[1].endpoint, 'https://token.aikna.cn/v1/images/generations')
  assert.deepEqual(Array.from(state.imageProviders[1].aliases), ['renamed-kept'])
  assert.equal(state.imageProviders[1].timeoutMs, 12345)
  assert.equal(state.defaultImageProvider, 'newapi:42:image:image-kept')
  assert.equal(state.videoProviders[0].model, 'video-new')
  const billing = state.videoProviders[0].billing
  assert.equal(billing.quotaPerUnit, 500_000)
  assert.deepEqual(Array.from(billing.ratios), [1.2])
  assert.equal(billing.rules[0].plugin, 'alibaba')
  assert.deepEqual(Array.from(billing.rules[0].resolutions), ['720P'])
  assert.equal(models.providers['deepimage-newapi-42-chat'].defaultContextWindow, 9999)
  assert.equal(models.providers['deepimage-newapi-42-chat'].models[0].maxTokens, 777)
  assert.deepEqual(Array.from(models.providers['deepimage-newapi-42-chat'].models, x => x.id), ['chat-kept', 'chat-new'])
  assert.deepEqual(Array.from(models.providers['deepimage-newapi-42-chat'].models[1].input), ['text', 'image'])
  assert.equal(state.newApiAccount.modelDetails['video-worker'].category, 'video')
  assert.equal(state.newApiAccount.modelDetails['scoring-worker'].category, 'other')
  assert.equal(models.providers.manual.apiKeyEnv, 'CUSTOM')
  const chatRow = catalog.find(row => row.model_name === 'chat-kept')
  Object.assign(chatRow, { icon: 'Qwen.Color', description: '视觉对话', context_window: 65536 })
  catalog.push({ ...chatRow, supported_endpoint_types: ['openai-response'] })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].description, '视觉对话')
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].iconUrl, '/media-desk/assets/model-icon-qwen.svg')
  assert.equal(models.providers['deepimage-newapi-42-responses'], undefined)
  catalog.pop()
  delete chatRow.context_window
  delete chatRow.description
  state.imageProviders.push({ id: 'independent', model: 'manual-model', endpoint: 'https://manual.example', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].description, '')
  assert.equal(models.providers['deepimage-newapi-42-chat'].models[0].contextWindow, undefined)
  const snapshotOfModels = JSON.stringify({ state, models })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(JSON.stringify({ state, models }), snapshotOfModels)
  tokenOnly.push({ id: 'image-kept' })
  const savedCatalog = catalog.splice(0)
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /接口类型/)
  assert.equal(JSON.stringify({ state, models }), snapshotOfModels)
  catalog.push(...savedCatalog)
  tokenOnly.pop()
  const before = JSON.stringify({ state, models })
  failCatalog = true
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /catalog unavailable/)
  assert.equal(JSON.stringify({ state, models }), before)
  failCatalog = false
  expiredSelf = true
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /登录会话已失效/)
  assert.equal(JSON.stringify({ state, models }), before)
  expiredSelf = false
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 43), /当前账户已更换/)
  assert.equal(JSON.stringify({ state, models }), before)
  catalog.length = 0
  await scope.configureNewApi(bundle, form, credentials, modelForm)
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['custom', 'other', 'second-narrator'])
  tokenOnly.length = 0
  statusRequests = 0
  const empty = await scope.configureNewApi(bundle, form, credentials, modelForm, 42, { user: { id: 42, username: 'test' }, status: { quota_display_type: 'CNY' } })
  assert.deepEqual([empty.images, empty.videos, empty.chats, empty.audios], [0, 0, 0, 0])
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['custom', 'other'])
  assert.equal(state.defaultAudioProvider, manual.id)
  assert.deepEqual(Array.from(state.imageProviders, x => x.id), ['manual', 'independent'])
  assert.equal(state.videoProviders.length, 0)
  assert.equal(state.defaultImageProvider, '')
  assert.equal(models.providers['deepimage-newapi-42-chat'], undefined)
  assert.equal(models.providers.manual.apiKeyEnv, 'CUSTOM')
  assert.equal(statusRequests, 0)
  console.log('Model refresh checks passed: all model types, preservation, removals and failure safety.')
})().catch(error => { console.error(error); process.exitCode = 1 })
