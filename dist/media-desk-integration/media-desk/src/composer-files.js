import { DOCUMENT_TYPES } from './upload-limits.js'

export const COMPOSER_FILE_TYPES = {
  image:'image/jpeg,image/png,image/webp,image/gif',
  video:'video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm,.mkv,.avi,.mts,.m2ts',
  text:Object.keys(DOCUMENT_TYPES).join(','),
  audio:'audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.wav,.m4a,.ogg',
}
export const COMPOSER_FILE_ACCEPT = Object.values(COMPOSER_FILE_TYPES).join(',')

export function clipboardFiles(data) {
  const files=Array.from(data?.files || [])
  if(files.length)return files
  return Array.from(data?.items || []).filter(item=>item.kind === 'file').map(item=>item.getAsFile()).filter(Boolean)
}

export function clipboardText(data,files=[]) {
  const text=(data?.getData('text/plain') || '').replace(/[\uFFF9\uFFFB]/g,'')
  // File managers may supply the copied filenames as their plain-text flavor.
  return files.length && (/^file:\/\//i.test(text.trim()) || files.some(file=>text.trim() === file.name)) ? '' : text
}
