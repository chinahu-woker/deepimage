import { createHash, randomUUID } from 'node:crypto'
import { bindCanvasWorkflowMaterials, importCanvasMaterial, pinSelectedCanvasMedia, redactWorkflowRequestText, workflowMimes } from './workflow-materials.js'
import { originalCanvas } from './workflow-templates.js'
import { validateInputs, workflowQuote } from '../../src/comfyui.js'
import { creativeVideoReserved, occupiedVideoSlots } from './creativeRuns.js'
import { chainStepActive, maxProjectVideos, workflowChainReserved } from './workflow-chain-state.js'
import { findTurnAnswer, trimConversation } from './project-chat.js'
import { newId } from './ops.js'
import { isWorkflowDeliveryFailure, workflowRequestId } from './workflow-runner.js'
import { localComfyAccount } from './localComfyUI.js'
import { assemblePinnedVideoGroup, openPinnedVideoGroup } from './freecut-rough-cut.js'
import { creativeShotAsset } from './creative-quality.js'

const conflict = message => Object.assign(new Error(message),{status:409})
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const remoteActive = new Set(['submitting','queued','running','unknown'])
const claimDuration = 120_000
const labels = {image:'图片',video:'视频',audio:'音频'}
const fieldNames = {duration:'时长（秒）',audio_duration:'音频时长（秒）',resolution:'分辨率',seed:'随机种子',first_frame:'首帧',
  last_frame:'尾帧',ref_image:'参考图',ref_video:'参考视频',prompt_simple:'音色参考音频',emo_ref_audio:'情绪参考音频'}
const stepAccount = (run,step) => step.accountId ?? run.accountId
const accountAvailable = (accountId,activeAccountId) => accountId != null &&
  (accountId === localComfyAccount || accountId === activeAccountId)
const taskFor = (item,run,step) => step && item.workflowRuns?.find(row=>row.requestId === step.requestId &&
  row.accountId === stepAccount(run,step) && row.canvasId === run.canvasId && row.nodeId === step.nodeId &&
  row.workflowId === step.workflowId)
const dependenciesDone = (run,step) => step.references.every(ref=>!ref.upstream ||
  run.steps.find(source=>source.key === ref.upstream)?.status === 'completed')

function hasNodeJob(item,run,{nodeId,requestId},queued=false) {
  const {canvasId} = run
  const scope = {canvasId,nodeId,requestId}
  return workflowChainReserved(item,scope) ||
    creativeVideoReserved(item,{...scope,includeQueuedWorkflow:queued}) ||
    item.workflowRuns?.some(row=>row.canvasId === canvasId && row.nodeId === nodeId && row.requestId !== requestId && remoteActive.has(row.status))
}

function findRun(state,{itemId,threadId,runId}) {
  const item = state.items.find(row=>row.id === itemId)
  const run = item?.workflowChains?.find(row=>row.id === runId && row.threadId === (threadId || 'main'))
  if (!run) throw Object.assign(new Error('找不到当前对话的工作流任务。'),{status:404})
  return {item,run}
}

function fieldLabel(field) {
  const numbered = /^(?:ref_)?(image|audio|video)_(\d+)$/.exec(field)
  return numbered ? `参考${labels[numbered[1]]} ${Number(numbered[2])+1}` : fieldNames[field] || field
}

