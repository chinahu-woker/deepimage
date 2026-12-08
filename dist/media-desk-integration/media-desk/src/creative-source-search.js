import { lstat, realpath } from 'node:fs/promises'
import { basename, dirname, extname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { attachLibraryAssets, copyLibraryAsset, copyProjectSource, listLibraryAssets, importProjectLibraryAsset, readLibraryDocument, sourceFileRevision } from './asset-library.js'
import { itemMaterials, listCreativeMaterials, projectMaterialFile } from './creative-materials.js'
import { canvasMaterials, importCanvasMaterial, visibleMaterial, workflowFileLimit } from './workflow-materials.js'
import { indexCanvasPreviews, indexLibraryPreviews } from './material-preview.js'
import { materialTag, previewUrl, projectSourceKey } from './material-mention.js'
import { findTurnAnswer, inConversation, trimConversation } from './project-chat.js'
import { newId } from './ops.js'
import { creativeSourceRequest } from './creative-source-intent.js'
import { REFERENCE_SELECTION_LIMITS, documentReferenceError, referenceLimitError } from '../../src/reference-limits.js'
import { DOCUMENT_TYPES, uploadLimit } from './upload-limits.js'

const wordSegmenter = new Intl.Segmenter('zh-CN',{granularity:'word'})
const generic = new Set(['参考','相关','素材','文件','一个','一些','哪些','的','与','及','和'])
const text = value => String(value || '').normalize('NFKC').toLowerCase()
const compact = value => text(value).replace(/[^\p{L}\p{N}]+/gu,'')
const failure = (message,status = 400) => Object.assign(new Error(message),{status})
const privateCreativeFields = new Set(['sourceSearch','sourceDiscovery','creativeBriefBatches','creativeBriefBatchId','creativeBriefBatchParent','creativeBriefDelivery',
  'creativeBriefQuestion','creativeBriefInput','briefReplyTo','creativeImageSets','creativeImageSetId','fromImageSetHome','creativeAudioProductions','creativeAudioProductionId',
  'sourceProject','freeCutExportJob','freeCutDeliveryExports'])
const pinnedProjectMaterial = row => row?.sourceProject || /^\/?media-desk\/files\/project-source-[a-f\d]{64}\./.test(row?.src || '')
export const hideLocalSourceDetails = (key,value) => privateCreativeFields.has(key) || pinnedProjectMaterial(value) ? undefined
  : Array.isArray(value) ? value.filter(row=>!pinnedProjectMaterial(row)) : value

function searchTerms(query) {
  return [...new Set([...wordSegmenter.segment(text(query))].filter(word=>word.isWordLike && !generic.has(word.segment))
    .map(word=>word.segment))]
}

function matchScore(value,phrase,words) {
  if (!value) return 0
  const normalized = compact(value)
  if (normalized.includes(phrase)) return 20
  if (words.length < 2) return 0
  const matches = words.filter(term=>normalized.includes(term))
  return matches.length >= Math.max(2,Math.ceil(words.length * 0.8)) ? matches.length / words.length * 10 : 0
}

function documentMatch(source,query,phrase,words) {
  if (!source) return {}
  const paragraphs = source.split(/\n+/u).flatMap(paragraph=>{
    const pieces = []
    const size = 800
    const stride = 650
    for (let offset = 0; offset < paragraph.length; offset += stride) {
      pieces.push(paragraph.slice(offset,offset + size))
      if (offset + size >= paragraph.length) break
    }
    return pieces
  })
  const matched = paragraphs.map((line,index)=>({line,index,score:matchScore(line,phrase,words)}))
    .filter(row=>row.score).sort((a,b)=>b.score-a.score || a.index-b.index)
  if (!matched.length) return {}
  const first = matched[0].line.trim()
  const spaced = text(first)
  const found = [text(query),...words.filter(word=>word.length >= 2)].map(term=>spaced.indexOf(term)).find(offset=>offset !== -1) ?? 0
  const start = Math.max(0,found - 55)
  const excerpt = (start ? '…' : '') + first.slice(start,start + 220).trim() + (first.length > start + 220 ? '…' : '')
  const passage = matched.slice(0,3).sort((a,b)=>a.index-b.index).map(row=>row.line.trim()).join('\n\n').slice(0,2400)
  return {bodyScore:matched[0].score,excerpt,passage}
}

async function projectFileSnapshot(store,row) {
  const local = row.file ? {root:dirname(row.file),name:basename(row.file)} : projectMaterialFile(store,row.src)
  if (!local) return false
  const path = join(local.root,local.name)
  const directory = await realpath(local.root).catch(()=>null)
  if (!directory || await realpath(path).catch(()=>null) !== join(directory,local.name)) return false
  const file = join(directory,local.name)
  const info = await lstat(file).catch(()=>null)
  const mime = row.kind === 'text' && DOCUMENT_TYPES[extname(local.name).toLowerCase()]
  if (info?.isFile() && info.size && info.size <= (mime ? uploadLimit(mime) : workflowFileLimit) &&
      (!row.file || info.size === row.bytes && info.mtimeMs === row.mtimeMs)) return {file,mime,revision:sourceFileRevision(info)}
}

const projectFileRevision = async (store,row)=>(await projectFileSnapshot(store,row))?.revision

async function projectDocumentSnapshot(store,row,signal) {
  if (!row.src) return row
  const version = await projectFileSnapshot(store,row)
  if (!version?.mime) return
  try {
    const content = await readLibraryDocument(store,{...row,...version,libraryPath:basename(version.file)},signal)
    if (content.text) return {...row,...content,revision:version.revision}
  } catch (error) {
    signal?.throwIfAborted()
    if (error.status !== 409 && error.status !== 422 && error.code !== 'ENOENT' && error.code !== 'ELOOP') throw error
  }
}

async function crossProjectSources(store,current,request,kinds,signal) {
  const scopes = request.crossProjects || []
  if (!scopes.length) return []
  const {items} = await store.read()
  const selected = new Map()
  for (const scope of scopes) {
    const named = scope.name !== undefined
    const candidates = named ? items.filter(item=>item.title && text(item.title.trim()) === text(scope.name))
      : items.filter(item=>scope.mode !== 'others' || item.id !== current?.id)
    if (named && candidates.length !== 1) {
      throw failure(candidates.length ? `有多个项目名为「${scope.name}」，请先用唯一的项目名称指定素材范围。`
        : `找不到项目「${scope.name}」。`,candidates.length ? 409 : 404)
    }
    for (const item of candidates) {
      const choice = selected.get(item.id) || {item,files:false,text:false,canvas:false}
      if (scope.only !== 'canvas') choice.text = true
      if (!scope.only) choice.files = true
      if (scope.only !== 'text') choice.canvas = true
      selected.set(item.id,choice)
    }
  }
  const queue = [...selected.values()]
  const rows = []
  let next = 0
  await Promise.all(Array.from({length:Math.min(4,queue.length)},async()=>{
    while (next < queue.length) {
      signal?.throwIfAborted()
      const {item,files,text:docs,canvas} = queue[next++]
      if (files || docs) for (const row of itemMaterials(item)) {
        if (request.kind && request.kind !== row.kind || kinds && !kinds.includes(row.kind)) continue
        if (row.kind === 'text' && docs) {
          const doc = await projectDocumentSnapshot(store,row,signal)
          if (doc) rows.push(doc)
        } else if (row.kind !== 'text' && files) rows.push(row)
      }
      if (canvas && request.kind !== 'text' && (!kinds || kinds.some(kind=>kind !== 'text'))) {
        rows.push(...await canvasMaterials(store,item,{signal}))
      }
    }
  }))
  return rows
}

export async function readCreativeSourceRequest(store,{focusId,message,materialIds,mentionOffsets},signal) {
  const direct = creativeSourceRequest(message)
  const ids = Array.isArray(materialIds) ? materialIds.filter(id=>/^[a-f\d]{32}$/.test(id || '') &&
    Number.isSafeInteger(mentionOffsets?.[id]) && message[mentionOffsets[id]] === '@') : []
  if (!focusId || !ids.length || !/项目|画布|(?:素材|文档|资料)库/u.test(message)) return direct
  const state = await store.read()
  const item = state.items.find(row=>row.id === focusId)
  if (!item) return direct
  const known = new Map([...listCreativeMaterials(state,focusId),...(item.creativeReferences || [])].map(row=>[row.id,row]))
  if (ids.some(id=>!known.has(id))) {
    for (const row of await canvasMaterials(store,item,{signal})) if (ids.includes(row.id)) known.set(row.id,row)
  }
  let masked = message
  for (const id of ids) {
    const row = known.get(id)
    if (!row) continue
    const tag = materialTag(row,message,mentionOffsets)
    if (tag.offset === undefined) continue
    masked = masked.slice(0,tag.offset) + ' '.repeat(tag.text.length) + masked.slice(tag.offset + tag.text.length)
  }
  return creativeSourceRequest(masked)
}

export async function searchCreativeSources(store,item,request,{signal,excludeBrief,canvasId,kinds} = {}) {
  const phrase = compact(request.query)
  if (!phrase || request.query.length > 160) throw failure('请提供可查找的关键词，例如「白瓷杯」或「品牌色」。')
  if (request.project && !item) throw failure('请打开创作项目后查找项目文档或素材。')
  if (request.currentCanvas && !canvasId) throw failure('请打开当前画布后重新发送查找请求。')
  const words = searchTerms(request.query)
  const [library,canvas,otherProjects] = await Promise.all([
    request.library ? listLibraryAssets(store,item?.id,signal) : [],
    request.canvases && request.kind !== 'text' ? canvasMaterials(store,item,{signal,onlyCanvas:request.currentCanvas ? canvasId : undefined}) : [],
    crossProjectSources(store,item,request,kinds,signal),
  ])
  signal?.throwIfAborted()
  let skippedDocuments = 0, limitedDocuments = 0
  const documents = request.kind && request.kind !== 'text' || kinds && !kinds.includes('text') ? [] : library.filter(row=>row.kind === 'text')
  let next = 0
  await Promise.all(Array.from({length:Math.min(3,documents.length)},async()=>{
    while (next < documents.length) {
      signal?.throwIfAborted()
      const row = documents[next++]
      try { Object.assign(row,await readLibraryDocument(store,row,signal)) }
      catch (error) {
        signal?.throwIfAborted()
        if (error.status !== 409 && error.status !== 422 && error.code !== 'ENOENT' && error.code !== 'ELOOP') throw error
      }
      if (!row.text) skippedDocuments++
      if (row.truncated) limitedDocuments++
    }
  }))
  const project = request.files ? itemMaterials(item).filter(row=>(row.section !== 'shots' || request.kind === 'text' || request.projectDocuments) &&
    (!request.projectDocuments || row.kind === 'text') &&
    !(excludeBrief && row.title === '创作简报' && row.text === excludeBrief)) : []
  const results = []
  for (const [origin,rows] of [['project',project],['canvas',canvas],['library',library],['otherProject',otherProjects]]) {
    for (let row of rows) {
      if (request.kind && request.kind !== row.kind ||
          origin === 'otherProject' && row.itemId === item?.id && excludeBrief && row.title === '创作简报' && row.text === excludeBrief ||
          origin === 'library' && request.libraryDocuments && row.kind !== 'text' ||
          !(kinds || ['text','image','video','audio']).includes(row.kind)) continue
      if (origin === 'project' && row.kind === 'text') row = await projectDocumentSnapshot(store,row,signal)
      if (!row || row.kind === 'text' && !row.text) continue
      const titleScore = matchScore(row.title,phrase,words)
      const pathScore = Math.max(matchScore(row.libraryPath || row.canvas,phrase,words),
        origin === 'otherProject' ? matchScore(basename(row.path || row.src || ''),phrase,words) : 0)
      const {bodyScore,excerpt,passage} = row.kind === 'text' ? documentMatch(row.text,request.query,phrase,words) : {}
      const score = titleScore * 5 + pathScore * 2 + (bodyScore || 0) * 3
      if (!score) continue
      results.push({row,origin,score,excerpt,passage})
    }
  }
  results.sort((a,b)=>b.score-a.score || a.row.title.localeCompare(b.row.title,'zh-CN',{numeric:true}) ||
    String(a.row.project || '').localeCompare(String(b.row.project || ''),'zh-CN') || a.row.id.localeCompare(b.row.id))
  const available = []
  const paths = new Set()
  for (const entry of results) {
    signal?.throwIfAborted()
    const {row,origin} = entry
      if (row.kind !== 'text') {
      entry.revision = origin === 'library' ? row.revision : await projectFileRevision(store,row)
      if (!entry.revision) continue
    }
    if (row.kind === 'text') entry.revision = row.revision
    const asset = projectSourceKey(row.sourceProject) || row.librarySourceId || row.id
    const key = request.crossProjects && origin !== 'library' ? JSON.stringify([row.itemId,asset]) : asset
    if (paths.has(key)) continue
    paths.add(key)
    available.push(entry)
  }
  if (item) {
    if (request.library) indexLibraryPreviews(store,item,library.filter(row=>row.kind !== 'text'))
    if (request.project) indexCanvasPreviews(store,item,canvas)
  }
  return {request,total:available.length,skippedDocuments,limitedDocuments,results:available.slice(0,12)}
}

export function sourceSearchView(search, itemId) {
  const {request,total,skippedDocuments,limitedDocuments,results} = search
  const projectLabel = request.currentCanvas ? '当前画布' : request.projectDocuments && request.canvases ? '项目文档与画布'
    : request.projectDocuments ? '项目文档' : request.files ? '本项目' : '项目画布'
  return {query:request.query,project:request.project,projectLabel,library:request.library,
    ...(request.crossProjects && {crossProjects:request.crossProjects.map(scope=>scope.name || (scope.mode === 'all' ? '全部项目' : '其他项目'))}),
    ...(request.libraryDocuments && {libraryLabel:'共享文档库'}),total,skippedDocuments,limitedDocuments,results:results.slice(0,8).map(({row,origin,excerpt,revision})=>({
    id:row.id,kind:row.kind,title:row.title,origin,
    ...(row.libraryPath && {libraryPath:row.libraryPath}),
    ...(row.canvas && {canvas:row.canvas}),
    ...(row.canvasId && {canvasId:row.canvasId}),
    ...(revision && {revision}),
    ...(origin !== 'library' && {sourceItemId:row.itemId}),
    ...(row.sourceProject && {sourceProject:row.sourceProject}),
    ...((origin === 'otherProject' || row.sourceProject) && {sourceProjectTitle:row.sourceProject?.title || row.project}),
    ...(origin === 'otherProject' && row.sourceProject && row.sourceProject.title !== row.project && {matchingProjectTitle:row.project}),
    ...(row.kind !== 'text' && (origin !== 'library' ? {
      preview:previewUrl({itemId:row.itemId,id:row.id}) + '&revision=' + createHash('sha256').update(revision).digest('hex'),
    } : itemId && {preview:previewUrl({itemId,id:row.id})})),
    ...(excerpt && {excerpt}),
  }))}
}

export async function replyToSourceSearch(store,{focusId,threadId,turnId,message,canvasId},request,signal) {
  const state = await store.read()
  const prior = findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  const item = focusId && state.items.find(row=>row.id === focusId)
  if (focusId && !item) throw failure('找不到当前项目。',404)
  const search = sourceSearchView(await searchCreativeSources(store,item,request,{signal,canvasId}),item?.id)
  signal?.throwIfAborted()
  return store.mutate('记录素材查找结果',draft=>{
    const existing = findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (existing) return {state:draft,answer:existing}
    if (focusId && !draft.items.some(row=>row.id === focusId)) throw failure('当前项目已关闭。',404)
    const scope = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const answer = {...scope,id:newId('c'),role:'assistant',text:'已查找本地素材。',sourceSearch:search,...(!focusId && {fromWorkbench:true})}
    draft.chat.push({...scope,id:newId('c'),role:'user',text:message},answer)
    draft.chat = trimConversation(draft.chat,answer)
    return {state:draft,answer}
  },{undoable:false})
}

export async function referenceSearchResult(store,{itemId,threadId,messageId,sourceId},signal) {
  const state = await store.read()
  const item = state.items.find(row=>row.id === itemId)
  const message = item && state.chat.find(row=>row.id === messageId && row.role === 'assistant' && inConversation(row,itemId,threadId))
  const entry = message?.sourceSearch?.results.find(row=>row.id === sourceId)
  if (!entry) throw failure('找不到原对话中的素材查找结果。',404)
  if (entry.origin === 'library') return importProjectLibraryAsset(store,{itemId,path:entry.libraryPath,id:entry.id},signal)
  const original = entry.origin === 'otherProject' ? state.items.find(row=>row.id === entry.sourceItemId) : item
  if (!original) throw failure('找不到原素材所属项目，请重新查找。',409)
  const rows = entry.origin === 'canvas' || entry.origin === 'otherProject' && entry.canvasId
    ? await canvasMaterials(store,original,{signal,onlyCanvas:entry.canvasId}) : itemMaterials(original)
  let row = rows.find(material=>material.id === entry.id && material.title === entry.title)
  if (row?.kind === 'text' && entry.revision) {
    row = await projectDocumentSnapshot(store,row,signal)
    if (row?.revision !== entry.revision) row = undefined
  }
  if (!row || row.kind !== 'text' && entry.revision && await projectFileRevision(store,row) !== entry.revision) {
    throw failure('素材已移动或更新，请重新查找。',409)
  }
  if ((entry.revision || entry.origin === 'otherProject') && needsProjectSnapshot(row,itemId)) {
    const copy = await copyProjectSource(store,row,entry.revision,signal)
    return store.mutate('引用其他项目素材',draft=>{
      signal?.throwIfAborted()
      const target = draft.items.find(project=>project.id === itemId)
      if (!target || !draft.items.some(project=>project.id === original.id) ||
          !draft.chat.some(chat=>chat.id === messageId && inConversation(chat,itemId,threadId))) {
        throw failure('原对话或原项目已变化，请重新查找。',409)
      }
      attachLibraryAssets(target,[copy])
      return itemMaterials(target).find(material=>projectSourceKey(material.sourceProject) === projectSourceKey(copy.sourceProject))
    },{undoable:false})
  }
  return visibleMaterial(row)
}

const needsProjectSnapshot = (row,itemId) => row.itemId !== itemId || (row.src || row.file) && !row.sourceProject && !row.librarySourceId

export async function selectCreativeSources(store,item,search,existing,signal,{maxImages} = {}) {
  const selected = []
  const sources = []
  const attachments = []
  const ids = new Set(existing.map(row=>row.id))
  for (const {row,origin,passage,revision} of search.results) {
    signal?.throwIfAborted()
    if (row.kind === 'audio' && search.request.kind !== 'audio') continue
    const snapshot = origin !== 'library' && (revision || origin === 'otherProject') && needsProjectSnapshot(row,item?.id)
    const sourceKey = projectSourceKey(row.sourceProject || (snapshot && {id:row.itemId,materialId:row.id,revision}))
    const reused = existing.find(current=>sourceKey ? projectSourceKey(current.sourceProject) === sourceKey
      : current.id === row.id || current.librarySourceId === row.id)
    if (reused) {
      if (!sources.some(source=>source.id === reused.id)) sources.push(sourceOrigin(row,origin,reused.id))
      continue
    }
    if (!snapshot && ids.has(row.id)) continue
    const current = [...existing,...selected]
    if (row.kind === 'image' && maxImages !== undefined && current.filter(ref=>ref.kind === 'image').length >= maxImages) continue
    if (selected.filter(ref=>(ref.kind === 'text') === (row.kind === 'text')).length >= (row.kind === 'text' ? 3 : 2) ||
        documentReferenceError([...current,row]) || referenceLimitError([...current,row],{requireDuration:false,requireVisual:false,limits:REFERENCE_SELECTION_LIMITS})) continue
    if (origin !== 'library' && row.kind !== 'text' && !snapshot && await projectFileRevision(store,row) !== revision) {
      throw failure('项目中的匹配素材已变化，请重新查找。',409)
    }
    let material = row
    if (origin === 'library') {
      const reference = {path:row.libraryPath,id:row.id}
      if (item && row.kind !== 'text') material = await importProjectLibraryAsset(store,{...reference,itemId:item.id},signal)
      else {
        const copied = await copyLibraryAsset(store,reference,signal)
        attachments.push(copied)
        material = item ? itemMaterials({id:item.id,title:item.title,materials:[copied]})[0] : {...copied,id:row.id}
      }
    } else if (snapshot) {
      const copied = await copyProjectSource(store,row,revision,signal)
      attachments.push(copied)
      material = item ? itemMaterials({id:item.id,title:item.title,materials:[copied]})[0] : {...copied,id:row.id}
    } else if (origin === 'canvas' || origin === 'otherProject' && row.canvasId) material = await importCanvasMaterial(store,row)
    if (ids.has(material.id)) continue
    ids.add(material.id)
    selected.push(passage ? {...material,text:passage,truncated:material.truncated || passage !== material.text} : material)
    sources.push(sourceOrigin(row,origin,material.id))
  }
  return {selected,attachments,discovery:{query:search.request.query,project:search.request.project,library:search.request.library,sources}}
}

function sourceOrigin(row,origin,id) {
  return {id,title:row.title,kind:row.kind,origin,
    ...((origin === 'otherProject' || row.sourceProject) && {sourceProjectTitle:row.sourceProject?.title || row.project}),
    ...(row.libraryPath && {libraryPath:row.libraryPath}),...((row.sourceProject?.canvasId || row.canvas) && {canvas:row.sourceProject?.canvasId || row.canvas})}
}

export function markCreativeSourceCoverage(discovery,media) {
  if (!discovery) return
  const analyzed = new Set(media?.sources?.map(row=>row.id))
  return {...discovery,sources:discovery.sources.map(row=>['image','video'].includes(row.kind) && !analyzed.has(row.id) ? {...row,unread:true} : row)}
}
