// Local video bytes are streamed to disk. Model reference limits are enforced
// separately when preparing the actual provider request.
export const MAX_VIDEO_BYTES = Number.MAX_SAFE_INTEGER
export const MAX_DOCUMENT_TEXT = 8000
const MAX_OTHER_UPLOAD_BYTES = 250_000_000
const MAX_DOCUMENT_BYTES = 20_000_000
export const DOCUMENT_TYPES = Object.freeze({
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.lrc': 'text/plain',
  '.md': 'text/markdown',
  '.markdown': 'text/markdown',
})
const documentMimeTypes = new Set(Object.values(DOCUMENT_TYPES))
export function isDocumentType(type) {
  return documentMimeTypes.has(type)
}

export function uploadLimit(type) {
  if (isDocumentType(type)) return MAX_DOCUMENT_BYTES
  return type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_OTHER_UPLOAD_BYTES
}

export function uploadSizeMessage(type) {
  if (isDocumentType(type)) return '请选择 20 MB 以内的文档。'
  return type.startsWith('video/') ? '视频文件大小无效或超出本机文件系统支持范围。' : '请选择 250 MB 以内的文件。'
}
