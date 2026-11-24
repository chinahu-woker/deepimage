const test = require('node:test')
const assert = require('node:assert/strict')

test('视频预览只允许本地所有者分块读取完整附件', async () => {
  const { DeepOperationVideoPreview, videoPreviewCodec } = await import('../src/video-preview.js')
  const data = Buffer.alloc(700000, 0x42)
  let closed = false
  const context = { ctx: { invocation: { peer: { principal: { kind: 'owner' } } }, get() { return { async *readFileStream() { try { yield data.subarray(0, 400000); yield data.subarray(400000) } finally { closed = true } } } } }, streams: new Map(), close: DeepOperationVideoPreview.prototype.close, touch: DeepOperationVideoPreview.prototype.touch }
  const request = input => DeepOperationVideoPreview.prototype.request.call(context, input)
  const attachment = { attachmentId: 'opaque-id', name: 'generated-video.mp4', bytes: data.length }
  assert.throws(() => videoPreviewCodec.create().parse({ action: 'open', attachment: { ...attachment, name: '../secret.mp4' } }), /Invalid/)
  await assert.rejects(DeepOperationVideoPreview.prototype.request.call({ ctx: {} }, { action: 'open', attachment }), /owner/)
  const { handle } = await request({ action: 'open', attachment })
  const chunks = []
  while (true) { const part = await request({ action: 'read', handle }); chunks.push(Buffer.from(part.data, 'base64')); if (part.done) break }
  assert.deepEqual(Buffer.concat(chunks), data)
  assert.equal(closed, true)
  assert.equal(context.streams.size, 0)
  const bad = await request({ action: 'open', attachment: { ...attachment, bytes: data.length - 1 } })
  await assert.rejects(async () => { while (true) { const part = await request({ action: 'read', handle: bad.handle }); if (part.done) break } }, /size does not match/)
  assert.equal(context.streams.size, 0)
})
