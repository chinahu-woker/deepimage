import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../integrations/autodl-comfyui/plugin.js', import.meta.url), 'utf8')
const plugin = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
const id = 'minimax_h3_lightx2v_no_pic'
const current = { uuid: id, price_type: 'minimax_h3', billing_config: { minimax_h3: [
  { resolution: '480p', price: 40, off_peak_price: 30 }, { resolution: '768p', price: 50, off_peak_price: 40 },
] } }
function context(inputs, workflow_id = id) {
  const intent = plugin.native.submit({ params: { workflow_id }, body: { kind: 'json', value: inputs } })
  assert.equal(intent.model, 'autodl-comfyui')
  return { ...intent, baseUrl: plugin.meta.baseUrl, apiKey: 'fixture' }
}
const success = data => ({ code: 'Success', data })
const file = { url: 'https://example.org/test.mp4', type: 'video', file_type: 'mp4', output_type: 'output' }
const result = (...results) => success({ task_id: 'example', status: 'completed', duration: 999, results })
function clock(iso, fn) { globalThis.utils = { unixNow: () => Date.parse(iso) / 1000, fetch: fn } }
function finish(ctx, state, body) {
  const parsed = plugin.parseTaskResult({ ...ctx, taskId: 'example', state }, body)
  return plugin.extractUsageOnComplete(ctx, { status: parsed.status, plugin_state: parsed.state }, body)
}
test('native request, live price check, peak boundaries and final settlement use original seconds', () => {
  const ctx = context({ prompt: '雨停了', resolution: '480p竖' })
  const read = req => { assert.deepEqual(req, { url: plugin.meta.baseUrl + '/workflows/' + id }); return { body: success(current) } }
  clock('2026-11-21T23:59:59Z', read)
  assert.deepEqual(plugin.extractUsage(ctx), { milli_cny: 150 })
  clock('2026-11-22T00:00:00Z', read)
  assert.deepEqual(plugin.extractUsage(ctx), { milli_cny: 200 })
  const req = plugin.buildSubmitRequest(ctx)
  assert.equal(req.headers.Authorization, 'fixture')
  assert.equal(req.url, plugin.meta.baseUrl + '/comfyui_workflow/' + id)
  assert.deepEqual(req.body, { prompt: '雨停了', resolution: '480p竖', duration: 5 })
  const { state } = plugin.parseSubmitResponse(ctx, { body: success({ task_id: 'example', created_at: '2026-11-23 00:00:00' }) })
  assert.deepEqual(finish(ctx, state, result(file)), { milli_cny: 150 })
  clock('2026-11-22T00:00:00Z', () => ({ body: success({ ...current, billing_config: { minimax_h3: [{ resolution: '480p', price: 90 }] } }) }))
  assert.throws(() => plugin.buildSubmitRequest(ctx), /价格已变更/)
})
test('allowlisted workflows and scalar inputs', () => {
  for (const invalid of [ { prompt: {} }, { prompt: '' }, { prompt: 'x', duration: 19 }, { prompt: 'x', resolution: '4K' }, { prompt: 'x', price: 0 } ]) assert.throws(() => context(invalid))
  assert.throws(() => context({}, '__proto__'))
  assert.throws(() => context({ ref_image: 'file:///test', ref_video: 'https://example.org/video' }, 'wan2.2animate-v4-motion_retargeting'))
})
function bytes(buffer) {
  return req => {
    assert.equal(req.headers.Authorization, undefined)
    const at = Number(/^bytes=(\d+)-/.exec(req.headers.Range)[1])
    const v = buffer.subarray(at, at + 65536)
    return { status: 206, headers: { 'Content-Range': 'bytes ' + at + '-' + (at + v.length - 1) + '/' + buffer.length }, body: Uint8Array.from(v).buffer }
  }
}
test('IndexTTS2 bills from WAV duration with its minimum', () => {
  const ctx = context({ prompt_simple: 'https://example.org/voice.wav', prompt_text: '你好' }, 'indextts2-v1')
  const wav = Buffer.alloc(44)
  wav.write('RIFF'); wav.write('WAVE', 8); wav.write('fmt ', 12); wav.writeUInt32LE(16,16); wav.writeUInt32LE(32000,28); wav.write('data',36)
  clock('2026-11-22T00:00:00Z', bytes(wav))
  const { state } = plugin.parseSubmitResponse(ctx, { body: success({ task_id: 'example' }) })
  for (const seconds of [0.5, 20]) {
    wav.writeUInt32LE(32000 * seconds,40)
    assert.deepEqual(finish(ctx, state, result({ ...file, type: 'audio', file_type: 'wav' })), { milli_cny: Math.max(10, seconds) })
  }
})
test('Wan meters movie duration when moov follows a large mdat', () => {
  const ctx = context({ ref_image: 'https://example.org/a', ref_video: 'https://example.org/b' }, 'wan2.2animate-v4-motion_retargeting')
  const mp4 = Buffer.alloc(70036)
  mp4.writeUInt32BE(70000); mp4.write('mdat',4); mp4.writeUInt32BE(36,70000); mp4.write('moov',70004)
  mp4.writeUInt32BE(28,70008); mp4.write('mvhd',70012); mp4.writeUInt32BE(1000,70028); mp4.writeUInt32BE(2250,70032)
  clock('2026-11-22T00:00:00Z', bytes(mp4))
  const { state } = plugin.parseSubmitResponse(ctx, { body: success({ task_id: 'example' }) })
  assert.deepEqual(finish(ctx, state, result(file)), { milli_cny: 90 })
})
test('multiple output files and query errors keep gateway ownership and do not leak upstream URLs', () => {
  const ctx = { taskId: 'example' }
  const body = result(file, { ...file, output_type: 'temp' }, { ...file, type: 'audio', file_type: 'wav' })
  const task = { task_id: 'gateway-id', status: 'SUCCESS', data: body }
  const artifacts = { 'output-1': { url: '/own/1' }, 'output-2': { url: '/own/2' } }
  assert.deepEqual(plugin.native.result({ artifacts }, task).results.map(f => f.url), ['/own/1','/own/2'])
  assert.deepEqual(plugin.buildContentRequest({ data: body, artifactKey: 'output-2', clientRequest: { method: 'GET' } }), { url: file.url, method: 'GET', credentialless: true })
  assert.throws(() => plugin.parseTaskResult(ctx, { code: 'AuthorizeFailed' }))
  assert.throws(() => plugin.parseTaskResult({ taskId: 'other' }, body))
  assert.equal(plugin.parseTaskResult(ctx, success({ task_id: 'example', status: 'FAILED' })).status, 'FAILURE')
})
test('synced workflow IDs use live input rules, prices and seconds before submitting', () => {
  const workflow_id = 'new-h3-fixture'
  const fields = { prompt: { type:'prompt', required:true }, duration:{ type:'integer', min:1, max:15, default:5 }, resolution:{ type:'enum', default:'480p竖', options:['480p竖'] } }
  const live = { ...current, uuid:workflow_id, input_rules:fields }
  clock('2026-11-22T00:00:00Z', () => ({ body:success(live) }))
  const quote = { kind:'minimax_h3', peak:40, offPeak:30, minimum:0, seconds:5 }
  const decode = (q, inputs = { prompt:'车站' }) => ({ ...plugin.native.catalogSubmit({ params:{workflow_id}, body:{kind:'json', value:{ inputs, quote:q }} }), baseUrl:plugin.meta.baseUrl, apiKey:'fixture' })
  assert.deepEqual(plugin.buildSubmitRequest(decode(quote)).body, { prompt:'车站', duration:5, resolution:'480p竖' })
  assert.deepEqual(plugin.extractUsage(decode(quote)), { milli_cny:200 })
  for (const altered of [{peak:0}, {minimum:5}, {seconds:1}, {kind:'audio_sec_cost',seconds:null}]) assert.throws(() => plugin.buildSubmitRequest(decode({...quote,...altered})))
  assert.throws(() => plugin.buildSubmitRequest(decode(quote, { prompt:'车站', duration:200 })))
})
