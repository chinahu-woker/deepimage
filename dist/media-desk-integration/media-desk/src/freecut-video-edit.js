import { createHash, randomUUID } from 'node:crypto'
import { lstat, readFile, realpath } from 'node:fs/promises'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { isWanMixedVideo } from '../../src/video-pricing.js'
import { renderVideoEditFrame, renderVideoEditReference } from './reference-duration.js'
import { matchVideoRoute } from './creative-video-route.js'
import { ordinalNumber } from './storyboard-editor.js'
import { inConversation } from './project-chat.js'
import { mediaModelId } from './toonflow.js'
import { formatVideoFailureReason } from './video-runner.js'
import { getShotVideoByRequest } from './video-versions.js'

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const clipFile = /^[^/\\\u0000-\u001f]{1,220}\.(?:mp4|mov|m4v|webm|mkv)$/i
const jobWindow = 5 * 60_000
const active = new Set(['preparing','submitting','processing','waiting','unknown'])
const conflict = (message,status = 409) => Object.assign(new Error(message),{status})
const hashes = value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const trimPrompt = text=>text.replace(/(?:[，,。]\s*)?(?:等我确认后再|确认后再)(?:开始|提交|生成)[。！!]*$/,'')

export function videoExtensionIntent(message) {
  const raw = trimPrompt(message.trim())
  const command = raw.replace(/「[^」]+」|“[^”]+”|『[^』]+』|"[^"]+"/g,'〈名称〉')
  const value = '([0-9０-９]+|[一二两三四五六七八九十]+)'
  const clip = `(?:第\\s*${value}\\s*(?:个)?(镜头?|片段|段)|[「“『"]([^」”』"]+)[」”』"])`
  const action = `(?:(?:的)?(之前|前面|前|之后|后面|后|尾部|开头)\\s*(?:再|接着)?(续拍|补拍|接上|接着拍|生成)|(?:的)?(?:向|往)(前|后)(?:延展|延长|续拍|补拍))`
  const match = new RegExp(`^(?:(?:请|帮我|先|现在|在|把|将|给)\\s*)*${clip}\\s*${action}\\s*(?:再)?\\s*${value}\\s*秒(?:钟)?(的?新?(?:视频|片段|画面))?[，,:：。\\s]*(.*)$`).exec(raw)
  if (!match && !/续拍|补拍|(?:往前|往后|向前|向后)(?:延展|延长)|(?:片头|片尾|开头|结尾)(?:再)?(?:接|新增)/.test(command)) return
  if (/^(?:(?:请|我想|先)\s*)*(?:只|仅|不要|不用|别|不必|暂不|如何|怎么|查看|如果|假如|能否|能不能|解释|说明)|[？?]|(?:^|[，。,；;])\s*(?:请)?\s*(?:先)?(?:不要|不用|别|不必|暂不)\s*(?:生成|提交|续拍|补拍)|(?:只|仅)(?:给|看|写)(?:我)?\s*提示词/.test(command)) {
    return {reply:'可以在指定视频之前补拍或之后续拍。发来镜号、时长和新画面的描述，先核对参考帧、模型和费用。'}
  }
  if (!match) return {reply:'请指定一个镜头、接在前面或后面、时长和新画面。例如「在第 1 镜后续拍 5 秒，镜头缓慢拉远」。'}
  const [,number,kind,name,direction,verb,movement,duration,mediaNoun,description] = match
  if (verb === '生成' && !mediaNoun) return
  const seconds = ordinalNumber(duration.normalize('NFKC'))
  const modelClause = /[，,；;]\s*(?:使用|用|走)\s*(?:[「“『"]([^」”』"]+)[」”』"](?:模型|线路)?|((?:万相|通义万相|Seedance|可灵|Kling|海螺|Hailuo|Veo|wan\d|MiniMax)[^，,。！!；;]{0,65}?)(?:模型|线路)?|([^，,。！!；;]{1,65}?)(?:模型|线路))[。！!\s]*$/i.exec(description)
  const model = modelClause?.slice(1).find(Boolean)?.trim()
  const instruction = (modelClause ? description.slice(0,modelClause.index) : description).trim()
  const anotherClip = new RegExp(`(?:^|[，,。；;]|然后|同时|并且)\\s*(?:(?:再|然后|在|把|给|将|同时|并且|接着)\\s*)*${clip}\\s*${action}\\s*${value}\\s*秒`)
  if (seconds < 1 || seconds > 60 || instruction.length > 2000 || !/[\p{L}\p{N}]/u.test(instruction) || anotherClip.test(instruction) ||
      /https?:\/\/|@|(?:再|然后|同时|并且)\s*(?:剪掉|删除|导出|换成文件|替换原片)|^\s*(?:不要|别).{0,12}(?:生成|续拍|补拍)/.test(instruction)) {
    return {reply:'请单独描述接拍画面，并指定 1 至 60 整秒。可在预览中核对相邻原片。'}
  }
  return {number,kind,name,instruction,model,extension:{edge:/前|开头/.test(movement || direction) ? 'before' : 'after',seconds}}
}

export function videoEditIntent(message) {
  const text = trimPrompt(message.trim())
  const command = text.replace(/「[^」]*」|“[^”]*”|『[^』]*』|"[^"]*"/g,'〈名称〉')
  const usesLocalReplacement = /(?:换成|换为|改成|改为|替换为|替换成|改用|更换为)[^。；;]{0,260}\.(?:mp4|mov|m4v|webm|mkv|png|jpe?g|webp)\b/i.test(text)
  const explicitlyVisual = /(?:AI|智能).{0,25}(?:重绘|改画面|改镜头|编辑视频|编辑画面|修改画面|移除|去掉|替换|改变|换背景|换成|添加)|(?:重绘|改画面|改镜头|换背景|编辑视频|编辑画面|修改画面).{0,10}(?:用AI|用 AI)/i.test(command)
  const inScene = /(?:镜头?|片段|视频|画面|〈名称〉)(?:里的?|中的?|内的?|的)?[^；;。]{0,28}(?:背景|人物|物体|对象|道具|服装|衣服|光线|灯光|场景|风格)[^；;。]{0,24}(?:换成|换为|改成|改为|替换|重绘|去掉|移除|添加|变成)|(?:镜头?|片段|视频|画面)(?:里的?|中的?|内的?)[^；;。]{1,24}(?:换成|换为|改成|改为|替换|去掉|移除)|(?:去掉|移除|擦除|添加|加上)[^；;。]{0,20}(?:镜头?|片段|视频|画面)(?:里的?|中的?|内的?)\S/i.test(command)
  if (usesLocalReplacement) return
  if (!explicitlyVisual && !inScene) return
  if (/^[\s请]*(?:如何|怎么|查看|说明|解释|列出|假如|如果|是否|能否|能不能|有无)|[？?]|可以吗|(?:^|[，。,；;])\s*(?:(?:请|我|先)\s*)*(?:不要|别|不想|不必|无需|暂不).{0,24}(?:重绘|生成|编辑|修改|换|去|删|提交)|只(?:问|看|策划|写提示词)|等我|确认后再/i.test(command)) {
    return {reply:'可以给指定视频镜头提一个画面修改要求。助手会先展示范围、模型和费用，确认后开始生成。'}
  }
  if (/https?:\/\/|@|整批|全片|所有镜|(?:第\s*)\d+\s*(?:到|至|[-–])\s*(?:第\s*)?\d+|\d\s*(?:秒|s\b)/i.test(command) ||
    /(?:声音|原声|配乐).{0,8}(?:换成|替换|删掉|去掉)/i.test(command)) {
    return {reply:'请用镜号或片段全名指定一个镜头，并描述要改的画面。要限定一小段时，可以先在 FreeCut 分割片段。'}
  }
  const model = /\bwan3\.0-video(?:-prime)?\b/i.exec(command)?.[0]?.toLowerCase() ||
    (/万相\s*3(?:\.0)?\s*Prime/i.test(command) ? 'wan3.0-video-prime' : /万相\s*3(?:\.0)?/i.test(command) ? 'wan3.0-video' : undefined)
  if (/(?:用|使用|通过|选)\s*(?:可灵|海螺|即梦|(?:Kling|Hailuo|Seedance)\b)/i.test(command)) {
    return {reply:'当前剪辑助手的原视频编辑接入了万相 3.0 和 Prime。请指定其中一条已同步线路。'}
  }
  return {instruction:text.slice(0,2400),model}
}

function checkBinding(binding) {
  if (typeof binding?.editorId !== 'string' || !/^[\w-]{1,256}$/.test(binding.editorId) || !uuid.test(binding.sessionId || '') ||
    typeof binding.revision !== 'string' || !binding.revision || binding.revision.length > 256) {
    throw conflict('请在发起这次修改的 FreeCut 剪辑稿中重试。')
  }
}

async function sourceAt(canvas,target,binding,clipId,signal,extension) {
  checkBinding(binding)
  const { details } = await canvas.call('groupTimeline',{action:'readVideoEditSource',groupId:binding.editorId,
    sessionId:binding.sessionId,revision:binding.revision,clipId,...(extension && {extension})},target,{signal}) || {}
  const {source,revision} = details || {}
  const anchor = source?.extension
  const rangeValid = extension ? source?.seconds > 0 && ['before','after'].includes(extension.edge) &&
    extension.edge === anchor?.edge && extension.seconds === anchor?.seconds && Number.isInteger(anchor.seconds) &&
    anchor.seconds >= 1 && anchor.seconds <= 60 && Number.isFinite(anchor.frameTime) && anchor.frameTime >= source.start &&
    Number.isFinite(anchor.join) && anchor.join >= 0 && Number.isSafeInteger(anchor.moves) && anchor.moves >= 0
    : source?.seconds >= 2 && source.seconds <= 15.000001
  if (revision !== binding.revision || source?.clipId !== clipId || !uuid.test(source.mediaId || '') ||
    !clipFile.test(source.fileName || '') || !Number.isSafeInteger(source.sourceRevision) || typeof source.name !== 'string' ||
    !(source.sequenceId === null || typeof source.sequenceId === 'string') || typeof source.trackId !== 'string' ||
    !Number.isSafeInteger(source.from) || !Number.isSafeInteger(source.frames) || source.frames < 1 ||
      !Number.isFinite(source.start) || source.start < 0 || !Number.isFinite(source.seconds) || !rangeValid ||
    !Number.isFinite(source.width) || source.width <= 0 || !Number.isFinite(source.height) || source.height <= 0 ||
    Math.max(source.width,source.height) / Math.min(source.width,source.height) > 8) {
    throw conflict(extension ? '剪辑面板未能固定当前片段和续拍接点。请重新选定本地视频。'
      : '剪辑面板未能固定当前片段。请选择一段 2 到 15 秒的本地视频。')
  }
  return source
}

async function assetAt(target,groupId,source) {
  const root = await realpath(target.directory)
  const base = resolve(root,'assets','freecut',hashes(groupId),'media',source.mediaId)
  const candidate = resolve(base,source.fileName)
  const file = await realpath(candidate).catch(()=>undefined)
  const actual = file && relative(root,file)
  if (!actual || file !== candidate || isAbsolute(actual) || actual.startsWith('..' + sep)) throw conflict('原视频文件不可读，请在 FreeCut 重新链接。')
  const metadata = await readFile(resolve(base,'metadata.json'),'utf8').then(JSON.parse).catch(()=>null)
  const info = await lstat(file)
  if (!info.isFile() || !info.size || info.size > 1024 * 1024 * 1024 || metadata?.storageType !== 'workspace' ||
    metadata?.id !== source.mediaId || metadata?.updatedAt !== source.sourceRevision || metadata?.fileName !== source.fileName) {
    throw conflict('原视频素材已变化，请刷新预览。')
  }
  return {file,stamp:[info.dev,info.ino,info.size,info.mtimeMs,info.ctimeMs].join('/')}
}

function recordedVideo(state,edit) {
  const shot = state.canvasVideoJobs?.find(row=>row.id === edit.requestId)?.videoProject?.shots?.[0]
  return getShotVideoByRequest(shot,edit.requestId)
}

export function freeCutVideoEditStatus(state,row) {
  const edit = row.freeCutVideoEdit
  const video = recordedVideo(state,edit)
  if (edit.status === 'trackingStopped' && video?.status !== 'ready') return {status:edit.status}
  const src = /^\/?media-desk\/files\/[\w.-]+\.(?:mp4|mov|webm)$/i.test(video?.src || '') ? '/' + video.src.replace(/^\//,'') : undefined
  if (video) return {status:video.status === 'ready' ? src ? 'completed' : 'failed' : video.status,src,
    ...(video.status === 'failed' && {reason:formatVideoFailureReason(video.message)}),
    ...(['waiting','unknown'].includes(video.status) && {reason:video.message}),
    ...(video.status === 'ready' && !src && {reason:'视频已经生成，工作台未取得可剪辑的本地文件。'})}
  if (edit.status === 'preparing' && Date.now() - edit.confirmedAt > jobWindow) return {status:'failed',reason:'中转提交前的素材准备已中断，请重新发一条修改指令。'}
  if (edit.status === 'submitting' && Date.now() - edit.confirmedAt > jobWindow) return {status:'unknown',reason:'中转站暂未确认提交结果，请核对原任务，避免重复扣费。'}
  return {status:edit.status,reason:edit.reason}
}

async function videoRoute(desk,source,provider,requestedModel) {
  const accountId = desk.activeCatalog?.()?.id
  if (accountId == null) throw conflict('请先在工作台登录并同步中转站模型。')
  if (source.extension) return extensionRoute(desk,source,provider,requestedModel,accountId)
  const duration = Math.min(15,Math.ceil(source.seconds - 1e-7))
  const configured = (await desk.settings?.readRaw?.())?.modelDefaults?.video
  const models = (await desk.toonflow.listVideoModels()).filter(row=>!row.unavailableReason && row.route === '账户线路' && isWanMixedVideo(row.model || row.label) &&
    row.videoRatios?.includes('adaptive') && row.mode?.some(mode=>Array.isArray(mode) && mode.some(value=>/^videoReference:[1-9]/.test(value))) &&
    row.durationResolutionMap?.some(tier=>tier.duration.includes(duration)))
  const model = provider ? models.find(row=>row.id === provider) : requestedModel
    ? models.find(row=>(row.model || row.label) === requestedModel)
    : models.find(row=>row.id === configured) || models.find(row=>(row.model || row.label) === 'wan3.0-video') || models[0]
  if (!model) throw conflict('当前中转目录没有支持原视频编辑的万相 3.0 线路。请同步可用的万相 3.0 或 Prime。')
  const available = model.durationResolutionMap.find(tier=>tier.duration.includes(duration)).resolution
  const short = Math.min(source.width,source.height)
  const resolution = (short >= 1080 && available.includes('1080p') && '1080p') ||
    (short >= 720 && available.includes('720p') && '720p') || available[0]
  const options = {duration,ratio:'adaptive',resolution,generateAudio:false,hasReferences:true,
    referenceVideoSeconds:Math.floor(source.seconds * 24 + 1e-5) / 24}
  const estimate = await desk.video?.adapter?.estimate?.(model.id,options).catch(()=>null)
  return {provider:model.id,model:model.label || model.model || model.id,accountId,...options,quote:estimate?.price || '暂无费用估算',
    ...(estimate?.tips && {quoteDetails:estimate.tips})}
}

async function extensionRoute(desk,source,provider,requestedModel,accountId) {
  const {edge,seconds:duration} = source.extension
  const configured = (await desk.settings?.readRaw?.())?.modelDefaults?.video
  const ratioOf = value=>value.split(':').map(Number).reduce((width,height)=>width/height)
  const aspect = source.width / source.height
  const ratio = ['16:9','9:16','4:3','3:4','1:1','21:9'].sort((a,b)=>
    Math.abs(Math.log(ratioOf(a)/aspect))-Math.abs(Math.log(ratioOf(b)/aspect)))[0]
  const normalize = value=>(typeof value === 'string' ? value.normalize('NFKC').toLowerCase().replace(/\s+/g,'') : '')
    .replace(/^(通义)?万相3(?:\.0)?(prime)?$/,(_value,_prefix,prime)=>'wan3.0-video' + (prime ? '-prime' : ''))
  const catalog = (await desk.toonflow.listVideoModels()).filter(row=>!row.unavailableReason && row.route === '账户线路')
  const named = requestedModel && catalog.filter(row=>[row.id,row.label,row.model,...(row.aliases || [])]
    .some(value=>normalize(value) === normalize(requestedModel)))
  if (named && named.length > 1) throw conflict('有多条同名续拍线路，请使用中转站提供的具体模型编号。')
  const candidates = catalog.filter(row=>provider ? row.id === provider : requestedModel ? row === named[0] : true).flatMap(model=>{
    if (!model.durationResolutionMap) return []
    const availableModes = model.mode || []
    const anchorMode = edge === 'after' && availableModes.find(mode=>['endFrameOptional','singleImage'].includes(mode))
    const generalMode = availableModes.find(mode=>Array.isArray(mode) && mode.some(key=>/^imageReference:[1-9]/.test(key)))
    const outputRatio = model.videoRatios?.includes('adaptive') ? 'adaptive' : ratio
    const short = Math.min(source.width,source.height)
    const resolution = short >= 1080 ? '1080p' : short >= 720 ? '720p' : '480p'
    const role = anchorMode ? 'first_frame' : undefined
    const route = matchVideoRoute({...model,mode:[anchorMode || generalMode].filter(Boolean)},{
      duration,ratio:outputRatio,resolution,required:{duration},refs:[{kind:'image',...(role && {role})}],visualAssets:[],
    })
    if (!route.reason && (anchorMode || generalMode) && route.resolution) {
      return [{provider:model.id,model:model.label || model.model || model.id,accountId,duration,ratio:outputRatio,resolution:route.resolution,
        generateAudio:false,hasReferences:true,anchor:role || 'reference'}]
    }
    return []
  })
  candidates.sort((a,b)=>Number(b.anchor !== 'reference')-Number(a.anchor !== 'reference') ||
    Number(b.provider === configured)-Number(a.provider === configured))
  const route = candidates[0]
  if (!route) throw conflict(requestedModel ? `「${requestedModel}」当前不支持这个时长、画幅和参考帧组合。`
    : '当前中转目录没有兼容这个时长和画幅的参考帧线路。可以换一个续拍时长，或同步支持图生视频的模型。')
  const estimate = await desk.video?.adapter?.estimate?.(route.provider,route).catch(()=>null)
  return {...route,quote:estimate?.price || '暂无费用估算',...(estimate?.tips && {quoteDetails:estimate.tips}),
    ...(estimate?.cost && {cost:estimate.cost})}
}

export async function prepareFreeCutVideoEdit(desk, target, binding, {clipId,requestId,instruction,model,signal,extension}) {
  if (!uuid.test(requestId || '') || !target?.directory || !target.canvasId) throw conflict('当前剪辑请求无效。',400)
  const source = await sourceAt(desk.toonflow,target,binding,clipId,signal,extension)
  const [{stamp},route] = await Promise.all([assetAt(target,binding.editorId,source),videoRoute(desk,source,undefined,model)])
  signal?.throwIfAborted()
  return {requestId,instruction,target:source,sourceStamp:stamp,canvasId:target.canvasId,groupId:binding.editorId,route,status:'pending'}
}

export async function verifyFreeCutVideoEditOrigin(canvas,target,editor,edit,{allowMoveCountChange = false} = {}) {
  if (editor?.editorId !== edit.groupId || target.canvasId !== edit.canvasId) {
    throw conflict('请在原 FreeCut 剪辑稿中操作这次画面修改。')
  }
  const source = await sourceAt(canvas,target,editor,edit.target.clipId,undefined,edit.target.extension &&
    {edge:edit.target.extension.edge,seconds:edit.target.extension.seconds})
  const identity = value => allowMoveCountChange && value.extension
    ? {...value,extension:{...value.extension,moves:undefined}}
    : value
  if (hashes(identity(source)) !== hashes(identity(edit.target))) {
    throw conflict('原片段或取用范围已变化，请按当前片段重新发起修改。')
  }
  const asset = await assetAt(target,edit.groupId,source)
  if (asset.stamp !== edit.sourceStamp) throw conflict('原视频文件已变化，请重新发起修改。')
  return {source,asset}
}

export async function actOnFreeCutVideoEdit(store,desk,{itemId,threadId,messageId,action,connectionId,editor,confirmed,acceptUnpriced}) {
  if (!['confirm','stage','discard','recheck','stopTracking'].includes(action) || typeof itemId !== 'string' || typeof messageId !== 'string' ||
    (threadId != null && typeof threadId !== 'string') || ['confirm','stage'].includes(action) && !/^[\w-]{1,128}$/.test(connectionId || '')) {
    throw conflict('画面修改请求无效。',400)
  }
  const find = state=>state.items.some(row=>row.id === itemId) && state.chat.find(row=>row.id === messageId && row.role === 'assistant' &&
    row.freeCutVideoEdit && inConversation(row,itemId,threadId))
  const state = await store.read()
  const row = find(state)
  if (!row) throw conflict('在原对话中找不到这次画面修改。',404)
  const edit = row.freeCutVideoEdit
  const update = (label,change)=>store.mutate(label,draft=>{
    const current = find(draft)
    if (current?.freeCutVideoEdit.requestId !== edit.requestId) throw conflict('画面修改任务已变化。')
    return change(current,draft)
  },{undoable:false})
  if (action === 'discard') {
    return update('取消画面修改',(current,draft)=>{
      if (current.freeCutVideoEdit.status === 'pending') current.freeCutVideoEdit.status = 'discarded'
      return {status:freeCutVideoEditStatus(draft,current)}
    })
  }
  const status = freeCutVideoEditStatus(state,row)
  if (action === 'stopTracking') {
    return update('结束剪辑画面修改的本地追踪',(current,draft)=>{
      const subject = current.freeCutVideoEdit
      if (confirmed !== true || freeCutVideoEditStatus(draft,current).status !== 'unknown' || recordedVideo(draft,subject)?.taskId) {
        throw conflict('当前任务仍可查询，或尚未确认结束本地追踪。')
      }
      subject.status = 'trackingStopped'
      return {status:freeCutVideoEditStatus(draft,current)}
    })
  }
  if (action === 'recheck') {
    const video = recordedVideo(state,edit)
    if (video?.status === 'waiting' && video.taskId) {
      if (desk.activeCatalog?.()?.id !== edit.route.accountId) throw conflict('请切回提交这次修改的中转站账户。')
      await desk.toonflow.canvasVideo?.resume(edit.requestId,0,video)
      const next = await store.read()
      return {status:freeCutVideoEditStatus(next,find(next) || row)}
    }
    return {status}
  }
  if (action === 'confirm' && status.status !== 'pending') return {status}
  if (action === 'confirm' && edit.route.quote === '暂无费用估算' && acceptUnpriced !== true) {
    throw conflict('请在确认卡上明确确认这条线路暂无费用估算。')
  }
  if (action === 'stage' && status.status !== 'completed') throw conflict('生成结果尚未准备好。')
  checkBinding(editor)
  if (editor.editorId !== edit.groupId) throw conflict('请在原 FreeCut 剪辑稿中操作这次画面修改。')
  const target = await desk.toonflow.canvasTarget(itemId,edit.canvasId,undefined,connectionId)
  const {source:currentSource,asset} = await verifyFreeCutVideoEditOrigin(desk.toonflow,target,editor,edit,{allowMoveCountChange:action === 'stage'})
  const scope = {groupId:edit.groupId,sessionId:editor.sessionId,revision:editor.revision}
  if (action === 'stage') {
    const existing = row.timelineDraft
    if (existing?.status === 'applied' || existing?.attempted && existing.status === 'pending') return {status,draft:existing}
    if (existing?.status === 'pending' && existing.revision === editor.revision && existing.sessionId === editor.sessionId) return {status,draft:existing}
    const path = await desk.toonflow.importCreativeMedia(target,status.src)
    const result = (await desk.toonflow.call('groupTimeline',{...scope,action:'importVideoEditResult',requestId:edit.requestId,
      filePath:path.path,mimeType:path.mimeType},target))?.details
    if (result?.revision !== editor.revision || !uuid.test(result.mediaId || '') || !Number.isSafeInteger(result.sourceRevision)) {
      throw conflict('剪辑稿没有返回已导入的修改视频。')
    }
    const extension = edit.target.extension
    const asset = {mediaId:result.mediaId,sourceRevision:result.sourceRevision}
    const edits = [extension ? {op:'insertContinuation',id:edit.target.clipId,edge:extension.edge,seconds:extension.seconds,asset}
      : {op:'replaceClip',id:edit.target.clipId,asset}]
    const requestId = randomUUID()
    const preview = (await desk.toonflow.call('groupTimeline',{...scope,action:'previewTimeline',requestId,edits},target))?.details
    if (preview?.revision !== editor.revision || !preview.changed || !Array.isArray(preview.changes) || !preview.changes.length) {
      throw conflict(extension ? '不能将续拍片段放入原时间线，请核对接点和生成视频长度。' : '不能把生成画面放回原片段，请检查生成视频的时长。')
    }
    return update('准备将画面修改放回原片段',current=>{
      const latest = current.timelineDraft
      if (latest?.status === 'applied' || latest?.attempted && latest.status === 'pending') return {status,draft:latest}
      if (latest?.status === 'pending' && latest.revision === editor.revision && latest.sessionId === editor.sessionId) return {status,draft:latest}
      current.timelineDraft = {...scope,requestId,canvasId:edit.canvasId,connectionId,edits,changes:preview.changes,status:'pending'}
      return {status,draft:current.timelineDraft}
    })
  }
  const route = await videoRoute(desk,currentSource,edit.route.provider)
  if (hashes(route) !== hashes(edit.route)) throw conflict('中转线路或费用已变化，请重新发送画面修改指令。')
  const claimed = await update('确认生成修改后的画面',(current,draft)=>{
    if (current.freeCutVideoEdit.status !== 'pending') return false
    const projectEdits = draft.chat.filter(other=>other.id !== messageId && other.itemId === itemId && other.freeCutVideoEdit &&
      active.has(freeCutVideoEditStatus(draft,other).status))
    if (projectEdits.some(other=>other.freeCutVideoEdit.groupId === edit.groupId && other.freeCutVideoEdit.target.clipId === edit.target.clipId)) {
      throw conflict('该片段已有一项未完成的画面修改，请先核对原任务。')
    }
    if (projectEdits.length >= 2) throw conflict('当前项目已有两项画面修改在运行。')
    Object.assign(current.freeCutVideoEdit,{status:'preparing',confirmedAt:Date.now()})
    return true
  })
  if (!claimed) {
    const latest = await store.read()
    return {status:freeCutVideoEditStatus(latest,find(latest) || row)}
  }
  let submitting = false
  try {
    const extension = currentSource.extension
    const data = extension
      ? await renderVideoEditFrame(asset.file,extension.frameTime,AbortSignal.timeout(25_000))
      : await renderVideoEditReference(asset.file,currentSource.start,currentSource.seconds,AbortSignal.timeout(90_000))
    const [,latestRoute] = await Promise.all([
      verifyFreeCutVideoEditOrigin(desk.toonflow,target,editor,edit),videoRoute(desk,currentSource,route.provider),
    ])
    if (hashes(latestRoute) !== hashes(route) || desk.activeCatalog?.()?.id !== route.accountId) {
      throw conflict('中转线路或费用已变化，任务未提交。')
    }
    await update('记录待核对的视频请求',current=>{
      if (current.freeCutVideoEdit.status !== 'preparing') throw conflict('画面修改任务已变化。')
      current.freeCutVideoEdit.status = 'submitting'
    })
    submitting = true
    const prompt = extension ? (extension.edge === 'before' ? '生成会接在原镜头开头之前的一段新画面。最后一刻衔接所给画面的姿态和构图。'
      : '从所给原镜头的最后一帧接着拍下一段新画面。开头保持参考帧的姿态和构图。') +
        '\n' + edit.instruction + '\n保持人物、场景、光线和动作连贯。只输出新片段。'
      : '编辑原视频的画面。' + edit.instruction + '\n保留没有要求修改的动作、运镜、构图和时间节奏。无需重新生成声音。'
    const referenceMedia = extension
      ? [{kind:'image',url:'data:image/jpeg;base64,' + data.toString('base64'),...(route.anchor !== 'reference' && {role:route.anchor})}]
      : [{kind:'video',url:'data:video/mp4;base64,' + data.toString('base64')}]
    await desk.toonflow.submitCreativeVideo({itemId:'',index:0,requestId:edit.requestId,model:mediaModelId('video',route.provider),
      expectedProvider:route.provider,expectedAccountId:route.accountId,duration:route.duration,ratio:route.ratio,resolution:route.resolution,generateAudio:false,
      ...(extension && route.quote !== '暂无费用估算' && {expectedQuote:{price:route.quote,cost:route.cost}}),prompt,referenceMedia})
  } catch (error) {
    await update('记录画面修改的提交结果',(current,draft)=>{
      if (recordedVideo(draft,edit)) return
      Object.assign(current.freeCutVideoEdit,(!submitting || error.definiteRejection)
        ? {status:'failed',reason:error.message}
        : {status:'unknown',reason:'未能确认中转站是否接单，请核对原任务。'})
    })
  }
  const next = await store.read()
  return {status:freeCutVideoEditStatus(next,find(next) || row)}
}
