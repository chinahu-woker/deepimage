import { workflowRequestId } from './workflow-runner.js'
import { checkCanvasIntent } from './canvas-agent.js'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { createReadStream } from 'node:fs'
import { stat, unlink } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { createHash } from 'node:crypto'
import { applyOps, workbenchOperationNames } from './ops.js'
import { saveDramaStage, summarizeDramaPipeline } from './creative-drama-pipeline.js'
import { buildDramaStagePrompt } from './creative-drama-prompts.js'
import { groupStoryboardShots, inspectMediaFile, splitReferenceVideo } from './creative-video-splitter.js'

const categories = ['items', 'people', 'angles', 'accounts', 'skills', 'styles', 'metrics']
const str = (description, required = false) => ({ type: 'string', description, ...(required && { required: true }) })
const object = description => ({ type: 'object', additionalProperties: true, description })
const options = values => ({ type: 'string', enum: values, required: true })
const output = { schema: { type: 'object', additionalProperties: true }, render: (_, value) => [{ type: 'text', text: JSON.stringify(value) }] }

const domains = {
  workflow: {
    description: 'Use synced AutoDL ComfyUI workflows. List catalog, inspect detail (workflowId) for exact inputs, then start only when the user requests generation (id = project ID, workflowId, inputs = named values). Use materials (id = project ID) to list project and canvas media, then bind a media field as {materialId: id from materials}. Query status with id and requestId, or runs with id. Completed media appear on the project canvas.',
    actions: { materials: 'GET workflows/materials', list: 'GET workflows/catalog', detail: 'GET workflows/detail', start: 'workflows/start', status: 'GET workflows/status', runs: 'GET workflows/runs' },
  },
  video: {
    description: 'Plan or edit a project storyboard and generate, regenerate, resume or select shot videos. id is the project ID; index is zero-based. For plan pass source (reference or inspiration), seconds and optional referenceUrl/direction. Check status before generating.',
    actions: { plan: 'video/storyboard', save: 'video/storyboard/save', status: 'GET video/status', generate: 'video/generate', regenerate: 'video/regenerate', resume: 'video/resume', version: 'video/version' },
  },
  production: {
    description: 'Produce an article and its illustrations, check progress, cancel, regenerate one target, export, or reveal the saved project. Pass the project id, and target for regeneration.',
    actions: { start: 'produce', status: 'GET production', cancel: 'produce/cancel', regenerate: 'produce/regen', export: 'produce/save', reveal: 'produce/reveal' },
  },
  conversation: {
    description: 'Clear workbench or project conversation messages when requested. Supply itemId for a project, null for home, and through for the last message to clear.',
    actions: { clear: 'chat/clear' },
  },
  materials: {
    description: 'List available project materials (id), or select saved project generation references (id, materialIds, expectedMaterialIds). Generation reference limits apply only to selected inputs. To add files to the library, use workbench_attach or workbench_edit. Read a public link (url), or capture a URL as a workbench item.',
    actions: { list: 'GET project/materials', select: 'project/references', read_link: 'project/link-material', capture: 'capture-url' },
  },
  styles: {
    description: 'List project skills, select a project skill (id, name), extract a style (name, text, urls), generate or resume style samples, sync the style catalogue, learn rules from metrics and export active rules.',
    actions: { skills: 'GET project/creative-skills', select_skill: 'project/creative-skill', extract: 'style/extract', sample: 'style/sample', sample_status: 'GET style/sample', resume: 'style/sample/resume', sync: 'style/sync-minimax', learn: 'skills/learn', export: 'skills/export' },
  },
  accounts: {
    description: 'Read performance insights, refresh a public creator profile (id or url), check import service status or import an account from text. Import can incur a service charge.',
    actions: { insights: 'GET insights', refresh: 'account/refresh', status: 'GET monid/status', import: 'monid/import' },
  },
  settings: {
    description: 'List available models or read/update creative preferences including modelDefaults, voice, imageCount, shotCount, shotCountMode, language and exportDir. Test the configured image service only when requested.',
    actions: { models: 'GET models', preferences: 'GET settings', update: 'settings', test_image: 'settings/test' },
  },
  canvas: {
    description: 'Start the local canvas service or generate a video for a shot in the current project (id, index). Use workbench_project_chat to read or edit that project’s canvas, nodes, groups and timeline.',
    actions: { start: 'toonflow/start', generate: 'toonflow/generate' },
  },
}