function planStep(node,incoming,materials,byKey,bindings,spec) {
  const inputs = {...node.values}
  const refs = incoming.map((edge,index)=>{
    const source = byKey.get(edge.source)
    return {id:hash([node.key,index]).slice(0,32),kind:edge.port,title:source.title,fields:edge.fields,
      upstream:source.kind === 'workflow' ? edge.source : undefined,
      material:materials.get(edge.source),text:edge.port === 'text' ? bindings[edge.source]?.value : undefined}
  })
  for (const ref of refs.filter(row=>row.kind !== 'text')) for (const field of ref.fields) {
    const rule = spec.fields[field]
    if (rule?.type !== ref.kind || inputs[field] !== undefined) throw conflict(`「${ref.title}」的输入 ${fieldLabel(field)} 已变化，请重新指定。`)
    if (ref.material?.mime && !rule.local && !Object.values(workflowMimes).includes(ref.material.mime)) {
      throw conflict(`「${ref.title}」的格式不能作为中转工作流输入。`)
    }
    if (ref.material?.mime && rule.accept_types?.length && !rule.accept_types.includes(ref.material.mime)) {
      throw conflict(`「${ref.title}」的格式不适用于 ${fieldLabel(field)}。`)
    }
    inputs[field] = {materialId:ref.id}
  }
  const bound = bindCanvasWorkflowMaterials(spec.fields,inputs,refs.map(ref=>({...ref,mime:ref.material?.mime})))
  const promptField = Object.keys(spec.fields).find(field=>spec.fields[field].type === 'prompt') ??
    ['prompt','prompt_text'].find(field=>spec.fields[field]?.type === 'string')
  const documents = refs.flatMap((ref,index)=>ref.text ? [`参考 ${index+1}：\n${ref.text.trim()}`] : [])
  if (!promptField && documents.length) throw conflict('此工作流缺少可接收文档的文本参数。')
  if (promptField) {
    const prompt = node.prompt.replace(/\{\{ref (\d+)\}\}/g,(_,number)=>{
      const ref = refs[Number(number)-1]
      if (ref?.text) return `参考 ${number}`
      const field = ref && Object.keys(bound).find(name=>bound[name]?.materialId === ref.id)
      if (!field) throw conflict('提示词中的素材引用已失效，请重新选择。')
      const numbered = /_(\d+)$/.exec(field)
      if (numbered && spec.kind === 'minimax_h3') {
        return `<${{image:'Picture',video:'Video',audio:'Audio'}[ref.kind]} ${Number(numbered[1])+1}>`
      }
      return fieldLabel(field)
    }).trim()
    if (prompt || documents.length || spec.fields[promptField].allow_empty) bound[promptField] = [prompt,...documents].filter(Boolean).join('\n\n')
  }
  for (const [name,rule] of Object.entries(spec.fields)) {
    if (bound[name] === undefined && ['string','number','boolean'].includes(typeof rule.default)) bound[name] = rule.default
  }
  const args = validateInputs(spec.fields,bound)
  const references = refs.flatMap(({id,kind,title,upstream,material})=>{
    if (kind === 'text') return []
    const fields = Object.keys(args).filter(field=>args[field]?.materialId === id)
    return [{id,kind,title,upstream,material,fields}]
  })
  return {key:node.key,nodeId:bindings[node.key].nodeId,title:node.title,workflowId:node.workflowId,workflowName:spec.name,
    accountId:spec.accountId,prompt:args[promptField],
    args,references,specSignature:workflowRequestId('',node.workflowId,spec.fields),quote:workflowQuote(spec,args),
    settings:Object.entries(spec.fields).flatMap(([field,rule])=>{
      const value = args[field] ?? rule.default
      return field !== promptField && ['string','number','boolean'].includes(typeof value) ? [{field:fieldLabel(field),value}] : []
    })}
}

function publicRun(run,activeAccountId) {
  return {id:run.id,canvasId:run.canvasId,version:run.version,stage:run.stage,stop:run.stop,
    ...(run.editGroup && {editGroup:{id:run.editGroup.id,count:run.editGroup.count}}),
    groupError:run.groupError,
    ...(run.repair && {repair:{id:run.repair.id,steps:run.repair.steps.map(({recipe})=>publicStep(run,recipe,activeAccountId))}}),
    steps:run.steps.map(step=>publicStep(run,step,activeAccountId))}
}

function publicStep(run,step,activeAccountId) {
  const {key,nodeId,title,workflowName,status,quote,references,settings,prompt,error,outputs,failureStage} = step
  const accountId = stepAccount(run,step)
  return {key,nodeId,title,workflowName,status,quote,settings,prompt,error,outputs,failureStage,
    accountMismatch:!accountAvailable(accountId,activeAccountId),
    references:references.map(({kind,title,upstream,fields})=>({kind,title,upstream,fields:fields.map(fieldLabel),
      ...(accountId !== localComfyAccount && {uploadToRelay:true})}))}
}

function inExecutionOrder(steps,dependencies) {
  const ordered = []
  const visited = new Set()
  const byKey = new Map(steps.map(step=>[step.key,step]))
  function visit(step) {
    if (!step || visited.has(step.key)) return
    visited.add(step.key)
    for (const key of dependencies(step)) visit(byKey.get(key))
    ordered.push(step)
  }
  for (const step of steps) visit(step)
  return ordered
}

