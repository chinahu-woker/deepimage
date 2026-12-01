export function workflowTemplateIntent(message) {
  const text=message.normalize('NFKC').trim().replace(/[.!。！]+$/,'').replace(/^(?:(?:请|帮我|直接)\s*)+/,'')
  if (/^(?:查看|列出)(?:我的|本机的?|已保存的?)?\s*工作流模板$/.test(text)) return {action:'list'}
  const quoted=text.match(/「([^\n]+)」$|『([^\n]+)』$|“([^\n]+)”$|"([^\n]+)"$/)
  const name=quoted?.slice(1).find(Boolean)?.trim()
  if (!quoted || !name) return
  const command=text.slice(0,quoted.index).trim().replace(/[，,:：\s]+$/,'')
  if (/^(?:载入|加载|插入|套用)\s*(?:ComfyUI\s*)?工作流模板$/i.test(command)) return {action:'apply',name}
  if (/^(?:把|将)\s*(?:当前)?\s*(?:选中的?|所选)\s*(?:的)?\s*(?:ComfyUI\s*)?(?:工作流|工作流节点|工作流分组)\s*(?:保存为|存为|另存为)\s*(?:工作流)?模板(?:\s*[,，]?\s*(?:命名为|名称为))?$/i.test(command)) {
    return {action:'save',name}
  }
}
