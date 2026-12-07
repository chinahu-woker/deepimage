import { createHash, randomUUID } from 'node:crypto'
import { constants, createWriteStream } from 'node:fs'
import { link, lstat, mkdir, open, readdir, realpath, rename, rm, rmdir, unlink } from 'node:fs/promises'
import { basename, dirname, extname, join, sep } from 'node:path'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { itemMaterials, projectMaterialFile, turnMaterials } from './creative-materials.js'
import { materialTag, previewUrl, projectSourceKey } from './material-mention.js'
import { canvasMimes, visibleMaterial, workflowFileLimit } from './workflow-materials.js'
import { DOCUMENT_TYPES, uploadLimit } from './upload-limits.js'
import { extractDocumentText } from './document-text.js'
import { findTurnAnswer, trimConversation } from './project-chat.js'
import { newId } from './ops.js'
import {writeMediaStream} from './media-storage.js'

const failure = (message,status=400)=>Object.assign(new Error(message),{status})
const stale = ()=>failure('素材库中的文件已变化，请刷新素材后重新选择。',409)
const validPart = name => Boolean(name && !name.startsWith('.') && !/[\\/:*?"<>|\u0000-\u001f\u007f]/.test(name))
const validPath = path => typeof path === 'string' && path.length <= 1024 && path.split('/').every(validPart)
export const sourceFileRevision = info => [info.dev,info.ino,info.size,info.mtimeMs,info.ctimeMs].join('/')
const stamp = sourceFileRevision
const documentCache = new WeakMap()
const libraryOperations = new WeakMap()
// Display/download support is wider than the set accepted as AI references.
const libraryMimes={'.avif':'image/avif','.apng':'image/apng','.bmp':'image/bmp','.svg':'image/svg+xml','.ico':'image/x-icon',
  '.tif':'image/tiff','.tiff':'image/tiff','.heic':'image/heic','.heif':'image/heif','.mkv':'video/x-matroska','.avi':'video/x-msvideo','.ts':'video/mp2t','.ogv':'video/ogg','.pcm':'audio/pcm'}

// The native canvas and the reference picker share the same existing library.
// Serialize mutations of that tree, rather than maintaining a second catalogue.
export function canvasLibraryOperation(store,action,params={},body) {
  const task=(libraryOperations.get(store) || Promise.resolve()).catch(()=>{}).then(async()=>{
    const root=await rootFor(store,['save','mkdir'].includes(action))
    if(action==='list') {
      async function walk(directory,parts=[],depth=0) {
        if(depth>32)throw failure('素材库目录层级过深。',422)
        const result=[]
        for(const row of await readdir(directory,{withFileTypes:true})) {
          if(!validPart(row.name) || !row.isFile() && !row.isDirectory())continue
          const path=[...parts,row.name].join('/'),file=join(root,path)
          if(await realpath(file).catch(()=>null)!==file)continue
          result.push({name:row.name,path,type:row.isDirectory()?'directory':'file',...(row.isDirectory() && {children:await walk(file,[...parts,row.name],depth+1)})})
        }
        return result.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}))
      }
      return {entries:root ? await walk(root) : []}
    }
    async function target(path,existing=false) {
      if(!validPath(path))throw failure('素材库路径无效。')
      if(!root)throw failure('找不到素材库文件。',404)
      const file=join(root,...path.split('/'))
      if(await realpath(dirname(file)).catch(()=>null)!==dirname(file))throw failure('素材库目录不可用。',404)
      const info=await lstat(file).catch(error=>{if(error.code!=='ENOENT')throw error})
      if(info && (!info.isFile() && !info.isDirectory() || await realpath(file)!==file))throw failure('素材库路径不可用。')
      if(existing && !info)throw failure('找不到素材库文件。',404)
      return {file,info}
    }
    const source=await target(params.path,['read','rename','remove'].includes(action))
    if(action==='read') {
      if(!source.info.isFile())throw failure('只能读取素材文件。')
      return {file:source.file,mimeType:DOCUMENT_TYPES[extname(params.path).toLowerCase()] || libraryMimes[extname(params.path).toLowerCase()] || canvasMimes[extname(params.path).toLowerCase()] || 'application/octet-stream'}
    }
    if(action==='save') {
      if(!Buffer.isBuffer(body) && !body?.[Symbol.asyncIterator])throw failure('请发送文件原始内容。')
      const limit=DOCUMENT_TYPES[extname(params.path).toLowerCase()]
      const maximum=limit ? uploadLimit(limit) : /\.(?:mp4|mov|m4v|webm|mkv|avi|mts|m2ts)$/i.test(params.path) ? Number.MAX_SAFE_INTEGER : workflowFileLimit
      if(Buffer.isBuffer(body) && (!body.length || body.length>maximum))throw failure('素材为空或超过允许的文件大小。',413)
      if(!Buffer.isBuffer(body)) {
        const path=join(dirname(source.file),'.asset-'+randomUUID()+'.part')
        const staged=await writeMediaStream(path,body,{maxBytes:maximum})
        try{await installFile({...staged,sha256:staged.sha256},source.file)}finally{await rm(path,{force:true})}
        return {}
      }
      const path=join(dirname(source.file),'.asset-'+randomUUID()+'.part'),handle=await open(path,'wx',0o600)
      try {await handle.writeFile(body)}catch(error){await rm(path,{force:true});throw error}finally{await handle.close()}
      const staged={path,sha256:createHash('sha256').update(body).digest('hex'),bytes:body.length}
      await installFile(staged,source.file)
      return {}
    }
    if(action==='mkdir') {
      if(source.info)throw failure('已有同名素材或文件夹。',409)
      await mkdir(source.file,{mode:0o700});return {}
    }
    if(action==='rename') {
      const destination=await target(params.target)
      if(source.file===destination.file)return {}
      if(destination.info)throw failure('目标名称已存在，请换个名称。',409)
      if(destination.file.startsWith(source.file+sep))throw failure('不能移动到自身的子文件夹。')
      if(source.info.isFile()) {
        // link is exclusive even if another library writer claims the name
        // after the existence check; native rename would overwrite its file.
        try {await link(source.file,destination.file)}catch(error){if(error.code==='EEXIST')throw failure('目标名称已存在，请换个名称。',409);throw error}
        await unlink(source.file)
      } else await rename(source.file,destination.file)
      return {}
    }
    if(action==='remove') {
      if(source.info.isDirectory()) {
        if((await readdir(source.file)).length)throw failure('请先移出文件夹内的素材。',409)
        await rmdir(source.file)
      } else await unlink(source.file)
      return {}
    }
    throw failure('不支持的素材库操作。',405)
  })
  libraryOperations.set(store,task)
  void task.finally(()=>{if(libraryOperations.get(store)===task)libraryOperations.delete(store)}).catch(()=>{})
  return task
}