function deliveryClips(item,run) {
  return inExecutionOrder(run.steps,step=>step.references.map(ref=>ref.upstream))
    .flatMap((step,index)=>{
      const task = taskFor(item,run,step)
      if (step.status !== 'completed' || task?.status !== 'completed') return []
      const videos = (task.outputs || []).filter(row=>row.kind === 'video' && row.src)
      // Reserve the same ordered slots whether other nodes have produced their videos yet or not.
      return videos.map((output,position)=>({
        key:`${run.id}/${index*100+position+1}/${task.requestId}-${output.id}`,
        title:videos.length > 1 ? `${step.title} · ${position+1}` : step.title,src:output.src,originNodeId:step.nodeId,
      }))
    })
}

const deliverySignature = clips => hash(clips.map(({key,src})=>[key,src]))

function checkRecipe(spec,step) {
  if (workflowRequestId('',step.workflowId,spec.fields) !== step.specSignature) {
    throw conflict('工作流输入规则已更新，请在原画布重新预览。')
  }
}

const sameQuote = (spec,step) =>
  JSON.stringify(workflowQuote(spec,validateInputs(spec.fields,step.args))) === JSON.stringify(step.quote)

function checkRepairable(run,item,target,changedCanvas=false) {
  const step = run.steps.find(row=>row.key === target.key)
  if (step?.status !== 'failed' || step.requestId !== target.requestId) {
    throw conflict('该步骤的执行记录已变化，请重新查看失败步骤。')
  }
  if (step.failureStage === 'dependency' && !changedCanvas) throw conflict(`「${step.title}」缺少上游产物，请更新画布配置后重试。`)
  if (isWorkflowDeliveryFailure(taskFor(item,run,step))) {
    throw conflict(`「${step.title}」已生成，请重新获取原结果。`)
  }
  return step
}

function groupAncestors(node,byKey,bindings) {
  const ids = []
  for (let key=node.parent; key; key=byKey.get(key)?.parent) {
    if (bindings[key]?.nodeId) ids.push(bindings[key].nodeId)
  }
  return ids
}

function pinnedRecipe(run,step) {
  const {key,nodeId,title,workflowId,workflowName,prompt,args,references,specSignature,quote,settings} = step
  return {key,nodeId,title,workflowId,workflowName,accountId:stepAccount(run,step),prompt,args,references,specSignature,quote,settings}
}

export class WorkflowChains {
  constructor(store,canvas,runner) {
    Object.assign(this,{store,canvas,runner})
    this.launching = new Map()
    this.groupWorkers = new Map()
    this.groupRetry = new Map()
  }

  async capture(body,signal) {
    const result = {request:{action:'workflowChain'},nodes:[]}
    try {
      const scope = originalCanvas(body)
      const {focusId,selectedNodeIds} = body
      if (!Array.isArray(selectedNodeIds) || !selectedNodeIds.length || selectedNodeIds.length > 20) {
        throw conflict('请先选中已配置的 ComfyUI 节点或工作流分组。')
      }
      const target = await this.canvas.canvasTarget(focusId,scope.canvasId,signal,scope.connectionId)
      const {details} = await this.canvas.call('workflowChainSnapshot',{nodeIds:selectedNodeIds},target,{signal})
      const {graph,bindings} = details || {}
      if (!graph?.nodes?.length || !Array.isArray(graph.edges) || !bindings) throw conflict('画布没有返回可执行的工作流。')
      const item = (await this.store.read()).items.find(row=>row.id === focusId)
      if (!item) throw conflict('找不到发起消息的项目。')
      const materials = new Map()
      for (const node of graph.nodes) {
        if (!labels[node.kind]) continue
        const {nodeId,outputId,value} = bindings[node.key]
        const [material] = await pinSelectedCanvasMedia(this.store,item,target,[{id:nodeId,label:node.title,
          outputs:{[outputId]:{dataType:node.kind,value:{url:value}}}}],node.kind,{library:true})
        materials.set(node.key,material)
      }
      const groupKeys = new Set(graph.nodes.filter(node=>node.kind === 'group').map(node=>node.key))
      const sourceBindings = Object.fromEntries(Object.entries(bindings).filter(([key])=>!groupKeys.has(key)))
      const signature = hash([graph.nodes.map(({position,width,height,...node})=>node),graph.edges,sourceBindings,
        [...materials].map(([key,row])=>[key,row.id])])
      return {...result,...scope,selectedNodeIds,graph,bindings,materials,signature}
    } catch (error) {
      signal?.throwIfAborted()
      return {...result,error:error.message}
    }
  }

