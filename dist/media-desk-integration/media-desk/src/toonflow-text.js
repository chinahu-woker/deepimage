// Bridges Toonflow's local OpenAI-compatible requests to the configured DSH
// model routes. Provider credentials never leave the DSH process.
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { currentTextRoute, defaultSelection } from './ai.js'

const routeId = (provider, model) => `dsh-${createHash('sha256').update(JSON.stringify([provider, model])).digest('hex').slice(0, 24)}`

export async function textCatalog(ctx, settings, account) {
  const llm = ctx.get('llm')
  if (!llm) throw new Error('工作台文字模型服务不可用。')
  const chosen = currentTextRoute(ctx, (await settings.readRaw()).modelDefaults?.text || defaultSelection(ctx))
  const synced = account?.modelSyncId
  const configured = synced && ctx.get('settings')?.describe?.({ redactSecrets: true })?.find(form => form.ns === 'llm-pi-ai')?.value?.providers
  const allowed = synced && (configured
    ? new Map(Object.entries(configured).map(([id, profile]) => [id, new Set((profile.models || []).map(model => model.id))]))
    : new Map())
  const providers = (await llm.listProviders()).filter(provider => !allowed || allowed.has(provider.id))
  const results = await Promise.allSettled(providers.map(async provider => ({ provider, models: await llm.listModels(provider.id) })))
  const catalogs = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])
  if (providers.length && !catalogs.length) throw new Error('无法读取任何文字模型服务商，请检查工作台模型配置和连接。')
  const rows = catalogs.flatMap(({ provider, models }) => models.filter(model => (!allowed || allowed.get(provider.id)?.has(model.id)) && (!model.inputModalities || model.inputModalities.includes('text'))).map(model => {
    const managed = account && ['chat', 'responses', 'anthropic', 'gemini'].some(kind => provider.id === `deepimage-newapi-${account.id}-${kind}`)
    const details = managed && account.modelDetails?.[model.id]
    return {
      id: routeId(details?.canvasProviderId || provider.id, model.id), provider: provider.id, model: model.id,
      ...(details ? { icon: details.icon, description: details.description } : {}),
      label: `${provider.name || provider.label || provider.id} · ${model.name || model.id}`,
      inputModalities: model.inputModalities,
      isDefault: chosen?.provider === provider.id && chosen?.model === model.id,
    }
  }))
  const enriched = await Promise.all(rows.map(async row => {
    try {
      const details = await llm.resolveModelInfo(row.provider, row.model)
      const contextWindow = Number.isSafeInteger(details?.context?.contextWindow) && details.context.contextWindow > 0 ? details.context.contextWindow : 32768
      const maxOutputTokens = Number.isSafeInteger(details?.defaultMaxTokens) && details.defaultMaxTokens > 0 ? details.defaultMaxTokens : 4096
      return { ...row, inputModalities: details?.inputModalities ?? row.inputModalities, contextWindow, maxOutputTokens: Math.min(maxOutputTokens, contextWindow) }
    } catch {
      // Catalog entries with unavailable metadata retain conservative limits.
      return { ...row, contextWindow: 32768, maxOutputTokens: 4096 }
    }
  }))
  if (!enriched.some(row => row.isDefault)) enriched.unshift({ id: 'dsh-default-unavailable', label: '默认文字模型不可用，请选择模型或检查工作台设置', isDefault: true, contextWindow: 32768, maxOutputTokens: 4096 })
  return enriched.sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
}

function textContent(content) {
  if (content == null) return ''
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) throw new Error('不支持的消息内容。')
  return content.map(part => {
    if (part?.type === 'text' && typeof part.text === 'string') return part.text
    throw Object.assign(new Error('此处不支持图片或文件输入。'), { status: 400 })
  }).join('')
}

function messageContent(content) {
  if (content == null || typeof content === 'string') return [{ type: 'text', text: content || '' }]
  if (!Array.isArray(content)) throw Object.assign(new Error('不支持的消息内容。'), { status: 400 })
  return content.map(part => {
    if (part?.type === 'text' && typeof part.text === 'string') return { type: 'text', text: part.text }
    if (part?.type === 'image_url') {
      const url = typeof part.image_url === 'string' ? part.image_url : part.image_url?.url
      const match = typeof url === 'string' && /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/i.exec(url)
      if (!match || match[2].length % 4 !== 0) throw Object.assign(new Error('图片格式无效，请使用 PNG、JPEG、WebP 或 GIF 图片。'), { status: 400 })
      if (match[2].length > 16 * 1024 * 1024) throw Object.assign(new Error('图片过大，请压缩后重试。'), { status: 400 })
      const data = Buffer.from(match[2], 'base64')
      if (!data.length || data.toString('base64') !== match[2]) throw Object.assign(new Error('图片编码无效，请重新添加图片。'), { status: 400 })
      return { type: 'pending-image', data, mediaType: match[1].toLowerCase() }
    }
    throw Object.assign(new Error('工作台模型桥接暂不支持此类附件，请使用图片或文字。'), { status: 400 })
  })
}