async function rootFor(store,create=false) {
  const base=await realpath(store.root)
  const root=join(base,'toonflow','assets')
  if (create) {
    const toonflow=dirname(root)
    await mkdir(toonflow,{recursive:true,mode:0o700})
    if (await realpath(toonflow) !== toonflow) throw failure('素材库目录不可用。')
    await mkdir(root,{recursive:true,mode:0o700})
  }
  const canonical=await realpath(root).catch(error=>{if (error.code !== 'ENOENT') throw error})
  if (canonical && canonical !== root) throw failure('素材库目录不可用。')
  return canonical
}

async function entryAt(root,itemId,path) {
  if (!root || !validPath(path)) return
  const ext=extname(path).toLowerCase()
  const document=DOCUMENT_TYPES[ext]
  const mime=document || canvasMimes[ext]
  if (!mime) return
  const file=join(root,...path.split('/'))
  if (await realpath(file).catch(()=>null) !== file) return
  const info=await lstat(file).catch(()=>null)
  if (!info?.isFile() || !info.size || info.size > (document ? uploadLimit(document) : mime?.startsWith('video/') ? Number.MAX_SAFE_INTEGER : workflowFileLimit)) return
  const revision=stamp(info)
  const id=createHash('sha256').update(JSON.stringify(['asset-library',path,revision])).digest('hex').slice(0,32)
  return {id,itemId,kind:document ? 'text' : mime.split('/',1)[0],mime,title:basename(path),project:'素材库',libraryPath:path,
    file,bytes:info.size,mtimeMs:info.mtimeMs,revision,...(!document && itemId && {preview:previewUrl({itemId,id})})}
}

