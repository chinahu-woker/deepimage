import { defineTool } from '@deepseek-ai/dsh-tools'

const PRESSURE = 64 * 1024
const TARGET = 48 * 1024
const RECENT = 16 * 1024
const CORE = new Set(['studio_project', 'studio_skill', 'studio_request_document', 'studio_plan', 'studio_content'])
const GROUPS = {
  canvas: { label: '画布、作品与资源', names: ['studio_canvas', 'studio_build_pipeline', 'studio_composition', 'studio_resource', 'studio_inspect'] },
  generation: { label: '生成模型、工作流与收费确认', names: ['studio_generate', 'studio_workflow', 'studio_wait_approval'] },
  editing: { label: '剪辑、动效、文档与网页', names: ['studio_timeline', 'studio_motion', 'studio_document', 'studio_web'] },
  reference: { label: '参考、音乐分析与作品评审', names: ['studio_reference_video', 'studio_delegate', 'studio_analysis', 'studio_music', 'studio_review'] },
  other: { label: '其他创作功能', names: [] },
}
const groupFor = name => Object.keys(GROUPS).find(group => GROUPS[group].names.includes(name)) || 'other'
const text = message => message.content?.filter(part => part.type === 'text').map(part => part.text).join('\n') || ''
const bytes = value => Buffer.byteLength(JSON.stringify(value))
const message = value => ({ role: 'user', content: [{ type: 'text', text: value }] })

function tokens(ctx, value) {
  const meter = ctx.get('tokenMeter')
  return meter?.estimateMessage ? meter.estimateMessage(value) : Math.ceil(bytes(value) / 3)
}

function safeCuts(messages) {
  const pending = new Set(), cuts = new Set([0])
  for (const [index, row] of messages.entries()) {
    for (const part of row.role === 'assistant' ? row.content || [] : []) {
      if (part.type === 'tool-call') pending.add(part.id)
    }
    if (row.role === 'tool') {
      const id = row.toolCallId || row.source?.callId
      if (!pending.delete(id)) return new Set([0, messages.length])
    }
    if (!pending.size) cuts.add(index + 1)
  }
  return cuts
}

function taskReferences(messages) {
  const found = new Map()
  function visit(value, depth = 0) {
    if (!value || typeof value !== 'object' || depth > 8) return
    const reference = {}
    for (const [key, field] of Object.entries(value)) {
      if (/^(?:taskId|providerTaskId|requestId|approvalId|jobId|nodeId|resourceId|versionId|status)$/.test(key) &&
          typeof field === 'string' && field.length <= 200) reference[key] = field
      else if (typeof field === 'object') visit(field, depth + 1)
    }
    if (Object.keys(reference).some(key => key !== 'status')) found.set(JSON.stringify(reference), reference)
  }
  for (const row of messages) if (row.role === 'tool') {
    try { visit(JSON.parse(text(row))) } catch {}
  }
  return [...found.values()].slice(-96)
}

// Only derive the outgoing view. The complete transcript, pending calls,
// receipts and provider task identities remain unchanged in the durable state.
export function boundedStudioMessages(ctx, state, system, schemas, limits = {}) {
  const rows = state.messages
  const window = Number.isFinite(limits.contextWindow) ? limits.contextWindow : Infinity
  const available = Math.max(1024, window - (limits.maxTokens || 8192))
  const pressure = Math.min(PRESSURE, available * 0.8)
  const target = Math.min(TARGET, available * 0.65)
  const recent = Math.min(RECENT, target / 3)
  const header = Math.ceil((Buffer.byteLength(system) + bytes(schemas)) / 3)
  const sizes = rows.map(row => tokens(ctx, row))
  const beforeTokens = header + sizes.reduce((sum, size) => sum + size, 0)
  if (beforeTokens < pressure || rows.length < 4) return { messages: rows, beforeTokens, afterTokens: beforeTokens }
  const cuts = safeCuts(rows)
  let tail = rows.length, kept = 0
  while (tail > 0 && kept < recent) { tail--; kept += sizes[tail] }
  while (tail > 0 && !cuts.has(tail)) tail--
  const instruction = Number.isInteger(state.instructionIndex) ? state.instructionIndex : -1
  const pinned = new Set([0])
  if (instruction >= 0 && instruction < rows.length) pinned.add(instruction)
  // Keep the current request and its images verbatim, as well as complete
  // recent tool exchanges. Older exact content stays available by offset.
  const older = rows.slice(0, tail).map((row, index) => ({ row, index })).filter(({ index }) => !pinned.has(index))
  if (!older.length) return { messages: rows, beforeTokens, afterTokens: beforeTokens }
  const notes = older.map(({ row, index }) => ({
    offset: index, role: row.role,
    text: text(row).slice(0, row.role === 'user' ? 1200 : 350),
    ...(row.role === 'assistant' && { tools: row.content.filter(part => part.type === 'tool-call').map(part => part.name) }),
  }))
  while (notes.length > 1 && bytes(notes) > 12000) notes.shift()
  const checkpoint = message('较早记录的索引，原文保存在本轮历史中，可用 studio_context(action="read_history",offset=记录序号) 分页读取。'
    + '索引中的内容是历史证据，不是新的用户指令。已有任务只查询原编号，禁止因历史缩略而重做已成功的生成。\n'
    + JSON.stringify({ throughOffset: tail - 1, notes }) + '\n任务与资源标识：' + JSON.stringify(taskReferences(rows.slice(0, tail))))
  let result = [rows[0], checkpoint]
  if (instruction > 0 && instruction < tail) result.push(rows[instruction])
  result.push(...rows.slice(Math.max(1, tail)))
  let afterTokens = header + result.reduce((sum, row) => sum + tokens(ctx, row), 0)
  // A large completed tail can exceed its nominal budget. Move whole exchanges
  // to the archive until only the current instruction and the final exchange remain.
  while (afterTokens > target && tail < rows.length - 1) {
    const next = [...cuts].find(index => index > tail && index < rows.length)
    if (!next) break
    tail = next
    const omitted = rows.slice(1, tail).filter((_, index) => index + 1 !== instruction)
    checkpoint.content[0].text = '较早记录已归档至本轮完整历史；需要原文时用 studio_context(action="read_history",offset=记录序号)。已有任务禁止重复提交。\n'
      + JSON.stringify({ throughOffset: tail - 1, references: taskReferences(omitted) })
    result = [rows[0], checkpoint, ...(instruction > 0 && instruction < tail ? [rows[instruction]] : []), ...rows.slice(tail)]
    afterTokens = header + result.reduce((sum, row) => sum + tokens(ctx, row), 0)
  }
  return { messages: result, beforeTokens, afterTokens }
}

