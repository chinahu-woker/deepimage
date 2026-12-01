import {randomUUID} from 'node:crypto'
import {extractJson} from './ai.js'
import {ordinalNumber} from './storyboard-editor.js'
import {MAX_STORYBOARD_SHOTS} from './settings.js'

const invalid = message => Object.assign(new Error(message),{status:400})
const ordinal = '第\\s*([0-9一二两三四五六七八九十]+)\\s*(?:个)?(?:镜头|分镜|镜)'
const label = '[「《『“][^」》』”\\n]{1,180}[」》』”]'
const heading = new RegExp(`^(?:(?:在|把|将|给)\\s*)?(?:${label}\\s*(?:的)?\\s*)?(?:(?:当前|这份|这个)\\s*(?:的)?\\s*)?(?:分镜草案|分镜方案|分镜|草案|方案)(?:里|中|内|的)?[：:\\s，,]*`)
const move = new RegExp(`^(?:把|将)?\\s*${ordinal}\\s*(?:移到|挪到|放到|移至|移动到)\\s*${ordinal}\\s*(?:的)?(之前|前面|前|之后|后面|后)$`)
const remove = new RegExp(`^(?:(?:删除|移除|删掉)\\s*${ordinal}|(?:把|将)?\\s*${ordinal}\\s*(?:删除|移除|删掉))$`)
const insert = new RegExp(`^(?:在)?\\s*(?:(?:${ordinal}\\s*(?:的)?(之前|前面|前|之后|后面|后)|(片头|片尾|开头|末尾))\\s*)?(?:加入|添加|新增|插入|加上|加)\\s*(?:一个|一段|一条|一)?\\s*(?:新)?(?:镜头|分镜|空镜|镜)(?=[：:，,、\\s]|$)\\s*[：:，,、]?\\s*(.+)$`)
const swap = new RegExp(`^(?:把|将)?\\s*${ordinal}\\s*(?:和|与|跟)\\s*${ordinal}\\s*(?:对调|交换|互换)(?:顺序|位置)?$`)

export function storyboardStructureIntent(message, defaultDraft = false) {
  const trimmed = message.normalize('NFKC').trim().replace(/^(?:(?:请|帮我|先|麻烦|现在)\s*)+/,'')
  if (/^(?:不要|别|请勿|先别|不必|不需要|如果|假如|如何|怎么|为什么|能否|能不能|是否|只|查看)|[？?]\s*$/.test(trimmed)) return
  const prefix = heading.exec(trimmed)?.[0]
  if (!prefix && !defaultDraft) return
  const title = prefix && new RegExp(label).exec(prefix)?.[0].slice(1,-1)
  const command = trimmed.slice(prefix?.length || 0).replace(/[。！!\s]+$/,'')
    .replace(/[，,；;]\s*(?:先看(?:看)?(?:草案|效果|预览)|(?:先)?(?:不要|不用|暂不|不必|不)\s*(?:直接|自动|提交)?(?:生成视频|生成成片|出片|生成))$/,'').trim()
  if (/^(?:先别|请勿|不要|不用|别|如果|假如|怎么|如何|查看)/.test(command)) return
  const moved = move.exec(command)
  if (moved) return {kind:'move',number:ordinalNumber(moved[1]),anchor:ordinalNumber(moved[2]),after:/^后|之后/.test(moved[3]),title}
  const swapped = swap.exec(command)
  if (swapped) return {kind:'swap',number:ordinalNumber(swapped[1]),anchor:ordinalNumber(swapped[2]),title}
  const removed = remove.exec(command)
  if (removed) return {kind:'remove',number:ordinalNumber(removed[1] || removed[2]),title}
  const added = insert.exec(command)
  if (added && !/[！!。；;].*(?:生成(?:视频|成片)|出片)|(?:然后|接着|再|并)(?:直接|自动)?(?:生成视频|生成成片|出片)/.test(added[4])) {
    return {kind:'insert',anchor:ordinalNumber(added[1] ?? ''),after:/^后|之后/.test(added[2] || ''),edge:added[3] || (!added[1] ? '片尾' : undefined),direction:added[4],title}
  }
  const first = command.split(/[，,；;]/,1)[0]
  if (added || move.test(first) || swap.test(first) || remove.test(first) ||
      prefix && /(?:插入|新增|添加|加上|删除|移除|删掉|对调|互换|移动|移到|挪到|调序).{0,35}(?:镜|顺序)|(?:镜|顺序).{0,32}(?:插入|新增|删除|移除|删掉|对调|互换|移到|移动|挪到|调序)/.test(command) &&
      !/参考(?:素材|图|视频|音频)|音效|字幕|配乐|剪辑|镜头运动/.test(command)) {
    throw invalid('请在分镜草案里单独指定一次增删或调序，例如「在分镜草案中把第 3 镜移到第 1 镜前」。')
  }
}