  async plan({graph,bindings,materials},signal,specs = new Map()) {
    const byKey = new Map(graph.nodes.map(node=>[node.key,node]))
    const relayAccountId = this.runner.list().accountId
    const steps = []
    const workflows = inExecutionOrder(graph.nodes.filter(node=>node.kind === 'workflow'),
      node=>graph.edges.filter(edge=>edge.target === node.key).map(edge=>edge.source))
    for (const node of workflows) {
      try {
        if (!specs.has(node.workflowId)) specs.set(node.workflowId,await this.runner.describe(node.workflowId,signal,{cached:true}))
        const spec = specs.get(node.workflowId)
        if (!accountAvailable(spec.accountId,relayAccountId)) throw conflict('中转账户已变化，请重新预览工作流。')
        const recipe = planStep(node,graph.edges.filter(edge=>edge.target === node.key),materials,byKey,bindings,spec)
        steps.push({...recipe,groupNodeIds:groupAncestors(node,byKey,bindings),status:'preview',requestId:randomUUID()})
      } catch (error) {
        signal?.throwIfAborted()
        throw conflict(`「${node.title}」暂不能运行。 ${error.message}`)
      }
    }
    return steps
  }

  async reply(body,captured,signal,{steps,groupId,resend} = {}) {
    const {focusId,threadId,turnId,message,canvasId,connectionId} = body
    if (captured?.error) throw conflict(captured.error)
    if (captured?.request.action !== 'workflowChain' || captured.canvasId !== canvasId || captured.connectionId !== connectionId) {
      throw conflict('工作流任务的画布范围已变化，请在原画布重新发送。')
    }
    const {graph,signature,selectedNodeIds} = captured
    steps ??= await this.plan(captured,signal)
    signal?.throwIfAborted()
    return this.store.mutate('工作流执行预览',state=>{
      const existing = findTurnAnswer(state.chat,focusId,turnId,threadId)
      if (existing) return {state,answer:existing}
      const item = state.items.find(row=>row.id === focusId)
      if (!item) throw conflict('找不到发起消息的项目。')
      const groups = graph.nodes.filter(node=>node.kind === 'group' && !node.parent)
      const title = groups.length === 1 ? groups[0].title : item.title
      const run = {id:randomUUID(),threadId:threadId || 'main',canvasId,connectionId,selectedNodeIds,signature,title,
        ...(groupId && {compositionTurnId:turnId}),
        version:1,stage:'preview',steps}
      const chains = item.workflowChains ||= []
      chains.push(run)
      const scope = {itemId:focusId,threadId,turnId,at:new Date().toISOString()}
      const answer = {...scope,id:newId('c'),role:'assistant',workflowChainId:run.id,
        text:groupId ? '已在画布搭建工作流分组。请核对以下素材、参数和费用，再确认后台运行。'
          : '已按画布连线整理工作流。请核对素材和费用后确认后台运行。',
        ...(groupId && {receipts:[{kind:'workspace',target:'canvas',canvasId,nodeId:groupId,text:'定位工作流分组'}]})}
      state.chat.push({...scope,id:newId('c'),role:'user',text:message,...(resend && {resend})},answer)
      state.chat = trimConversation(state.chat,answer)
      return {state,answer}
    },{undoable:false})
  }

  async status(key) {
    const {run} = findRun(await this.store.read(),key)
    return publicRun(run,this.runner.list().accountId)
  }

  list(item,threadId,visibleIds) {
    const scope = (item?.workflowChains || []).filter(run=>run.threadId === threadId && visibleIds.has(run.id))
    if (!scope.length) return []
    const activeAccountId = this.runner.list().accountId
    return scope.map(run=>publicRun(run,activeAccountId))
  }