export async function listLibraryAssets(store,itemId,signal) {
  const root=await rootFor(store)
  if (!root) return []
  const entries=[]
  async function collect(path='',depth=0) {
    signal?.throwIfAborted()
    const dir=join(root,path)
    if (depth > 32 || await realpath(dir).catch(()=>null) !== dir) return
    for (const row of await readdir(dir,{withFileTypes:true}).catch(error=>{if (error.code === 'ENOENT') return [];throw error})) {
      signal?.throwIfAborted()
      if (!validPart(row.name)) continue
      const name=path ? path + '/' + row.name : row.name
      if (row.isDirectory()) await collect(name,depth+1)
      else if (row.isFile()) {
        const entry=await entryAt(root,itemId,name)
        if (entry) entries.push(entry)
      }
    }
  }
  await collect()
  return entries.sort((a,b)=>a.libraryPath.localeCompare(b.libraryPath,'zh-CN',{numeric:true}))
}

export function publicLibraryAsset({revision,...entry}) {
  return visibleMaterial(entry)
}

export async function validateLibrarySnapshot(canvas,target,node,snapshot,kind) {
  const data=node.data || {}
  const workflow=node.type === 'remote-comfyuiWorkflowNode'
  const current=workflow ? data.workflowHistoryActiveId ?? data.workflowOutputId : data.videoHistoryActiveId
  const required=snapshot.outputs.filter(output=>!kind || output.dataType.toLowerCase() === kind)
  const matches=required.every(output=>node.outputs?.[output.id]?.dataType === output.dataType &&
    node.outputs[output.id].value?.url === output.path)
  if (matches && (!snapshot.versionId || snapshot.versionId === current)) return
  const historyKey=workflow ? 'workflowHistory' : 'videoHistory'
  if (snapshot.versionId) {
    let valueOffset=0
    for (let page=0;page<32;page++) {
      const response=await canvas.call('getCanvasNodes',{nodeIds:[node.id],path:['data',historyKey],valueOffset,valueLimit:12,textLimit:1024},target)
        .catch(()=>null)
      const result=response?.details?.nodes?.[0]
      const version=Array.isArray(result?.value) && result.value.find(row=>row?.id === snapshot.versionId)
      if (version && required.every(output=>{
        if (!workflow) return output.id === 'video' && output.dataType === 'VIDEO' && version.url === output.path
        const type=output.dataType.toLowerCase()
        return output.id === type && version.media?.[type]?.some(row=>row?.url === output.path)
      })) return
      const next=result?.truncated?.find(row=>row.path?.join('/') === 'data/' + historyKey)?.nextOffset
      if (!Number.isSafeInteger(next) || next <= valueOffset) break
      valueOffset=next
    }
  }
  throw failure('发消息时选中的素材版本已变化，请重新选中后保存。',409)
}

