// Combine workspace items and platform records for display; each store remains authoritative.
const STATUS = { scheduled: 'ready', preparing: 'publishing', publishing: 'publishing', unknown: 'attention', published: 'published', draft: 'draft', failed: 'attention' }
export const CONTENT_STATUSES = ['draft','ready','publishing','published','attention']
export const CONTENT_STATUS_LABEL = {draft:'草稿',ready:'已排期',publishing:'发布中',published:'已发布',attention:'需要处理'}
export const isLibraryContent = item => !item.imported && (Boolean(item.contentEntry) || !item.videoProject?.toonflow && ['draft','ready','published'].includes(item.status))

export function mergeContent(items, tasks) {
  const linkedIds=new Set(tasks.map(task=>task.deskItemId).filter(Boolean))
  items = items.filter(item => !item.imported && (isLibraryContent(item) || linkedIds.has(item.id)))
  const byId = new Map(items.map(item => [item.id, []]))
  const standalone = []
  for (const task of tasks) {
    const linked = task.deskItemId && byId.get(task.deskItemId)
    if (linked) linked.push(task)
    else standalone.push({
      id: `publication:${task.platform}:${task.id}`,
      title: task.title || '无标题草稿', body: task.body || '', kind: task.kind || 'image',
      status: STATUS[task.status] || 'draft', platform: task.platform === 'douyin' ? '抖音' : '小红书',
      scheduledAt: task.scheduledAt || null, publishedAt: task.publishedAt || null,
      createdAt: task.updatedAt || new Date(0).toISOString(), platformPost: task,
    })
  }
  const primary = items.map(item => {
    const publications = byId.get(item.id)
    if (!publications.length) return {...item,status:CONTENT_STATUSES.includes(item.status) ? item.status : 'draft'}
    const attention=publications.some(post=>['failed','unknown'].includes(post.status))
    const working=publications.some(post=>['preparing','publishing'].includes(post.status))
    const pending = publications.some(post => post.status === 'scheduled')
    const allPublished = publications.every(post => post.status === 'published')
    return { ...item, publications, status: attention ? 'attention' : working ? 'publishing' : pending ? 'ready' : allPublished ? 'published' : 'draft' }
  })
  return [...primary, ...standalone]
}

export function publicationLabel(post) {
  const platform = post.platform === 'douyin' ? '抖音' : '小红书'
  const status = { draft: '草稿', scheduled: '已定时', preparing: '准备中', publishing: '提交中', unknown: '待确认', failed: '失败', published: '已发布' }[post.status || 'draft'] || post.status
  return `${platform} · ${status}`
}
