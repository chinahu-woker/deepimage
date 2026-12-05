// Project items own the content. The canvas owns the positions and connections.
import { formatDramaScriptText } from './drama-script-text.js'

export function shotLayoutPosition(index, totalShots, groups) {
  if (Array.isArray(groups) && groups.length) {
    const groupIdx = groups.findIndex(g => Array.isArray(g?.shotNumbers) && g.shotNumbers.includes(index + 1))
    if (groupIdx >= 0) {
      const group = groups[groupIdx]
      const inGroup = Math.max(0, group.shotNumbers.indexOf(index + 1))
      const col = inGroup % 3
      const row = Math.floor(inGroup / 3)
      const maxRowsInPrevPair = Math.max(2, Math.ceil((groups[groupIdx - (groupIdx % 2)]?.shotNumbers?.length || 6) / 3))
      return {
        x: 440 + col * 420 + (groupIdx % 2) * 1460,
        y: Math.floor(groupIdx / 2) * (maxRowsInPrevPair * 420 + 180) + row * 400,
      }
    }
  }
  if (totalShots <= 6) return { x: 440, y: index * 380 }
  const groupIdx = Math.floor(index / 6)
  const inGroup = index % 6
  const col = inGroup % 3
  const row = Math.floor(inGroup / 3)
  return { x: 440 + col * 420 + (groupIdx % 2) * 1420, y: Math.floor(groupIdx / 2) * 900 + row * 400 }
}

export function productionArtwork(item) {
  const p = item.production
  return [
    ...(p?.cover ? [{ ...p.cover, target: 'cover', title: '封面' }] : []),
    ...(p?.images || []).map((row, index) => ({ ...row, target: 'image:' + index, title: row.caption || `配图 ${index + 1}` })),
    ...(p?.shots || []).map((row, index) => ({ ...row, target: 'shot:' + index, title: `第 ${index + 1} 镜画稿` })),
  ]
}

export function directMediaKind(source) {
  let path
  try { path = new URL(source).pathname } catch { return 'link' }
  if (/\.(?:jpe?g|png|webp|gif)$/i.test(path)) return 'image'
  if (/\.(?:mp4|webm|mov|m4v)$/i.test(path)) return 'video'
  if (/\.(?:mp3|wav|m4a|aac|ogg|flac|opus|pcm)$/i.test(path)) return 'audio'
  return 'link'
}

export function projectOriginalMedia(item) {
  // Explore archives already contain the editable media. The remote catalog
  // preview is for the project card and can have a short-lived URL.
  return item.exploreProjectId && /^https?:\/\//i.test(item.media?.src || '') ? undefined : item.media
}

export function projectMedia(item) {
  const assets = []
  const seen = new Set()
  function add(row, section) {
    if (!row || !['image', 'video', 'audio'].includes(row.kind) || !row.src || seen.has(row.src)) return
    seen.add(row.src)
    assets.push({ ...row, section })
  }
  const original = projectOriginalMedia(item)
  if (original) add({ ...original, kind: ['video', 'audio'].includes(item.kind) ? item.kind : 'image', title: item.title }, 'references')
  add({ kind: directMediaKind(item.url), src: item.url, title: '原始素材' }, 'references')
  for (const set of item.creativeImageSets || []) {
    for (const row of set.images) if (row.status === 'completed') add({kind:'image',title:row.title,src:row.src},'artwork')
  }
  for (const row of [...(item.materials || []), ...(item.creativeReferences || [])]) add(row?.kind === 'link' ? { ...row, kind: directMediaKind(row.src) } : row, 'references')
  for (const run of item.workflowRuns || []) for (const output of run.outputs || []) add(output, 'artwork')
  for (const row of productionArtwork(item)) add({ ...row, kind: 'image' }, 'artwork')
  for (const [index, shot] of (item.videoProject?.shots || []).entries()) {
    add({ kind: 'image', src: shot.src, title: `第 ${index + 1} 镜画稿` }, 'artwork')
    for (const reference of shot.referenceMaterials || []) add({...reference,title:'参考 · ' + reference.title},'references')
  }
  return assets
}

