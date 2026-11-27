import { createHash as hashWxRecord, randomUUID as newWxBatchId } from 'node:crypto'
import { mkdir as mkdirWxSettings, readFile as readWxSettings, rename as replaceWxSettings, writeFile as writeWxSettings } from 'node:fs/promises'
import { join as joinWxPath } from 'node:path'
export const wechatReadEndpoint = 'deepOperationWeChat/read'
const maxMessages = 5000
const chunkBytes = 48 * 1024
const rowsPerPage = 100
const maxPageBytes = 256 * 1024
const maxTextBytes = 16 * 1024
const maxBatchBytes = 12 * 1024 * 1024
const chatId = /^[A-Za-z0-9_@][A-Za-z0-9_.@+-]{0,191}$/

type Message = { id: string; chat: string; sender: string; time: number; text: string }
type Settings = { scope: string }
type Batch = { id: string; deviceId: string; rows: Message[]; time: number }
type FileChunk = { name: string; data: string; end: boolean }
type FileUpload = {
  id: string
  deviceId: string
  files: { name: string; size: number }[]
  rows: FileChunk[]
  messages: Map<string, Message> | undefined
  chunks: Buffer[]
  messageBytes: number
  index: number
  offset: number
}

function wxRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function wechatMessageId(value: unknown) {
  return hashWxRecord('sha256').update(JSON.stringify(value)).digest('hex')
}

