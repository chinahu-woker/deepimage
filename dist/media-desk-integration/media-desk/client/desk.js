import { mergeProjectActivity, retainTurnHandoff } from './project-activity.js'
import { contentEntriesVersion,projectContentEntries,mergeContentEntries } from '../src/content-library-state.js'
import { librarySaveIntent } from '../src/asset-library-intent.js'
import { rememberProjectOpen } from './project-open-time.js'
import { workflowTemplateIntent } from '../src/workflow-template-intent.js'
import { workflowChainFollowupIntent, workflowChainIntent } from '../src/workflow-chain-intent.js'
import { workflowComposeIntent } from '../src/workflow-compose-intent.js'
import { canvasPhotoIntent } from '../src/canvas-photo-intent.js'
import { creativeTaskProgressIntent, roughCutIntent, storyboardCanvasSource } from '../src/project-input.js'
import { materialTag } from '../src/material-mention.js'
// 浏览器侧的状态：Host 状态的本地镜像，加上只属于界面的选中、视图等。
import React from 'react'
import { coverDataUrl } from './cover.js'
import { chatKey, conversationCursor, inConversation, findTurnAnswer, matchesTaskDestination } from '../src/project-chat.js'
import { lang, plural, setLanguagePreference, t } from './i18n.js'
import { DOCUMENT_TYPES, uploadLimit, uploadSizeMessage } from '../src/upload-limits.js'
import {uploadLargeMedia} from './media-import-queue.js'

const BASE = 'media-desk/'

let snapshot = {
  state: null, model: null, modelOk: null, modelError: null, canUndo: false, error: null,
  view: 'home', contentPost: null, mode: 'scatter', focusId: null, sheetOrigin: null, studioDock: false, chatQuote: null, query: '', kindFilter: 'all', related: null, insightsSection: 'metrics', planningDestination: null,
  live: {}, projectChats: {}, videoDrafts: {}, creativeDrafts: {}, settings: null, settingsOpen: false, gatewayRequest: null, loginReturn: null, thinking: false, thinkingItemId: null, toast: null, capture: null, dialog: null,
  retainedProjectEditors: {},
}
const listeners = new Set()

export function getDesk() {
  return snapshot
}

