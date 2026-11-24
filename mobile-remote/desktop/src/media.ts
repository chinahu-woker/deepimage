import { open } from 'node:fs/promises'

export const mediaCapability = { version: 1, attachmentRead: true, chunkBytes: 512 * 1024, maxBytes: 256 * 1024 * 1024 }
const videoMime = (name: unknown) => typeof name === 'string' ? ({ mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' } as Record<string, string>)[name.split('.').pop()!.toLowerCase()] : undefined

// Only real content blocks from a committed message establish authority. Never
// inspect tool-private metadata, text, user-supplied paths, or arbitrary JSON.
export function attachmentInPage(page: any, attachmentId: string) {
  for (const record of page?.records ?? []) {
    const event = record.event ?? record
    const message = event.data?.message ?? event.message
    if (!['tool/result', 'user/message', 'assistant/message'].includes(event.type)) continue
    for (const block of message?.content ?? []) {
      if (block.type === 'file' && block.attachment?.attachmentId === attachmentId && videoMime(block.attachment.name)) return block.attachment
    }
  }
  throw new Error('Attachment is not a video in this session event.')
}

export async function readMedia(input: any, readPage: (request: any) => Promise<unknown>, fileHostPath: (ref: any) => string | undefined) {
  if (!input || typeof input.sessionId !== 'string' || input.sessionId.length > 256 || typeof input.attachmentId !== 'string' || input.attachmentId.length > 256 || !Number.isSafeInteger(input.seq) || input.seq < 0 || !Number.isSafeInteger(input.offset) || input.offset < 0) throw new Error('Invalid media request.')
  const page = await readPage({ address: { kind: 'session', sessionId: input.sessionId }, throughSeq: input.seq, beforeSeq: input.seq + 1, maxMessages: 5 })
  const attachment = attachmentInPage(page, input.attachmentId)
  const path = fileHostPath(attachment)
  if (!path) throw new Error('Attachment is unavailable.')
  const file = await open(path, 'r')
  try {
    const stat = await file.stat()
    if (!stat.isFile() || stat.size > mediaCapability.maxBytes || input.offset > stat.size) throw new Error('Attachment exceeds the mobile limit.')
    const buffer = Buffer.alloc(Math.min(mediaCapability.chunkBytes, stat.size - input.offset))
    const { bytesRead } = await file.read(buffer, 0, buffer.length, input.offset)
    return { data: buffer.subarray(0, bytesRead).toString('base64'), offset: input.offset, total: stat.size, mediaType: videoMime(attachment.name), eof: input.offset + bytesRead === stat.size }
  } finally { await file.close() }
}