  async prepareRepair(key,targets,snapshot,signal,onSaved) {
    const {item,run} = findRun(await this.store.read(),key)
    if (run.stage !== 'execute' || run.stop) throw conflict('请先恢复该工作流批次，再重试失败步骤。')
    const recipes = []
    const graphNodes = snapshot && new Map(snapshot.graph.nodes.map(node=>[node.key,node]))
    const mapped = snapshot && new Map(snapshot.graph.nodes.filter(node=>node.kind === 'workflow').map(node=>
      [node.key,run.steps.find(step=>step.nodeId === snapshot.bindings[node.key].nodeId)]))
    for (const target of targets) {
      const step = checkRepairable(run,item,target,Boolean(snapshot))
      let recipe = pinnedRecipe(run,step)
      if (snapshot) {
        const nodeKey = [...mapped].find(([,saved])=>saved === step)?.[0]
        const node = graphNodes.get(nodeKey)
        if (!node) throw conflict(`原画布找不到「${step.title}」节点。`)
        const spec = await this.runner.describe(node.workflowId,signal,{cached:true})
        const originalAccount = stepAccount(run,step)
        if (spec.accountId !== originalAccount && originalAccount !== localComfyAccount && spec.accountId !== localComfyAccount) {
          throw conflict('请切回原步骤使用的中转账户。')
        }
        recipe = planStep(node,snapshot.graph.edges.filter(edge=>edge.target === node.key),snapshot.materials,graphNodes,snapshot.bindings,spec)
        recipe.key = step.key
        for (const ref of recipe.references) if (ref.upstream) {
          const upstream = mapped.get(ref.upstream)
          if (!upstream || run.steps.indexOf(upstream) >= run.steps.indexOf(step)) {
            throw conflict('调整后的上游节点需要先运行，请预览新的工作流批次。')
          }
          if (upstream.status === 'completed' && !taskFor(item,run,upstream)?.outputs?.some(output=>output.kind === ref.kind)) {
            throw conflict(`「${upstream.title}」的本批结果缺少所需的${labels[ref.kind]}。`)
          }
          ref.upstream = upstream.key
        }
      } else {
        const spec = await this.runner.describe(step.workflowId,signal,{cached:true})
        checkRecipe(spec,step)
        if (spec.accountId !== stepAccount(run,step) || !sameQuote(spec,step)) throw conflict('工作流费用或账户已变化，请重新预览。')
      }
      recipes.push({key:step.key,requestId:step.requestId,recipe,changedCanvas:Boolean(snapshot)})
    }
    signal?.throwIfAborted()
    return this.store.mutate('',state=>{
      signal?.throwIfAborted()
      const current = findRun(state,key)
      if (current.run.stop) throw conflict('工作流已暂停，请先恢复该批次。')
      for (const target of recipes) checkRepairable(current.run,current.item,target,target.changedCanvas)
      current.run.repair = {id:randomUUID(),steps:recipes}
      current.run.version++
      return onSaved(state,current.run)
    },{undoable:false})
  }

