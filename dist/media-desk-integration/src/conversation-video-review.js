import { reviewGroundedVideoPost, VIDEO_POST_REVIEW_ERROR } from '../media-desk/src/video-evidence.js'
import { isConversationVideoAttachment } from '../media-desk/src/local-video.js'

const POST = /图文|帖(?:子|文)|小红书(?:笔记|文案)|(?:illustrated|social media) post/i
const CREATE = /写|做|生成|制作|创作|改成|转(?:成|为|图文)|整理|润色|修订|复核|重来|成稿|\b(?:write|create|make|draft|turn|rewrite|revise|review)\b/i
const FOLLOW_UP = /标题|开场|开头|正文|结尾|稿件|这篇|再写|再改|重写|重新生成|\b(?:title|opening|body|draft|rewrite|revise)\b/i
const EDIT = /改|换|调整|优化|缩短|精简|删除|加上|保留|\b(?:shorten|change|remove)\b/i
const VIDEO = /视频|原片|画面|字幕|旁白|\b(?:video|footage|clip)\b/i
const REVIEW_ROUTE_TIMEOUT_MS = 95_000
const MAX_FALLBACK_MODELS = 3

export async function* compatibleVideoReviewModels(llm, current, preferred, signal) {
  const seen = new Set([JSON.stringify([current.provider, current.model])])
  const available = new Set((await llm.listProviders()).map(provider => provider.id))
  const supportsText = modalities => !modalities || modalities.includes('text')
  async function check(route, modalities) {
    signal?.throwIfAborted()
    if (!route?.model || !available.has(route.provider)) return null
    const key = JSON.stringify([route.provider, route.model])
    if (seen.has(key)) return null
    seen.add(key)
    if (!supportsText(modalities)) return null
    const details = await llm.resolveModelInfo(route.provider, route.model, signal).catch(() => null)
    signal?.throwIfAborted()
    return details && supportsText(details.inputModalities) ? details : null
  }

  for (const route of preferred) {
    if (await check(route)) yield route
  }
  for (const provider of new Set([current.provider, ...available])) {
    signal?.throwIfAborted()
    if (!available.has(provider)) continue
    const models = await llm.listModels(provider).catch(() => [])
    const candidates = await Promise.all(models.map(async model => {
      const route = { provider, model: model.id }
      const details = await check(route, model.inputModalities)
      return details ? { route, capacity: details.context?.contextWindow ?? 0 } : null
    }))
    // The review includes timestamped evidence and a whole draft in one request.
    const ordered = candidates.filter(Boolean).sort((a, b) => b.capacity - a.capacity)
    for (const { route } of ordered) yield route
  }
}

export async function reviewWithCompatibleModels(sources, draft, { current, alternatives, callText, onFailure, onApproved }, signal) {
  const reviewOn = async route => {
    signal?.throwIfAborted()
    const timeout = AbortSignal.timeout(REVIEW_ROUTE_TIMEOUT_MS)
    const routeSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
    try {
      const approved = await reviewGroundedVideoPost(sources, draft, request => callText(route, request), routeSignal, { maxAttempts: 3, strictResponse: true })
      onApproved?.(route, approved !== draft)
      return approved
    } catch (error) {
      signal?.throwIfAborted()
      onFailure?.(route, timeout.aborted ? 'REVIEW_TIMEOUT' : error.code || 'REVIEW_REQUEST_FAILED')
      return null
    }
  }

  const approved = await reviewOn(current)
  if (approved) return approved
  let attempted = 0
  for await (const route of alternatives()) {
    const approved = await reviewOn(route)
    if (approved) return approved
    if (++attempted === MAX_FALLBACK_MODELS) break
  }
  throw new Error(VIDEO_POST_REVIEW_ERROR)
}

export function latestConversationUserMessage(agent) {
  return agent?.session?.snapshotEvents().findLast(event => event.type === 'user/message' && event.data.source?.kind === 'user')
}

export function isConversationVideoPost(agent, latest) {
  const textOf = event => event.data.content.filter(part => part.type === 'text').map(part => part.text).join('\n')
  const isEdit = text => FOLLOW_UP.test(text) && (CREATE.test(text) || EDIT.test(text))
  const text = textOf(latest)
  const isVideoPost = (event, value) => POST.test(value) && CREATE.test(value) && (VIDEO.test(value) || event.data.content.some(isConversationVideoAttachment))
  if (isVideoPost(latest, text)) return true
  const isNewPost = POST.test(text) && CREATE.test(text)
  if (!isNewPost && !isEdit(text)) return false
  for (const event of agent.session.snapshotEvents().toReversed()) {
    if (event.seq >= latest.seq || event.type !== 'user/message' || event.data.source?.kind !== 'user') continue
    if (isNewPost) return event.data.content.some(isConversationVideoAttachment)
    const previous = textOf(event)
    if (isVideoPost(event, previous)) return true
    if (!isEdit(previous)) break
  }
  return false
}

function splitPost(text) {
  const title = /^\s*#[ \t]+([^\r\n]+)\r?\n/.exec(text)
  const rest = title ? text.slice(title[0].length).trim() : text.trim()
  const cover = /^(?:COVER:|封面(?:文字|文案)[：:])[ \t]*([^\r\n]+)\r?\n/i.exec(rest)
  const article = (cover ? rest.slice(cover[0].length) : rest).trim()
  return { title: title?.[1].trim() || '', coverText: cover?.[1].trim() || '', article }
}

function* textChunks(index, text) {
  yield { type: 'block-start', index, blockType: 'text' }
  yield { type: 'text-delta', index, text }
  yield { type: 'block-end', index, block: { type: 'text', text } }
}

export async function* reviewConversationVideoStream(stream, { getSources, reviewPost, signal }) {
  const blocks = new Map()
  let finish
  let hasToolCalls = false
  for await (const chunk of stream) {
    if (chunk.type === 'finish') {
      finish = chunk
      continue
    }
    const blockType = chunk.blockType ?? chunk.block?.type
    if (chunk.type === 'text-delta' || blockType === 'text') {
      const text = chunk.block?.text ?? ((blocks.get(chunk.index) || '') + (chunk.text || ''))
      blocks.set(chunk.index, text)
      continue
    }
    hasToolCalls ||= chunk.type === 'tool-call-delta' || blockType === 'tool-call'
    yield chunk
  }

  const text = [...blocks.values()].join('\n\n').trim()
  const stop = finish?.reason.kind ?? 'stop'
  if (!hasToolCalls && stop === 'stop' && text) {
    const draft = splitPost(text)
    let delivered
    try {
      const sources = await getSources()
      if (!sources.length) throw new Error(VIDEO_POST_REVIEW_ERROR)
      const approved = await reviewPost(sources, draft, signal)
      delivered = approved === draft ? text : `# ${approved.title}\n\n${draft.coverText ? `封面文字：${approved.coverText}\n\n` : ''}${approved.article}`
    } catch {
      signal?.throwIfAborted()
      delivered = VIDEO_POST_REVIEW_ERROR
    }
    yield* textChunks(blocks.keys().next().value, delivered)
  }
  if (finish) {
    // The provider's replay cursor would restore text that was held back or revised.
    yield blocks.size ? { type: 'finish', reason: finish.reason } : finish
  }
}
