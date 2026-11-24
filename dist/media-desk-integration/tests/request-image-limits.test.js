import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'
import test from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import { installRequestImageLimits } from '../src/request-image-limits.js'

const modules = resolve('node_modules/.pnpm')
const dirs = await readdir(modules)
const runtime = async (name, entry = 'lib/index.js') => {
  const directory = dirs.find(item => item.startsWith(name.replace('/', '+') + '@'))
  assert.ok(directory, 'missing Harness dependency ' + name)
  return import(pathToFileURL(resolve(modules, directory, 'node_modules', name, entry)))
}

test('replays historical images after switching models without modifying stored originals', async () => {
  const { default: sharp } = await runtime('sharp', 'dist/index.mjs')
  const { LocalAttachmentStore } = await runtime('@deepseek-ai/dsh-attachment-local')
  const { LlmRuntime } = await runtime('@deepseek-ai/dsh-llm')
  const pi = await runtime('@deepseek-ai/dsh-llm-pi-ai')
  const home = await mkdtemp(resolve(tmpdir(), 'deepoperation-images-'))
  const server = createServer()
  const seen = []
  server.on('request', async (req, res) => {
    try {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const body = JSON.parse(Buffer.concat(chunks))
      const dims = await Promise.all(body.messages.flatMap(message => (Array.isArray(message.content) ? message.content : []).filter(block => block.type === 'image_url').map(block => sharp(Buffer.from(block.image_url.url.split(',')[1], 'base64')).metadata())))
      seen.push({ model: body.model, dims })
      if (body.model === 'claude-switch' && dims.length > 20 && dims.some(({ width, height }) => Math.max(width, height) > 3000)) {
        res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'many-image requests: 3000 pixels', type: 'invalid_request_error' } }))
      } else {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' })
        res.end('data: ' + JSON.stringify({ id: 'chatcmpl-1', object: 'chat.completion.chunk', created: 1, model: body.model, choices: [{ index: 0, delta: { content: 'ok' }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n')
      }
    } catch { res.writeHead(500).end() }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const ctx = new Context()
    const attachments = new LocalAttachmentStore(ctx, { dshHome: home })
    const llm = new LlmRuntime(ctx)
    const profiles = pi.Config({ providers: { 'test-gateway': { api: 'openai-completions', baseURL: 'http://127.0.0.1:' + server.address().port + '/v1', apiKeyEnv: 'IMAGE_TEST_KEY', models: [{ id: 'old-model', input: ['text', 'image'] }, { id: 'claude-switch', input: ['text', 'image'] }] } } })
    let adapter
    const register = llm.registerAdapter.bind(llm)
    llm.registerAdapter = (routes, value) => { adapter = value; return register(routes, value) }
    pi.apply({
      llm,
      inject() {},
      on() {},
      waterfall(_event, _request, _headers, next) { return next() },
      fiber: {},
      get(name) {
        if (name === 'attachments') return attachments
        if (name === 'credentials') return { resolve: async () => ({ value: 'local-test-only' }) }
      },
    }, profiles)
    const sourceImage = (width, height) => sharp({ create: { width, height, channels: 3, background: 'green' } }).png().toBuffer()
    const refs = await Promise.all([[4500, 600], [650, 4200], [1200, 800]].map(async ([width, height]) => attachments.saveImage({ data: await sourceImage(width, height), mediaType: 'image/png' })))
    assert.deepEqual(refs.map(ref => [ref.width, ref.height]), [[4500, 600], [650, 4200], [1200, 800]])
    const messages = Array.from({ length: 23 }, (_, index) => ({ role: 'user', content: [{ type: 'image', attachment: refs[index % refs.length] }] }))
    messages.push({ role: 'user', content: [{ type: 'text', text: 'Continue with the existing images.' }] })
    const invoke = async model => {
      const call = await adapter.prepareCall('test-gateway', model)
      const events = []
      for await (const event of call.stream({ provider: 'test-gateway', model, messages, maxTokens: 16 })) events.push(event)
      return events
    }
    assert.match(JSON.stringify(await invoke('old-model')), /"ok"/)
    const rejected = await invoke('claude-switch')
    assert.match(JSON.stringify(rejected), /3000 pixels/, JSON.stringify(seen.map(({ model, dims }) => [model, dims.length, dims.slice(0, 3).map(d => [d.width, d.height])])))
    assert.ok(seen[1].dims.some(({ width, height }) => Math.max(width, height) > 3000))
    const restore = installRequestImageLimits(attachments, llm)
    try {
      assert.match(JSON.stringify(await invoke('claude-switch')), /"ok"/)
      assert.equal(seen[2].dims.length, 23)
      assert.deepEqual(seen[2].dims.slice(0, 3).map(({ width, height }) => [width, height]), [[3000, 400], [464, 3000], [1200, 800]])
      assert.equal(llm.imageRequestTarget('test-gateway', 'claude-switch', refs[0]).width, 3000)
      assert.equal((await sharp((await attachments.readImage(refs[0])).data).metadata()).width, 4500)
    } finally { restore() }
    assert.equal(llm.imageRequestTarget('test-gateway', 'claude-switch', refs[0]).width, 4500)
  } finally {
    server.closeAllConnections()
    await new Promise(resolve => server.close(resolve))
    await rm(home, { recursive: true, force: true })
  }
})