async function admitImages(ctx, route, messages) {
  const imageMessages = messages.filter(message => message.content.some(block => block.type === 'pending-image'))
  if (!imageMessages.length) return
  if (!route.inputModalities?.includes('image')) throw Object.assign(new Error('当前文字模型未声明支持图片输入，请在模型配置中确认能力，或切换支持图片输入的模型。'), { status: 400 })
  const attachments = ctx.get('attachments')
  if (!attachments?.saveImages) throw Object.assign(new Error('图片附件服务不可用，请检查本地工作台。'), { status: 503 })
  for (const message of imageMessages) {
    const images = message.content.filter(block => block.type === 'pending-image')
    const refs = await attachments.saveImages(images.map(image => ({ data: image.data, mediaType: image.mediaType })))
    if (!Array.isArray(refs) || refs.length !== images.length) throw new Error('图片附件保存失败，请重试。')
    let index = 0
    message.content = message.content.map(block => block.type === 'pending-image' ? { type: 'image', attachment: refs[index++] } : block)
  }
}

export function translateChat(body, route) {
  if (!body || body.stream !== true || !Array.isArray(body.messages) || body.messages.length > 1000) throw new Error('模型请求格式不受支持。')
  const systems = []
  const messages = []
  for (const row of body.messages) {
    if (!row || typeof row !== 'object') throw new Error('模型消息格式无效。')
    if (row.role === 'system' || row.role === 'developer') { systems.push(textContent(row.content)); continue }
    if (row.role === 'user') messages.push({ role: 'user', content: messageContent(row.content) })
    else if (row.role === 'assistant') {
      const text = textContent(row.content)
      const content = text ? [{ type: 'text', text }] : []
      if (row.tool_calls !== undefined && !Array.isArray(row.tool_calls)) throw new Error('工具调用格式无效。')
      for (const call of row.tool_calls || []) {
        if (call?.type !== 'function' || typeof call.id !== 'string' || typeof call.function?.name !== 'string' || typeof call.function?.arguments !== 'string') throw new Error('工具调用格式无效。')
        content.push({ type: 'tool-call', id: call.id, name: call.function.name, arguments: call.function.arguments })
      }
      messages.push({ id: randomUUID(), role: 'assistant', source: { kind: 'model', provider: route.provider, model: route.model }, content })
    } else if (row.role === 'tool' && typeof row.tool_call_id === 'string') {
      messages.push({ id: randomUUID(), role: 'tool', source: { kind: 'tool', callId: row.tool_call_id }, toolCallId: row.tool_call_id, content: messageContent(row.content) })
    } else throw new Error(`不支持的消息角色：${String(row.role)}`)
  }
  const tools = (body.tools || []).map(tool => {
    if (tool?.type !== 'function' || typeof tool.function?.name !== 'string' || !tool.function.parameters || typeof tool.function.parameters !== 'object') throw new Error('工具定义格式无效。')
    return { name: tool.function.name, description: String(tool.function.description || ''), parameters: tool.function.parameters }
  })
  return { system: systems.join('\n\n'), messages, tools }
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
  return value
}

function replayKey(route, calls) {
  const key = calls.map(call => [call.id, call.name, canonical(JSON.parse(call.arguments))])
  return createHash('sha256').update(JSON.stringify([route.provider, route.model, key])).digest('hex')
}