  async action({action,version,stepKey,repairId,expectedRequestId,...key},signal,onSaved) {
    const {item,run} = findRun(await this.store.read(),key)
    if (action === 'group') {
      originalCanvas(key)
      if (key.canvasId !== run.canvasId) throw conflict('请回到本批工作流所在画布后打开剪辑。')
      return this.editGroup(key,true)
    }
    if (version !== run.version) throw conflict('任务状态已更新，请刷新后重试。')
    const confirm = action === 'confirm' && run.stage === 'preview'
    const failed = run.steps.find(step=>step.key === stepKey && step.status === 'failed')
    if (expectedRequestId != null && failed?.requestId !== expectedRequestId) {
      throw conflict('该步骤的执行记录已变化，请重新查看原任务。')
    }
    const delivery = isWorkflowDeliveryFailure(failed && taskFor(item,run,failed))
    const retry = action === 'retry' && run.stage === 'execute' && !run.stop && failed && !delivery && failed.failureStage !== 'dependency'
    const recheck = action === 'recheck' && delivery
    const repair = ['applyRepair','discardRepair'].includes(action) && Boolean(repairId && run.repair?.id === repairId)
    const applyRepair = action === 'applyRepair' && repair && !run.stop
    const resume = action === 'resume' && run.stage === 'execute' && run.stop &&
      run.steps.some(step=>step.status === 'paused' || step.status === 'failed')
    const stop = action === 'stop' && run.stage === 'execute' && !run.stop && run.steps.some(step=>step.status === 'waiting' || step.status === 'submitting')
    if (!confirm && !retry && !recheck && !applyRepair && !(repair && action === 'discardRepair') && !resume && !stop) {
      throw conflict('当前工作流任务已变化。')
    }
    if (recheck && !accountAvailable(stepAccount(run,failed),this.runner.list().accountId)) {
      throw conflict('请切回提交此工作流的中转账户。')
    }
    if (confirm) {
      const captured = await this.capture({focusId:item.id,...run},signal)
      if (captured.error) throw conflict(captured.error)
      if (run.signature !== captured.signature) throw conflict('工作流配置或参考版本已变化，请在原画布重新发送预览指令。')
    }
    const targets = applyRepair ? run.repair.steps.map(row=>row.recipe)
      : run.steps.filter(step=>confirm || retry && step.key === stepKey || resume && step.status === 'paused')
    for (const step of targets) {
      const accountId = stepAccount(run,step)
      if (resume && !accountAvailable(accountId,this.runner.list().accountId)) continue
      const spec = await this.runner.describe(step.workflowId,signal,{cached:true})
      checkRecipe(spec,step)
      if (spec.accountId !== accountId || !sameQuote(spec,step)) {
        throw conflict('计费或中转账户已变化，请在原画布重新预览。')
      }
    }
    const approvedReferences = new Map()
    if (confirm || applyRepair) for (const step of targets) {
      approvedReferences.set(step.key,await Promise.all(step.references.map(async ref=>{
        if (!ref.material?.file) return ref
        return {...ref,material:await importCanvasMaterial(this.store,ref.material)}
      })))
    }
    signal?.throwIfAborted()
    let originalTask
    const view = await this.store.mutate('',state=>{
      signal?.throwIfAborted()
      const current = findRun(state,key)
      if (current.run.version !== version) throw conflict('任务状态已更新，请刷新后重试。')
      const activeAccountId = this.runner.list().accountId
      if (!resume && targets.some(step=>!accountAvailable(stepAccount(current.run,step),activeAccountId))) {
        throw conflict('请切回确认时使用的中转账户。')
      }
      if (recheck) {
        const step = current.run.steps.find(row=>row.key === stepKey)
        const task = taskFor(current.item,current.run,step)
        if (!isWorkflowDeliveryFailure(task)) throw conflict('原任务状态已变化。')
        if (!accountAvailable(task.accountId,activeAccountId)) throw conflict('请切回提交此工作流的中转账户。')
        if (hasNodeJob(current.item,current.run,step) || occupiedVideoSlots(current.item) >= maxProjectVideos) {
          throw conflict('已有在途生成，请稍后重新获取原任务的结果。')
        }
        Object.assign(task,{status:'running',error:'正在重新获取原任务结果。',artifactWaitSince:undefined})
        this.updateTask(current.run,step,task)
        originalTask = {...task}
        return onSaved ? onSaved(state,current.run) : publicRun(current.run,this.runner.list().accountId)
      }
      if (repair) {
        if (applyRepair) for (const target of current.run.repair.steps) {
          const step = checkRepairable(current.run,current.item,target,target.changedCanvas)
          if (hasNodeJob(current.item,current.run,step,true)) throw conflict(`「${step.title}」已有未完成或待核对任务。`)
          Object.assign(step,target.recipe,{references:approvedReferences.get(step.key),requestId:randomUUID(),status:'waiting',error:undefined,
            taskId:undefined,outputs:undefined,failureStage:undefined,claim:undefined,claimUntil:undefined})
        }
        delete current.run.repair
        current.run.version++
        return onSaved ? onSaved(state,current.run) : publicRun(current.run,this.runner.list().accountId)
      }
      const steps = current.run.steps.filter(step=>targets.some(row=>row.key === step.key))
      for (const step of steps) {
        if (hasNodeJob(current.item,current.run,step,true)) throw conflict(`「${step.title}」已有未完成或待核对任务。`)
        if (retry) step.requestId = randomUUID()
        if (confirm) step.references = approvedReferences.get(step.key)
        step.status = 'waiting'
        delete step.error
      }
      if (retry && current.run.repair?.steps.some(step=>step.key === stepKey)) delete current.run.repair
      current.run.stage = 'execute'
      current.run.stop = stop
      if (stop) for (const step of current.run.steps) if (step.status === 'waiting') step.status = 'paused'
      current.run.version++
      return onSaved ? onSaved(state,current.run) : publicRun(current.run,this.runner.list().accountId)
    },{undoable:false})
    if (originalTask) {
      void this.runner.notifySaved(item.id,originalTask)
      this.runner.schedule(item.id,originalTask,0)
    }
    this.wake()
    return view
  }

  wake() {
    if (this.closed || this.ticking) return
    this.ticking = this.tick().catch(error=>console.error('检查工作流执行进度失败：',error.message)).finally(()=>{this.ticking = undefined})
  }

  watch() {
    this.timer = setInterval(()=>this.wake(),2200)
    this.timer.unref?.()
    this.wake()
  }

  close() {
    this.closed = true
    clearInterval(this.timer)
    for (const {controller} of this.launching.values()) controller.abort()
  }

