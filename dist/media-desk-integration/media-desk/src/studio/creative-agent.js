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
import { isCreativeStyleSkill, isProjectCreativeSkill } from './skill-labels.js'
import { classifyStudioError } from './diagnostics.js'
import { studioError } from './repository.js'
import { isReadOnlyCanvasTool } from './canvas-tool-policy.js'
import { createStudioRequestContext } from './request-context.js'

const block = (text) => ({ type: 'text', text })
const user = (text) => ({ role: 'user', content: [block(text)] })
const maxRounds = 32

function toolContext(value) {
  const json = JSON.stringify(value ?? null)
  if (json.length <= 24000) return json
  return JSON.stringify({
    truncated: true,
    revision: value?.revision || value?.graph?.revision,
    preview: json.slice(0, 23000)
  })
}

function requestedOutput(message, history, projectBrief) {
  const followup = /^(?:可以|好的|确认|请)?(?:继续(?:生成)?|开始生成|执行)[。！!\s]*$/i
  let brief = message.trim()
  if (followup.test(brief)) {
    const original = history.findLast((row) => row.role === 'user' && !followup.test(row.text?.trim()))
    brief =
      original && !/^(?:hi|hello|你好|您好)[！!.。\s]*$/i.test(original.text.trim())
        ? original.text
        : projectBrief || brief
  }
  if (
    /先别生成|不要生成|(?:仅(?:需|要)|只(?:需要|要|做|写|输出)).{0,8}(?:方案|脚本|分镜|提示词)|为什么|怎么(?:做|才能)|进度如何|进度怎么样/.test(
      brief
    )
  )
    return
  if (/(?:视频|短片|广告)(?:脚本|方案|分镜)(?:[。.!！\s]*$)/.test(brief)) return
  if (
    !/(?:生成|制作|创作|做|输出|交付|create|make|generate)|(?:片头|短片|视频|Opening Title|卡司PV).{0,90}(?:秒|fps)/is.test(
      brief
    )
  )
    return
  if (
    /网页|交互页面|web\s*page|HTML|(?:移动端|UI|交互).{0,10}动画/i.test(brief) &&
    !/导出.{0,4}视频/.test(brief)
  )
    return 'web'
  if (/PPT|幻灯片|演示文稿|presentation|slide deck/i.test(brief)) return 'presentation'
  // “视频封面图片”要的是图片，而不是视频。
  brief = brief.replace(/(?:视频|短片|成片)(?:的)?(?:封面|缩略图|头图)/g, '封面图片')
  if (/海报|poster/i.test(brief) && !/视频|成片|短片|\bvideo\b/i.test(brief)) return 'poster'
  if (/视频|成片|短片|动画|片头|卡司PV|\b(?:video|PV|animation|opening title)\b/i.test(brief)) return 'video'
  if (/音频|配音|旁白|配乐|音乐|\baudio\b/i.test(brief)) return 'audio'
  if (/图片|生成.{0,4}图|\bimage\b/i.test(brief)) return 'image'
}

function readOnlyTool(name, args) {
  if (['studio_project', 'studio_request_document', 'studio_resource', 'studio_skill', 'studio_context'].includes(name))
    return true
  if (['list', 'read', 'status', 'describe', 'preview'].includes(args.action)) return true
  return name === 'studio_canvas' && args.action === 'native' && isReadOnlyCanvasTool(args.name, args.args)
}

