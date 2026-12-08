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
  crypto: require('node:crypto'), structuredClone, newApiBase: 'https://token.aikna.cn', Set, Number, String, Error, Array, Object, Promise, newApiSession: null,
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
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname, '../shared/chat-compaction-policy.js'), 'utf8').replace('export function', 'function'), scope)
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
  videoProviders: [
    { id: 'ark-seedance', model: 'doubao-seedance-2-0-260128', apiKeyEnv: 'ARK_API_KEY' },
    { id: 'newapi:17:video:old', model: 'old', apiKeyEnv: 'DEEPIMAGE_NEWAPI_17' },
  ], defaultImageProvider: 'newapi:42:image:image-kept',
}
const models = { providers: {
  'deepimage-newapi-42-chat': { baseURL: 'https://token.aikna.cn/v1', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42', defaultContextWindow: 9999, models: [{ id: 'chat-kept', maxTokens: 777 }, { id: 'removed' }, { id: 'scoring-worker' }] },
  manual: { apiKeyEnv: 'CUSTOM' },
  renamed: { baseURL: 'https://token.aikna.cn/v1', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42', models: [{ id: 'chat-new' }], headers: { 'X-Old': 'test' } },
} }
const form = createForm(state), modelForm = createForm(models)
const credentials = { async set() { return { ok: true } } }
const bundle = { access_token: 'session', access_expires_at: 9999999999, user: { id: 42 } }
;(async () => {
  const selection = { provider: 'manual', model: 'gone' }
  scope.selectionForm = createForm(selection)
  vm.runInNewContext('hostDefaultForm = selectionForm', scope)
  const result = await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.deepEqual([result.images, result.videos, result.chats, result.audios, result.chatError], [2, 1, 2, 2, ''])
  assert.deepEqual(selection, { provider: 'deepimage-newapi-42-responses', model: 'chat-kept' })
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['narrator', 'second-narrator'])
  assert.equal(state.defaultAudioProvider, state.audioProviders[0].id)
  const manual = { id: 'manual-voice', model: 'custom', apiKeyEnv: 'CUSTOM' }
  const otherAccount = { id: 'newapi:24:audio:other', model: 'other', apiKeyEnv: 'DEEPIMAGE_NEWAPI_24' }
  state.audioProviders.push(manual, otherAccount)
  state.audioProviders[0].voice = 'my-voice'
  state.defaultAudioProvider = manual.id
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['narrator', 'second-narrator'])
  assert.equal(state.defaultAudioProvider, state.audioProviders[0].id)
  assert.equal(state.audioProviders[0].voice, undefined)
  assert.equal(state.audioProviders[0].endpoint, 'https://token.aikna.cn/v1/audio/speech')
  assert.equal(state.audioProviders[0].apiKeyEnv, 'DEEPIMAGE_NEWAPI_42')
  assert.deepEqual(Array.from(state.imageProviders, x => x.id), ['newapi:42:image:image-kept', 'newapi:42:image:image-new'])
  assert.equal(state.imageProviders[0].endpoint, 'https://token.aikna.cn/v1/images/generations')
  assert.equal(state.imageProviders[0].aliases, undefined)
  assert.equal(state.imageProviders[0].timeoutMs, undefined)
  assert.equal(state.defaultImageProvider, 'newapi:42:image:image-kept')
  assert.deepEqual(Array.from(state.videoProviders, row => row.id), ['newapi:42:video:video-new'])
  const billing = state.videoProviders[0].billing
  assert.equal(billing.quotaPerUnit, 500_000)
  assert.deepEqual(Array.from(billing.ratios), [1.2])
  assert.equal(billing.rules[0].plugin, 'alibaba')
  assert.deepEqual(Array.from(billing.rules[0].resolutions), ['720P'])
  assert.equal(models.providers['deepimage-newapi-42-responses'].defaultContextWindow, 32768)
  assert.equal(models.providers['deepimage-newapi-42-responses'].models[0].maxTokens, undefined)
  assert.deepEqual(Array.from(models.providers['deepimage-newapi-42-responses'].models, x => x.id), ['chat-kept', 'chat-new'])
  assert.deepEqual(Array.from(models.providers['deepimage-newapi-42-responses'].models[1].input), ['text', 'image'])
  assert.equal(state.newApiAccount.modelDetails['video-worker'].category, 'video')
  assert.equal(state.newApiAccount.modelDetails['scoring-worker'].category, 'other')
  assert.equal(models.providers.manual, undefined)
  assert.equal(models.providers.renamed, undefined)
  const chatRow = catalog.find(row => row.model_name === 'chat-kept')
  Object.assign(chatRow, { context_window: 1000000, max_output_tokens: 65536 })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  const early = state.newApiAccount.chatCompaction
  assert.equal(early.auto, true)
  assert.equal(early.modelPolicies.length, 2, 'only synced chat models receive policies')
  const policy = early.modelPolicies.find(row => row.model === 'chat-kept')
  assert.equal(policy.provider, 'deepimage-newapi-42-responses')
  assert.equal(policy.contextWindow, 1000000)
  assert.equal(Math.floor(policy.contextWindow * policy.thresholdRatio), 65536)
  assert.equal(policy.retainTokens, 16384)
  assert.equal(policy.maxTokens, 4096)
  assert.equal(models.providers['deepimage-newapi-42-responses'].models[0].contextWindow, 1000000)
  assert.equal(models.providers['deepimage-newapi-42-responses'].models[0].maxTokens, 65536, 'normal output capacity stays intact')
  delete chatRow.max_output_tokens
  Object.assign(chatRow, { icon: 'Qwen.Color', description: '视觉对话', context_window: 65536 })
  catalog.push({ ...chatRow, supported_endpoint_types: ['openai-response'] })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].description, '视觉对话')
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].iconUrl, '/media-desk/assets/model-icon-qwen.svg')
  assert.equal(models.providers['deepimage-newapi-42-chat'], undefined)
  assert.equal(models.providers['deepimage-newapi-42-responses'].api,'openai-responses')
  catalog.pop()
  delete chatRow.context_window
  delete chatRow.description
  state.imageProviders.push({ id: 'independent', model: 'manual-model', endpoint: 'https://manual.example', apiKeyEnv: 'DEEPIMAGE_NEWAPI_42' })
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(state.newApiAccount.modelDetails['chat-kept'].description, '')
  assert.equal(models.providers['deepimage-newapi-42-responses'].models[0].contextWindow, undefined)
  const snapshotData = () => JSON.stringify({ state, models }, (key, value) => key === 'modelSyncId' ? undefined : value)
  const snapshotOfModels = snapshotData()
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(snapshotData(), snapshotOfModels)
  tokenOnly.push({ id: 'image-kept' })
  const savedCatalog = catalog.splice(0)
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /接口类型/)
  assert.equal(snapshotData(), snapshotOfModels)
  catalog.push(...savedCatalog)
  tokenOnly.pop()
  const before = JSON.stringify({ state, models })
  await assert.rejects(() => scope.configureNewApi(bundle, form, { set: async () => ({ ok: false }) }, modelForm, 42), /密钥保存失败/)
  assert.equal(JSON.stringify({ state, models }), before)
  // Another page can commit after our accepted write but before mutate's
  // promise settles. Its value must never become our rollback receipt.
  chatRow.context_window = 262144
  let editedModel = false
  const interleavedModels = { ...modelForm, async mutate(ops, revision) {
    const accepted = await modelForm.mutate(ops, revision)
    if (accepted && !editedModel) {
      editedModel = true
      const latest = modelForm.getSnapshot()
      const id = 'deepimage-newapi-42-responses'
      await modelForm.mutate([{ op: 'set', path: ['providers', id], value: { ...latest.value.providers[id], timeoutMs: 777777 } }], latest.revision)
    }
    return accepted
  } }
  await assert.rejects(() => scope.configureNewApi(bundle, form, { set: async () => ({ ok: false }) }, interleavedModels, 42), /密钥保存失败/)
  assert.equal(editedModel, true)
  assert.equal(models.providers['deepimage-newapi-42-responses'].timeoutMs, 777777, 'preserve a route edited before mutate settles')
  delete chatRow.context_window
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  let editedMedia = false
  const interleavedMedia = { ...form, async mutate(ops, revision) {
    const accepted = await form.mutate(ops, revision)
    if (accepted && !editedMedia) {
      editedMedia = true
      const latest = form.getSnapshot()
      await form.mutate([{ op: 'set', path: ['imageProviders'], value: latest.value.imageProviders.map(row => ({ ...row, timeoutMs: 888888 })) }], latest.revision)
    }
    return accepted
  } }
  await assert.rejects(() => scope.configureNewApi(bundle, interleavedMedia, { set: async () => ({ ok: false }) }, modelForm, 42), /密钥保存失败/)
  assert.equal(state.imageProviders[0].timeoutMs, 888888, 'preserve media edited before mutate settles')
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  const beforeFailures = JSON.stringify({ state, models })
  failCatalog = true
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /catalog unavailable/)
  assert.equal(JSON.stringify({ state, models }), beforeFailures)
  failCatalog = false
  expiredSelf = true
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 42), /登录会话已失效/)
  assert.equal(JSON.stringify({ state, models }), beforeFailures)
  expiredSelf = false
  await assert.rejects(() => scope.configureNewApi(bundle, form, credentials, modelForm, 43), /当前账户已更换/)
  assert.equal(JSON.stringify({ state, models }), beforeFailures)
  catalog.length = 0
  await scope.configureNewApi(bundle, form, credentials, modelForm)
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), ['second-narrator'])
  tokenOnly.length = 0
  statusRequests = 0
  const empty = await scope.configureNewApi(bundle, form, credentials, modelForm, undefined, { user: { id: 42, username: 'test' }, status: { quota_display_type: 'CNY' } })
  assert.deepEqual([empty.images, empty.videos, empty.chats, empty.audios], [0, 0, 0, 0])
  assert.deepEqual(Array.from(state.audioProviders, item => item.model), [])
  assert.equal(state.defaultAudioProvider, '')
  assert.deepEqual(Array.from(state.imageProviders, x => x.id), [])
  assert.equal(state.videoProviders.length, 0)
  assert.equal(state.defaultImageProvider, '')
  assert.equal(models.providers['deepimage-newapi-42-responses'], undefined)
  assert.equal(models.providers.manual, undefined)
  assert.equal(models.providers.renamed, undefined)
  assert.deepEqual(selection, { provider: '', model: '' })
  assert.equal(state.newApiAccount.chatCompaction.modelPolicies.length, 0, 'full refresh also removes obsolete compaction policies')
  assert.equal(statusRequests, 0)
  scope.happywanInputs = (await import('../src/video-pricing.js')).relayVideoInputs
  scope.referencePolicy = (await import('../src/reference-limits.js')).syncedVideoReferenceLimits
  vm.runInNewContext('videoReferencePolicy = referencePolicy', scope)
  vm.runInNewContext('videoInputTypes = happywanInputs', scope)
  catalog.push({ model_name: 'happywan', supported_endpoint_types: ['alibaba-video', 'openai', 'openai-video'], enable_groups: ['a'] })
  const happywan = await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(happywan.videos, 1)
  assert.equal(happywan.chats, 0)
  assert.equal(state.videoProviders[0].model, 'happywan')
  assert.equal(state.videoProviders[0].referenceLimits.image,50)
  assert.equal(state.videoProviders[0].referenceLimits.seconds,45)
  state.videoProviders[0].referenceLimits.image=9
  await scope.configureNewApi(bundle, form, credentials, modelForm, 42)
  assert.equal(state.videoProviders[0].referenceLimits.image,50, 'login sync replaces obsolete reference limits')
  assert.equal(state.newApiAccount.modelDetails.happywan.category, 'video')
  console.log('Model refresh checks passed: all model types, full replacement, removals and failure safety.')
})().catch(error => { console.error(error); process.exitCode = 1 })
