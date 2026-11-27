import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { WechatSync } from '../src/wechat-sync.js'

const history = {
  username: 'project@chatroom', chat: '项目群', meta: { status: 'windowed' },
  messages: Array.from({ length: 101 }, (_, index) => ({
    local_id: index + 1, timestamp: 1794000000 + index, sender: '成员', content: `消息 ${index + 1}`,
  })),
}

async function startExport(sync: WechatSync, ...documents: Buffer[]) {
  return sync.startFiles('scope', {
    deviceId: 'my-phone', messages: true,
    files: documents.map((value, index) => ({ name: `聊天 ${index + 1}.json`, size: value.length })),
  }, ['my-phone'])
}

test('explicitly selected JSON exports become deduplicated, paginated messages for the chosen phone', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-wechat-'))
  try {
    const sync = new WechatSync(directory)
    const exported = Buffer.from(JSON.stringify(history))
    await assert.rejects(startExport(sync, exported), /先开启/)
    await sync.setEnabled('scope')
    await assert.rejects(sync.startFiles('scope', { deviceId: 'other', files: [{ name: 'chat.json', size: 1 }] }, ['my-phone']), /已配对/)
    const { id } = await startExport(sync, exported, exported)
    const send = (index: number) => sync.addFileChunk({ id, index, offset: 0, data: exported.toString('base64') })
    assert.deepEqual(send(0), { completed: false })
    assert.deepEqual(sync.read('scope', 'my-phone', { args: {} }), { version: 1, batchId: null })
    assert.deepEqual(send(1), { completed: true, count: 101 })
    const first = sync.read('scope', 'my-phone', { args: { offset: 0 } })
    assert.equal(first.version, 1)
    assert.ok(first.rows)
    assert.equal(first.rows.length, 100)
    const second = sync.read('scope', 'my-phone', { args: { offset: 100, batchId: first.batchId } })
    const last = second.rows?.[0]
    assert.ok(last && 'text' in last)
    assert.equal(last.text, '消息 101')
    assert.deepEqual(sync.read('scope', 'other-phone', { args: {} }), { version: 1, batchId: null })
    assert.deepEqual(sync.read('other-scope', 'my-phone', { args: {} }), { version: 1, batchId: null })
    await sync.setEnabled()
    assert.deepEqual(sync.read('scope', 'my-phone', { args: {} }), { version: 1, batchId: null })
    assert.deepEqual(await new WechatSync(directory).status('scope'), { enabled: false })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('downloaded WeChat files are available only after complete upload and only to the chosen phone', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-wechat-'))
  try {
    const sync = new WechatSync(directory)
    await sync.setEnabled('scope')
    const size = 48 * 1024
    const { id } = await sync.startFiles('scope', { deviceId: 'phone', files: [{ name: '会议.txt', size: size + 1 }] }, ['phone'])
    assert.deepEqual(sync.addFileChunk({ id, index: 0, offset: 0, data: Buffer.alloc(size, 65).toString('base64') }), { completed: false })
    assert.deepEqual(sync.read('scope', 'phone', { args: { files: true } }), { version: 1, batchId: null })
    assert.throws(() => sync.addFileChunk({ id, index: 0, offset: 0, data: 'QQ==' }), /批次已变更/)
    assert.deepEqual(sync.addFileChunk({ id, index: 0, offset: size, data: 'QQ==' }), { completed: true })
    assert.deepEqual(sync.read('scope', 'other', { args: { files: true } }), { version: 1, batchId: null })
    const batch = sync.read('scope', 'phone', { args: { files: true } })
    assert.equal(batch.total, 2)
    assert.deepEqual(batch.rows?.[1], { name: '会议.txt', data: 'QQ==', end: true })
    sync.revokeDevice('phone')
    assert.deepEqual(sync.read('scope', 'phone', { args: { files: true } }), { version: 1, batchId: null })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('a malformed export or a revoked device never publishes a partial batch', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'deepoperation-wechat-'))
  try {
    const sync = new WechatSync(directory)
    await sync.setEnabled('scope')
    const first = Buffer.from(JSON.stringify(history))
    const invalid = Buffer.from('{"messages": []}')
    const { id } = await startExport(sync, first, invalid)
    assert.deepEqual(sync.addFileChunk({ id, index: 0, offset: 0, data: first.toString('base64') }), { completed: false })
    const last = { id, index: 1, offset: 0, data: invalid.toString('base64') }
    assert.throws(() => sync.addFileChunk(last), /格式不受支持/)
    assert.throws(() => sync.addFileChunk(last), /批次已变更/)
    const pending = await startExport(sync, first)
    sync.revokeDevice('my-phone')
    assert.throws(() => sync.addFileChunk({ ...last, id: pending.id, index: 0 }), /批次已变更/)
    assert.deepEqual(sync.read('scope', 'my-phone', { args: {} }), { version: 1, batchId: null })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