function parseWechatExport(bytes: Buffer): Message[] {
  let data: Record<string, unknown>
  try {
    data = wxRecord(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
  } catch {
    throw new Error('聊天记录无法解析，请选择 UTF-8 编码的 JSON 导出文件。')
  }
  const { username, chat, messages } = data
  if (typeof username !== 'string' || !chatId.test(username) || typeof chat !== 'string' || !Array.isArray(messages)) {
    throw new Error('聊天记录格式不受支持，请选择包含会话信息和消息列表的 JSON 导出文件。')
  }
  if (messages.length > maxMessages) throw new Error('单批最多导入 5000 条消息，请拆分记录后重试。')
  return messages.flatMap(value => {
    const { content, sender, timestamp, local_id } = wxRecord(value)
    if (typeof content !== 'string' || typeof sender !== 'string' ||
        typeof timestamp !== 'number' || !Number.isSafeInteger(timestamp) || timestamp < 1 || timestamp >= 253402300800 ||
        !(typeof local_id === 'string' && local_id.length > 0 || typeof local_id === 'number' && Number.isSafeInteger(local_id))) {
      throw new Error('聊天记录包含无法识别的消息。')
    }
    if (!content.trim()) return []
    if (Buffer.byteLength(content) > maxTextBytes) throw new Error('聊天记录含有超过 16 KiB 的单条消息。')
    const id = wechatMessageId([username, timestamp, local_id])
    return [{ id, chat: chat.trim().slice(0, 256) || username, sender: sender.slice(0, 256), time: timestamp, text: content }]
  })
}

export class WechatSync {
  private settings?: Settings
  private batch?: Batch
  private fileUpload?: FileUpload
  private fileBatch?: { id: string; deviceId: string; rows: FileChunk[] }
  private loading?: Promise<void>

  constructor(private readonly directory: string) {}

  private async load() {
    try {
      const data = wxRecord(JSON.parse(await readWxSettings(joinWxPath(this.directory, 'wechat-sync.json'), 'utf8')))
      if (typeof data.scope === 'string') this.settings = { scope: data.scope }
    } catch (error) {
      if (wxRecord(error).code !== 'ENOENT') throw new Error('无法读取微信同步设置。')
    }
  }

  private async save(settings?: Settings) {
    await mkdirWxSettings(this.directory, { recursive: true, mode: 0o700 })
    const file = joinWxPath(this.directory, 'wechat-sync.json')
    await writeWxSettings(file + '.tmp', JSON.stringify(settings ?? {}), { mode: 0o600 })
    await replaceWxSettings(file + '.tmp', file)
    this.settings = settings
  }

  clearBatch() {
    this.batch = undefined
    this.fileUpload = undefined
    this.fileBatch = undefined
  }

  revokeDevice(deviceId: string) {
    if (this.batch?.deviceId === deviceId ||
        this.fileBatch?.deviceId === deviceId || this.fileUpload?.deviceId === deviceId) this.clearBatch()
  }

  async status(scope: string) {
    await (this.loading ??= this.load())
    return this.settings?.scope === scope
      ? { enabled: true, batch: this.batch && { count: this.batch.rows.length, time: this.batch.time, truncated: false } }
      : { enabled: false }
  }

  async setEnabled(scope?: string) {
    await (this.loading ??= this.load())
    if (scope && this.settings?.scope === scope) return this.status(scope)
    this.clearBatch()
    await this.save(scope ? { scope } : undefined)
    return { enabled: Boolean(scope) }
  }

  async startFiles(scope: string, input: unknown, pairedDevices: string[]) {
    await (this.loading ??= this.load())
    if (this.settings?.scope !== scope) throw new Error('请先开启微信同步。')
    const { deviceId, files, messages } = wxRecord(input)
    if (typeof deviceId !== 'string' || !pairedDevices.includes(deviceId) || !Array.isArray(files) ||
        files.length < 1 || files.length > 20) throw new Error('请选择已配对手机和要同步的微信文件。')
    const selected = files.map(value => {
      const { name, size } = wxRecord(value)
      if (typeof name !== 'string' || !name || name.length > 255 || /[\\/\u0000-\u001f]/.test(name) ||
          typeof size !== 'number' || !Number.isSafeInteger(size) || size < 0 || size > 16 * 1024 * 1024) {
        throw new Error('微信文件名称或大小无效。')
      }
      if (messages === true && !/\.json$/i.test(name)) throw new Error('聊天记录导入仅支持 JSON 导出文件。')
      return { name, size }
    })
    if (selected.reduce((sum, file) => sum + file.size, 0) > 16 * 1024 * 1024) throw new Error('每批文件最多 16 MiB。')
    const id = newWxBatchId()
    this.fileUpload = {
      id, deviceId, files: selected, rows: [], messages: messages === true ? new Map() : undefined,
      chunks: [], messageBytes: 0, index: 0, offset: 0,
    }
    return { id }
  }

  addFileChunk(input: unknown) {
    const { id, index, offset, data } = wxRecord(input)
    const upload = this.fileUpload
    if (!upload || upload.id !== id || upload.index !== index || upload.offset !== offset ||
        typeof data !== 'string' || data.length > 65536) throw new Error('微信文件批次已变更，请重新准备。')
    const bytes = Buffer.from(data, 'base64')
    const file = upload.files[upload.index]!
    if (bytes.toString('base64') !== data || bytes.length !== Math.min(chunkBytes, file.size - upload.offset)) {
      throw new Error('微信文件分片无效。')
    }
    upload.offset += bytes.length
    const end = upload.offset === file.size
    if (upload.messages) {
      upload.chunks.push(bytes)
      if (end) {
        try {
          for (const message of parseWechatExport(Buffer.concat(upload.chunks, file.size))) {
            if (upload.messages.has(message.id)) continue
            upload.messages.set(message.id, message)
            upload.messageBytes += Buffer.byteLength(JSON.stringify(message)) + 1
            if (upload.messages.size > maxMessages || upload.messageBytes > maxBatchBytes) {
              throw new Error('聊天记录超过单批 5000 条或 12 MiB，请拆分后重试。')
            }
          }
        } catch (error) {
          this.fileUpload = undefined
          throw error
        }
        upload.chunks = []
      }
    } else {
      upload.rows.push({ name: file.name, data, end })
    }
    if (end) { upload.index++; upload.offset = 0 }
    const completed = upload.index === upload.files.length
    if (!completed) return { completed }
    this.fileUpload = undefined
    if (upload.messages) {
      const rows = [...upload.messages.values()]
      if (!rows.length) throw new Error('所选文件没有可导入的消息。')
      rows.sort((a, b) => a.time - b.time)
      this.batch = { id: upload.id, deviceId: upload.deviceId, rows, time: Date.now() }
      return { completed, count: rows.length }
    }
    this.fileBatch = { id: upload.id, deviceId: upload.deviceId, rows: upload.rows }
    return { completed }
  }

  read(scope: string, peerId: string, payload: unknown) {
    const { batchId, offset = 0, files } = wxRecord(wxRecord(payload).args)
    const batch = files === true ? this.fileBatch : this.batch
    if (this.settings?.scope !== scope || batch?.deviceId !== peerId) return { version: 1, batchId: null }
    if (typeof offset !== 'number' || !Number.isSafeInteger(offset) || offset < 0 || offset > batch.rows.length ||
      (offset !== 0 || batchId !== undefined) && batchId !== batch.id) throw new Error('同步批次已变更，请重新导入。')
    const rows: (Message | FileChunk)[] = []
    let bytes = 0
    for (const row of batch.rows.slice(offset, offset + rowsPerPage)) {
      bytes += Buffer.byteLength(JSON.stringify(row)) + 1
      if (bytes > maxPageBytes) break
      rows.push(row)
    }
    return { version: 1, batchId: batch.id, offset, total: batch.rows.length, rows, truncated: false }
  }
}
