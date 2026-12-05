import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Settings } from '../media-desk/src/settings.js'
import { modelInfo } from '../media-desk/src/ai.js'
import { streamChat, textCatalog, translateChat } from '../media-desk/src/toonflow-text.js'

function response() {
  const res = new EventEmitter()
  res.output = ''
  res.writeHead = () => { res.headersSent = true }
  res.write = value => { res.output += value }
  res.end = value => { res.output += value || ''; res.writableEnded = true }
  return res
}

const settings = { readRaw: async () => ({ modelDefaults: { text: { provider: 'provider', model: 'model' } } }) }

test('uses configured model metadata and reports unavailable catalogs', async () => {
  const llm = { listProviders: async () => [{ id: 'provider' }], listModels: async () => [{ id: 'model' }], resolveModelInfo: async () => ({ context: { contextWindow: 8192 }, defaultMaxTokens: 2048 }) }
  const [model] = await textCatalog({ get: () => llm }, settings)
  assert.equal(model.isDefault, true)
  assert.equal(model.contextWindow, 8192)
  assert.equal(model.maxOutputTokens, 2048)
  await assert.rejects(textCatalog({ get: () => null }, settings), /不可用/)
  await assert.rejects(textCatalog({ get: () => ({ ...llm, listModels: async () => { throw new Error('offline') } }) }, settings), /无法读取任何文字模型服务商/)
})

test('a full sync clears stale workspace defaults and excludes host-only routes from the canvas and Agent', async t => {
  const root = await mkdtemp(join(tmpdir(), 'full-model-sync-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const file = join(root, 'settings.json')
  await writeFile(file, JSON.stringify({ shotCount: 12, modelDefaults: { text: { provider: 'direct', model: 'retired' }, video: 'ark-seedance', image: 'newapi:7:image:cover' } }))
  const providerId = 'deepimage-newapi-7-chat'
  const account = { id: 7, modelSyncId: 'first', modelDetails: { chat: { providerId }, cover: { endpoints: ['image-generation'] } } }
  const store = new Settings(root, null, () => account)
  const providers = { [providerId]: { models: [{ id: 'chat' }] } }
  const services = {
    settings: { describe: () => [{ ns: 'llm-pi-ai', value: { providers } }, { ns: 'tool-media-generation', value: { newApiAccount: account } }] },
    llm: { listProviders: async () => [{ id: providerId }, { id: 'direct' }], listModels: async () => [{ id: 'chat' }, { id: 'retired' }] },
    agentDefaultModel: { currentSelection: () => ({ provider: providerId, model: 'chat' }) },
  }
  const ctx = { get: name => services[name] }
  assert.deepEqual((await textCatalog(ctx, store, account)).map(row => row.model), ['chat'])
  const saved = JSON.parse(await readFile(file, 'utf8'))
  assert.deepEqual(saved.modelDefaults, { text: null, image: 'newapi:7:image:cover', audio: '', video: '' })
  assert.equal(saved.shotCount, 12)
  assert.equal(modelInfo(ctx, { provider: 'direct', model: 'retired' }), null)
  assert.equal(modelInfo(ctx).provider, providerId)
  delete providers[providerId]
  account.modelSyncId = 'empty'
  account.modelDetails = {}
  assert.deepEqual((await textCatalog(ctx, store, account)).map(row => row.provider).filter(Boolean), [])
  assert.equal((await store.readRaw()).modelDefaults.image, '')
  assert.equal(modelInfo(ctx), null)
})

test('an unavailable provider does not hide models from other providers', async () => {
  const llm = {
    listProviders: async () => [{ id: 'offline' }, { id: 'provider' }],
    listModels: async id => { if (id === 'offline') throw new Error('offline'); return [{ id: 'model', inputModalities: ['text', 'image'] }] },
    resolveModelInfo: async () => ({ inputModalities: ['text', 'image'] }),
  }
  const models = await textCatalog({ get: () => llm }, settings)
  assert.equal(models.length, 1)
  assert.equal(models[0].model, 'model')
  assert.deepEqual(models[0].inputModalities, ['text', 'image'])
})

test('rejects unsupported media and external image URLs instead of discarding them', () => {
  for (const content of [[{ type: 'image_url' }], [{ type: 'image_url', image_url: { url: 'https://example.com/image.png' } }], [{ type: 'file' }]]) {
    assert.throws(() => translateChat({ stream: true, messages: [{ role: 'user', content }] }, { provider: 'p', model: 'm' }), error => error.status === 400)
  }
})

test('passes user and tool-result images to the configured vision model as local attachments', async () => {
  const seen = [], saved = []
  const llm = {
    listProviders: async () => [{ id: 'provider' }],
    listModels: async () => [{ id: 'model', inputModalities: ['text', 'image'] }],
    resolveModelInfo: async () => ({ inputModalities: ['text', 'image'] }),
    prepareCall: async config => ({ config, async *stream(options) { seen.push(options); yield { type: 'finish', reason: { kind: 'stop' } } } }),
  }
  const attachments = { saveImages: async inputs => { saved.push(inputs); return inputs.map((_, i) => ({ id: `image-${saved.length}-${i}` })) } }
  const ctx = { get: name => name === 'llm' ? llm : name === 'attachments' ? attachments : null }
  const [model] = await textCatalog(ctx, settings)
  const image = { type: 'image_url', image_url: { url: 'data:image/png;base64,aGVsbG8=' } }
  await streamChat(ctx, settings, { model: model.id, stream: true, messages: [
    { role: 'user', content: [{ type: 'text', text: '参考图' }, image] },
    { role: 'assistant', tool_calls: [{ type: 'function', id: 'read-1', function: { name: 'read', arguments: '{}' } }] },
    { role: 'tool', tool_call_id: 'read-1', content: [{ type: 'text', text: '读取成功' }, image] },
  ] }, {}, response())
  assert.equal(saved.length, 2)
  assert.equal(saved[0][0].mediaType, 'image/png')
  assert.equal(saved[0][0].data.toString(), 'hello')
  assert.deepEqual(seen[0].messages[0].content, [{ type: 'text', text: '参考图' }, { type: 'image', attachment: { id: 'image-1-0' } }])
  assert.deepEqual(seen[0].messages[2].content[1], { type: 'image', attachment: { id: 'image-2-0' } })
})

test('reports when a text-only model cannot accept images without saving or sending them', async () => {
  let called = false
  const llm = { listProviders: async () => [{ id: 'provider' }], listModels: async () => [{ id: 'model', inputModalities: ['text'] }], resolveModelInfo: async () => ({ inputModalities: ['text'] }), prepareCall: async () => ({ inputModalities: ['text'], stream() { called = true } }) }
  const ctx = { get: name => name === 'llm' ? llm : { saveImages: async () => { called = true } } }
  const [model] = await textCatalog(ctx, settings)
  await assert.rejects(streamChat(ctx, settings, { model: model.id, stream: true, messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'data:image/png;base64,aGVsbG8=' } }] }] }, {}, response()), error => error.status === 400 && /未声明支持图片/.test(error.message))
  assert.equal(called, false)
})

