import { createHash, randomUUID } from 'node:crypto'
import { constants, createReadStream, createWriteStream } from 'node:fs'
import { mkdir, open, readFile, realpath, rename, rm, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import yauzl from 'yauzl'
import { deliveryPackagePath, writeDeliveryArchive } from './creative-delivery-package.js'
import { toOtio } from './freecut-otio.js'
import { inConversation } from './project-chat.js'

const maxBytes = 224 * 1024 * 1024
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i
const digest = value => createHash('sha256').update(value).digest('hex')
const failure = (message,status=422)=>Object.assign(new Error(message),{status})
const formats = new Set(['freecut','otioz'])

export function handoffRequest(message) {
  const text = message.normalize('NFKC').trim().replace(/[。！!]+$/,'')
  const command = text.replace(/^(?:(?:请|帮我|直接|现在|给我)\s*)+/,'')
  if (/[?？]|^(?:不要|暂不|先别|怎么|如何|是否|能否|查看|检查)/.test(command)) return
  if (!/^(?:导出|打包|交接|把|将)/.test(command) || !/(?:剪辑工程|可编辑工程|工程包|FreeCut\s*工程|OTIOZ?|OpenTimelineIO|DaVinci|达芬奇|剪映|Final Cut|Premiere)/i.test(command)) return
  if (/上传|发布|共享|发送给|发给|自动打开|并生成|再生成/.test(command)) throw failure('请单独指定要导出的本地剪辑工程。',400)
  if (/剪映|Final Cut|Premiere/i.test(command)) {
    return {reply:'当前可交付可重新导入的 FreeCut 工程包，也可导出可交换的 OTIOZ 时间线。请指定要用的格式。'}
  }
  const exchange = /OTIOZ?|OpenTimelineIO|DaVinci|达芬奇/i.test(command)
  const previous = /另一个|另一套|第\s*[\d一二三四五六七八九十]+\s*(?:版|镜|段)|[《「『“"]|上次|历史|上一版/
  if (previous.test(command)) return {reply:'请先打开要交接的原 FreeCut 剪辑组或序列，再发送导出指令。'}
  if (exchange && /全部|整个工程|全工程|所有序列/.test(command)) return {reply:'OTIOZ 使用当前打开的序列。整个剪辑组可导出为 FreeCut 工程包。'}
  if (!exchange && /仅|只打包|只导出|当前序列|这条序列/.test(command)) return {reply:'FreeCut 工程包包含整个剪辑组。若只交接当前序列，可以导出 OTIOZ。'}
  const rest = command.replace(/\.freecut\.zip|\.otioz?|OpenTimelineIO|OTIOZ?|DaVinci(?:\s*Resolve)?|达芬奇|FreeCut|剪辑工程|可编辑工程|工程包|工程|剪辑组|完整时间线|时间线|序列|导出|导成|打包|打成|交接|当前|整套|整个|可编辑|本地|全部|把|将|到原对话|回原对话|在原对话|返(?:回|给)|带回|给我|保存|素材|媒体|包括|附带|含|并|一起|文件|格式|用|成|为|的|\.zip/gi,'')
    .replace(/[\s,，、。；;:：()（）-]+/g,'')
  if (rest) return {reply:'请说「导出 FreeCut 工程」或「把当前时间线导出为 OTIOZ」。'}
  return {format:exchange ? 'otioz' : 'freecut'}
}

async function originalCapture(store,itemId,target,{requestId,groupId,revision,sessionId,format}) {
  if (!uuid.test(requestId || '') || !formats.has(format) || !/^[\w-]+$/.test(itemId) || typeof groupId !== 'string') return
  const current=await realpath(join(store.root,'projects',itemId)).catch(()=>null)
  const workspaces = await realpath(join(store.root,'toonflow','workspaces')).catch(()=>null)
  const workspace = current || workspaces && join(workspaces,itemId)
  if(!workspace)return
  if (await realpath(workspace).catch(()=>null) !== workspace || await realpath(target.directory).catch(()=>null) !== workspace) return
  const root = join(workspace,'assets','freecut',digest(JSON.stringify(groupId)),'handoffs')
  if (await realpath(root).catch(()=>null) !== root) return
  const zip = join(root,requestId + '.freecut.zip'), marker = join(root,requestId + '.json')
  const metaSize = await stat(marker).catch(()=>null)
  if (!metaSize?.isFile() || metaSize.size > 8192 || await realpath(marker).catch(()=>null) !== marker ||
      await realpath(zip).catch(()=>null) !== zip) return
  const receipt = JSON.parse(await readFile(marker,'utf8'))
  const {sequenceId,bytes} = receipt
  if (receipt.requestId !== requestId || receipt.revision !== revision || receipt.sessionId !== sessionId ||
      receipt.editorId !== groupId || receipt.canvasId !== target.canvasId || receipt.format !== format ||
      !(sequenceId === null || typeof sequenceId === 'string' && sequenceId.length <= 160) ||
      !Number.isSafeInteger(bytes) || bytes <= 0 || bytes > maxBytes) return
  const info = await stat(zip)
  if (!info.isFile() || info.size !== bytes) return
  return {zip,marker,sequenceId,info}
}

function assertUnchanged(before,after) {
  if (['dev','ino','size','ctimeMs','mtimeMs'].some(key=>before[key] !== after[key])) {
    throw failure('剪辑工程文件在交接期间发生变化。',409)
  }
}

function zipIndex(file,signal) {
  return new Promise((resolve,reject)=>{
    yauzl.open(file,{lazyEntries:true,autoClose:false,strictFileNames:true},(error,zip)=>{
      if (error) return reject(error)
      const entries = new Map()
      let bytes = 0
      const fail = error=>{zip.close();reject(error)}
      zip.once('error',fail)
      zip.on('entry',entry=>{
        if (signal.aborted) return fail(signal.reason)
        bytes += entry.uncompressedSize
        if (entries.has(entry.fileName) || bytes > maxBytes + 20 * 1024 * 1024 || entries.size > 3000) {
          return fail(failure('工程包内的文件目录无效。'))
        }
        entries.set(entry.fileName,entry)
        zip.readEntry()
      })
      zip.once('end',()=>resolve({zip,entries}))
      zip.readEntry()
    })
  })
}

function readEntry(zip,row) {
  return new Promise((resolve,reject)=>zip.openReadStream(row,(error,stream)=>error ? reject(error) : resolve(stream)))
}

async function document(zip,entries,name,signal) {
  const row = entries.get(name)
  if (!row || row.uncompressedSize > 16 * 1024 * 1024) throw failure('工程包缺少可读取的工程或清单。')
  const stream = await readEntry(zip,row)
  const chunks = []
  for await (const chunk of stream) { signal.throwIfAborted();chunks.push(chunk) }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

async function checkMedia(zip,selected,manifest,entries,signal) {
  const refs = new Map()
  for (const entry of manifest.media) {
    const {originalId,relativePath,fileSize,sha256} = entry
    if (typeof originalId !== 'string' || refs.has(originalId) || !/^[a-f\d]{64}$/.test(sha256 || '') ||
        typeof relativePath !== 'string' || !relativePath.startsWith('media/' + sha256 + '/') ||
        basename(relativePath) !== relativePath.slice(71) || entries.get(relativePath)?.uncompressedSize !== fileSize || fileSize <= 0) {
      throw failure('FreeCut 工程包的媒体清单无效。')
    }
    refs.set(originalId,entry)
  }
  for (const id of selected) {
    const asset = refs.get(id)
    if (!asset) throw failure('剪辑工程中含有未链接素材，请在 FreeCut 中修复后重试。')
    const hash = createHash('sha256')
    for await (const chunk of await readEntry(zip,entries.get(asset.relativePath))) {
      signal.throwIfAborted()
      hash.update(chunk)
    }
    if (hash.digest('hex') !== asset.sha256) throw failure('剪辑工程里的媒体内容已变化，请在 FreeCut 核对素材。')
  }
}

async function adoptNative(store,key,capture,signal) {
  const folder = join(await realpath(store.root),'delivery-packages')
  await mkdir(folder,{recursive:true,mode:0o700})
  if (await realpath(folder) !== folder) throw failure('本机交付目录不可用。',500)
  const output = join(folder,key + '.zip'), temp = output + '.' + randomUUID() + '.part'
  const source = await open(capture.zip,constants.O_RDONLY | constants.O_NOFOLLOW)
  try {
    const before = await source.stat(), hash = createHash('sha256')
    assertUnchanged(capture.info,before)
    await pipeline(source.createReadStream({autoClose:false}),new Transform({
      transform(chunk,_encoding,next){hash.update(chunk);next(null,chunk)},
    }),createWriteStream(temp,{flags:'wx',mode:0o600}),{signal})
    assertUnchanged(before,await stat(capture.zip))
    signal.throwIfAborted()
    await rename(temp,output)
    return {key,bytes:before.size,sha256:hash.digest('hex'),createdAt:Date.now()}
  } finally {
    await source.close().catch(()=>{})
    await rm(temp,{force:true})
  }
}

export async function prepareProjectHandoff(store,canvas,itemId,target,scope,input,signal) {
  const active = signal ? AbortSignal.any([signal,AbortSignal.timeout(120_000)]) : AbortSignal.timeout(120_000)
  const args = {...scope,...input}
  let capture = await originalCapture(store,itemId,target,args)
  if (!capture) {
    let bridgeError
    try {
      await canvas.call('groupTimeline',{...args,action:'captureProjectHandoff'},target,{signal:active})
    } catch (error) { bridgeError = error }
    active.throwIfAborted()
    capture = await originalCapture(store,itemId,target,args)
    if (!capture) throw failure(bridgeError?.message || '原剪辑页没有返回可读取的工程包。')
  }
  const {zip,entries} = await zipIndex(capture.zip,active)
  let handoff
  try {
    const manifest = await document(zip,entries,'manifest.json',active)
    const project = await document(zip,entries,'project.json',active)
    if (manifest.version !== '1.0' || manifest.projectId !== project.id || typeof project.name !== 'string' ||
        !Array.isArray(manifest.media) || !project.timeline || digest(JSON.stringify({...manifest,checksum:''})) !== manifest.checksum) {
      throw failure('FreeCut 工程清单校验失败，请重新导出。')
    }
    const key = digest(JSON.stringify(['freecut-handoff-v1',itemId,args.groupId,args.requestId,args.revision,args.format,manifest.checksum,capture.sequenceId]))
    const exchange = args.format === 'otioz' && toOtio(project,manifest,capture.sequenceId)
    const sourceRefs = exchange ? exchange.media.map(({entry})=>entry.originalId) :
      [project.timeline,...(project.timeline.compositions || [])].flatMap(row=>(row.items || [])
        .filter(item=>['video','audio','image'].includes(item.type) && !item.compositionId).map(item=>item.mediaRef))
    await checkMedia(zip,new Set(exchange ? sourceRefs : [...sourceRefs,...manifest.media.map(row=>row.originalId)]),manifest,entries,active)
    let record
    if (exchange) {
      record = await writeDeliveryArchive(store,key,active,(output,addStream)=>{
        output.addBuffer(Buffer.from(JSON.stringify(exchange.schema,null,2) + '\n'),'content.otio')
        output.addBuffer(Buffer.from('1.0.0\n'),'version.txt')
        for (const {entry,path} of exchange.media) {
          addStream(path,{size:entry.fileSize,compress:false},()=>Readable.from((async function*(){
            for await (const chunk of await readEntry(zip,entries.get(entry.relativePath))) { active.throwIfAborted();yield chunk }
          })()))
        }
        if (exchange.subtitles) output.addBuffer(Buffer.from(exchange.subtitles),'subtitles.srt')
      },async ()=>{
        active.throwIfAborted()
        assertUnchanged(capture.info,await stat(capture.zip))
      })
    } else record = await adoptNative(store,key,capture,active)
    handoff = {...record,canvasId:target.canvasId,format:args.format,title:(exchange ? exchange.schema.name : project.name).slice(0,160),
      mediaCount:exchange ? exchange.media.length : manifest.media.length,
      ...(exchange && {captions:Boolean(exchange.subtitles),warnings:exchange.warnings})}
  } finally { zip.close() }
  await Promise.allSettled([rm(capture.marker,{force:true}),rm(capture.zip,{force:true})])
  return handoff
}

export async function readProjectHandoff(store,{itemId,threadId,messageId}) {
  const state = await store.read()
  const record = state.items.some(item=>item.id === itemId) && state.chat.find(row=>row.id === messageId &&
    row.role === 'assistant' && inConversation(row,itemId,threadId))?.projectHandoff
  const path = record && formats.has(record.format) && await deliveryPackagePath(store,record)
  if (!path) throw failure('剪辑工程包不可读取，请在原剪辑页重新导出。',404)
  return {path,title:record.title,format:record.format}
}
