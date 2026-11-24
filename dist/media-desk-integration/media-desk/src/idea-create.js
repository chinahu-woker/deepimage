import { applyOps } from './ops.js'
import { scriptSourceUrl } from './video-source-url.js'

function canResumeScript(item) {
  return ['idea', 'outline', 'draft'].includes(item.status) && !item.drafts?.script?.text && !item.drafts?.article?.text && !item.production && !item.platformPost
}

export function videoScriptTarget(items, url) {
  const source = scriptSourceUrl(url)
  if (!source) throw new Error('无法识别视频来源。')
  const matches = items.filter(item => scriptSourceUrl(item.url) === source)
  const unfinished = matches.filter(canResumeScript)
  if (unfinished.length > 1) throw new Error('有多个待写脚本的项目使用了这个视频，请打开目标项目后再生成。')
  return { source, id: unfinished[0]?.id, existingIds: matches.map(item => item.id) }
}

export async function saveConversationIdea(store, { title, body, script, sourceUrl, sourceBasis, tags = [], engine = '' }, target) {
  if (typeof title !== 'string' || !title.trim() || typeof body !== 'string' || !body.trim() || typeof script !== 'string' || !script.trim()) throw new Error('请提供灵感标题、创意说明和脚本。')
  if (sourceUrl && !['subtitle', 'transcript', 'description', 'conversation', 'reference-video'].includes(sourceBasis)) throw new Error('请注明素材依据。')
  const basis = { 'reference-video': '原片关键帧与剪辑节奏', subtitle: '视频字幕和简介（未直接观看画面）', transcript: '视频音频转写（未直接观看画面）', description: '视频简介（未获取字幕，未直接观看视频）' }[sourceBasis] || '对话内容'
  return store.mutate('从对话创建灵感', state => {
    const brief = `${body.trim()}\n\n素材依据：${basis}`.slice(0, 40000)
    let id = target?.id
    let itemTitle = title.trim().slice(0, 300)
    let receipts
    if (id) {
      const item = state.items.find(row => row.id === id)
      if (!item || scriptSourceUrl(item.url) !== target.source || !canResumeScript(item)) throw new Error('目标项目已变化，请查看最新脚本后重试。')
      if (!item.body?.trim()) item.body = brief
      itemTitle = item.title
    } else {
      if (target && state.items.some(row => scriptSourceUrl(row.url) === target.source && !target.existingIds.includes(row.id))) throw new Error('这个视频已有新项目，请打开该项目查看脚本。')
      const added = applyOps(state, [{ op: 'add_item', title: itemTitle, body: brief, kind: sourceUrl ? 'video' : 'note', status: 'idea', source: basis, ...(sourceUrl ? { url: sourceUrl } : {}), tags }])
      if (added.errors.length || !added.receipts[0]?.target) throw new Error(added.errors[0] || '无法保存灵感。')
      id = added.receipts[0].target
      receipts = added.receipts
    }
    const saved = applyOps(state, [{ op: 'save_draft', id, format: 'script', text: script.trim(), by: 'ai', engine, keepIdea: !target }])
    if (saved.errors.length) throw new Error(saved.errors[0])
    return { id, title: itemTitle, basis, receipts: target ? saved.receipts : receipts }
  })
}