export function projectBoard(item, graph) {
  const project = item.videoProject || {}
  const prefix = 'desk-' + item.id + '-'
  const cards = []
  const targets = {}
  const place = (card, x, y) => {
    const id = card.native || prefix + card.key
    cards.push({ ...card, id, x, y })
    return id
  }
  const refs = []
  const materials = [...(item.materials || []), ...(item.creativeReferences || [])]
  if (item.url && directMediaKind(item.url) === 'link' && !materials.some(row => row.src === item.url)) materials.unshift({ kind: 'link', src: item.url, title: project.referenceSummary?.title || '原始链接' })
  const art = []
  let projectMediaIndex = 0
  const workflowSources = new Set((item.workflowRuns || []).filter(run => run.nodeId).flatMap(run => (run.outputs || []).map(asset => asset.src)))
  for (const asset of projectMedia(item)) {
    if (workflowSources.has(asset.src)) continue
    const native = (graph.imageNodes || {})[asset.src] || graph.materialVideoNodes?.[asset.src] || graph.audioNodes?.[asset.src]
    const card = { legacy: { x: 0, y: 380 + projectMediaIndex++ * 300 }, key: 'asset-' + (asset.id || asset.src), native, title: asset.title || '素材', kind: asset.kind, body: asset.visual || asset.caption || asset.prompt || (native ? '' : asset.src), action: asset.target ? 'art:' + asset.target : 'materials' }
    if (asset.section === 'references') refs.push(card)
    else art.push(card)
    targets['asset:' + asset.src] = native || prefix + card.key
  }
  for (const row of materials.filter(row => !['video', 'image', 'audio'].includes(row.kind) && (row.kind !== 'link' || directMediaKind(row.src) === 'link'))) {
    const key = 'reference-' + ((row.kind === 'text' && row.src) || row.id || row.src || row.title)
    if (refs.some(card => card.key === key)) continue
    refs.push({ key, title: row.title || '参考资料', kind: 'document',
      body: row.text || (row.kind === 'text' && row.src ? '仅原件，无可提取文字' : row.src) || '', href: row.kind === 'link' ? row.src : '', action: 'materials', materialTarget: row.kind === 'text' && row.src ? 'material:' + row.src : undefined })
  }
  for (const asset of productionArtwork(item).filter(row => !row.src)) {
    art.push({ key: 'art-' + asset.target, title: asset.title, kind: 'image', prompt: asset.prompt || asset.visual || asset.caption,
      voice: asset.voice, meta: ({ running: '正在生图', pending: '等待生图', failed: '生图失败' })[asset.status] || '待生图', action: 'art:' + asset.target })
  }
  const docs = [{ key: 'brief', legacy: { x: 0, y: 0 }, native: graph.textNode, title: '创作简报', kind: 'document', body: item.body, action: 'materials' }]
  const drama = item.dramaPipeline
  const script = item.drafts?.script?.text || formatDramaScriptText(drama?.script) || drama?.script?.logline
  const kindLabel = kind => kind === 'character' ? '角色' : kind === 'prop' ? '道具' : '场景'
  for (const asset of project.visualDesign?.assets || []) {
    const assetNode = graph.assetNodes?.[asset.id]
    docs.push({
      key: 'visual-asset-' + asset.id,
      ...(assetNode && { native: assetNode }),
      title: `${kindLabel(asset.kind)} · ${asset.name}`,
      kind: assetNode ? 'image' : 'document',
      body: asset.description,
      action: 'assets',
      meta: asset.versions?.length ? `${asset.versions.length} 个定妆版本` : '项目资产文件夹',
    })
  }
  const article = item.production?.article
  if (script) docs.push({ key: 'script', ...(graph.scriptNode && { native: graph.scriptNode }), title: '视频脚本', kind: 'document', body: script, action: 'script' })
  if (item.drafts?.article?.text) docs.push({ key: 'articleDraft', title: '文章草稿', kind: 'document', body: item.drafts.article.text, action: 'articleDraft' })
  if (article || item.production?.status === 'running') docs.push({ key: 'article', title: item.production.format === 'post' ? '图文稿' : '创作稿件', kind: 'document', body: article || '正在撰写…', action: 'article' })
  if (project.characters) docs.push({ key: 'characters', title: '角色设定', kind: 'document', body: project.characters, action: 'characters' })
  let top = 0
  for (const section of [refs, docs, art]) {
    section.forEach((card, index) => {
      const id = place(card, -1000 + index % 2 * 450, top + Math.floor(index / 2) * 360)
      if (section === refs) targets.materials ||= id
      if (card.materialTarget) targets[card.materialTarget] = id
      if (section === docs) targets.documents ||= id
      if (card.action !== 'materials') targets[card.action] ||= id
    })
    top += Math.ceil(section.length / 2) * 360 + (section.length ? 60 : 0)
  }
  const groups = []
  const legacyVideoOutputs = {}
  const shots = project.shots || []
  shots.forEach((shot, index) => {
    const start = cards.length
    const title = `第 ${index + 1} 镜`
    const action = 'shot:' + index
    const pos = shotLayoutPosition(index, shots.length, drama?.groups)
    const x = pos.x
    const y = pos.y
    const description = [
      [shot.shot, shot.seconds && shot.seconds + ' 秒'].filter(Boolean).join(' · '),
      shot.visual || shot.prompt, shot.voice && '口播：' + shot.voice,
      shot.referenceRange && `原片 ${shot.referenceRange.from}–${shot.referenceRange.to} 秒`,
    ].filter(Boolean).join('\n\n')
    targets[action] = place({ key: 'shot-doc-' + index, title: title + ' · 分镜文档', kind: 'document', body: description, action }, x, y)
    const source = graph.shots?.[index]
    if (source) {
      targets['shot-video:' + index] = source
      if (!shot.src || !graph.shotImages?.[index] || graph.shotImages[index] !== graph.imageNodes?.[shot.src]) {
        place({ key: 'shot-image-' + index, source, title: title + ' · 分镜图', kind: 'image', prompt: shot.visual || shot.prompt }, x + 350, y)
      }
      place({ native: source, legacy: { x: 440, y: index * 380 }, title: title + ' · 视频', kind: 'video', ratio: project.ratio, seconds: shot.seconds }, x + 810, y)
    }
    const oldOutput = graph.videoNodes?.[index]
    if (oldOutput && source && oldOutput !== source) {
      legacyVideoOutputs[oldOutput] = source
      targets[oldOutput] = source
    }
    if (!drama?.groups?.length && project.storyboardGrouping && source) {
      const members = cards.slice(start).map(card => card.id)
      if (project.storyboardGrouping === 'together' && groups.length) groups[0].members.push(...members)
      else groups.push({ label: project.storyboardGrouping === 'together' ? '分镜' : title, members })
    }
  })
  if (drama?.groups?.length) {
    for (const group of drama.groups) {
      const members = group.shotNumbers.flatMap(number => [targets['shot:' + (number - 1)],targets['shot-video:' + (number - 1)]].filter(Boolean))
      if (members.length) groups.push({label:group.scene + ' · ' + group.range,members})
    }
  }
  targets.materials ||= targets.documents
  targets.assets ||= targets.characters || targets.documents
  targets.draft = targets.script || targets.article || targets.documents
  targets.article ||= targets.documents
  targets.script ||= targets.documents
  targets.video = targets['shot:0'] || targets.documents
  targets.deliveries ||= graph.deliveryNode || targets['shot-video:' + Math.max(0, shots.length - 1)] || targets.video
  return { directory: graph.directory, canvasId: graph.canvasId, itemId: item.id, cards, targets, groups, legacyVideoOutputs }

}

