// Combine workspace items and platform records for display; each store remains authoritative.
const STATUS = { scheduled: 'ready', preparing: 'ready', publishing: 'ready', unknown: 'ready', published: 'published', draft: 'draft', failed: 'draft' }

export function mergeContent(items, tasks) {
  items = items.filter(item => !item.imported)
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
    if (!publications.length) return item
    const pending = publications.some(post => ['scheduled', 'preparing', 'publishing', 'unknown'].includes(post.status))
    const allPublished = publications.every(post => post.status === 'published')
    return { ...item, publications, status: pending ? 'ready' : allPublished ? 'published' : item.status }
  })
  return [...primary, ...standalone]
}

export function publicationLabel(post) {
  const platform = post.platform === 'douyin' ? '抖音' : '小红书'
  const status = { draft: '草稿', scheduled: '已定时', preparing: '准备中', publishing: '提交中', unknown: '待确认', failed: '失败', published: '已发布' }[post.status || 'draft'] || post.status
  return `${platform} · ${status}`
}
