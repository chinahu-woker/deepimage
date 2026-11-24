import { randomUUID } from 'node:crypto'
import { Service } from '@deepseek-ai/cordis'

const CHUNK = 512 * 1024
const LIMIT = 200 * 1024 * 1024
const IDLE_MS = 60_000
export const videoPreviewCodec = { mode: 'strict', typeSymbol: 'deepoperation#video-preview-request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !['open', 'read', 'close'].includes(value.action)) throw new Error('Invalid video preview request.')
  if (value.action === 'open') {
    if (Object.keys(value).some(key => !['action', 'attachment'].includes(key))) throw new Error('Invalid video preview request.')
    const ref = value.attachment
    if (!ref || typeof ref !== 'object' || Array.isArray(ref) || Object.keys(ref).some(key => !['attachmentId', 'name', 'bytes'].includes(key)) || typeof ref.attachmentId !== 'string' || !ref.attachmentId || ref.attachmentId.length > 256 || typeof ref.name !== 'string' || !/^[^/\\\\\x00-\x1f]{1,200}\.(mp4|webm|mov)$/i.test(ref.name) || !Number.isSafeInteger(ref.bytes) || ref.bytes < 1 || ref.bytes > LIMIT) throw new Error('Invalid video attachment.')
  } else if (Object.keys(value).some(key => !['action', 'handle'].includes(key)) || typeof value.handle !== 'string' || !/^[0-9a-f-]{36}$/i.test(value.handle)) throw new Error('Invalid video preview handle.')
  return value
} }) }
export const videoPreviewDescriptor = { id: 'deepoperation/video-preview', service: 'deepOperationVideoPreview', namespace: 'deepOperationVideoPreview', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: videoPreviewCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#video-preview-response', create: () => ({ parse: value => value }) } }

export class DeepOperationVideoPreview extends Service {
  constructor(ctx) {
    super(ctx, 'deepOperationVideoPreview')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
    this.streams = new Map()
    ctx.effect(() => () => { for (const handle of this.streams.keys()) void this.close(handle) })
  }
  async close(handle) {
    const state = this.streams.get(handle)
    if (!state) return
    this.streams.delete(handle)
    clearTimeout(state.timer)
    await state.iterator.return?.().catch(() => {})
  }
  touch(handle, state) {
    clearTimeout(state.timer)
    state.timer = setTimeout(() => void this.close(handle), IDLE_MS)
    state.timer.unref?.()
  }
  async request(input) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('Video preview is only available to the local owner.')
    videoPreviewCodec.create().parse(input)
    if (input.action === 'open') {
      if (this.streams.size >= 8) throw new Error('Too many video previews are open.')
      const attachments = this.ctx.get('attachments')
      if (!attachments) throw new Error('Video attachment storage is unavailable.')
      const handle = randomUUID()
      const state = { iterator: attachments.readFileStream(input.attachment)[Symbol.asyncIterator](), rest: Buffer.alloc(0), bytes: input.attachment.bytes, read: 0, busy: false, timer: null }
      this.streams.set(handle, state); this.touch(handle, state)
      return { handle, bytes: state.bytes }
    }
    const state = this.streams.get(input.handle)
    if (!state) throw new Error('Video preview expired. Please retry.')
    if (input.action === 'close') { await this.close(input.handle); return { closed: true } }
    if (state.busy) throw new Error('A video preview read is already in progress.')
    state.busy = true; this.touch(input.handle, state)
    try {
      const parts = []; let size = 0; let done = false
      while (size < CHUNK) {
        if (!state.rest.length) {
          const next = await state.iterator.next()
          if (next.done) { done = true; break }
          if (!(next.value instanceof Uint8Array)) throw new Error('Invalid video attachment data.')
          state.rest = Buffer.from(next.value)
          if (!state.rest.length) continue
        }
        const take = Math.min(CHUNK - size, state.rest.length)
        parts.push(state.rest.subarray(0, take)); state.rest = state.rest.subarray(take); size += take
      }
      state.read += size
      if (state.read > state.bytes || (done && state.read !== state.bytes)) throw new Error('Video attachment size does not match its reference.')
      const data = Buffer.concat(parts, size).toString('base64')
      if (done) await this.close(input.handle)
      return { data, done, read: state.read, bytes: state.bytes }
    } catch (error) { await this.close(input.handle); throw error }
    finally { state.busy = false }
  }
}
