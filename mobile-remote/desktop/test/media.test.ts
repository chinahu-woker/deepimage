import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { readMedia, attachmentInPage } from '../src/media.js'

test('video reads are chunked and bound to an actual session content reference', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-media-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const file = join(directory, 'video.mp4'), bytes = Buffer.alloc(600000, 37)
  await writeFile(file, bytes)
  const ref = { attachmentId: 'video-1', name: 'generated.mp4', bytes: bytes.length }
  const page = { records: [{ event: { type: 'tool/result', data: { message: { content: [{ type: 'file', attachment: ref }] } } } }] }
  const input = { sessionId: 'session-1', attachmentId: ref.attachmentId, seq: 13, offset: 0 }
  const read = async (request: any) => { assert.deepEqual(request.address, { kind: 'session', sessionId: 'session-1' }); assert.equal(request.throughSeq, 13); return page }
  const first = await readMedia(input, read, () => file)
  assert.equal(Buffer.from(first.data, 'base64').length, 524288); assert.equal(first.eof, false)
  const last = await readMedia({ ...input, offset: 524288 }, read, () => file)
  assert.equal(last.eof, true); assert.equal(last.total, bytes.length)
  assert.deepEqual(Buffer.concat([Buffer.from(first.data, 'base64'), Buffer.from(last.data, 'base64')]), bytes)
  await assert.rejects(readMedia({ ...input, attachmentId: 'another-session' }, read, () => file), /not a video/)
  assert.throws(() => attachmentInPage({ records: [{ event: { type: 'tool/result', data: { meta: { content: [{ type: 'file', attachment: ref }] } } } }] }, ref.attachmentId), /not a video/)
  await assert.rejects(readMedia({ ...input, offset: -1 }, read, () => file), /Invalid media/)
})
