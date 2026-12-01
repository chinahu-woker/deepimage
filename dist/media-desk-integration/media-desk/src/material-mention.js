// A draft stores stable asset IDs. Only readable titles and verified material IDs leave the composer.
export const mentionToken = id => '\uFFF9' + id + '\uFFFB'
export const mentionPattern = () => /\uFFF9([a-f\d]{32})\uFFFB/g
export const projectSourceKey = source => source && JSON.stringify([source.id,source.materialId,source.revision])
export const projectMaterialKey = row => projectSourceKey(row.sourceProject) ||
  (row.librarySourceId ? 'library:' + row.librarySourceId : 'file:' + row.src)

export function expandMentions(draft, rows) {
  const offsets = {}
  let delta = 0
  const text = draft.replace(mentionPattern(), (token, id, index) => {
    const material = rows.find(row => row.id === id)
    const label = material ? '@' + material.title : ''
    if (material) offsets[id] = index + delta
    delta += label.length - token.length
    return label
  })
  return { text, offsets }
}

export function materialTag(row, message, offsets) {
  const text = '@' + row.title
  const offset = offsets?.[row.id]
  const preview = row.preview || (row.kind === 'image' && row.src) ||
    (['video','audio'].includes(row.kind) && /^\/?media-desk\/(files|assets)\//.test(row.src || '') && previewUrl(row))
  return { key:row.id, text, kind:row.kind, ...(preview && {preview}),
    ...(Number.isSafeInteger(offset) && offset >= 0 && message.startsWith(text,offset) && {offset}) }
}

export function previewUrl(row) {
  return 'media-desk/project/material-preview?id=' + encodeURIComponent(row.itemId) + '&materialId=' + encodeURIComponent(row.id)
}