test('uses the prepared adapter capability when configuration changes after catalog discovery', async () => {
  let saved = false, sent = false
  const llm = {
    listProviders: async () => [{ id: 'provider' }],
    listModels: async () => [{ id: 'model', inputModalities: ['text', 'image'] }],
    resolveModelInfo: async () => ({ inputModalities: ['text', 'image'] }),
    prepareCall: async () => ({ inputModalities: ['text'], stream() { sent = true } }),
  }
  const ctx = { get: name => name === 'llm' ? llm : { saveImages: async () => { saved = true } } }
  const [model] = await textCatalog(ctx, settings)
  await assert.rejects(streamChat(ctx, settings, { model: model.id, stream: true, messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,aGVsbG8=' } }] }] }, {}, response()), /未声明支持图片/)
  assert.equal(saved, false)
  assert.equal(sent, false)
})

test('accepts the supported image MIME types and both image URL forms', () => {
  for (const type of ['png', 'jpeg', 'webp', 'gif']) for (const object of [false, true]) {
    const url = `data:image/${type};base64,aGVsbG8=`
    const result = translateChat({ stream: true, messages: [{ role: 'user', content: [{ type: 'image_url', image_url: object ? { url } : url }] }] }, { provider: 'p', model: 'm' })
    assert.equal(result.messages[0].content[0].mediaType, `image/${type}`)
    assert.equal(result.messages[0].content[0].data.toString(), 'hello')
  }
})

test('preserves signed tool calls through a unique bridge ID', async () => {
  const root = await mkdtemp(join(tmpdir(), 'toonflow-replay-'))
  const seen = []
  const llm = {
    listProviders: async () => [{ id: 'provider' }], listModels: async () => [{ id: 'model' }],
    resolveModelInfo: async () => ({ context: { contextWindow: 8192 }, defaultMaxTokens: 2048 }),
    prepareCall: async config => ({ config, async *stream(options) {
      seen.push(options)
      if (seen.length === 1) {
        yield { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'thinking' } }
        yield { type: 'block-end', index: 1, block: { type: 'tool-call', id: 'call|native', name: 'lookup', arguments: '{"q":"x"}' } }
        yield { type: 'finish', reason: { kind: 'tool-calls' }, replayState: { response: {}, blocks: [{ type: 'reasoning' }, { type: 'tool-call', thoughtSignature: 'signed' }] } }
      } else yield { type: 'finish', reason: { kind: 'stop' } }
    } }),
  }
  const ctx = { get: () => llm }
  const [model] = await textCatalog(ctx, settings)
  const first = response()
  await streamChat(ctx, settings, { model: model.id, stream: true, max_tokens: 100, messages: [{ role: 'user', content: 'x' }] }, {}, first, root)
  const call = JSON.parse(first.output.split('\n').find(line => line.includes('tool_calls')).slice(6)).choices[0].delta.tool_calls[0]
  assert.match(call.id, /^tf_[a-f0-9]{32}$/)
  await streamChat(ctx, settings, { model: model.id, stream: true, messages: [
    { role: 'user', content: 'x' },
    { role: 'assistant', tool_calls: [call] },
    { role: 'tool', tool_call_id: call.id, content: 'result' },
  ] }, {}, response(), root)
  assert.equal(seen[0].maxTokens, 100)
  assert.equal(seen[1].messages[1].source.replayState.blocks[1].thoughtSignature, 'signed')
  assert.equal(seen[1].messages[2].toolCallId, 'call|native')
})
