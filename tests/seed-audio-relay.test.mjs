import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const source = await readFile(new URL('../integrations/seed-audio/plugin.js', import.meta.url))
const adapter = await import('data:text/javascript;base64,' + source.toString('base64'))
const model = adapter.meta.models[0]
const text = { type: 'text', text: '你好' }
const ref = (type, role) => ({type, role, [type]: {url: 'https://media.example/test'}})

for (const [mode, content] of [
  ['audio', [text]], ['audio', [text, ref('audio_url', 'reference_audio')]],
  ['video_reference', [text, ref('video_url', 'reference_video')]],
  ['dubbing', [ref('video_url', 'dubbing_video')]], ['separation', [text, ref('audio_url', 'separate_audio')]]
]) {
  test('duration billing for ' + mode + '/' + content.length, () => {
    const intent = adapter.native.generate({ body: { kind: 'json', value: {model, content} } })
    const ctx = {...intent, baseUrl: 'https://ark.cn-beijing.volces.com', apiKey: 'fixture', publicTaskId: 'test'}
    assert.deepEqual(adapter.extractUsage(ctx), {mode, seconds: mode === 'separation' ? 2160 : 360})
    const request = adapter.buildSubmitRequest(ctx)
    assert.equal(request.url, ctx.baseUrl + '/api/v3/contents/generations')
    assert.deepEqual(request.body, {model, content})
    const body = {content: {audios: [{url: 'https://output.example/audio.wav'}]}, usage: {duration_ms: 2031, final_duration_ms: 1000}}
    assert.equal(adapter.parseSubmitResponse(ctx, {body}).immediate.status, 'SUCCESS')
    assert.deepEqual(adapter.extractUsageOnComplete({}, {}, body), {seconds: 2.031})
    for (const invalid of [{}, {...body,usage:{}}, {...body,content:{audios:[]}}]) {
      assert.throws(() => adapter.parseSubmitResponse(ctx, {body:invalid}))
    }
  })
}
test('conflicting media roles cannot select a cheaper billing mode', () => {
  for (const content of [[text, ref('video_url','separate_audio')], [ref('video_url','dubbing_video'),ref('audio_url','separate_audio')]]) {
    assert.throws(() => adapter.extractUsage({requestBody:{model, content}}))
  }
})