function delivered(kind, name, args, value) {
  if (name === 'studio_motion' && kind === 'video' && args.action === 'render') return Boolean(value.job?.id)
  if (name === 'studio_timeline' && kind === 'video' && args.action === 'export')
    return Boolean(value.asset?.kind === 'video' && value.asset.filePath)
  if (name === 'studio_delegate' && ['media', 'codegen'].includes(args.role) && value.status === 'completed') {
    return value.artifacts?.some((ref) => ref.kind === kind && ref.resourceId && ref.versionId)
  }
  if (!['create', 'update', 'export'].includes(args.action)) return false
  if (name === 'studio_web' && kind === 'web')
    return Boolean((value.document?.id && value.document.html) || value.asset?.filePath)
  if (name === 'studio_document' && ['poster', 'presentation'].includes(kind)) {
    return value.document?.kind === kind && value.document.content?.pages?.some((page) => page.elements?.length)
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

function receiptRows(name, id, result) {
  const value = (name === 'studio_execute_approved' ? result.value?.result || result.value : result.value) || {}
  const rows = [{ kind: 'studio-tool', callId: id, text: name + ' · 已执行' }]
  for (const ref of Array.isArray(value.artifacts) ? value.artifacts : [])
    rows.push({
      ...ref,
      kind: 'workspace',
      target: 'resource',
      callId: id,
      text: '查看' + (ref.title || '产物')
    })
  for (const row of Array.isArray(value.receipts) ? value.receipts : []) {
    const nodeId = row.nodeId || row.nodeIds?.[0]
    if (nodeId && value.graph?.canvasId)
      rows.push({
        kind: 'workspace',
        target: 'canvas',
        nodeId,
        canvasId: value.graph.canvasId,
        callId: id,
        text: '查看画布修改'
      })
  }
  return rows
}

// Only model configuration/transport comes from the host. Messages, scopes,
// tool admission, durable round cursors and delivery decisions belong to Studio.
export function createStudioAgent(ctx, store, studio, queue) {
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
    const allowed = role ? new Set(creativeRoleToolNames(role)) : new Set(tools.keys())
    let state = load(runId, lane)
    if (state?.result) return state.result
    if (!state) {
      const snapshot = await store.read()
      const item = snapshot.items.find((row) => row.id === projectId)
      const title = item?.title
      const context = {
        projectId,
        title,
        canvasId: input.canvasId,
        selection: input.canvasSelection,
        references: input.references,
        resources: input.resourceReferences,
        models: input.mediaSelection,
        timeline: input.timeline
      }
      const previous = history
        .slice(-16)
        .map((row) =>
          row.role === 'assistant'
            ? createAssistantMessage({ source: route, content: [block(row.text?.slice(-4000) || '')] })
            : user(row.text?.slice(0, 4000) || '')
        )
      state = {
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
        output: !role && !input.approvalId && requestedOutput(input.message, history, item?.body || title)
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
    system += '\n工具按需加载：先查看 studio_context 的功能目录，需要详细参数时用 load_tools 加载对应分组；历史缩略后可用 read_history 读取原文。不得因历史缩略而重复提交已有生成任务。'
    const report = (text) => {
      if (!role) queue?.streamReply(projectId, runId, text)
    }
    const finish = (reply, status, errors = []) => {
      const targets = state.receipts.filter((row) => row.kind === 'workspace')
      const result = {
        reply,
        engine: route.model,
        receipts: state.receipts,
        errors,
        ...(targets.length && { targets }),
        conversationOnly: !state.output && !state.usedTools,
        ...(status && { status })
      }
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
          let result, args
          try {
            args = JSON.parse(call.arguments || '{}')
            if (!readOnlyTool(call.name, args)) state.usedTools = true
            if (call.name !== 'studio_context') queue?.recordProgress(projectId, runId, {
              type: 'tool',
              tool: call.name,
              label: '执行 ' + call.name
            })
            result = await invoke(call.name, args, id)
          } catch (error) {
            signal.throwIfAborted()
            result = { isError: true, error: classifyStudioError(error, call.name) }
          }
          const value = result.isError ? classifyStudioError(result.error, call.name) : result.value
          state.messages.push(
            createToolResultMessage({
              callId: call.id,
              isError: !!result.isError,
              content: [block(toolContext(value))]
            })
          )
          state.next++
          if (result.isError) state.lastError = value
          else {
            if (state.lastError?.target === call.name) delete state.lastError
            if (call.name !== 'studio_context') state.receipts.push(...receiptRows(call.name, id, result))
            if (state.output && delivered(state.output, call.name, args, value)) state.delivery = true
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
          if (pending.length) {
            const canPrepareNext =
              state.pending[state.next]?.name === 'studio_generate' && call.name === 'studio_generate'
            if (canPrepareNext) continue
            const issues = (studio.repository.getRun(runId).checkpoint?.generationIssues || []).map(
              (row) => row.nodeId + '：' + row.message
            )
            return finish(
              '已准备 ' + pending.length + ' 项收费确认。请逐项核对模型和费用，确认后提交对应任务。',
              'awaiting_approval',
              issues
            )
          }
          if (studio.repository.getRun(runId)?.status === 'needs_attention')
            return finish(value?.message || '本次工具修复需要处理。', 'needs_attention', [
              value?.message || '修复次数已达上限'
            ])
        }
        if (state.round >= maxRounds)
          return finish('已保留本轮产物和工具记录，创作尚未完成。', 'needs_attention', [
            '已达到本轮工具调用上限。'
          ])
        let answer
        for (;;) {
          signal.throwIfAborted()
          let call
          try {
            call = await ctx
              .get('llm')
              .prepareCall({ provider: route.provider, model: route.model, maxTokens: 8192 }, signal)
            const assembled = new BlockAssembler()
            let live = '',
              lastSent = 0,
              ended = false
            report('')
            const context = requestContext.request(system, { ...call.context, maxTokens: call.config.maxTokens })
            for await (const chunk of call.stream({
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
                  report(live)
                  lastSent = Date.now()
                }
              }
            }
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
              throw studioError('MODEL_INCOMPLETE', '模型本轮输出达到长度上限，已保留此前的工具回执。', 502)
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
        report(text)
        state.messages.push(answer)
        state.round++
        state.pending = answer.content.filter((part) => part.type === 'tool-call')
        state.next = 0
        if (!state.pending.length) {
          if (state.output && !state.delivery && !role && !state.reminded) {
            state.reminded = true
            state.messages.push(
              user(
                '交付检查：当前回执没有目标作品或生成确认。用对应作品工具制作网页、海报或 PPT。若用户要求媒体，请读取画布及 revision，创建或复用已规划的生成节点并调用 studio_generate 准备收费确认。若用户仅要规划、任务已完成或确有阻塞，核实实际状态并说明具体依据。'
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
            ...(input.approvalId && {internal:true,approvalId:input.approvalId}),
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
    if (!projectId) throw studioError('PROJECT_REQUIRED', '请打开创作项目。', 400)
    const id = input.turnId || randomUUID()
    const stored = await store.read()
    const previous = (history || stored.chat.filter((row) => inConversation(row, projectId, threadId))).filter(row=>!row.internal)
    const skill = input.creativeSkill
    const eligible =
      skill?.kind === 'style'
        ? stored.styles?.some((row) => row.id === skill.name && isCreativeStyleSkill(row))
        : isProjectCreativeSkill(skill)
    const system = STUDIO_AGENT_GUIDE + (eligible && skill?.body ? '\n本轮选用的创作技能：\n' + skill.body : '')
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