export function boardDocument(item, action) {
  const p = item.production
  const project = item.videoProject
  const field = (key, label, limit) => ({ key, label, limit })
  if (action === 'characters' && project) return { owner: project, fields: [field('characters', '角色设定', 1200)] }
  if (action === 'article' && p) return { owner: p, fields: [field('article', p.format === 'post' ? '图文稿' : '创作稿件', 200000)], locked: p.status === 'running' }
  const draft = action === 'script' ? item.drafts?.script : action === 'articleDraft' ? item.drafts?.article : null
  if (draft) return { owner: draft, fields: [field('text', action === 'script' ? '视频脚本' : '文章草稿', 200000)] }
  const art = /^art:(cover|image:(\d+)|shot:(\d+))$/.exec(action)
  if (!art || !p) return null
  const asset = art[2] != null ? p.images?.[Number(art[2])] : art[3] != null ? p.shots?.[Number(art[3])] : p.cover
  if (!asset) return null
  const fields = []
  if (art[2] != null) fields.push(field('caption', '图注', 100))
  if (art[3] != null) fields.push(field('visual', '画面', 1200), field('voice', '口播', 1200))
  fields.push(field('prompt', '生图提示词', 1200))
  return { owner: asset, fields, assetTarget: art[1], locked: p.status === 'running' || ['running', 'pending'].includes(asset.status) }
}