async function stageFile(file,dir,signal,expected,document) {
  const handle=await open(file,constants.O_RDONLY | constants.O_NOFOLLOW)
  const path=join(dir,'.asset-' + randomUUID() + '.part')
  const hash=createHash('sha256')
  try {
    const before=await handle.stat()
    if (!before.isFile() || !before.size || before.size > (document ? uploadLimit(document) : /\.(mp4|mov|m4v|webm|mkv|avi|mts|m2ts)$/i.test(file) ? Number.MAX_SAFE_INTEGER : workflowFileLimit)) {
      throw failure(document ? '请选择 20 MB 以内的非空文档。' : '单个素材须为 100 MB 以内的非空文件。')
    }
    if (expected && stamp(before) !== expected) throw stale()
    await pipeline(handle.createReadStream({autoClose:false,end:before.size - 1}),new Transform({
      transform(chunk,_encoding,next){hash.update(chunk);next(null,chunk)},
    }),createWriteStream(path,{flags:'wx',mode:0o600}),{signal})
    if (stamp(await handle.stat()) !== stamp(before) || stamp(await lstat(file)) !== stamp(before)) throw stale()
    return {path,sha256:hash.digest('hex'),bytes:before.size}
  } catch (error) {
    await rm(path,{force:true}).catch(()=>{})
    throw error
  } finally {
    await handle.close()
  }
}

async function matchesFile(file,staged) {
  const info=await lstat(file).catch(()=>null)
  if (!info?.isFile() || info.size !== staged.bytes) return false
  const handle=await open(file,constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const hash=createHash('sha256')
    for await (const chunk of handle.createReadStream({autoClose:false,end:info.size - 1})) hash.update(chunk)
    return hash.digest('hex') === staged.sha256 && stamp(await lstat(file)) === stamp(info)
  } finally {
    await handle.close()
  }
}

async function installFile(staged,file,signal) {
  try {
    signal?.throwIfAborted()
    await link(staged.path,file)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    if (!await matchesFile(file,staged)) throw failure('已有同名素材，请换个名称后再保存。',409)
  } finally {
    await rm(staged.path,{force:true})
  }
}

async function projectFilesDirectory(store) {
  const dir=await realpath(store.filesDir)
  if (dir !== join(await realpath(store.root),'files')) throw failure('项目素材目录不可用。')
  return dir
}

async function readDocument(store,row,staged,signal) {
  let cache=documentCache.get(store)
  if (!cache) documentCache.set(store,cache=new Map())
  const cached=cache.get(row.id)
  if (cached?.sha256 === staged.sha256) return cached.content
  const content=await extractDocumentText(staged.path,extname(row.libraryPath).toLowerCase(),signal)
  cache.set(row.id,{sha256:staged.sha256,revision:row.revision,content})
  if (cache.size > 128) cache.delete(cache.keys().next().value)
  return content
}

export async function readLibraryDocument(store,row,signal) {
  const cached=documentCache.get(store)?.get(row.id)
  if (cached && cached.revision === row.revision) {
    signal?.throwIfAborted()
    if (stamp(await lstat(row.file)) !== row.revision) throw stale()
    return cached.content
  }
  const staged=await stageFile(row.file,await projectFilesDirectory(store),signal,row.revision,row.mime)
  try { return await readDocument(store,row,staged,signal) }
  finally { await rm(staged.path,{force:true}) }
}

export async function copyLibraryAsset(store,{path,id},signal) {
  if (!/^[a-f\d]{32}$/.test(id || '') || !validPath(path)) throw failure('素材库引用无效。')
  const row=await entryAt(await rootFor(store),undefined,path)
  if (!row || row.id !== id) throw stale()
  const dir=await projectFilesDirectory(store)
  const document=row.kind === 'text'
  const staged=await stageFile(row.file,dir,signal,row.revision,document ? row.mime : undefined)
  const name='library-' + staged.sha256 + extname(row.file).toLowerCase()
  try {
    const content=document ? await readDocument(store,row,staged,signal) : undefined
    if (document && !content.text) throw failure('这份文档没有可提取的文字，请使用带文字的版本。',422)
    await installFile(staged,join(dir,name),signal)
    return {kind:row.kind,title:row.title,src:'media-desk/files/' + name,libraryPath:path,librarySourceId:id,...content}
  } finally {
    await rm(staged.path,{force:true})
  }
}

