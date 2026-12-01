export function librarySaveIntent(message) {
  const action=String(message).trim().replace(/^(?:(?:请|帮我|直接)\s*)+/,'').replace(/[。！!]+$/,'')
  const match=/^(?:把|将)\s*(?:当前)?\s*(?:选中(?:的)?|所选)\s*(?:的)?\s*(图片|视频|音频|素材|节点)(?:节点)?\s*(?:保存|存|加入|添加)到(?:全局)?素材库(?:(?:[，,]\s*|\s+)(?:命名为|名称为|叫做?)\s*(?:[「“"『]([^」”"』]+)[」”"』]|([^，。；;、,！？!?]+)))?$/.exec(action)
  if (!match) return
  return {kind:{图片:'image',视频:'video',音频:'audio'}[match[1]],name:(match[2] || match[3])?.trim()}
}

export function libraryDocumentSaveIntent(message) {
  const match=/^\s*(?:(?:请|帮我|直接)\s*)*(?:把|将)\s*(@[^\n]+?)\s*(?:保存|存|加入|添加)到(?:全局|共享)?素材库(?:[，,\s]+(?:命名为|名称为|叫做?)\s*[「“"『]([^」”"』]+)[」”"』])?\s*[。！!]*$/u.exec(message)
  if (match) return {kind:'text',tag:match[1],offset:message.indexOf('@'),name:match[2]?.trim()}
}
