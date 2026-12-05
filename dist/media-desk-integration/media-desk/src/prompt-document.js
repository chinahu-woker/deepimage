// Keep the original message as the queue, history and replay payload. Document
// cards and Harness pages are views of that same string.
export const MAX_PROJECT_MESSAGE = 200_000
export const MESSAGE_LIMIT_ERROR = '单条消息最多支持 200,000 个字符。'

export function isPromptDocument(text) {
  return typeof text === 'string' && (text.length >= 1600 || text.split('\n', 17).length >= 17)
}

export function promptDocumentTitle(text) {
  return text.trimStart().split('\n', 1)[0].replace(/^#{1,6}\s+/, '').trim().slice(0, 64)
}

export function promptPage(text, offset = 0) {
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > text.length) throw new RangeError('文档读取位置无效。')
  let end = Math.min(text.length, offset + 6000)
  if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])) end--
  return {text:text.slice(offset,end), offset, nextOffset:end < text.length ? end : null, total:text.length}
}
