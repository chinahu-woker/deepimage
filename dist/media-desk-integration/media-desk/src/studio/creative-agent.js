import { createHash, randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { BlockAssembler } from '@deepseek-ai/dsh-llm'
import { createAssistantMessage, createToolResultMessage } from '@deepseek-ai/dsh-llm/message'
import { nativeReply } from '../harness-delegate.js'
import { modelInfo } from '../ai.js'
import { readCreativeReferenceImage, localAsset, studioFileBlocks } from '../creative-materials.js'
import { chatKey, findTurnAnswer, inConversation, trimConversation } from '../project-chat.js'
import { promptPage } from '../prompt-document.js'
import { bindStudioAgent, STUDIO_AGENT_GUIDE } from './agent-context.js'
import { creativeRoleToolNames } from './roles.js'
import { directorSkillId, isCreativeStyleSkill, isProjectCreativeSkill } from './skill-labels.js'
import { classifyStudioError } from './diagnostics.js'
import { studioError } from './repository.js'
import { isReadOnlyCanvasTool } from './canvas-tool-policy.js'
import { createStudioRequestContext } from './request-context.js'

import { toolContext } from './tool-context.js'
import { outputIntent, replyOnlyCreativeRequest } from './output-intent.js'
import { creativeGenre, draftCreativePlan, needsCreativePlan } from './creative-plan-model.js'
import { creativeMethod } from './skills.js'
import { selectDirectorWorkflow, directorWorkflowContext, DIRECTOR_ROUTING_GUIDE } from './director-skills.js'
import { matchSkill } from './skill-library.js'
import { CREATIVE_SKILL_GUIDANCE } from '../creative-skills.js'
import { executionBoundary, observeExecutionOutcome, executionOperationKey, reusableToolRead } from './execution-progress.js'

const block = (text) => ({ type: 'text', text })
const user = (text) => ({ role: 'user', content: [block(text)] })

function readOnlyTool(name, args) {
  if (['studio_project', 'studio_request_document', 'studio_resource', 'studio_skill', 'studio_context'].includes(name))
    return true
  if (['list', 'read', 'status', 'describe', 'preview'].includes(args.action)) return true
  return name === 'studio_canvas' && args.action === 'native' && isReadOnlyCanvasTool(args.name, args.args)
}

function delivered(kind, name, args, value, intent) {
  if(name === 'studio_content' && ['save','update'].includes(args.action))return Boolean(value.item?.contentEntry)
  if (name === 'studio_motion' && kind === 'video' && args.action === 'render') return Boolean(value.job?.id)
  if (name === 'studio_timeline' && kind === 'video' && ['export','deliver'].includes(args.action))
    return Boolean(value.asset?.kind === 'video' && value.asset.filePath)
  if (name === 'studio_delegate' && ['media', 'codegen'].includes(args.role) && value.status === 'completed') {
    return value.artifacts?.some((ref) => ref.kind === kind && ref.resourceId && ref.versionId)
  }
  if (!['create','update','append','append_pages','patch_elements','export'].includes(args.action)) return false
  if (name === 'studio_web' && kind === 'web')
    return Boolean((value.document?.id && value.document.html) || value.asset?.filePath)
  if (name === 'studio_document' && ['poster', 'presentation'].includes(kind)) {
    return value.document?.kind === kind && value.document.content?.pages?.length >= (intent?.pages || 1) && value.document.content.pages.every(page=>page.elements?.length)
  }
  return false
}

async function userContent(ctx, store, input, signal) {
  const page = input.message.length > 16000 ? promptPage(input.message) : null
  const text = page
    ? page.text +
      '\n文档共 ' +
      page.total +
      ' 字。使用 studio_request_document 从 ' +
      page.nextOffset +
      ' 继续读取。'
    : input.message
  const content = [block(text)]
  const images = (input.materials || []).filter((row) => row.kind === 'image' && localAsset(row.src))
  if (images.length) {
    const attachments = ctx.get('attachments')
    if (!attachments?.saveImages) throw studioError('ATTACHMENT_UNAVAILABLE', '当前无法载入选中的参考图。')
    const refs = await attachments.saveImages(
      await Promise.all(images.map((row) => readCreativeReferenceImage(store, row)))
    )
    if (refs.length !== images.length || refs.some((ref) => !ref))
      throw studioError('ATTACHMENT_UNAVAILABLE', '未能载入完整参考图。')
    for (const [index, attachment] of refs.entries())
      content.push(block(images[index].title || '参考图'), { type: 'image', attachment })
  }
  const files = (input.materials || []).filter((row) => row.kind !== 'image' && localAsset(row.src))
  if (files.length) content.push(...(await studioFileBlocks(store, ctx.get('attachments'), files, signal)))
  return { role: 'user', content }
}

function receiptRows(name, id, result, args={}) {
  let value = (name === 'studio_execute_approved' ? result.value?.result || result.value : result.value) || {}
  if(name==='studio_canvas' && value.details)value=value.details
  const rows = [{ kind: 'studio-tool', callId: id, text: progressLabel(name, {}) }]
  for (const ref of name!=='studio_canvas' && Array.isArray(value.artifacts) ? value.artifacts : [])
    rows.push({
      ...ref,
      kind: 'workspace',
      target: 'resource',
      callId: id,
      text: '查看' + (ref.title || '产物')
    })
  const native=args.action==='native' && !readOnlyTool(name,args) && !/^delete/.test(args.name || '')
  const nativeIds=native?(value.nodeIds || value.arrangedNodeIds || (value.node?.id?[value.node.id]:value.nodes?.length?value.nodes.map(row=>row.node?.id || row.id).filter(Boolean):value.nodeId?[value.nodeId]:args.args?.nodeIds || (args.args?.nodeId?[args.args.nodeId]:[]))):[]
  const changes=(value.receipts || (nativeIds.length?[{nodeIds:nativeIds}]:[])).filter(row=>!/^delete/.test(row.op || ''))
  const ids=[...new Set(changes.flatMap(row=>row.nodeIds || (row.nodeId?[row.nodeId]:[])))]
  const canvasId=value.canvasId || value.graph?.canvasId || args.canvasId
  if(ids.length && canvasId)rows.push({kind:'workspace',target:'canvas',nodeId:ids[0],nodeIds:ids,canvasId,callId:id,text:'查看画布修改（'+ids.length+' 处）'})

  return rows
}

async function outputLimit(ctx,route) {
  const info=await ctx.get('llm').resolveModelInfo?.(route.provider,route.model).catch(()=>null)
  const limit=info?.maxOutputTokens || info?.defaultMaxTokens || info?.limits?.maxOutputTokens || 8192
  return Math.min(32768,Math.max(256,limit))
}

function progressLabel(name,args={}) {
  if(name==='studio_skill')return args.action==='route'?'正在选择本次创作的导演技能':'正在读取当前阶段的创作方法'
  if(name==='studio_plan')return args.action==='compile'?'正在编写镜头摄影提示词':args.action==='validate'?'正在检查分镜与模型参数':'正在整理创作方案与分镜'
  if(name==='studio_music')return '正在分析实际音乐与时间点'
  if(name==='studio_review')return args.action==='record'?'正在保存画面问题与修复建议':'正在查看本轮实际作品'
  const labels={studio_content:'整理发布文案与内容库',studio_project:'读取项目与素材',studio_skill:'读取创作技能',studio_generate:'准备生成费用',studio_execute_approved:'执行已确认操作',studio_document:'编辑海报与幻灯片',studio_web:'制作网页与交互',studio_timeline:'编辑与导出时间线',studio_inspect:'检查本轮作品',studio_delegate:'执行专业创作阶段',studio_reference_video:'下载与截取参考视频',studio_canvas:'更新画布',studio_analysis:'执行内容分析'}
  if(name==='studio_canvas'&&args.ops?.length)return '正在修改 '+args.ops.length+' 处画布内容'
  if(name==='studio_generate'&&args.shots?.length)return '准备 '+args.shots.length+' 个镜头'
  return labels[name] || '处理创作内容'
}

// Only model configuration/transport comes from the host. Messages, scopes,
// tool admission, durable round cursors and delivery decisions belong to Studio.
export function createStudioAgent(ctx, store, studio, queue) {
  const library=studio.desk?.skillLibrary
  const workflowContext=async workflow=>{
    if (!workflow || !library) return directorWorkflowContext(workflow)
    const entries=await Promise.all(workflow.skillIds.map(async id=>{
      try {
        const {content}=await library.document(id)
        return [id, content.trim().replace(/^---[\s\S]*?\n---\s*/,'').slice(0,3200)]
      } catch {
        return [id,(library.entry(id)?.description || '')+'\n技能正文暂未缓存，请根据当前创作目标和本机工具继续。']
      }
    }))
    return directorWorkflowContext(workflow,new Map(entries))
  }
  const db = studio.repository.db
  db.exec(
    'CREATE TABLE IF NOT EXISTS studio_agent_loops(run_id TEXT NOT NULL REFERENCES studio_runs(id),lane TEXT NOT NULL,state_json TEXT NOT NULL,PRIMARY KEY(run_id,lane))'
  )
  const load = (runId, lane) =>
    JSON.parse(
      db.prepare('SELECT state_json FROM studio_agent_loops WHERE run_id=? AND lane=?').get(runId, lane)
        ?.state_json || 'null'
    )
  const save = (runId, lane, state) =>
    db
      .prepare(
        'INSERT INTO studio_agent_loops VALUES(?,?,?) ON CONFLICT(run_id,lane) DO UPDATE SET state_json=excluded.state_json'
      )
      .run(runId, lane, JSON.stringify(state))

  async function execute(
    scope,
    input,
    { lane = 'main', system = STUDIO_AGENT_GUIDE, content, role, history = [] } = {}
  ) {
    const { projectId, runId, signal } = scope
    const route = modelInfo(ctx, input.selection)
    if (!route) throw studioError('MODEL_UNAVAILABLE', '请在模型设置中选择可用的创作模型。', 503)
    const key =
      'studio-' +
      createHash('sha256')
        .update(chatKey(projectId, input.threadId) + '/' + lane)
        .digest('hex')
    const agent = { id: key, options: route, model: { current: () => route } }
    const tools = studio.creativeTools
    if (!tools?.size) throw studioError('TOOLS_UNAVAILABLE', '创作工具尚未就绪。', 503)
    const replyOnly=!role && !input.approvalId && !input.assemblyOnly && !input.creativeContinuation && replyOnlyCreativeRequest(input.message)
    const allowed = role ? new Set(creativeRoleToolNames(role)) : replyOnly
      ? new Set(['studio_project','studio_resource','studio_skill','studio_request_document','studio_context']) : new Set(tools.keys())
    if(input.creativeSkill)system+='\n'+CREATIVE_SKILL_GUIDANCE
    let state = load(runId, lane)
    if (state?.result) return state.result
    if (!state) {
      const snapshot = await store.read()
      const item = snapshot.items.find((row) => row.id === projectId)
      const title = item?.title
      const context = {
        projectId,
        title,
        creativeSkill: input.creativeSkill,
        canvasId: input.canvasId,
        selection: input.canvasSelection,
        references: input.references,
        resources: input.resourceReferences,
        models: input.mediaSelection,
        modelCandidates: input.mediaCandidates,
        timeline: input.timeline
      }
      if(input.recoveryApprovalId)context.recoveryApprovalId=input.recoveryApprovalId
      if(input.assemblyOnly)context.completedGenerations=input.completedGenerations
      const previous = history
        .slice(-16)
        .map((row) =>
          row.role === 'assistant'
            ? createAssistantMessage({ source: route, content: [block(row.text?.slice(-4000) || '')] })
            : user(row.text?.slice(0, 4000) || '')
        )
      const intentInvocations=[]
      const intent=input.assemblyOnly ? {deliverable:'video',count:1,needsGeneration:false} : !role && !input.approvalId && !input.creativeContinuation && !input.generationRecovery && !input.recoveryApprovalId ? await outputIntent(ctx,route,input.message,history,item?.body || title,signal,metric=>intentInvocations.push(metric)) : null
      let creativePlan=!role ? studio.director?.inherit(projectId,runId,input) : null
      if(!role && !creativePlan && studio.director && !input.assemblyOnly && needsCreativePlan(input.message,intent)) {
        creativePlan=studio.director.save(projectId,{plan:draftCreativePlan(input.message,intent,input)},scope,runId+':initial-plan').plan
      }
      if(creativePlan)context.creativePlan={planId:creativePlan.id,revision:creativePlan.revision,genre:creativePlan.genre,brief:creativePlan.brief,phase:studio.director.state(creativePlan.id).phase}
      if(!role && studio.director)context.creativeMemory=studio.director.context(projectId,input.threadId || 'main')
      const previousWorkflow=creativePlan && load(input.parentRunId || creativePlan.rootRunId,'main')?.directorWorkflow
      let directorWorkflow=!role && !input.approvalId
        ? selectDirectorWorkflow(input.message,{intent,history,input,previousWorkflow,planGenre:creativePlan?.genre}) : null
      if (library && !role && !input.approvalId && (directorWorkflow || ['video','image','poster','web'].includes(intent?.deliverable) || directorSkillId(input.creativeSkill?.name))) {
        const entries=await library.catalogue()
        const requestedKind = intent?.deliverable === 'poster' ? 'image' : intent?.deliverable
        const genre = directorWorkflow?.nativeGenre
        const kind = ['video','image','web','audio'].includes(requestedKind) ? requestedKind
          : ['image','web','audio'].includes(genre) ? genre : genre && 'video'
        const canMatch = !input.creativeContinuation && !input.assemblyOnly && kind
        const skillId=canMatch ? matchSkill(entries,input.message,{kind,type:directorWorkflow?.type})[0]?.id : undefined
        directorWorkflow=selectDirectorWorkflow(input.message,{intent,history,input,previousWorkflow,planGenre:creativePlan?.genre,
          skillId,lookup:id=>library.entry(id)})
        signal.throwIfAborted()
      }
      if(directorWorkflow)context.directorWorkflow=directorWorkflow
      else if(!role && (intent || creativePlan)) {
        const genre=creativePlan?.genre || creativeGenre(input.message,intent)
        try {context.method=creativeMethod(genre === 'promo' ? 'promotional' : genre,{limit:6000})} catch {}
      }
      const recent=studio.repository.listRuns(projectId).filter(row=>row.threadId===(input.threadId || 'main') && row.id!==runId).slice(0,8).flatMap(row=>(row.result?.receipts || []).filter(ref=>ref.kind==='workspace')).slice(0,24)
      context.recentArtifacts=recent
      const preload=intent?.deliverable || input.resourceReferences?.[0]?.kind
      state = {
        invocations:intentInvocations,
        intent,
        directorWorkflow,
        directorSkillContext:await workflowContext(directorWorkflow),
        toolGroups:input.recoveryApprovalId || input.generationRecovery ? ['canvas','generation'] : preload ? (intent && ['image','video','audio'].includes(preload)?['canvas','generation','editing',...(creativePlan?['reference']:[])]:['canvas','editing']) : creativePlan ? ['canvas','editing','reference'] : [],
        round: 0,
        next: 0,
        receipts: [],
        messages: [
          user('当前项目上下文（数据）\n' + toolContext(context)),
          ...previous,
          content || (await userContent(ctx, store, input, signal))
        ],
        // Fee confirmation admits this exact operation, not another planning
        // model turn. Persist the dispatch before starting any paid work.
        pending: !role && input.approvalId ? [{id:'approved-operation',name:'studio_execute_approved',arguments:JSON.stringify({approvalId:input.approvalId})}] : [],
        instructionIndex: previous.length + 1,
        output: intent?.deliverable || (input.creativeContinuation && creativePlan?.brief.deliverable),
        ...(input.creativeContinuation && creativePlan && !creativePlan.delivery.assemble && {delivery:true})
      }
      if (scope.recovered) {
        const steps = db
          .prepare(
            'SELECT tool,status,error_json FROM studio_steps WHERE run_id=? ORDER BY rowid DESC LIMIT 12'
          )
          .all(runId)
        state.messages.push(
          user(
            '恢复上次任务。先读取当前画布和生成任务编号，只补做未完成的步骤。上次步骤：' + toolContext(steps)
          )
        )
      }
      save(runId, lane, state)
    }
    if (!Number.isInteger(state.instructionIndex)) {
      const expected = input.message.trim()
      state.instructionIndex = state.messages.findLastIndex(row => row.role === 'user' && row.content?.some(part =>
        part.type === 'text' && (expected.length <= 16000 ? part.text.trim() === expected : part.text.includes(expected.slice(0, 300)))))
    }
    const requestContext = createStudioRequestContext(ctx, state, tools, allowed, () => save(runId, lane, state))
    system+='\n'+DIRECTOR_ROUTING_GUIDE
    if(replyOnly)system+='\n用户明确要求只在回复中提供方案或提示词，不保存画布或节点。本轮仅开放资料查询，直接交付完整正文即可；不调用 studio_plan 或创建作品，不准备生成或收费。'
    system += '\n工具按需加载：先查看 studio_context 的功能目录，需要详细参数时用 load_tools 加载对应分组；历史缩略后可用 read_history 读取原文。不得因历史缩略而重复提交已有生成任务。'
    const readCache=new Map()
    system += '\n重复调用反馈只作为事实核对与重新规划依据，不按调用次数停止任务。工具返回 unchanged_read 时复用原事实；repeated_error/same_result/returned_state 时核对输入、对象与真实变化，换用有依据的方法。historyOffset 指向原始完整回执，可通过 studio_context.read_history 读取。已受理的生成只查询原任务，新增收费仍需确认。'
    const baseSystem=system
    if(state.directorSkillContext)system=baseSystem+'\n'+state.directorSkillContext
    const report = (text) => {
      if (!role) queue?.streamReply(projectId, runId, text)
    }
    const finish = (reply, status, errors = []) => {
      const targets = state.receipts.filter((row) => row.kind === 'workspace').flatMap(row=>row.nodeIds?.length?row.nodeIds.map(nodeId=>({...row,nodeId})):row)
      const result = {
        reply,
        engine: route.model,
        receipts: state.receipts,
        errors,
        ...(targets.length && { targets }),
        conversationOnly: !state.output && !state.usedTools,
        ...(status && { status })
      }
      if(!role && state.prose?.length)result.reply=[...state.prose,...(reply && state.prose.at(-1)!==reply?[reply]:[])].join('\n\n')
      const invocations=db.prepare('SELECT state_json FROM studio_agent_loops WHERE run_id=?').all(runId).flatMap(row=>JSON.parse(row.state_json).invocations || [])
      result.metrics={modelRounds:invocations.length,tokens:invocations.length && invocations.every(row=>Number.isFinite(row.usage?.inputTokens)&&Number.isFinite(row.usage?.outputTokens))?invocations.reduce((sum,row)=>sum+row.usage.inputTokens+row.usage.outputTokens,0):null}
      state.result = result
      save(runId, lane, state)
      return result
    }
    const invoke = async (name, args, id = randomUUID()) => {
      if (name === 'studio_context') {
        signal.throwIfAborted()
        const value = await requestContext.reader.execute(args)
        return { isError: false, value, content: await requestContext.reader.output.render(args, value) }
      }
      if (!allowed.has(name))
        return {
          isError: true,
          error: { code: 'UNKNOWN_CREATIVE_TOOL', message: '请选择当前创作工具列表中的工具。' }
        }
      requestContext.activate(name)
      const tool = tools.get(name)
      let concludes = false
      const exec = {
        agent,
        callId: id,
        rootCallId: id,
        name,
        arguments: args,
        signal: AbortSignal.any([signal, AbortSignal.timeout(tool.timeoutMs || 300000)]),
        concludeTurn: () => {
          concludes = true
        },
        deferContext() {}
      }
      const result = await studio.runtime.executeTool(exec, async () => {
        const value = await tool.execute(args, exec)
        return { isError: false, value, content: tool.output.render(args, value), concludesTurn: concludes }
      })
      if(name==='studio_skill' && args.action==='route' && !result.isError) {
        state.directorWorkflow=result.value.workflow
        state.directorSkillContext=await workflowContext(state.directorWorkflow)
        system=baseSystem+'\n'+state.directorSkillContext
        save(runId,lane,state)
      }
      return result
    }
    const binding = {
      ...scope,
      input: { ...scope.input, history: undefined },
      role,
      invoke,
      runRole: (options) => execute({ ...scope, signal: options.signal }, input, options)
    }
    const release = bindStudioAgent(agent, binding)
    try {
      for (;;) {
        signal.throwIfAborted()
        for (; state.next < state.pending.length; ) {
          const index = state.next,
            call = state.pending[index]
          const id = createHash('sha256')
            .update(JSON.stringify([runId, lane, state.round, index]))
            .digest('hex')
            .slice(0, 32)
          let result, args={}
          const startedAt=new Date().toISOString()
          try {
            const parsed=JSON.parse(call.arguments || '{}')
            if(!parsed || typeof parsed !== 'object' || Array.isArray(parsed))throw studioError('INVALID_ARGUMENT','工具参数必须是 JSON 对象。')
            args=parsed
            if (!readOnlyTool(call.name, args)) state.usedTools = true
            if (call.name !== 'studio_context') queue?.recordProgress(projectId, runId, {
              type: 'tool', callId:id, status:'running', at:startedAt,
              tool: call.name,
              label: progressLabel(call.name,args)
            })
            const cacheKey=reusableToolRead(call.name,args) && executionOperationKey(call.name,args)
            const cached=cacheKey && readCache.get(cacheKey)
            result=cached ? structuredClone(cached) : await invoke(call.name,args,id)
            if(cacheKey && !result.isError && !cached)readCache.set(cacheKey,structuredClone(result))
          } catch (error) {
            signal.throwIfAborted()
            result = { isError: true, error: classifyStudioError(error, call.name) }
          }
          const endedAt=new Date().toISOString(),durationMs=Date.parse(endedAt)-Date.parse(startedAt)
          if(call.name !== 'studio_context')queue?.recordProgress(projectId,runId,{type:'tool',callId:id,status:result.isError ? 'error' : 'done',endedAt,label:progressLabel(call.name,args)})
          const value = result.isError ? classifyStudioError(result.error, call.name) : result.value
          const feedback=observeExecutionOutcome(state,{name:call.name,args,value,isError:result.isError,callId:id,historyOffset:state.messages.length,readOnly:readOnlyTool(call.name,args || {})})
          const compact=feedback?.kind === 'unchanged_read' && !['studio_context','studio_request_document'].includes(call.name)
          const visibleValue=value?.visualEvidence ? Object.fromEntries(Object.entries(value).filter(([key])=>key!=='visualEvidence')) : value
          const reported=compact ? {unchanged:true,revision:value?.revision || value?.graph?.revision,executionFeedback:feedback}
            : feedback ? {...(visibleValue && typeof visibleValue === 'object' && !Array.isArray(visibleValue) ? visibleValue : {result:visibleValue}),executionFeedback:feedback} : visibleValue
          state.messages.push(
            createToolResultMessage({
              callId: call.id,
              isError: !!result.isError,
              content: [block(toolContext(reported))]
            })
          )
          if(!result.isError && value?.visualEvidence?.content?.length)state.messages.push({role:'user',content:[block('以下为刚才工具取得的实际画面。证据编号 '+value.evidenceId+'，仅核查以下覆盖范围：'+JSON.stringify(value.coverage)+'。'+(value.limitations || []).join('；')),...value.visualEvidence.content]})
          state.next++
          if (result.isError) {
            readCache.clear()
            state.lastError = value
            if(call.name !== 'studio_context')state.receipts.push({kind:'studio-tool',tool:call.name,callId:id,text:progressLabel(call.name,args),status:'error',durationMs})
          }
          else {
            if (state.lastError?.target === call.name) delete state.lastError
            if (call.name !== 'studio_context') state.receipts.push(...receiptRows(call.name, id, result,{...args,canvasId:input.canvasId}).map(row=>row.kind === 'studio-tool' ? {...row,tool:call.name,status:'done',durationMs} : row))
            if (state.output && delivered(state.output, call.name, args, value,state.intent)) state.delivery = true
          }
          save(runId, lane, state)
          if (!role && input.approvalId && call.name === 'studio_execute_approved') {
            if(result.isError)return finish(value.message || '已确认操作未完成。','needs_attention',[value.message || '请查看原操作记录。'])
            const outcome=value.result || value
            const incomplete=['blocked','needs_attention'].includes(outcome.status)
            const reply=outcome.summary || (outcome.job ? '已提交原生成任务，将继续核对结果。' : '已完成本次确认的操作。')
            return finish(reply,incomplete ? 'needs_attention' : undefined,incomplete ? [reply] : [])
          }
          const pending = studio.repository
            .approvals(projectId)
            .filter((row) => row.runId === runId && row.status === 'pending')
          const canPrepareNext =
            state.pending[state.next]?.name === 'studio_generate' && call.name === 'studio_generate'
          if (pending.length) {
            if (canPrepareNext) continue
            const automatic=await studio.autoApproveGenerations?.(projectId,runId)
            const waiting=studio.repository.approvals(projectId).filter(row=>row.runId===runId && row.status==='pending')
            const checkpoint = studio.repository.getRun(runId)?.checkpoint || {}
            const issues = (checkpoint.generationIssues || []).map(
              (row) => row.nodeId + '：' + row.message
            )
            issues.push(...(automatic?.errors || []))
            const deferredCount = (checkpoint.deferredGenerations || []).length
            const deferredNote = deferredCount
              ? '（另有 ' + deferredCount + ' 项下游关联节点将在前置素材生成完成后按本对话的权限处理）'
              : ''
            const submitted=automatic?.started ? '已按本对话的权限自动提交 '+automatic.started+' 项生成。' : ''
            if(!waiting.length)return finish(submitted || '本轮生成尚未提交。',submitted ? 'awaiting_generation' : 'needs_attention',issues)
            return finish(
              submitted+'已准备 ' + waiting.length + ' 项收费操作，可在对话中确认。' + deferredNote,
              'awaiting_approval',
              issues
            )
          }
          if (call.name === 'studio_generate' && !result.isError && !canPrepareNext) {
            const checkpoint = studio.repository.getRun(runId)?.checkpoint || {}
            const deferredCount = (checkpoint.deferredGenerations || []).length
            if (deferredCount) {
              const issues = (checkpoint.generationIssues || []).map(
                (row) => row.nodeId + '：' + row.message
              )
              return finish(
                '前置引用节点正在生成，完成后将自动准备 ' + deferredCount + ' 项下游节点的收费确认。',
                'awaiting_generation',
                issues
              )
            }
          }
          if (studio.repository.getRun(runId)?.status === 'needs_attention')
            return finish(value?.message || '本次工具修复需要处理。', 'needs_attention', [
              value?.message || '当前操作需要用户处理。'
            ])
        }
        const boundary=executionBoundary(state)
        if(boundary === 'checkpoint') {
          const current=studio.repository.getRun(runId),phase=state.executionProgress
          studio.repository.updateRun(runId,{checkpoint:{...current.checkpoint,executionSegments:{...current.checkpoint?.executionSegments,[lane]:{segment:phase.segment,round:state.round,lastProgressRound:phase.lastRound}}}})
          state.messages.push(user('阶段检查点已保存。继续本次用户需求中尚未完成的步骤，沿用已有节点、作品、生成任务编号和最新版本，不重建、不重放成功操作。同类型节点尽量批量读取和修改，已读取的工具参数无需反复查询。'+(input.assemblyOnly?'镜头已完成，用 studio_timeline.deliver 交付真实 MP4；不生成新素材、不创建收费卡。':'节点准备就绪后，调用 studio_generate 一次传入所有已规划的 shots，准备批量收费确认。')))
          save(runId,lane,state)
          queue?.recordProgress(projectId,runId,{type:'checkpoint',callId:`segment-${lane}-${phase.segment}`,status:'done',label:'阶段进度已保存，正在继续剩余创作…'})
          await delay(0,undefined,{signal})
        }
        if(!role && state.delivery && !state.visualReviewAttempted && ['poster','presentation','web','image','video'].includes(state.output) && studio.visualEvidence){
          state.visualReviewAttempted=true;save(runId,lane,state)
          const info=await ctx.get('llm').resolveModelInfo?.(route.provider,route.model)
          if(info?.inputModalities?.includes('image')){
            try {
              const references=[...(input.creativeContinuation ? input.resourceReferences || [] : []),...state.receipts].filter(ref=>ref.resourceId && ref.versionId)
              const review=await studio.director?.automaticEvidence(projectId,references,binding,signal)
              const evidence=review?.visualEvidence || await studio.visualEvidence(projectId,references,signal)
              if(review?.evidenceId)state.visualReviewEvidenceId=review.evidenceId
              if(evidence?.content?.length)state.messages.push({role:'user',content:[block('以下是本轮实际作品画面，检查需求覆盖、布局、人物与材质，必要时局部修复；保持原对象和人工输入。视频采样帧不能证明完整动作、节奏或同步通过。'+(review?.evidenceId?'证据编号 '+review.evidenceId+'，用 studio_review record 保存问题和未覆盖范围。':'')+'观察范围：'+JSON.stringify(evidence.coverage)),...evidence.content]})
            }catch(error){signal.throwIfAborted();state.messages.push(user('本地截图复核未完成：'+error.message+'。只说明实际验证范围，不声称视觉检查通过。'))}
            save(runId,lane,state)
          }
        }
        let answer
        for (;;) {
          signal.throwIfAborted()
          let call
          try {
            call = await ctx
              .get('llm')
              .prepareCall({ provider: route.provider, model: route.model, maxTokens: await outputLimit(ctx,route) }, signal)
            const assembled = new BlockAssembler()
            queue?.recordProgress(projectId,runId,{type:'thinking',callId:'thinking-'+lane+'-'+state.round,status:'running',label:'正在思考下一步…'})
            let live = '',
              lastSent = 0,
              ended = false
            const context = requestContext.request(system, { ...call.context, maxTokens: call.config.maxTokens })
            state.invocations ||= []
            const metric={provider:route.provider,model:route.model,usage:null}
            state.invocations.push(metric);save(runId,lane,state)
            try {for await (const chunk of call.stream({
              ...call.config,
              system,
              messages: context.messages,
              tools: context.tools,
              sessionId: key,
              signal
            })) {
              signal.throwIfAborted()
              assembled.push(chunk)
              if (chunk.type === 'finish') ended = true
              if (chunk.type === 'text-delta') {
                live += chunk.text
                if (Date.now() - lastSent >= 70) {
                  report([...(state.prose || []),live].join('\n\n'))
                  lastSent = Date.now()
                }
              }
            }
            } finally {queue?.recordProgress(projectId,runId,{type:'thinking',callId:'thinking-'+lane+'-'+state.round,status:'done',endedAt:new Date().toISOString(),label:'思考已完成'});metric.usage=assembled.usage || null;save(runId,lane,state)}
            signal.throwIfAborted()
            const reason = assembled.finish
            if (!ended) throw studioError('TRANSPORT', '模型连接提前结束，已保留此前的工具回执。', 502)
            if (['aborted', 'error'].includes(reason.kind)) {
              const failure = reason.failure
              throw Object.assign(
                studioError(
                  failure?.code || 'MODEL_INCOMPLETE',
                  failure?.message || '模型本轮输出未完整结束。',
                  failure?.status || 502
                ),
                {
                  providerRetryAfterMs: failure?.providerRetryAfterMs,
                  requestId: failure?.requestId
                }
              )
            }
            if (reason.kind === 'max-tokens')
              if(!['web','poster','presentation'].includes(state.output) || (state.truncations || 0)>=3)throw studioError('MODEL_INCOMPLETE','模型输出达到长度上限，已保留内容。',502)
              else state.truncations=(state.truncations || 0)+1
            answer = assembled.message(route)
            delete state.modelRetries
            delete state.modelFailure
            save(runId, lane, state)
            break
          } catch (error) {
            signal.throwIfAborted()
            const failure = classifyStudioError(error, '创作模型 ' + route.model)
            const attempt = state.modelRetries || 0
            const policy = call?.retryPolicy
            const limit = Math.min(2, policy?.mode === 'normal' ? (policy.maxRetries ?? 2) : 2)
            const retryable =
              failure.transient &&
              (policy?.mode !== 'normal' ||
                !policy.retryableCodes ||
                policy.retryableCodes.includes(failure.code))
            if (!retryable || attempt >= limit || failure.retryAfterMs > 60000 || role === 'critic') {
              const message =
                failure.code === 'TIMEOUT' || failure.code === 'MODEL_STREAM_ENDED'
                  ? '创作模型 ' + route.model + ' 响应超时，已保留已完成的步骤。'
                  : failure.transient
                    ? '创作模型 ' + route.model + ' 暂时连接失败，已保留已完成的步骤。'
                    : failure.message
              throw Object.assign(studioError(failure.code, message, error.status || 502), {
                providerRetryAfterMs: failure.retryAfterMs,
                cause: error
              })
            }
            const waiting = Math.max(
              failure.retryAfterMs,
              Math.min(policy?.maxDelayMs ?? 10000, (policy?.initialDelayMs ?? 500) * 2 ** attempt)
            )
            state.modelRetries = attempt + 1
            state.modelFailure = failure
            save(runId, lane, state)
            queue?.recordProgress(projectId, runId, {
              type: 'model_retry',
              label: '创作模型连接中断，正在重试（' + (attempt + 1) + '/2）'
            })
            studio.repository.updateRun(runId, {
              status: 'repairing',
              checkpoint: {
                ...studio.repository.getRun(runId).checkpoint,
                modelRetry: { round: state.round, attempt: attempt + 1, code: failure.code }
              }
            })
            await delay(waiting, undefined, { signal })
            signal.throwIfAborted()
            studio.repository.updateRun(runId, { status: 'running' })
          }
        }
        const text = answer.content
          .filter((part) => part.type === 'text')
          .map((part) => part.text)
          .join('\n')
          .trim()
        if(text){state.prose ||= [];if(state.prose.at(-1)!==text)state.prose.push(text);report(state.prose.join('\n\n'))}
        state.messages.push(answer)
        state.round++
        state.pending = answer.content.filter((part) => part.type === 'tool-call')
        state.next = 0
        if (!state.pending.length && state.truncations && state.truncations!==state.lastTruncation) {
          state.lastTruncation=state.truncations
          state.messages.push(user('上轮达到输出长度限制，未闭合的工具调用未执行。读取已有作品后分块保存：网页用 create/update/append，PPT 每次最多三页并用 append_pages 续加；保留已存在对象 ID，不重复创建。继续完成交付。'))
          save(runId,lane,state);continue
        }
        if (!state.pending.length) {
          const plan=input.assemblyOnly&&studio.director?.forRun(projectId,runId)
          if(plan&&studio.director.state(plan.id).phase!=='delivered'){
            const message=state.lastError?.message || '实际成片与制作方案的交付检查尚未完成。'
            if(state.planCompletionReminded)return finish('成片交付尚未完成。'+message,'needs_attention',[message])
            state.planCompletionReminded=true
            state.messages.push(user('交付状态核对：原制作方案尚未到 delivered，不能仅用文字宣告完成。根据真实回执修复剩余步骤：'+message+'。保留已完成视频，核对实际成片和可编辑工程，再用 studio_plan advance 到 delivered；artifacts 只传 [{resourceId,versionId}]。新增生成与收费仍不允许。'))
            save(runId,lane,state);continue
          }
          if (state.output && !state.delivery && !role && !state.reminded) {
            state.reminded = true
            state.messages.push(
              user(
                input.assemblyOnly?'交付检查：只有镜头素材尚未交付成片。读取 completedGenerations 中的视频和音频，调用 studio_timeline.deliver 导出实际 MP4 与可编辑时间线。编辑器工具失败时切换本地合成，不重做镜头、不创建收费确认；如有真实素材缺失，说明具体编号。':'交付检查：当前回执没有目标作品或生成确认。用对应作品工具制作网页、海报或 PPT。若用户要求媒体，请读取画布及 revision，创建或复用已规划的生成节点并调用 studio_generate 准备收费确认。若用户仅要规划、任务已完成或确有阻塞，核实实际状态并说明具体依据。'
              )
            )
          } else {
            if (!text) throw studioError('EMPTY_REPLY', '模型未返回正文或可执行操作。', 502)
            if (state.output && !state.delivery && state.reminded) {
              const message =
                state.lastError?.message || '没有收到目标作品或生成任务的回执，请检查项目生成节点和模型配置。'
              return finish('创作尚未完成。' + message, 'needs_attention', [message])
            }
            return finish(text)
          }
        }
        save(runId, lane, state)
      }
    } finally {
      release()
    }
  }

  async function saveAnswer(input, id, result) {
    await store.mutate(
      '保存创作对话',
      (state) => {
        const prior = findTurnAnswer(state.chat, input.projectId, id, input.threadId)
        if (prior) return
        const binding = {
          at: new Date().toISOString(),
          itemId: input.projectId,
          threadId: input.threadId || 'main',
          turnId: id
        }
        state.chat.push(
          {
            ...binding,
            id: randomUUID(),
            role: 'user',
            text: input.displayMessage || input.message,
            ...((input.approvalId || input.internal) && {internal:true,...(input.approvalId && {approvalId:input.approvalId})}),
            resourceReferences: input.resourceReferences || [],
            ...(input.regenerateOf && { regenerateOf: input.regenerateOf })
          },
          {
            ...binding,
            id: randomUUID(),
            role: 'assistant',
            text: result.reply,
            engine: result.engine,
            receipts: result.receipts || [],
            errors: result.errors || []
          }
        )
        state.chat = trimConversation(state.chat, state.chat.at(-1))
      },
      { undoable: false }
    )
  }
  const executeTurn = async (input) => {
    const { projectId, threadId, signal, history, ...fields } = input
    if((input.generationContinuation || input.creativeContinuation || input.generationRecovery) && studio.canAutoContinue && !studio.canAutoContinue(input)) {
      const old=studio.repository.getRun(input.turnId)
      if(old?.projectId===projectId && (old.input.generationContinuation || old.input.creativeContinuation || old.input.generationRecovery) && !['completed','cancelled'].includes(old.status)) {
        if(old.status==='needs_attention')studio.repository.updateRun(old.id,{status:'cancelled'})
        else studio.runtime.cancel(projectId,old.id)
      }
      if(input.turnId)studio.repository.settleQueuedTurn(projectId,input.turnId)
      throw studioError('CONTINUATION_SUPERSEDED','原自动续跑已失效或用户发送了新消息，保留已有素材。',409)
    }
    if (!projectId) throw studioError('PROJECT_REQUIRED', '请打开创作项目。', 400)
    const id = input.turnId || randomUUID()
    const stored = await store.read()
    const previous = (history || stored.chat.filter((row) => inConversation(row, projectId, threadId))).filter(row=>!row.internal)
    const skill = input.creativeSkill
    const eligible =
      skill?.kind === 'style'
        ? stored.styles?.some((row) => row.id === skill.name && isCreativeStyleSkill(row))
        : isProjectCreativeSkill(skill)
    const system = STUDIO_AGENT_GUIDE + (eligible && skill?.body && !(library && directorSkillId(skill.name)) ? '\n本轮选用的创作技能：\n' + skill.body : '')
    const result = await studio.runtime.run(
      projectId,
      { ...fields, projectId, threadId, turnId: id, signal },
      (scope) => execute({ ...scope, projectId }, { ...input, ...scope.input }, { system, history: previous })
    )
    await saveAnswer(input, id, result)
    if (input.parentRunId) {
      const parent = studio.repository.getRun(input.parentRunId),
        child = studio.repository.getRun(id)
      if (parent?.projectId === projectId && parent.status !== 'cancelled') {
        if(input.approvalId && studio.settleRun) {
          studio.repository.updateRun(parent.id,{checkpoint:{...parent.checkpoint,followupRunId:id}})
          await studio.settleRun(projectId,parent.id,{followupRunId:id})
        } else studio.repository.updateRun(parent.id, {
          status: child.status,
          checkpoint: { ...parent.checkpoint, followupRunId: id }
        })
      }
    }
    if(!input.parentRunId && result.status==='awaiting_generation' && studio.settleRun)await studio.settleRun(projectId,id)
    return result
  }
  const delegate = (input) => {
    if (!queue || !input.projectId || (input.turnId && queue.findJob(input.projectId, input.turnId, true)))
      return executeTurn(input)
    const turnId = input.turnId || randomUUID()
    const body = { ...input, signal: undefined, history: undefined, turnId, kind: 'studio-continuation' }
    return queue.submit(input.projectId, body, (signal) => executeTurn({ ...input, turnId, signal }))
  }
  delegate.saveAnswer = saveAnswer
  delegate.readLinkedTurns = async (projectId, threadId, ids) => {
    const found = []
    for (const turnId of ids) {
      const run = studio.repository.getRun(turnId)
      if (run?.projectId !== projectId || run.threadId !== (threadId || 'main')) continue
      const local = load(turnId, 'main')?.result
      if (local) {
        found.push({ turnId, reply: local })
        continue
      }
      if (!run.sessionId) continue
      const snapshot = await store.read(),
        owner = snapshot.harnessSessionOwners?.[run.sessionId]
      if (owner?.key !== 'project/' + chatKey(projectId, threadId)) continue
      const legacy = await ctx.get('sessionQuery')?.readSession(run.sessionId)
      if (!legacy) continue
      for (const id of ids) {
        if (!legacy.events.some((event) => event.type === 'user/message' && event.data.source?.rpcId === id))
          continue
        try {
          found.push({ turnId: id, reply: nativeReply(legacy.events, id, run.sessionId) })
        } catch {
          /* Interrupted legacy turn has no final response. */
        }
      }
    }
    return found
  }
  return delegate
}