export function projectShotKey(shot,index) {
  return shot?.storyboardKey || 'original:' + (index + 1)
}

function projectShotIndex(item,run,index) {
  return run.shotKeys ? (item.videoProject?.shots || []).findIndex((row,old)=>projectShotKey(row,old) === run.shotKeys[index]) : index
}

export function usesAuxiliaryCanvas(item,run) {
  const primary = item.videoProject?.toonflow?.canvasId
  return run.auxiliaryCanvas ?? Boolean(primary && run.canvasId && primary !== run.canvasId)
}

export function projectShotBinding(item,run,index) {
  if (usesAuxiliaryCanvas(item,run)) return {old:-1}
  const project = item.videoProject
  const old = projectShotIndex(item,run,index)
  if (old >= 0) return {old,shot:project?.shots?.[old],nodeId:project?.toonflow?.shots?.[old],
    references:project?.toonflow?.shotReferenceLinks?.[old]}
  const archived = project?.storyboardArchive?.[run.shotKeys[index]]
  return {old,shot:archived?.shot,nodeId:archived?.graph?.shots,references:archived?.graph?.shotReferenceLinks}
}

const positionalFields = ['shots','initialized','shotImages','shotRevisions','shotReferenceLinks','agentShotReferenceLinks']

export function mergeProjectStoryboardStructure(project,keys) {
  const active = new Map((project?.shots || []).map((shot,index)=>[projectShotKey(shot,index),{
    shot,index,graph:Object.fromEntries(positionalFields.flatMap(field=>Object.hasOwn(project.toonflow?.[field] || {},index)
      ? [[field,project.toonflow[field][index]]] : [])),
  }]))
  const archive = {...project?.storyboardArchive}
  const retained = new Set(keys)
  for (const [key,row] of active) if (!retained.has(key)) archive[key] = {shot:row.shot,graph:row.graph}
  const rows = keys.map(key=>{
    const saved = active.get(key) || archive[key]
    delete archive[key]
    return saved
  })
  const graph = project?.toonflow && {...project.toonflow}
  if (graph) {
    for (const field of positionalFields) {
      if (!graph[field] && field !== 'shots') continue
      graph[field] = Object.fromEntries(rows.flatMap((row,index)=>row && Object.hasOwn(row.graph,field) ? [[index,row.graph[field]]] : []))
    }
    const rewrites = new Set(graph.pendingShotBindings || [])
    rows.forEach((row,index)=>{if (row?.graph.shots && (row.index !== index || row.shot.storyboardKey !== keys[index])) rewrites.add(row.graph.shots)})
    graph.pendingShotBindings = [...rewrites].filter(id=>Object.values(graph.shots).includes(id))
    graph.shotLayoutRevision = randomUUID()
  }
  return {shots:rows.map(row=>row?.shot),archive,graph}
}

const shotMapFields = ['shotReferences','shotRoutes']

export function revisedStoryboard(run, order, freshShot) {
  if (!Array.isArray(order) || !order.length || order.length > MAX_STORYBOARD_SHOTS ||
      new Set(order).size !== order.length || order.some(number=>!Number.isInteger(number) || number < 0 || number > run.plan.shots.length) ||
      order.includes(0) !== Boolean(freshShot)) throw invalid('请保留至少一镜，且新镜头与顺序必须明确。')
  const keyOf = number=>run.shotKeys?.[number - 1] || projectShotKey(undefined,number - 1)
  const shotKeys = order.map(number=>number ? keyOf(number) : randomUUID())
  const removedContinuity = []
  const shots = order.map((number,index)=>{
    const row = {...(number ? run.plan.shots[number - 1] : freshShot),no:index + 1}
    if (row.continueFromPrevious && (!index || order[index - 1] !== number - 1)) {
      delete row.continueFromPrevious
      delete row.continuityReason
      removedContinuity.push(row.no)
    }
    return row
  })
  const mapNumbers = numbers => numbers?.length ? order.flatMap((old,index)=>numbers.includes(old) ? [index + 1] : []) : undefined
  const scopeNumbers = mapNumbers(run.scopeNumbers)
  const nextNumbers = mapNumbers(run.nextNumbers)
  if (run.scopeNumbers?.length && !scopeNumbers?.length || run.nextNumbers?.length && !nextNumbers?.length) {
    throw invalid('本批选择的镜头会被移除或超出原范围，请先更新本批生成范围。')
  }
  const scoped = Object.fromEntries(shotMapFields.map(field=>[field,run[field] && Object.fromEntries(order.flatMap((number,index)=>
    Object.hasOwn(run[field],number) ? [[index+1,run[field][number]]] : []))]))
  return {...scoped,shotKeys,scopeNumbers,nextNumbers,removedContinuity,shots}
}