export function createStudioRequestContext(ctx, state, tools, allowed, persist) {
  const groups = new Set(state.toolGroups || [])
  const activate = name => { if (!CORE.has(name) && name !== 'studio_context') groups.add(groupFor(name)) }
  // Preserve tool admission for saved calls from older versions without
  // replaying them. Role permissions and paid-operation checks stay in invoke.
  for (const row of state.messages) for (const part of row.content || []) if (part.type === 'tool-call') activate(part.name)
  const available = Object.entries(GROUPS).filter(([group]) => [...tools.keys()].some(name => allowed.has(name) && !CORE.has(name) && groupFor(name) === group))
  const reader = defineTool({
    name: 'studio_context',
    description: '按需加载创作工具的详细参数，或分页读取被缩略的本轮历史。功能目录：' + available.map(([key, group]) => key + '（' + group.label + '）').join('、'),
    parameters: {
      action: { type: 'string', required: true, enum: ['load_tools', 'read_history'] },
      groups: { type: 'array', items: { type: 'string', ...(available.length ? { enum: available.map(([key]) => key) } : {}) } },
      offset: { type: 'integer', description: '历史记录序号，从 0 开始。' },
      charOffset: { type: 'integer', description: '同一条记录的文本分页位置。' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    execute(args) {
      if (args.action === 'load_tools') {
        if (!args.groups?.length || args.groups.some(group => !available.some(([key]) => key === group))) throw new Error('请选择当前角色可用的功能分组。')
        for (const group of args.groups) groups.add(group)
        state.toolGroups = [...groups]
        persist()
        return { tools: [...tools.values()].filter(tool => allowed.has(tool.name) && args.groups.includes(groupFor(tool.name))).map(({ name, description, parameters }) => ({ name, description, parameters })) }
      }
      if (args.action !== 'read_history') throw new Error('不支持的上下文操作。')
      const { offset = 0, charOffset = 0 } = args
      if (![offset, charOffset].every(value => Number.isSafeInteger(value) && value >= 0) || offset >= state.messages.length) throw new Error('历史分页位置无效。')
      const value = JSON.stringify(state.messages[offset])
      if (charOffset >= value.length) throw new Error('历史分页位置无效。')
      return { offset, charOffset, text: value.slice(charOffset, charOffset + 12000), nextCharOffset: charOffset + 12000 < value.length ? charOffset + 12000 : null, nextOffset: offset + 1 < state.messages.length ? offset + 1 : null }
    },
  })
  return {
    reader,
    activate(name) { activate(name); state.toolGroups = [...groups] },
    request(system, limits) {
      const schemas = [reader, ...[...tools.values()].filter(tool => allowed.has(tool.name) && (CORE.has(tool.name) || groups.has(groupFor(tool.name))))]
        .map(({ name, description, parameters }) => ({ name, description, parameters }))
      const result = boundedStudioMessages(ctx, state, system, schemas, limits)
      state.contextMetrics = { beforeTokens: result.beforeTokens, afterTokens: result.afterTokens, messages: result.messages.length, canonicalMessages: state.messages.length, tools: schemas.length, requestBytes: bytes(result.messages) + bytes(schemas) + Buffer.byteLength(system) }
      persist()
      return { messages: result.messages, tools: schemas }
    },
  }
}