async function restoreToolReplay(root, route, messages) {
  const toolIds = new Map()
  for (const message of messages) {
    if (message.role !== 'assistant') continue
    const calls = message.content.filter(block => block.type === 'tool-call')
    if (!calls.length) continue
    try {
      const saved = JSON.parse(await readFile(join(root, `${replayKey(route, calls)}.json`), 'utf8'))
      const originalCalls = saved.content?.filter(block => block.type === 'tool-call') || []
      const savedText = saved.content?.filter(block => block.type === 'text').map(block => block.text).join('')
      const currentText = message.content.filter(block => block.type === 'text').map(block => block.text).join('')
      if (Array.isArray(saved.content) && saved.replayState && savedText === currentText && Array.isArray(saved.wireCalls) && saved.wireCalls.length === calls.length && originalCalls.length === calls.length && saved.wireCalls.every((call, i) => call.id === calls[i].id && originalCalls.some(original => original.id === call.originalId))) {
        saved.wireCalls.forEach(call => toolIds.set(call.id, call.originalId))
        message.content = saved.content
        message.source.replayState = saved.replayState
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw new Error('无法恢复模型工具调用记录，请检查本地视频项目数据。')
    }
  }
  for (const message of messages) if (message.role === 'tool' && toolIds.has(message.toolCallId)) {
    message.toolCallId = toolIds.get(message.toolCallId)
    message.source.callId = message.toolCallId
  }
}

async function saveToolReplay(root, route, content, replayState, wireCalls) {
  const calls = content.filter(block => block.type === 'tool-call')
  if (!calls.length || !replayState) return
  if (wireCalls.length !== calls.length) throw new Error('模型工具调用记录不完整。')
  await mkdir(root, { recursive: true, mode: 0o700 })
  const path = join(root, `${replayKey(route, wireCalls)}.json`)
  const temporary = `${path}.${randomUUID()}.tmp`
  await writeFile(temporary, JSON.stringify({ content, replayState, wireCalls }), { mode: 0o600 })
  await rename(temporary, path)
}

export async function streamChat(ctx, settings, body, req, res, replayRoot, account) {
  const route = (await textCatalog(ctx, settings, account)).find(row => row.id === body?.model)
  if (!route?.provider || !route?.model) throw Object.assign(new Error('工作台模型已不可用，请在模型设置中检查并重新选择。'), { status: 400 })
  const input = translateChat(body, route)
  if (body.reasoning_effort && !['none', 'off'].includes(body.reasoning_effort)) throw Object.assign(new Error('此入口暂不支持指定思考强度，请使用模型默认设置。'), { status: 400 })
  const requestedMax = body.max_completion_tokens ?? body.max_tokens
  if (requestedMax !== undefined && (!Number.isInteger(requestedMax) || requestedMax < 1 || requestedMax > 1_000_000)) throw Object.assign(new Error('输出 token 上限无效。'), { status: 400 })
  if (body.temperature !== undefined && (typeof body.temperature !== 'number' || !Number.isFinite(body.temperature) || body.temperature < 0 || body.temperature > 2)) throw Object.assign(new Error('温度参数无效。'), { status: 400 })
  const controller = new AbortController()
  const cancel = () => { if (!res.writableEnded) controller.abort() }
  res.once('close', cancel)
  const llm = ctx.get('llm')
  try {
    const call = await llm.prepareCall({ provider: route.provider, model: route.model, ...(requestedMax === undefined ? {} : { maxTokens: requestedMax }), ...(body.temperature === undefined ? {} : { temperature: body.temperature }) }, controller.signal)
    // The prepared call captures the exact adapter configuration used for this
    // request; it can differ from metadata in a catalog refreshed earlier.
    await admitImages(ctx, { ...route, inputModalities: call.inputModalities ?? route.inputModalities }, input.messages)
    if (replayRoot) await restoreToolReplay(replayRoot, route, input.messages)
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' })
    const id = `chatcmpl-${randomUUID()}`
    const created = Math.floor(Date.now() / 1000)
    const emit = (delta, finish_reason = null, extra = {}) => res.write(`data: ${JSON.stringify({ id, object: 'chat.completion.chunk', created, model: body.model, choices: [{ index: 0, delta, finish_reason }], ...extra })}\n\n`)
    emit({ role: 'assistant' })
    let toolIndex = 0, usage
    const blocks = new Map()
    const wireCalls = []
    for await (const chunk of call.stream({ ...call.config, ...input, sessionId: `toonflow-${id}`, signal: controller.signal })) {
      if (chunk.type === 'text-delta') emit({ content: chunk.text })
      else if (chunk.type === 'reasoning-delta') emit({ reasoning_content: chunk.text })
      else if (chunk.type === 'block-end') {
        blocks.set(chunk.index, chunk.block)
        if (chunk.block.type === 'tool-call') {
          const wireId = `tf_${randomUUID().replaceAll('-', '')}`
          wireCalls.push({ id: wireId, originalId: chunk.block.id, name: chunk.block.name, arguments: chunk.block.arguments })
          emit({ tool_calls: [{ index: toolIndex++, id: wireId, type: 'function', function: { name: chunk.block.name, arguments: chunk.block.arguments } }] })
        }
      }
      else if (chunk.type === 'usage') usage = chunk.usage
      else if (chunk.type === 'finish') {
        if (chunk.reason.kind === 'error' || chunk.reason.kind === 'aborted') throw new Error(chunk.reason.failure?.message || '模型调用失败。')
        if (replayRoot) await saveToolReplay(replayRoot, route, [...blocks.entries()].sort((a, b) => a[0] - b[0]).map(([, block]) => block), chunk.replayState, wireCalls)
        const reason = chunk.reason.kind === 'tool-calls' ? 'tool_calls' : chunk.reason.kind === 'max-tokens' ? 'length' : 'stop'
        emit({}, reason, usage ? { usage: { prompt_tokens: (usage.inputTokens || 0) + (usage.cacheReadTokens || 0) + (usage.cacheWriteTokens || 0), completion_tokens: usage.outputTokens || 0, total_tokens: usage.totalTokens || 0 } } : {})
      }
    }
    res.end('data: [DONE]\n\n')
  } catch (error) {
    if (!res.headersSent) throw error
    if (!res.destroyed) res.end(`data: ${JSON.stringify({ error: { message: error.message || '模型调用失败。', type: 'server_error' } })}\n\n`)
  } finally { res.off('close', cancel) }
}