export async function importProjectLibraryAsset(store,{itemId,path,id},signal) {
  if (!(await store.read()).items.some(item=>item.id === itemId)) throw failure('找不到当前项目。',404)
  const imported=await copyLibraryAsset(store,{path,id},signal)
  return store.mutate('引用素材库文件',state=>{
    const item=state.items.find(item=>item.id === itemId)
    if (!item) throw failure('找不到当前项目。',404)
    attachLibraryAssets(item,[imported])
    return itemMaterials(item).find(material=>material.src === imported.src && material.librarySourceId === id)
  },{undoable:false})
}

export async function copyProjectSource(store,row,revision,signal) {
  signal?.throwIfAborted()
  const asset = {kind:row.kind,title:row.title,sourceProject:row.sourceProject || {id:row.itemId,title:row.project,materialId:row.id,
    ...(row.canvasId && {canvasId:row.canvasId}),...(revision && {revision})}}
  const text = row.kind === 'text' && {text:row.text,...(row.truncated && {truncated:true})}
  if (text && !row.src) return {...asset,...text}
  const local = row.file ? undefined : projectMaterialFile(store,row.src)
  const directory = local && await realpath(local.root).catch(()=>null)
  const file = row.file || (directory && join(directory,local.name))
  if (!file || !revision || await realpath(file).catch(()=>null) !== file) {
    throw failure('原项目素材已移动，请重新查找。',409)
  }
  const dir = await projectFilesDirectory(store)
  const document = text ? DOCUMENT_TYPES[extname(file).toLowerCase()] : undefined
  const staged = await stageFile(file,dir,signal,revision,document).catch(error=>{
    if (error.status === 409 || error.code === 'ENOENT' || error.code === 'ELOOP') throw failure('原项目素材已更新，请重新查找。',409)
    throw error
  })
  const name = 'project-source-' + staged.sha256 + extname(file).toLowerCase()
  if (row.sourceProject && name !== basename(file)) {
    await rm(staged.path,{force:true})
    throw failure('原项目素材已更新，请重新查找。',409)
  }
  await installFile(staged,join(dir,name),signal)
  return {...asset,...text,src:'media-desk/files/' + name}
}

export function attachLibraryAssets(item,assets) {
  if (!assets?.length) return
  const materials=item.materials ||= []
  for (const asset of assets) {
    const sourceKey = projectSourceKey(asset.sourceProject)
    const existing=materials.find(material=>sourceKey
      ? projectSourceKey(material?.sourceProject) === sourceKey
      : !material?.sourceProject && material?.src === asset.src && material.libraryPath === asset.libraryPath)
    if (existing) Object.assign(existing,asset)
    else materials.push(asset)
  }
}

const safeName = title => title.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,' ').trim().replace(/^\.+/,'').trim().slice(0,85).toWellFormed()

export async function saveCanvasLibraryAssets(store,body,request,selection,signal) {
  const {focusId,threadId,turnId}=body
  const current=await store.read()
  const prior=findTurnAnswer(current.chat,focusId,turnId,threadId)
  if (prior) return {state:current,answer:prior}
  if (!current.items.some(item=>item.id === focusId)) throw failure('找不到当前项目。',404)
  const rows=selection?.storyboardMaterials
  if (!rows?.length || selection.error) throw failure(selection?.error || '请先在原画布选中要保存的素材节点。',409)
  if (selection.libraryScope?.purpose !== 'save-library' || selection.libraryScope.kind !== request.kind ||
      request.kind && rows.some(row=>row.kind !== request.kind)) {
    throw failure('素材类型或操作已变化，请重新选中素材后发送保存指令。',409)
  }
  return saveLibraryAssets(store,body,request,rows,signal)
}