export function setDesk(patch) {
  snapshot = { ...snapshot, ...(typeof patch === 'function' ? patch(snapshot) : patch) }
  listeners.forEach(fn => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useDesk(selector) {
  return React.useSyncExternalStore(subscribe, () => selector(snapshot))
}

export async function request(path, body, { signal } = {}) {
  const res = await fetch(BASE + path, body === undefined ? { signal, headers: { 'x-media-desk-lang': lang() } } : {
    signal, method: 'POST', headers: { 'content-type': 'application/json', 'x-media-desk-lang': lang() }, body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  signal?.throwIfAborted()
  if (!res.ok) throw Object.assign(new Error(data?.error || t('请求失败（{status}）', { status: res.status })), { status: res.status })
  return data
}

export function newCreationRequestId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
}

let toastTimer = null
let notifyError
let notifyTask
export function connectTaskNotices(notify){notifyTask=notify}
export function taskNotice(notice){notifyTask?.(notice)}
export function connectErrorNotices(notify) {
  notifyError = notify
}
export function toast(text, { undo = false, error = false, title } = {}) {
  if (error && notifyError) { notifyError(title || t('工作台操作失败'), text); return }
  clearTimeout(toastTimer)
  setDesk({ toast: { text, undo, error, key: Date.now() } })
  toastTimer = setTimeout(() => setDesk({ toast: null }), undo || text.length > 24 ? 6000 : 3200)
}

export function report(err) {
  toast(err.message || String(err), { error: true })
}

let deskLoad

export function loadDesk() {
  deskLoad ??= readDesk().finally(() => { deskLoad = undefined })
  return deskLoad
}

async function readDesk() {
  setDesk({ error: null })
  const signal = AbortSignal.timeout(10_000)
  try {
    // 先读设置拿到语言偏好，示例数据按这个语言返回
    const settings = await request('settings', undefined, { signal })
    if (typeof settings?.language !== 'string') throw new Error(t('未能读取工作台设置。'))
    setLanguagePreference(settings.language)
    const data = await request('state', undefined, { signal })
    if (!Array.isArray(data?.state?.items)) throw new Error(t('未能读取创作项目。'))
    setDesk({ settings, state: data.state, model: data.model, modelOk: data.modelOk, modelError: data.modelError, canUndo: data.canUndo, error: null })
  } catch (err) {
    const error = signal.aborted ? t('读取工作台数据超时。')
      : err.status === 401 ? t('工作台登录已失效，请使用调试启动地址重新打开。')
        : err.message
    setDesk({ error })
  }
}

export async function refreshSettings() {
  try {
    const settings = await request('settings')
    setDesk({ settings })
  } catch (err) {
    report(err)
  }
}

export async function dispatchOps(ops, { label = t('操作'), undoable = true, silent = false, creationRequestId } = {}) {
  try {
    const data = await request('ops', { ops, label, undoable, creationRequestId })
    setDesk({ state: data.state, canUndo: undoable || snapshot.canUndo })
    if (data.errors?.length) toast(data.errors[0], { error: true })
    else if (!silent && data.receipts?.[0]) toast(data.receipts[0].text, { undo: undoable })
    return data
  } catch (err) {
    report(err)
    return null
  }
}

export async function undo() {
  try {
    const data = await request('undo', {})
    setDesk({ state: data.state, canUndo: data.canUndo, toast: null })
    if (data.label) toast(t('已撤销：{label}', { label: data.label }))
  } catch (err) {
    report(err)
  }
}

export function openItem(id, origin = null) {
  if(id && snapshot.focusId !== id)rememberProjectOpen(id)
  setDesk(current => ({
    focusId: id, sheetOrigin: origin, projectChatDestination:null,projectChatPin:null,projectCanvasDestination:null,
    ...(current.focusId !== id ? { chatQuote: null, studioDock: true } : {}),
  }))
}

export const projectChatStorageKey = id => 'deepoperation.chat.' + id

export function openProjectChat(id,threadId = 'main',destination) {
  if (!snapshot.state?.items.some(item=>item.id === id)) return false
  localStorage.setItem(projectChatStorageKey(id),threadId)
  openItem(id)
  const target = destination && {...destination,itemId:id,threadId}
  setDesk({studioDock:true,projectChatDestination:target || null,projectChatPin:target || null,projectCanvasDestination:target?.canvasId ? target : null})
  return true
}

export function closeItem() {
  setDesk({ focusId: null, sheetOrigin: null, studioDock: false, chatQuote: null,projectChatDestination:null,projectChatPin:null,projectCanvasDestination:null })
}

export function showTopicPlanning(accountId, topicId) {
  setDesk({ view: 'insights', focusId: null, insightsSection: 'planning', planningDestination: { accountId, topicId } })
}

/** 一键成稿。任务在 Host 里跑，这里只负责启动和看进度。 */
export async function runProduce(id) {
  try {
    const data = await request('produce', { id })
    setDesk({ state: data.state })
  } catch (err) {
    report(err)
  }
}

export async function cancelProduce(id) {
  try {
    await request('produce/cancel', { id })
  } catch (err) {
    report(err)
  }
}

export async function regenAsset(id, target) {
  try {
    const data = await request('produce/regen', { id, target })
    setDesk({ state: data.state })
  } catch (err) {
    report(err)
  }
}

function mergeProduction(id, production, status) {
  setDesk(s => ({ state: { ...s.state, items: s.state.items.map(item => (item.id === id ? { ...item, production, ...(status ? { status } : {}) } : item)) } }))
}

/** 轮询进度，返回停止函数。 */
export function watchProduction(id) {
  let stopped = false
  const tick = async () => {
    while (!stopped) {
      try {
        const data = await request(`production?id=${encodeURIComponent(id)}`)
        if (stopped) return
        setDesk(s => ({ live: { ...s.live, [id]: data.live } }))
        if (data.production) mergeProduction(id, data.production, data.status)
      } catch {
        // 连接抖动时下一轮再试
      }
      await new Promise(r => setTimeout(r, 700))
    }
  }
  tick()
  return () => { stopped = true }
}

export async function saveSettings(payload) {
  try {
    const settings = await request('settings', payload)
    setLanguagePreference(settings.language)
    setDesk(current => ({ settings, model: settings.assistantEffective ?? current.model, ...(settings.assistantEffective !== current.model ? { modelOk: null, modelError: null } : {}) }))
    toast(t('设置已保存'))
    return true
  } catch (err) {
    report(err)
    return false
  }
}

export async function openToonflowView(view) {
  const { url: address, embedded } = await request('toonflow/start', {})
  if (embedded) return window.location.href
  const url = new URL(address, window.location.href)
  url.searchParams.set('parentOrigin', window.location.origin)
  url.searchParams.set('theme', document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light')
  url.hash = view === 'explore' ? '/explore' : '/open-project'
  return url.href
}

export async function fetchModels() {
  return request('models')
}


export async function testImage(payload) {
  try {
    const settings = await request('settings', payload)
    setLanguagePreference(settings.language)
    setDesk({ settings })
    const { src } = await request('settings/test', {})
    return src
  } catch (err) {
    report(err)
    return null
  }
}

function runActions(actions) {
  for (const action of actions) {
    if (action.type === 'produce' && action.id) {
      openItem(action.id)
      runProduce(action.id)
    }
    if (action.type === 'open' && action.id) openItem(action.id)
    if (action.type === 'nav' && action.view) {
      closeItem()
      setDesk({ view: action.view === 'create' ? 'home' : action.view })
    }
  }
}

const undelivered = new Map()
const chatWatches = new Map()
const editorHolds = new Map()

// Resume the same host-side queue when a project panel is reopened.
export function watchProjectChat(id, threadId, onPoll) {
  const key = chatKey(id, threadId)
  const observer = { onPoll }
  let watch = chatWatches.get(key)
  if (!watch) {
    const observers = new Set([observer])
    watch = { observers, ...pollProjectChat(id, threadId, key, observers) }
    chatWatches.set(key, watch)
  } else watch.observers.add(observer)
  return () => {
    if (!watch.observers.delete(observer)) return
    if (!watch.observers.size) {
      chatWatches.delete(key)
      watch.stop()
    }
  }
}

function activitySignature(activity) {
  if (!activity) return ''
  const active = activity.active
  const lastStep = active?.steps?.at(-1)
  return [
    active?.id || '',
    active?.steps?.length || 0,
    lastStep?.at || '',
    active?.exportProgress?.status || '',
    active?.exportProgress?.progress ?? '',
    activity.steering ? 1 : 0,
    (activity.waiting || []).map(w => `${w.id}:${w.text?.length || 0}`).join(','),
    (activity.runs || []).map(r => `${r.id}:${r.version}`).join(','),
    Object.keys(activity.creativeBriefBatches || {}).length,
    Object.keys(activity.creativeImageSets || {}).length,
    Object.keys(activity.creativeAudioProductions || {}).length,
  ].join('|')
}

function pollProjectChat(id, threadId, key, observers) {
  let stopped = false
  let timer
  let polling = false
  let refreshPending = false
  const conversation = state => (state?.chat || []).filter(row => inConversation(row,id,threadId))
  function refresh() {
    clearTimeout(timer)
    if (polling) refreshPending = true
    else void poll()
  }
  async function poll() {
    if (stopped) return
    polling = true
    refreshPending = false
    const observing = [...observers]
    const before = snapshot
    const cursor = data => conversationCursor(conversation(data.state))
    const {after,count} = cursor(before)
    const previous = before.projectChats[key]
    try {
      const itemBefore = before.state?.items.find(row=>row.id === id)
      const runsVersion = [...(previous?.runs || []),...(itemBefore?.creativeImageSets || []),...(itemBefore?.creativeAudioProductions || [])]
        .map(run => run.id + '/' + run.version).join(',')
      const pinned = before.projectChatPin
      const relevantPin = pinned && inConversation(pinned,id,threadId)
      const params = new URLSearchParams({id,threadId:threadId || 'main',after,count,runsVersion,
        contentVersion:contentEntriesVersion(projectContentEntries(before.state?.items || [],id)),
        ...(relevantPin && pinned.runId && {runId:pinned.runId})})
      if (relevantPin && !before.state?.chat.some(row=>inConversation(row,id,threadId) && matchesTaskDestination(row,pinned))) {
        params.set('loadTaskRecord','1')
        if (pinned.messageId) params.set('messageId',pinned.messageId)
        if (pinned.batchId) params.set('batchId',pinned.batchId)
      }
      const data = await request('chat/activity?' + params)
      if (stopped) return
      const current = snapshot
      const latest = cursor(current)
      if (latest.after === after && latest.count === count && before.projectChatPin === current.projectChatPin) {
        const patch = {}
        const currentActivity = current.projectChats[key]
        const next = mergeProjectActivity(currentActivity, data.activity, previous, true)
        const merged = retainTurnHandoff(currentActivity,next,data.chat || conversation(current.state),data.activity)
        if (activitySignature(merged) !== activitySignature(currentActivity) || JSON.stringify(merged) !== JSON.stringify(currentActivity)) {
          patch.projectChats = { ...current.projectChats, [key]: merged }
        }
        const item = state => state?.items.find(row => row.id === id)
        const nextItem = data.item && item(current.state) === item(before.state) ? data.item : null
        if ((data.chat || nextItem) && current.state) {
          patch.state = { ...current.state, chat: data.chat ? [...current.state.chat.filter(row => !inConversation(row, id, threadId)), ...data.chat] : current.state.chat,
            items: nextItem ? current.state.items.map(row => row.id === id ? nextItem : row) : current.state.items }
        }
        if(Array.isArray(data.contentEntries) && current.state) {
          const state=patch.state || current.state
          patch.state={...state,items:mergeContentEntries(state.items,before.state?.items || [],id,data.contentEntries)}
        }
        if (Object.keys(patch).length) setDesk(patch)
      }
      const chat = snapshot.state?.chat || []
      for (const observer of observing) {
        if (observers.has(observer)) observer.onPoll?.(snapshot.projectChats[key] || data.activity, chat)
      }
    } catch { /* A transient disconnect leaves the host in charge of the queue. */ }
    finally {
      polling = false
      if (!stopped) timer = setTimeout(poll, refreshPending ? 0
        : snapshot.projectChats[key]?.opening || snapshot.projectChats[key]?.active || snapshot.projectChats[key]?.studioRun || snapshot.thinkingItemId === id ? 600 : source?.readyState === 1 ? 15000 : 2000)
    }
  }
  let source
  if (typeof EventSource === 'function' && id) {
    try {
      const streamParams = new URLSearchParams({ id, threadId: threadId || 'main' })
      source = new EventSource('/media-desk/chat/stream?' + streamParams)
      source.addEventListener('reply', event => {
        if (stopped) return
        try {
          const frame = JSON.parse(event.data)
          const current = snapshot.projectChats[key]
          if (typeof frame.text !== 'string' || !current?.active || frame.id !== current.active.id ||
              frame.epoch !== current.epoch || !Number.isSafeInteger(frame.revision) || frame.revision <= current.revision) return
          const activity = {...current,revision:frame.revision,active:{...current.active,replyText:frame.text}}
          setDesk({projectChats:{...snapshot.projectChats,[key]:activity}})
        } catch { /* Polling reconciles missed stream frames. */ }
      })
      source.addEventListener('activity', event => {
        if (stopped) return
        try {
          const live = JSON.parse(event.data)
          const current = snapshot
          if (!Array.isArray(live.waiting) || !Number.isSafeInteger(live.revision)) return
          const prev = current.projectChats[key]
          const merged = retainTurnHandoff(prev,mergeProjectActivity(prev,live),conversation(current.state))
          if (JSON.stringify(merged) !== JSON.stringify(prev)) {
            setDesk({ projectChats: { ...current.projectChats, [key]: merged } })
            refresh()
          }
        } catch { /* Ignore malformed stream frame; polling remains active. */ }
      })
    } catch { /* EventSource is optional; polling remains active. */ }
  }
  poll()
  return {refresh,stop:() => { stopped = true; clearTimeout(timer); source?.close() }}
}

const exportRunning = batch => batch && !batch.requiresResume &&
  batch.jobs.some(job => ['queued','submitting','rendering','saving'].includes(job.status))

// Preserve the original browser renderer from dispatch through the stored export receipt.
export function holdProjectEditor(itemId, threadId, sessionId) {
  let stop
  let released = false
  const holds = editorHolds.get(itemId) || new Set()
  setDesk(s => ({ retainedProjectEditors: { ...s.retainedProjectEditors,
    [itemId]:(s.retainedProjectEditors[itemId] || 0) + 1 } }))
  const release = () => {
    if (released) return
    released = true
    stop?.()
    holds.delete(entry)
    if (!holds.size) editorHolds.delete(itemId)
    setDesk(s => {
      const retainedProjectEditors = { ...s.retainedProjectEditors }
      if (retainedProjectEditors[itemId] > 1) retainedProjectEditors[itemId]--
      else delete retainedProjectEditors[itemId]
      return { retainedProjectEditors }
    })
  }
  const entry = { sessionId, release }
  holds.add(entry)
  editorHolds.set(itemId,holds)
  return {
    release,
    follow({turnId,messageId,uncertain = false,priorVersion}) {
      if (released) return
      const acceptanceDeadline = uncertain ? Date.now() + 30_000 : 0
      let observed = !uncertain
      stop = watchProjectChat(itemId,threadId,(activity,chat) => {
        if (turnId && (activity.active?.id === turnId || activity.waiting.some(row => row.id === turnId))) {
          observed = true
          return
        }
        const answer = turnId ? findTurnAnswer(chat,itemId,turnId,threadId) : undefined
        const id = messageId || (answer?.freeCutExportJob && answer.id)
        const batch = activity.deliveryExports?.[id]
        if (!observed && !answer && !(batch?.version > priorVersion) && Date.now() < acceptanceDeadline) return
        if (!exportRunning(batch)) release()
      })
    },
  }
}

export function releaseProjectEditor(itemId, sessionId) {
  if (!sessionId) return
  for (const hold of editorHolds.get(itemId) || []) {
    if (hold.sessionId === sessionId) hold.release()
  }
}

export async function updateQueuedChat(focusId, command) {
  const key = chatKey(focusId, command.threadId)
  const previous = snapshot.projectChats[key]
  const activity = await request('chat/queue', { focusId, ...command })
  setDesk(s => ({ projectChats: { ...s.projectChats, [key]: mergeProjectActivity(s.projectChats[key], activity, previous) } }))
}

export async function sendChat(text, { creative = false, turn, tags, workflow, references, mentionOffsets, materials, projectId, threadId, delivery, steerOf,
  source, resumeFrom, briefReplyTo, editorial, workbench = false, onDispatch, onRejected } = {}) {
  if (snapshot.thinking && !delivery) return false
  const { view } = snapshot
  const focusId = workbench ? undefined : projectId ?? snapshot.focusId
  const key = chatKey(focusId, threadId)
  const quote = source || resumeFrom || workbench || (projectId && !delivery) ? null : snapshot.chatQuote
  const progressQuery = creative && !source && !workflow && !steerOf && !resumeFrom && !briefReplyTo && creativeTaskProgressIntent(text)
  // 选中的段落或某一镜，随消息一起交给模型
  const shotReference = creative && !progressQuery ? source?.shotReference || quote?.shot : undefined
  const message = quote && !shotReference && !progressQuery ? (quote.text ? t('关于{label}「{quote}」：{text}', { label: quote.label, quote: quote.text, text }) : t('关于{label}：{text}', { label: quote.label, text })) : text
  const echoed = quote && shotReference && !(quote?.material && mentionOffsets?.[quote.material.id] !== undefined) ? `@${quote.label} ${message}` : message
  const shift = message.endsWith(text) ? echoed.length - text.length : 0
  const offsets = Object.fromEntries(Object.entries(mentionOffsets || {}).map(([id, offset]) => [id, offset + shift]))
  const turnTags = [...(tags || []), ...(references || []).map(row => materialTag(row, echoed, offsets))]
  const body = { message, focusId: focusId ?? undefined, threadId, creative, shotReference, turn, workflow, editorial, workbench }
  if(source?.recoveryApprovalId)body.recoveryApprovalId=source.recoveryApprovalId
  if (source?.replayMessageId) {
    body.replayMessageId=source.replayMessageId
    if(source.regenerateOf)body.regenerateOf=source.regenerateOf
  }
  if (briefReplyTo) body.briefReplyTo = briefReplyTo
  if (creative && !progressQuery && references) {
    body.materialIds = references.map(row => row.id)
    if (mentionOffsets) body.mentionOffsets = Object.fromEntries(Object.entries(offsets).map(([id, offset]) => [id, offset - (echoed.length - message.length)]))
  }
  let canvas = snapshot.activeProjectCanvas
  const renderer = canvas?.itemId === focusId ? canvas.getBinding?.() : undefined
  if (creative && !progressQuery && renderer && (!source?.canvasId || source.canvasId === renderer.canvasId)) {
    const bound = renderer.canvasId && await canvas.syncBinding(renderer.canvasId)
    const latest = snapshot.activeProjectCanvas
    if (!bound || snapshot.focusId !== focusId || canvas.getBinding()?.canvasId !== renderer.canvasId) {
      toast(t('画布连接正在更新，草稿和已引用素材会保留。'),{error:true})
      return false
    }
    canvas = latest?.itemId === focusId && latest.canvasId === renderer.canvasId ? {...latest,...renderer} : {itemId:focusId,...renderer}
  }
  const elementSelection=snapshot.activeElementSelection
  if(creative && elementSelection?.projectId===focusId)body.elementSelection=elementSelection
  const editor = creative && !progressQuery && (!source || source.timeline) && !workflow && !resumeFrom && canvas?.itemId === focusId && canvas.editor
  if (source?.timeline && (!editor || editor.editorId!==source.timeline.editorId || canvas.canvasId!==source.canvasId)) {
    toast(t('请回到原剪辑页后重新发送。'),{error:true})
    return false
  }
  if (editor && (!canvas.connectionId || !editor.revision)) {
    toast(t('当前剪辑页正在连接，请稍后重新发送。'), { error:true })
    return false
  }
  const imageOutputs = source?.selectedMediaOutputs ?? canvas?.selectedMediaOutputs
  const composition = !editor && creative && !workflow && !resumeFrom && workflowComposeIntent(message)
  const photoTurn = !composition && !editor && creative && !workflow && !resumeFrom && canvasPhotoIntent(message,
    (source ? source.selectedNodeIds : canvas?.selectedNodeIds)?.length === 1 && imageOutputs?.some(row=>row.outputs.some(output=>output.dataType === 'IMAGE')))
  const librarySave = !editor && creative && !workflow && !resumeFrom && librarySaveIntent(message)
  if (creative && focusId && canvas?.itemId === focusId) body.canvasId = canvas.canvasId
  if (source?.canvasId) body.canvasId = source.canvasId
  if(creative && body.canvasId && canvas?.itemId===focusId && !progressQuery)body.selectedNodeIds=source?.selectedNodeIds || canvas.selectedNodeIds || []
  if (body.canvasId && canvas?.itemId === focusId && canvas.canvasId === body.canvasId && canvas.connectionId) {
    body.connectionId = canvas.connectionId
    if (editor) body.timeline = {
      editorId:editor.editorId, sessionId:editor.sessionId, revision:editor.revision,
    }
    const cutSelected = roughCutIntent(message) === 'selection'
    const selected = progressQuery ? undefined : source ? source.selectedNodeIds ?? (cutSelected && !source.replayMessageId ? canvas.selectedNodeIds : undefined) : canvas.selectedNodeIds
    if (Array.isArray(selected)) body.selectedNodeIds = selected
    if (!editor && selected?.length === 1) {
      const versionId = source ? source.selectedVersionId : canvas.selectedMediaOutputs?.find(row=>row.nodeId === selected[0])?.versionId
      if (typeof versionId === 'string' && /^[\w.-]{1,128}$/.test(versionId)) body.selectedVersionId = versionId
    }
    const canvasReference = !editor && (storyboardCanvasSource(message) || /@画布选区/.test(message))
    const mediaOutputs = source?.selectedMediaOutputs ?? canvas.selectedMediaOutputs
    if (!editor && Array.isArray(selected) && Array.isArray(mediaOutputs) &&
        (composition?.selection || librarySave || canvasReference || cutSelected || photoTurn)) {
      const selectedIds = new Set(selected)
      const observed = mediaOutputs.filter(row=>selectedIds.has(row.nodeId))
      if (observed.length === selectedIds.size) body.selectedMediaOutputs = observed
    }
  }
  if (/@画布选区/.test(message) && !body.selectedNodeIds?.length) {
    toast('请先在画布框选素材。',{error:true})
    return false
  }
  if (source?.replayMessageId && source.canvasId && !body.canvasId) {
    toast(t('请回到原画布后重新发送。'),{error:true})
    return false
  }
  const template = !editor && creative && !workflow && !resumeFrom && workflowTemplateIntent(message)
  const chain = !editor && creative && !workflow && !resumeFrom && workflowChainIntent(message)
  const chainFollowup = !editor && creative && !workflow && !resumeFrom && workflowChainFollowupIntent(message)
  if (template && template.action !== 'list' && (!body.canvasId || !body.connectionId)) {
    toast(t('画布正在连接，请稍后再发送模板指令。'),{error:true})
    return false
  }
  if ((composition || chain || chainFollowup?.selected || ['group','repairCanvas'].includes(chainFollowup?.action)) &&
      (!body.canvasId || !body.connectionId)) {
    toast(t('画布正在连接，请稍后再发送工作流指令。'),{error:true})
    return false
  }
  if ((chain || chainFollowup?.selected || template?.action === 'save') && !body.selectedNodeIds?.length) {
    toast(t('请先选中已配置的 ComfyUI 节点或分组。'),{error:true})
    return false
  }
  if (composition?.selection && !body.selectedMediaOutputs?.some(row=>row.outputs.length)) {
    toast(t('请选中有图片、视频或音频输出的素材节点后发送。'),{error:true})
    return false
  }
  if (resumeFrom) body.resumeFrom = resumeFrom
  if (workbench && materials?.length) body.materials = materials
  let signature
  const tracked = creative || workbench
  if (tracked) {
    signature = JSON.stringify(body)
    const previous = undelivered.get(key)
    const retry = previous?.signature === signature
    body.turnId = retry ? previous.id : crypto.randomUUID()
    const target = retry ? previous.steerOf : steerOf
    if (target) body.steerOf = target
  }
  if (delivery) {
    const previous = snapshot.projectChats[key]
    const edit = body.timeline && holdProjectEditor(focusId,threadId,body.timeline.sessionId)
    const accepted = activity => {
      undelivered.delete(key)
      setDesk(s => ({ projectChats: { ...s.projectChats, [key]: retainTurnHandoff(s.projectChats[key],
        mergeProjectActivity(s.projectChats[key], activity, previous),(s.state?.chat || []).filter(row=>inConversation(row,focusId,threadId))) },
        ...(quote && s.chatQuote === quote && { chatQuote: null }) }))
      edit?.follow({turnId:body.turnId})
      chatWatches.get(key)?.refresh()
      return true
    }
    try {
      onDispatch?.()
      return accepted(await request('chat/submit', body))
    } catch (error) {
      if (!error.status || error.status >= 500) {
        undelivered.set(key, { signature, id: body.turnId, steerOf: body.steerOf })
        const recovered = await request('chat/activity?id=' + encodeURIComponent(focusId) + '&threadId=' + encodeURIComponent(threadId || 'main')).catch(() => null)
        if (recovered && (recovered.activity.active?.id === body.turnId ||
            recovered.activity.waiting.some(row => row.id === body.turnId) || findTurnAnswer(recovered.chat, focusId, body.turnId, threadId))) {
          return accepted(recovered.activity)
        }
        edit?.follow({turnId:body.turnId,uncertain:true})
      } else { edit?.release(); onRejected?.() }
      report(error)
      return false
    }
  }
  setDesk(s => ({
    thinking: true, thinkingTurnId: body.turnId,
    thinkingItemId: focusId ?? null,
    ...(quote ? { chatQuote: null } : {}),
    state: { ...s.state, chat: [...s.state.chat, { id: `tmp_${Date.now()}`, role: 'user', turnId: body.turnId, text: echoed, itemId: focusId ?? undefined, turnTags }] },
  }))
  try {
    const data = await request('chat', body)
    if (tracked) undelivered.delete(key)
    setDesk(s => ({ state: data.state, canUndo: creative ? s.canUndo : true, model: data.model ?? s.model, modelOk: data.modelOk, modelError: data.modelError }))
    if (!workbench || (snapshot.view === view && !snapshot.focusId)) {
      runActions(data.actions || [])
      if (data.openProjectId && snapshot.view === view && !snapshot.focusId) {
        openItem(data.openProjectId)
        setDesk({ studioDock:true })
      }
    }
    return data
  } catch (err) {
    await loadDesk()
    if (tracked) {
      const answer = findTurnAnswer(snapshot.state?.chat, focusId, body.turnId, threadId)
      if (answer) {
        undelivered.delete(key)
        if (workbench && snapshot.view === view && !snapshot.focusId) {
          runActions(answer.actions || [])
          if (answer.roughCut?.fromHome || answer.fromImageSetHome || answer.fromWorkbench && answer.creativeAudioProductionId) {
            openItem(answer.itemId)
            setDesk({ studioDock:true })
          }
        }
        return { state: snapshot.state, answer }
      }
      undelivered.set(key, { signature, id: body.turnId, steerOf: body.steerOf })
    }
    report(err)
    if (snapshot.focusId === focusId && !snapshot.chatQuote) setDesk({ chatQuote: quote })
    return false
  } finally {
    setDesk({ thinking: false, thinkingItemId: null, thinkingTurnId: null })
  }
}

export async function saveProduced(id) {
  try {
    const production = snapshot.state.items.find(row => row.id === id)?.production
    // 视频封面在浏览器里合成，一起存进文件夹
    const videoCover = await coverDataUrl({ src: production.cover?.src, text: production.coverText || production.title }).catch(() => undefined)
    const data = await request('produce/save', { id, videoCover })
    setDesk({ state: data.state })
    toast(t('已保存到 {path}', { path: data.path }))
  } catch (err) {
    report(err)
  }
}

export async function revealSaved(id) {
  try {
    await request('produce/reveal', { id })
  } catch (err) {
    report(err)
  }
}

export async function clearChat(itemId = null, threadId) {
  const last = snapshot.state.chat.findLast(m => !m.taskRecord && inConversation(m, itemId, threadId))
  if (!last || (snapshot.thinking && snapshot.thinkingItemId === itemId)) return
  const pin = snapshot.projectChatPin
  try {
    const { removed,retained = [] } = await request('chat/clear', { itemId, threadId, through: last.id })
    const ids = new Set(removed)
    const records = new Map(retained.map(row=>[row.id,row]))
    setDesk(s => ({
      state:{...s.state,chat:s.state.chat.flatMap(row=>ids.has(row.id) ? records.has(row.id) ? [records.get(row.id)] : [] : [row])},
      ...(pin && s.projectChatPin === pin && inConversation(pin,itemId,threadId) && {projectChatDestination:null,projectChatPin:null,projectCanvasDestination:null}),
    }))
  } catch (err) {
    report(err)
  }
}

export async function captureUrl(url, extra = {}) {
  try {
    const data = await request('capture-url', { url, ...extra })
    setDesk({ state: data.state, canUndo: true })
    toast(t('已收藏为灵感'), { undo: true })
    return data.id
  } catch (err) {
    report(err)
    return null
  }
}

export function uploadFileType(file) {
  const extension = file.name?.split('.').at(-1)?.toLowerCase()
  const videoType = { mp4: 'video/mp4', mov: 'video/quicktime', m4v: 'video/x-m4v', webm: 'video/webm',mkv:'video/x-matroska',avi:'video/x-msvideo',mts:'video/mp2t',m2ts:'video/mp2t' }[extension]
  return DOCUMENT_TYPES['.' + extension] || videoType || file.type || 'application/octet-stream'
}

export async function uploadFile(file,options={}) {
  const type = uploadFileType(file)
  if (file.size > uploadLimit(type)) throw new Error(t(uploadSizeMessage(type)))
  if(type.startsWith('video/'))return uploadLargeMedia(file,options)
  const res = await fetch(`${BASE}upload`, { method: 'POST', headers: { 'content-type': type, 'x-media-desk-lang': lang() }, body: file })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || t('上传失败'))
  return data
}

export async function captureFiles(files) {
  await Promise.all([...files].map(async file=>{
    try {
      const material = await uploadFile(file)
      const { src, kind } = material
      const title = file.name.replace(/\.[^.]+$/, '')
      await dispatchOps([{ op: 'add_item', title, ...(kind === 'text' ? { materials: [{ ...material, title: file.name }] } : { kind, media: { src } }) }], { label: t('收藏 {title}', { title }), silent: true })
      toast(t('已保存灵感'), { undo: true })
    } catch (err) {
      report(err)
    }
  }))
}

export async function refreshAccount(payload) {
  try {
    const data = await request('account/refresh', payload)
    setDesk({ state: data.state, canUndo: true })
    if (data.fetchError) toast(t('读取主页失败：{error}', { error: data.fetchError }), { error: true })
    else toast(t('已更新账号档案'))
    return data
  } catch (err) {
    report(err)
    return null
  }
}

export async function extractStyle(payload) {
  try {
    const data = await request('style/extract', payload)
    setDesk({ state: data.state, canUndo: true })
    const missed = data.failures?.length ?? 0
    toast(missed ? t(plural(missed, '风格提炼好了，有 1 个链接没抓到', '风格提炼好了，有 {n} 个链接没抓到'), { n: missed }) : t('风格提炼好了，之后就按它写'), { undo: true })
    return true
  } catch (err) {
    report(err)
    return false
  }
}

export async function monidStatus() {
  try {
    return await request('monid/status')
  } catch (err) {
    return { state: 'error', message: err.message }
  }
}

export async function importAccount(payload) {
  try {
    const data = await request('monid/import', payload)
    setDesk({ state: data.state, canUndo: true })
    const spent = data.cost ? t('，花费 ${cost}', { cost: data.cost.toFixed(3) }) : ''
    const what = t(plural(data.count, '读到 {name} 的 1 条内容，新增 {added} 条', '读到 {name} 的 {count} 条内容，新增 {added} 条'), { name: data.nickname, count: data.count, added: data.added })
    toast(data.styleError ? t('{what}{spent}。风格没提炼成：{error}', { what, spent, error: data.styleError }) : t('{what}，已提炼成风格{spent}', { what, spent }), { error: Boolean(data.styleError), undo: !data.styleError })
    return true
  } catch (err) {
    report(err)
    return false
  }
}

export async function learnSkills() {
  try {
    const data = await request('skills/learn', {})
    setDesk({ state: data.state, ...(data.added ? { canUndo: true } : {}) })
    toast(data.added ? t(plural(data.added, '从数据里提炼出 1 条新规则，等你确认', '从数据里提炼出 {n} 条新规则，等你确认'), { n: data.added })
      : data.pending ? t('已有 {n} 条建议待确认，可查看后写进规则。', { n: data.pending })
        : t('暂未找到新的规律。请同步至少两篇有互动数据的内容，或积累更多改稿记录后再分析。'))
    return data
  } catch (err) {
    report(err)
  }
}

export async function exportSkills() {
  try {
    const data = await request('skills/export', {})
    setDesk({ state: data.state })
    toast(t(plural(data.rules, '已导出 Skill：{name}（1 条规则）', '已导出 Skill：{name}（{n} 条规则）'), { name: data.name, n: data.rules }))
    return data.name
  } catch (err) {
    report(err)
  }
}

export function fetchInsights() {
  return request('insights')
}