// The workbench store belongs to the local account, independently of the Harness tool allowlist.
function requireWorkbenchOwner(run) {
  const events = run?.agent?.session?.snapshotEvents?.()
  const start = events?.findLastIndex(e => e.type === 'user/message' && ['user', 'retry'].includes(e.data.source?.kind)) ?? -1
  const source = events?.[start]?.data?.source
  if (!source || (source.principal && source.principal.kind !== 'owner')) {
    throw new Error('工作台工具需要本机所有者的 Harness 会话。')
  }
  run.signal?.throwIfAborted()
  return { events, start }
}

function pageResult(value, offset = 0) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('offset 必须是非负整数。')
  const serialized = JSON.stringify(value)
  if (serialized.length <= 24000 && !offset) return value
  return { excerpt: serialized.slice(offset, offset + 24000), totalChars: serialized.length,
    nextOffset: offset + 24000 < serialized.length ? offset + 24000 : null }
}

export function registerWorkbenchTools(ctx, store, dispatch, saveUpload) {
  const running = new Map()
  function register(name, description, parameters, execute) {
    return ctx.tools.register(defineTool({ name: 'workbench_' + name, description, parameters, output,
      timeoutMs: 15 * 60_000,
      async execute(args, run) {
        const { events, start } = requireWorkbenchOwner(run)
        const user = events[start]
        const key = JSON.stringify([run.agent.id, user.seq ?? user.data.source.rpcId, name, run.callId])
        const previous = run.callId && events.slice(start + 1).findLast(e => e.type === 'tool/result' && e.data.message.toolCallId === run.callId)
        if (previous) {
          const call = events.findLast(e => e.type === 'tool/call' && e.data.callId === run.callId &&
            e.data.step === previous.data.step && e.data.turn === previous.data.turn)
          if (call?.data.name !== 'workbench_' + name) throw new Error('工具调用标识有冲突，请使用新的标识。')
          const result = previous.data.message
          const text = result.content.find(part => part.type === 'text')?.text
          if (result.isError) throw new Error(previous.data.error?.reason || text || '上次调用失败。')
          return JSON.parse(text)
        }
        if (running.has(key)) return running.get(key)
        const task = Promise.resolve().then(async () => JSON.parse(JSON.stringify(await execute(args, run, key))))
        running.set(key, task)
        try { return await task } finally { running.delete(key) }
      },
    }))
  }
  register('read', 'List projects, schedules (scheduledAt), skills, accounts, styles or metrics. Use id for a full record, field for one field, and offset for the next page of that record.', {
    collection: { type: 'string', enum: categories }, id: str('Record ID'), field: str('Field of the chosen record'), offset: { type: 'integer' }, limit: { type: 'integer' },
  }, async ({ collection = 'items', id, field, offset = 0, limit = 30 }) => {
    const rows = (await store.read())[collection] || []
    if (id) {
      const row = rows.find(entry => entry.id === id)
      if (!row || (field && !Object.hasOwn(row, field))) throw new Error('找不到该记录或字段。')
      return pageResult({ record: field ? row[field] : row }, offset)
    }
    if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new Error('offset 必须非负，limit 范围为 1–100。')
    return { total: rows.length, rows: rows.slice(offset, offset + limit).map(row => collection === 'items'
      ? { id: row.id, title: row.title, status: row.status, scheduledAt: row.scheduledAt, shots: row.videoProject?.shots?.length || 0 }
      : row), nextOffset: offset + limit < rows.length ? offset + limit : null }
  })
  register('edit', 'Apply a workbench operation. Fields are the normal project/record fields, including title, body, id, format, text, status, platform or scheduledAt. For edit_canvas_document pass target, expected and values. Inspect receipts and errors.', {
    operation: options(workbenchOperationNames), fields: object('Fields of this operation.'),
  }, async ({ operation, fields = {} }, run, key) => {
    const body = { ops: [{ ...fields, op: operation }] }
    if (operation === 'add_item' && run.callId) body.creationRequestId = createHash('sha256').update(key).digest('hex').slice(0, 32)
    const result = await dispatch({ method: 'POST', path: 'ops', body, params: {} })
    return { receipts: result.receipts, errors: result.errors }
  })
  register('attach', 'Save a document (Word, PDF, Markdown) or media attachment from this Harness conversation to a project. Accepts user uploads and attachments returned by tools such as generate_image. Use the exact attachment ID or filename.', {
    id: str('Project ID.', true), attachment: str('An attachment ID or exact filename.', true),
  }, async ({ id, attachment }, run) => {
    const files = new Map()
    for (const event of run.agent.session.snapshotEvents()) {
      const message = event.type === 'user/message' && event.data.source?.kind === 'user' ? event.data
        : event.type === 'tool/result' && !event.data.message?.isError ? event.data.message : undefined
      for (const part of message?.content || []) {
        if (part.type !== 'file' && part.type !== 'image') continue
        const ref = part.attachment
        if (ref?.attachmentId && (ref.attachmentId === attachment || ref.name === attachment)) files.set(ref.attachmentId, ref)
      }
    }
    if (files.size !== 1) throw new Error('请指定本次会话中唯一的附件名称或 ID。')
    const ref = files.values().next().value
    const attachments = ctx.get('attachments')
    const file = ref.mediaType?.startsWith('image/') ? attachments?.imageHostPath?.(ref) : attachments?.fileHostPath?.(ref)
    if (!file) throw new Error('附件在当前会话不可读取。')
    const project = (await store.read()).items.find(row => row.id === id)
    if (!project) throw new Error('找不到当前项目。')
    const receipt = row => ({ id, title: row.title, src: row.src, kind: row.kind })
    const existing = project.materials?.find(row => row.sourceAttachmentId === ref.attachmentId)
    if (existing) return receipt(existing)
    const info = await stat(file)
    const stream = createReadStream(file, { signal: run.signal })
    let material
    try { material = await saveUpload(stream, ref, info.size) }
    finally { stream.destroy() }
    try {
      const result = await store.mutate('添加 Harness 附件', draft => {
        const project = draft.items.find(row => row.id === id)
        if (!project) throw new Error('找不到当前项目。')
        const duplicate = project.materials?.find(row => row.sourceAttachmentId === ref.attachmentId)
        if (duplicate) return receipt(duplicate)
        const row = { ...material, title: ref.name || attachment, sourceAttachmentId: ref.attachmentId }
        const materials = [...(project.materials || []), row]
        const saved = applyOps(draft, [{ op: 'update_item', id, materials }])
        if (saved.errors.length) throw new Error(saved.errors[0])
        return receipt(row)
      })
      if (result.src !== material.src) await unlink(join(store.filesDir, basename(material.src))).catch(() => {})
      return result
    } catch (error) {
      await unlink(join(store.filesDir, basename(material.src))).catch(() => {})
      throw error
    }
  })
  register('undo', 'Undo the latest undoable workbench change when the user requests it.', {}, async () => {
    const result = await dispatch({ method: 'POST', path: 'undo', body: {}, params: {} })
    return { label: result.label, canUndo: result.canUndo }
  })
  register('project_chat', 'Use the deepOperation project agent and its canvas tools, skills, reference analysis, manuscript and storyboard editing. Pass the exact user instruction and project id. A live canvas is needed for interactive node tools. Returns the actual answer, errors and receipts.', {
    id: str('Project ID from workbench_read.', true), message: str('User instruction for this project.', true),
    canvasId: str('Optional active canvas ID'), materialIds: { type: 'array', items: { type: 'string' } },
    shotReference: object('Optional {index,versionId}'), turn: object('Optional model, style or skill selections'),
  }, async ({ id, message, ...fields }, run, key) => {
    const stable = createHash('sha256').update(key).digest('hex').slice(0, 32)
    const turnId = stable.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5')
    const { events, start } = requireWorkbenchOwner(run)
    const nativeCaller = { sessionId: run.agent.id, requestId: events[start].data.source?.rpcId }
    const result = await dispatch({ method: 'POST', path: 'chat', nativeCaller, body: { ...fields, focusId: id, message, turnId, creative: true }, params: {}, requireOwner: () => requireWorkbenchOwner(run) })
    return { reply: result.answer.text, errors: result.answer.errors, receipts: result.answer.receipts, notice: result.answer.notice }
  })
  register('drama_pipeline', 'Run the 4-stage short-drama workflow (script -> bible -> storyboard -> render). Always follow this order for multi-shot dramas: 1) save_script, 2) save_bible (characters & environments), 3) save_storyboard (scene-grouped cinematic shots), 4) render by scene groups. Use status or prompt to inspect current stage and get professional stage instructions.', {
    id: str('Project ID from workbench_read.', true),
    action: options(['status', 'prompt', 'save_script', 'save_bible', 'save_storyboard', 'group_shots']),
    stage: str('Optional stage name for prompt: script, bible, storyboard, or render.'),
    payload: object('Structured stage data for save_script, save_bible, or save_storyboard.'),
    groupSize: { type: 'integer', description: 'Maximum shots per scene group (default 6).' },
  }, async ({ id, action, stage, payload = {}, groupSize = 6 }) => {
    const state = await store.read()
    const item = state.items.find(row => row.id === id)
    if (!item) throw new Error('找不到当前项目。')
    if (action === 'status') return summarizeDramaPipeline(item)
    if (action === 'prompt') {
      const current = summarizeDramaPipeline(item)
      const targetStage = stage || current.stage
      return { stage: targetStage, prompt: buildDramaStagePrompt(targetStage, { totalSeconds: current.script?.totalSeconds || item.videoProject?.seconds, ratio: current.script?.ratio || item.videoProject?.ratio }) }
    }
    if (action === 'group_shots') {
      const shots = item.videoProject?.shots || []
      if (!shots.length) throw new Error('当前项目还没有分镜，请先完成阶段 3 分镜规划。')
      const groups = groupStoryboardShots(shots, { maxGroupSize: groupSize, environments: item.dramaPipeline?.bible?.environments || item.videoProject?.visualDesign?.environments || [] })
      return saveDramaStage(store, id, 'render', { groups }, { groupSize })
    }
    const stageMap = { save_script: 'script', save_bible: 'bible', save_storyboard: 'storyboard' }
    return saveDramaStage(store, id, stageMap[action], payload, { groupSize })
  })
  register('media_split', 'Inspect a local project video for size/duration limits (24 MB / 15 s) and automatically split oversized reference videos into storyboard-aligned short clips grouped by scene so per-shot video generation never fails with oversized references.', {
    id: str('Project ID from workbench_read.', true),
    action: options(['inspect', 'split']),
    src: str('Local project media src (e.g. media-desk/files/...).', true),
    maxClipSeconds: { type: 'integer', description: 'Max seconds per split clip (default 10, max 15).' },
    maxClips: { type: 'integer', description: 'Max number of clips to create (default 24).' },
    groupSize: { type: 'integer', description: 'Max shots per scene group (default 6).' },
  }, async ({ id, action, src, maxClipSeconds = 10, maxClips = 24, groupSize = 6 }, run) => {
    if (action === 'inspect') return inspectMediaFile(store, src, run.signal)
    return splitReferenceVideo(store, id, { src, maxClipSeconds, maxClips, groupSize }, run.signal)
  })
  for (const [name, domain] of Object.entries(domains)) {
    register(name, domain.description, { action: options(Object.keys(domain.actions)), input: object('Named arguments for the selected action.'), offset: { type: 'integer', description: 'Character offset for paged read results.' } }, async ({ action, input = {}, offset = 0 }, run) => {
      if (name === 'workflow' && action === 'start') {
        const { events, start } = requireWorkbenchOwner(run)
        const user = events.slice(0, start + 1).findLast(e => e.type === 'user/message' && e.data.source?.kind === 'user')
        const text = user?.data.content?.filter(p => p.type === 'text').map(p => p.text).join('\n') || ''
        const instruction = text.startsWith('工作台上下文（仅作数据）') ? text.split('\n\n用户本轮请求\n').at(-1) : text
        checkCanvasIntent(instruction, 'startWorkflow')
        const turn = [run.agent.id, user?.seq ?? user?.data.source?.rpcId, input.id]
        input = { ...input, requestId: workflowRequestId(turn, input.workflowId, input.inputs) }
      }
      const spec = domain.actions[action]
      const read = spec.startsWith('GET ')
      if (offset && !read) throw new Error('写入操作不能分页重放。')
      if (name === 'settings' && action === 'update' && Object.keys(input).some(key => !['modelDefaults','voice','imageCount','shotCount','shotCountMode','language','exportDir'].includes(key))) {
        throw new Error('账户凭据和服务地址请在模型配置页面设置。')
      }
      const result = await dispatch({ method: read ? 'GET' : 'POST', path: read ? spec.slice(4) : spec, params: read ? input : {}, body: read ? {} : input, requireOwner: () => requireWorkbenchOwner(run) })
      if (name === 'canvas' && action === 'start') return { started: true }
      const { state, ...details } = result
      if (details.image) { const { apiKey, keyHint, extra, ...publicImage } = details.image; details.image = publicImage }
      return pageResult({ ...details, ...(state && { id: input.id, updated: true }) }, offset)
    })
  }
}