export async function saveReferencedLibraryDocument(store,body,request,signal) {
  const {focusId,threadId,turnId,message,materialIds,mentionOffsets}=body
  const state=await store.read()
  const prior=findTurnAnswer(state.chat,focusId,turnId,threadId)
  if (prior) return {state,answer:prior}
  const ids=(materialIds || []).filter(id=>mentionOffsets?.[id] === request.offset)
  const rows=await turnMaterials(store,state,focusId,ids)
  const [row]=rows
  const tag=row && materialTag(row,message,mentionOffsets)
  if (rows.length !== 1 || row.kind !== 'text' || tag.text !== request.tag || tag.offset !== request.offset) {
    throw failure('请通过 @ 选中已上传的文档，再保存到素材库。',409)
  }
  try { return await saveLibraryAssets(store,body,request,rows,signal,[tag]) }
  catch (error) { throw Object.assign(error,{turnTags:[tag]}) }
}

async function saveLibraryAssets(store,body,request,rows,signal,turnTags) {
  const {focusId,threadId,turnId,message}=body
  if (request.name && (rows.length !== 1 || !validPart(request.name) || request.name.length > 85)) {
    throw failure('请为单个素材指定有效的名称。')
  }
  if (request.folderPath && !validPath(request.folderPath)) {
    throw failure('素材库目标文件夹路径无效。')
  }
  const baseRoot=await rootFor(store,true)
  const root=request.folderPath ? join(baseRoot,...request.folderPath.split('/')) : baseRoot
  if (request.folderPath) {
    await mkdir(root,{recursive:true,mode:0o700})
    const canonical=await realpath(root)
    if (!canonical.startsWith(baseRoot + sep)) throw failure('素材库目标文件夹不可用。')
  }
  const saved=[], errors=[]
  for (const row of rows) {
    signal?.throwIfAborted()
    const source=projectMaterialFile(store,row.src)
    const ext=extname(source?.name || '').toLowerCase()
    const document=row.kind === 'text' && DOCUMENT_TYPES[ext]
    const title=request.name || safeName(row.title) || '素材'
    const name=title.toLowerCase().endsWith(ext) ? title : title + ext
    try {
      if (!source || source.root !== store.filesDir || !(document || canvasMimes[ext]?.startsWith(row.kind + '/')) || !validPart(name)) {
        throw failure(row.kind === 'text' ? '请选择已上传的本地文档。' : '画布素材文件或名称不可用。')
      }
      const file=join(await projectFilesDirectory(store),source.name)
      const staged=await stageFile(file,root,signal,undefined,document)
      try {
        if (document) {
          const content=await extractDocumentText(staged.path,ext,signal)
          if (!content.text) throw failure('这份文档没有可提取的文字。',422)
          if (row.text && (row.text !== content.text || Boolean(row.truncated) !== Boolean(content.truncated))) {
            throw failure('项目中的文档已变化，请重新上传后保存。',409)
          }
        }
        await installFile(staged,join(root,name),signal)
      } finally {
        await rm(staged.path,{force:true})
      }
      saved.push(name)
    } catch (error) {
      signal?.throwIfAborted()
      errors.push('「' + name + '」' + (error.status ? error.message : '保存失败，请检查素材库目录和磁盘空间。'))
    }
  }
  return store.mutate('保存项目素材到素材库',draft=>{
    const existing=findTurnAnswer(draft.chat,focusId,turnId,threadId)
    if (existing) return {state:draft,answer:existing}
    const scope={itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const answer={...scope,id:newId('c'),role:'assistant',
      text:saved.length ? '已保存到素材库。“' + saved.join('”“') + '”可在其他项目通过 @ 引用。' : '素材未保存。',errors}
    draft.chat.push({...scope,id:newId('c'),role:'user',text:message,...(turnTags && {turnTags})},answer)
    draft.chat=trimConversation(draft.chat,answer)
    return {state:draft,answer}
  },{undoable:false})
}