export async function storyboardStructureCommand(run,intent,callText,signal) {
  const shots = run.plan.shots
  const order = shots.map((_,index)=>index + 1)
  const exists = number=>Number.isInteger(number) && number >= 1 && number <= shots.length
  if (intent.kind !== 'insert' && !exists(intent.number) || intent.kind !== 'remove' && !intent.edge && !exists(intent.anchor)) {
    throw invalid('指定的镜号不在当前分镜草案中。')
  }
  if (intent.kind === 'remove') {
    if (order.length === 1) throw invalid('分镜草案至少需要保留一镜。')
    order.splice(intent.number - 1,1)
    return {order,label:'删除原第 ' + intent.number + ' 镜'}
  }
  if (intent.kind === 'move' || intent.kind === 'swap') {
    if (intent.anchor === intent.number) return
    if (intent.kind === 'swap') {
      order[intent.number - 1] = intent.anchor
      order[intent.anchor - 1] = intent.number
    } else {
      order.splice(intent.number - 1,1)
      order.splice(order.indexOf(intent.anchor) + Number(intent.after),0,intent.number)
    }
    if (order.every((number,index)=>number === index + 1)) return
    return {order,label:'将原第 ' + order.join('、') + ' 镜排为新顺序'}
  }
  if (order.length >= MAX_STORYBOARD_SHOTS) throw invalid('镜头数量已达工作台上限。')
  const index = /片头|开头/.test(intent.edge) ? 0 : intent.edge ? shots.length : intent.anchor - 1 + Number(intent.after)
  const durationText = /(?:时长(?:为|设为)?\s*|^|^约\s*)(\d{1,3}|[一二两三四五六七八九十]{1,3})\s*秒/.exec(intent.direction)?.[1]
  const providedDuration = durationText && ordinalNumber(durationText)
  if (durationText && (!providedDuration || providedDuration > 60)) throw invalid('新镜头时长须为 1 至 60 秒。')
  const seconds = providedDuration || run.plan.seconds || shots[index - 1]?.seconds || shots[index]?.seconds || 5
  const view = row=>row && {shot:row.shot,visual:row.visual?.slice(0,750),voice:row.voice?.slice(0,400)}
  const response = await callText({signal,maxTokens:1700,requireComplete:true,
    system:'在给定的分镜位置补写一个镜头。仅输出 JSON 对象，含 shot（景别和运镜）、visual（画面与动作）、voice（可为空的口播或对白）、prompt（完整生视频提示词），不要输出其他字段。保持相邻镜头的人物、场景和叙事逻辑。已有镜头是创作参考。不要改写其他镜头或执行生成。只引用入参中已有的人物、场景键，将它们放在可选 visualRefs 中。',
    user:JSON.stringify({direction:intent.direction,seconds,title:run.plan.title,style:run.plan.style,ratio:run.plan.ratio,
      previous:view(shots[index-1]),next:view(shots[index]),assets:run.plan.visualDesign?.assets?.map(({key,name})=>({key,name}))})})
  let proposed
  try { proposed = extractJson(response.text) } catch { throw invalid('没有收到可用的新增分镜，请重新描述画面。') }
  if (!proposed || typeof proposed !== 'object' || Array.isArray(proposed) ||
      Object.keys(proposed).some(field=>!['shot','visual','voice','prompt','visualRefs'].includes(field)) ||
      !['shot','visual','prompt'].every(field=>typeof proposed[field] === 'string' && proposed[field].trim()) ||
      proposed.voice !== undefined && typeof proposed.voice !== 'string') throw invalid('没有收到可用的新增分镜，请重新描述画面。')
  order.splice(index,0,0)
  return {order,shot:{...proposed,seconds},model:response.model,label:'插入新第 ' + (index+1) + ' 镜'}
}
