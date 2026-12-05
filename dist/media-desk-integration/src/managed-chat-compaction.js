// Cached tokens still travel over the network. Bound managed conversations
// before they approach the model's (often much larger) context window.
import { chatCompactionPolicy } from '../shared/chat-compaction-policy.js'
const PRESSURE = 64 * 1024
const RECENT = 16 * 1024
const MANAGED_PROVIDER = /^deepimage-newapi-\d+-(chat|responses|anthropic|gemini)$/

export function registerManagedChatCompaction(ctx, readAccount) {
  const retryAfter = new WeakMap()
  const compacting = new WeakSet()
  ctx.on('agent/pre-step', async ({agent, signal, modelSelection}, next) => {
    const session = agent.session
    // Web presets isolate compaction and pruning inside each Agent. Waiting
    // for a root compaction service leaves this hook unregistered in that setup.
    const scope = agent.ctx || ctx
    const presets = ctx.get?.('agentPresets')
    const service = name => presets?.serviceFor?.(agent, name) || scope.get?.(name) || ctx.get?.(name)
    const compaction = service('compaction')
    const meter = service('tokenMeter')
    const route = modelSelection || session.requestHeader()?.config
    // Read once at the step boundary. Login/sync never reconfigures a running
    // Agent, changes its request header or disposes a generation executor.
    const settings = readAccount?.()?.chatCompaction
    const synced = settings?.version === 1 && settings.auto === true && Array.isArray(settings.modelPolicies)
      ? settings.modelPolicies.find(row => row?.provider === route?.provider && row?.model === route?.model) : undefined
    const policy = synced ? { ...synced } : { ...chatCompactionPolicy(1048576), contextWindow: 1048576 }
    const pressure = Math.min(PRESSURE, Math.floor(policy.contextWindow * policy.thresholdRatio))
    const enabled = settings?.version === 1 ? Boolean(synced) : compaction?.config?.auto !== false
    if (!signal.aborted && compaction && meter && route?.model && MANAGED_PROVIDER.test(route.provider) && !compacting.has(session)
        && (retryAfter.get(session) || 0) <= Date.now() && enabled && pressure > 0) {
      compacting.add(session)
      try {
        let measured = meter.measure(session)
        if (measured.totalTokens >= pressure) {
          const pruner = service('toolResultPruner')
          if (pruner) { pruner.pruneSession(session); measured = meter.measure(session) }
          // An invocation-local view of the native backend caps only the
          // auxiliary summary. The frozen shared config and other sessions,
          // model context/output limits and in-flight streams remain intact.
          const summaryConfig = { ...compaction.config, maxTokens: Math.min(compaction.config?.maxTokens || policy.maxTokens, policy.maxTokens),
            modelPolicies: (compaction.config?.modelPolicies || []).map(row => ({ ...row, maxTokens: Math.min(row.maxTokens || policy.maxTokens, policy.maxTokens) })) }
          const backend = Object.create(compaction, { config: { value: summaryConfig } })
          // Older turns and a long completed tool loop may sit on opposite
          // sides of the latest user instruction. Never summarize that message.
          for (let pass = 0; pass < 2; pass++) {
            const range = historyRange(session, measured, { pressure, recent: policy.retainTokens })
            if (!range) break
            signal.throwIfAborted()
            const before = measured.totalTokens
            await backend.compactRegion(range[0], range[1], agent, signal)
            ctx.logger.info?.(`创作上下文已压缩：约 ${Math.round(measured.totalTokens)} → ${Math.round(meter.measure(session).totalTokens)} token。`)
            measured = meter.measure(session)
            if (measured.totalTokens >= before) break
          }
        }
      } catch (error) {
        signal.throwIfAborted()
        // A failed summary must not add another paid attempt on every tool step.
        retryAfter.set(session, Date.now() + 300000)
        ctx.logger.warn('长会话压缩暂未完成，保留原对话并在五分钟后重试。')
      } finally {
        compacting.delete(session)
      }
    }
    return next()
  }, { prepend: true })
}

export function historyRange(session, {totalTokens, nodes}, {pressure = PRESSURE, recent = RECENT} = {}) {
  if (totalTokens < pressure || nodes.length < 2) return
  const start = session.eventAt(nodes[0].seq)?.type === 'system/message' ? 1 : 0
  let kept = nodes.at(-1).tokens, cut = nodes.length - 1
  while (cut > start && kept < recent) {
    cut--
    kept += nodes[cut].tokens
  }
  // Prefer complete tool exchanges. Keep the latest surface node even when
  // that single node is larger than the tail budget.
  let pending = 0, latestUser = -1
  const balanced = new Set([0]), sums = [0]
  for (let i = 0; i < nodes.length; i++) {
    const e = session.eventAt(nodes[i].seq)
    if (!e) return
    if (e.type === 'assistant/message') pending += e.data.message.content.filter(b => b.type === 'tool-call').length
    if (e.type === 'tool/result') pending--
    if (pending < 0) return
    if (pending === 0) balanced.add(i + 1)
    if (e.type === 'user/message' && e.data.source?.kind === 'user') latestUser = i
    sums.push(sums.at(-1) + nodes[i].tokens)
  }
  const end = [...balanced].filter(index => index > start && index <= cut).at(-1)
  if (!end) return
  // Keep the latest human instruction verbatim. First summarize older turns;
  // on a very long tool loop, summarize completed exchanges after that message.
  const ranges = latestUser >= start && latestUser < end
    ? [[start, latestUser], [latestUser + 1, end]] : [[start, end]]
  for (const [from, to] of ranges) {
    if (balanced.has(from) && balanced.has(to) && to > from && sums[to] - sums[from] >= recent) {
      return [nodes[from].seq, nodes[to - 1].seq]
    }
  }
}