  async tick() {
    const state = await this.store.read()
    let reconciled = false
    for (const item of state.items) for (const run of item.workflowChains || []) {
      if (run.stage !== 'execute') continue
      for (const step of run.steps) {
        const task = chainStepActive(step) && taskFor(item,run,step)
        if (task ? this.taskChanged(step,task) : step.status === 'submitting' && step.claimUntil <= Date.now()) {
          await this.reconcile(item.id,run,step)
          reconciled = true
        }
      }
    }
    const fresh = reconciled ? await this.store.read() : state
    for (const item of fresh.items) for (const run of item.workflowChains || []) {
      this.scheduleGroup(item,run)
      if (run.stage !== 'execute' || run.stop) continue
      for (const step of run.steps) {
        if (this.closed || occupiedVideoSlots(item) >= maxProjectVideos) break
        if (step.status !== 'waiting' || !dependenciesDone(run,step) || hasNodeJob(item,run,step) ||
          !accountAvailable(stepAccount(run,step),this.runner.list().accountId)) continue
        const claim = await this.claim(item.id,run,step)
        if (!claim) continue
        step.status = 'submitting'
        this.launch(item.id,claim.run,claim.step,claim.rows)
      }
    }
  }

  scheduleGroup(item,run) {
    if (this.closed || !this.canvas.ready || this.groupWorkers.has(run.id) || (this.groupRetry.get(run.id) || 0) > Date.now() ||
        (!run.editGroup && !run.steps.every(step=>step.status === 'completed'))) return
    const clips = deliveryClips(item,run)
    if (!clips.length || run.editGroup?.signature === deliverySignature(clips)) return
    const key = {itemId:item.id,threadId:run.threadId,runId:run.id}
    void this.editGroup(key,false).catch(error=>{
      this.groupRetry.set(run.id,Date.now() + 15_000)
      console.error('同步工作流剪辑组失败：',error.message)
    })
  }

  async editGroup(key,open) {
    const previous = this.groupWorkers.get(key.runId)
    const work = Promise.resolve(previous).catch(()=>{}).then(()=>this.assembleGroup(key,open))
    this.groupWorkers.set(key.runId,work)
    try { return await work }
    finally { if (this.groupWorkers.get(key.runId) === work) this.groupWorkers.delete(key.runId) }
  }

  async assembleGroup(key,open) {
    const {item,run} = findRun(await this.store.read(),key)
    const clips = deliveryClips(item,run)
    if (!clips.length) throw conflict('本批任务还没有可剪辑的视频。')
    if (clips.length > 100) throw conflict('单个剪辑组最多带入 100 段视频。')
    const groupId = 'creative-cut-' + run.id
    const signature = deliverySignature(clips)
    const timeout = AbortSignal.timeout(2400)
    let target
    if (open) {
      target = await this.canvas.canvasTarget(item.id,run.canvasId,timeout,key.connectionId)
    } else {
      target = await this.canvas.canvasTarget(item.id,run.canvasId,AbortSignal.timeout(1400),run.connectionId).catch(()=>null)
      if (!target) target = await this.canvas.canvasTarget(item.id,run.canvasId,timeout).catch(()=>null)
      if (!target) {
        this.groupRetry.set(run.id,Date.now() + 6500)
        return
      }
    }
    if (run.editGroup?.signature === signature && (!open || await openPinnedVideoGroup(this.canvas,target,groupId))) {
      return publicRun(run,this.runner.list().accountId)
    }
    let error
    try {
      for (const clip of clips) {
        clip.asset = await creativeShotAsset(this.store,clip)
        if (!clip.asset) throw conflict(`「${clip.title}」的本批视频文件找不到或为空。`)
      }
      const title = (run.title || item.title).slice(0,165) + ' · 工作流成片'
      const {details} = await assemblePinnedVideoGroup(this.canvas,target,{groupId,title,clips,open})
      if (details?.groupId !== groupId || details.count !== clips.length || open && !details.open) {
        throw conflict('画布未确认剪辑组写入，请在原画布重试。')
      }
    } catch (failure) {
      this.groupRetry.set(run.id,Date.now() + 15_000)
      error = failure.message
      if (open && !run.editGroup) throw failure
      if (open && !await openPinnedVideoGroup(this.canvas,target,groupId)) throw failure
    }
    if (!error) this.groupRetry.delete(run.id)
    return this.store.mutate('',state=>{
      const current = findRun(state,key).run
      if (!error) current.editGroup = {id:groupId,count:clips.length,signature}
      if (!error || current.groupError !== error) current.version++
      current.groupError = error
      return publicRun(current,this.runner.list().accountId)
    },{undoable:false})
  }

  taskChanged(step,task) {
    const status = task.status === 'queued' ? 'running' : task.status
    return step.status !== status || step.error !== task.error || step.taskId !== task.taskId
  }

  async reconcile(itemId,run,step) {
    await this.store.mutate('',state=>{
      const current = findRun(state,{itemId,runId:run.id,threadId:run.threadId})
      const saved = current.run.steps.find(row=>row.requestId === step.requestId)
      if (!saved || !chainStepActive(saved)) return
      const task = taskFor(current.item,current.run,saved)
      if (task && this.taskChanged(saved,task)) this.updateTask(current.run,saved,task)
      else if (!task && saved.status === 'submitting' && saved.claimUntil <= Date.now()) {
        saved.status = current.run.stop ? 'paused' : 'waiting'
        delete saved.claim
        delete saved.claimUntil
        current.run.version++
      }
    },{undoable:false})
  }

  updateTask(run,step,task) {
    step.status = task.status === 'queued' ? 'running' : task.status
    step.error = task.error
    step.taskId = task.taskId
    step.failureStage = task.failureStage
    step.outputs = task.outputs?.map(({id,kind,title})=>({id,kind,title}))
    run.version++
  }

  async claim(itemId,run,step) {
    return this.store.mutate('',state=>{
      const current = findRun(state,{itemId,runId:run.id,threadId:run.threadId})
      const saved = current.run.steps.find(row=>row.requestId === step.requestId)
      if (current.run.stop || saved?.status !== 'waiting' || occupiedVideoSlots(current.item) >= maxProjectVideos ||
          !dependenciesDone(current.run,saved) || hasNodeJob(current.item,current.run,saved) ||
          !accountAvailable(stepAccount(current.run,saved),this.runner.list().accountId)) return
      const rows = []
      for (const ref of saved.references) {
        const source = current.run.steps.find(row=>row.key === ref.upstream)
        const sourceTask = source && taskFor(current.item,current.run,source)
        const output = sourceTask?.status === 'completed' && sourceTask.outputs?.find(row=>row.kind === ref.kind)
        if (ref.upstream && !output) {
          saved.status = 'failed'
          saved.failureStage = 'dependency'
          saved.error = `「${ref.title}」的本次结果没有${labels[ref.kind]}输出，无法传给本节点。`
          current.run.version++
          return
        }
        rows.push({...ref.material,...output,id:ref.id,kind:ref.kind,title:ref.title,mime:ref.material?.mime || output?.mimeType})
      }
      saved.status = 'submitting'
      saved.claim = randomUUID()
      saved.claimUntil = Date.now() + claimDuration
      current.run.version++
      return {run:current.run,step:saved,rows}
    },{undoable:false})
  }

  launch(itemId,run,step,rows) {
    const controller = new AbortController()
    const key = {itemId,runId:run.id,threadId:run.threadId}
    const claim = item=>item.workflowChains?.find(row=>row.id === run.id)?.steps.find(row=>row.claim === step.claim)
    const authorize = item=>{
      const chain = item.workflowChains?.find(row=>row.id === run.id)
      if (controller.signal.aborted || chain?.stop || claim(item)?.status !== 'submitting') throw conflict('工作流任务已暂停。')
    }
    const promise = this.runner.start({id:itemId,workflowId:step.workflowId,inputs:step.args,requestId:step.requestId,
      expectedQuote:step.quote,expectedAccountId:stepAccount(run,step),canvasId:run.canvasId,nodeId:step.nodeId,connectionId:run.connectionId},
    rows,undefined,controller.signal,{authorize,validateSpec:spec=>checkRecipe(spec,step)}).catch(error=>error).then(async outcome=>{
      await this.store.mutate('',state=>{
        const current = findRun(state,key)
        const saved = claim(current.item)
        if (!saved || !chainStepActive(saved)) return
        const task = taskFor(current.item,current.run,saved)
        if (task) {
          if (this.taskChanged(saved,task)) this.updateTask(current.run,saved,task)
          return
        }
        const canSubmit = accountAvailable(stepAccount(current.run,saved),this.runner.list().accountId)
        saved.status = current.run.stop ? 'paused' : this.closed || !canSubmit || outcome?.code === 'WORKFLOW_ACCOUNT_CHANGED' ? 'waiting' : 'failed'
        saved.error = saved.status === 'failed' ? redactWorkflowRequestText(outcome.message || '工作流提交失败。') : undefined
        delete saved.claim
        delete saved.claimUntil
        current.run.version++
      },{undoable:false})
    }).catch(error=>console.error('保存工作流执行结果失败：',error.message)).finally(()=>{
      if (this.launching.get(step.requestId)?.controller === controller) this.launching.delete(step.requestId)
    })
    this.launching.set(step.requestId,{controller,promise})
  }
}
