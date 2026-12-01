import React from 'react'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { workflowQuote } from '../../src/comfyui.js'
import { getActiveVideoVersionId, getShotVideoTask, getShotVideoVersions } from '../src/video-versions.js'
import { projectBoard, projectMedia } from '../src/project-board.js'
import { getDesk, request, setDesk, toast, openToonflowView, releaseProjectEditor, useDesk } from './desk.js'
import { t } from './i18n.js'
import { Icon } from './ui.jsx'
import { Loading } from './loading.jsx'
import css from './video-canvas.css'

const SHOT_FIELDS = [['visual', '画面'], ['voice', '口播'], ['prompt', '视频提示词']]
const TASK_LOCK = new Set(['submitting', 'processing', 'waiting', 'unknown'])
const FALLBACK_SETTINGS = { ratio: '9:16', seconds: 5, style: '' }

function updateVideoProject(id, result, expected) {
  const { state } = getDesk()
  const old = state?.items.find(row => row.id === id)
  const { videoProject, status } = result
  if (!old || !videoProject) return true
  if (expected && old.videoProject !== expected.videoProject) return false
  const nextStatus = status && (!expected || old.status === expected.status) ? status : old.status
  if (nextStatus === old.status && JSON.stringify(videoProject) === JSON.stringify(old.videoProject)) return true
  const next = { ...old, videoProject, status: nextStatus }
  setDesk({ state: { ...state, items: state.items.map(row => row.id === id ? next : row) } })
  const failures = videoProject.shots.flatMap((shot, index) => {
    const task = getShotVideoTask(shot)
    const previous = getShotVideoTask(old.videoProject?.shots?.[index])
    if (task?.status !== 'failed' || !TASK_LOCK.has(previous?.status)) return []
    return [t('第 {n} 镜', { n: index + 1 }) + ' · ' + (task.message || t('请检查视频模型后重试。'))]
  })
  if (failures.length) toast(failures.join('\n'), { error: true, title: t('视频生成失败') })
  return true
}

async function applyVideoCommand(id, result, expected) {
  if (!result || updateVideoProject(id, result, expected)) return
  // A status refresh or a concurrent edit reached the desk while the command was running.
  const current = getDesk().state?.items.find(row => row.id === id)
  if (current) updateVideoProject(id, await request(`video/status?id=${encodeURIComponent(id)}`), current)
}

function VideoSettings({ settings, busy, locked, submit, onChange, onSave, onCancel, reference }) {
  const disabled = busy || locked
  return <form className="md-storyboard-settings" onSubmit={event => { event.preventDefault(); onSave() }}>
    <label className="md-field"><span>{t('画面比例')}</span><select autoFocus disabled={disabled} value={settings.ratio} onChange={event => onChange('ratio', event.target.value)}>
      {reference ? <option value="">{t('按参考视频比例')}</option> : null}
      <option value="9:16">{t('竖屏 9:16')}</option><option value="16:9">{t('横屏 16:9')}</option>
    </select></label>
    <label className="md-field"><span>{t('每镜时长（秒）')}</span><input disabled={disabled} type="range" min="1" max="60" step="1" value={settings.seconds} onChange={event => onChange('seconds', event.target.value)} /><output>{t('{n} 秒', { n: settings.seconds })}</output></label>
    <label className="md-field"><span>{t('画面风格')}</span><input disabled={disabled} maxLength={300} value={settings.style} placeholder={t('跟随项目简报')} onChange={event => onChange('style', event.target.value)} /></label>
    <div className="md-storyboard-actions">
      <button type="button" className="md-btn is-small" disabled={busy} onClick={onCancel}>{t('取消')}</button>
      <button type="submit" className="md-btn is-small is-primary" disabled={disabled}>{submit}</button>
    </div>
  </form>
}

function ShotDocument({ shot, panel, busy, error, onEdit, onCancel, onChange, onSave, onVideo, onReference }) {
  const locked = TASK_LOCK.has(getShotVideoTask(shot)?.status)
  return <div className="md-shot-panel">
    {panel?.mode === 'edit' ? <form onSubmit={event => { event.preventDefault(); onSave() }}>
      {SHOT_FIELDS.map(([key, label]) => <label key={key} className="md-field"><span>{t(label)}</span>
        <textarea autoFocus={key === 'visual'} rows={key === 'prompt' ? 4 : 2} maxLength={key === 'prompt' ? VIDEO_PROMPT_LIMIT : 1200} disabled={busy || locked}
          value={panel.values[key]} onChange={event => onChange({ ...panel.values, [key]: event.target.value })} />
      </label>)}
      <div className="md-storyboard-actions">
        <button type="button" className="md-btn is-small" disabled={busy} onClick={onCancel}>{t('取消')}</button>
        <button type="submit" className="md-btn is-small is-primary" disabled={busy || locked}>{t('保存分镜')}</button>
      </div>
    </form> : <>
      <p className="md-shot-visual">{shot.visual || shot.prompt}</p>
      {shot.voice ? <p>{shot.voice}</p> : null}
      <div className="md-storyboard-actions">
        <button type="button" className="md-btn is-small" disabled={busy || locked} onClick={onEdit}>{t('编辑分镜')}</button>
        <button type="button" className="md-btn is-small" onClick={onVideo}>{t('打开视频节点')}</button>
        {onReference && <button type="button" className="md-btn is-small" onClick={onReference}>{t('引用')}</button>}
      </div>
    </>}
    {error && <p className="md-idea-hint is-error" role="alert">{error}</p>}
  </div>
}

// The embedded editor uses one connection. Finish the previous project's import before mounting its successor.
let pendingCanvasImport
export const ProjectCanvas = React.forwardRef(function ProjectCanvas({ item, foreground = true, onCard, focus, onFocusDone }, control) {
  const id = item.id
  const destination = useDesk(state=>state.projectCanvasDestination?.itemId === id ? state.projectCanvasDestination : null)
  const [canvas, setCanvas] = React.useState('')
  const [frameLoaded, setFrameLoaded] = React.useState(false)
  const [frameLoading, setFrameLoading] = React.useState(false)
  const [editingVideo, setEditingVideo] = React.useState(false)
  const [connectionId, setConnectionId] = React.useState('')
  const currentConnection = React.useRef('')
  const recentSelection = React.useRef(null)
  const canvasToRestore = React.useRef('')
  const [hasWorkspace, setHasWorkspace] = React.useState(false)
  const [activeDirectory, setActiveDirectory] = React.useState('')
  const [activeCanvas, setActiveCanvas] = React.useState('')
  const [deferredCanvas, setDeferredCanvas] = React.useState('')
  const [waitingForExport,setWaitingForExport] = React.useState(false)
  const [imported, setImported] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const [warnings, setWarnings] = React.useState([])
  const [referenceLinksPending, setReferenceLinksPending] = React.useState(false)
  const [startAttempt, setStartAttempt] = React.useState(0)
  const frame = React.useRef(null)
  const currentEditor = React.useRef(null)
  const active = React.useRef(true)
  const inFlight = React.useRef(false)
  const importedConnection = React.useRef('')
  const reply = React.useRef(null)
  const [graph, setGraph] = React.useState(null)
  const projectDirectory = (graph || item.videoProject?.toonflow)?.directory
  const currentDirectory = React.useRef(projectDirectory)
  currentDirectory.current = projectDirectory
  const projectVisible = Boolean(activeDirectory && activeDirectory === projectDirectory)
  const [boardReady, setBoardReady] = React.useState(false)
  const focusDone = React.useRef(onFocusDone)
  focusDone.current = onFocusDone
  const submittedFocus = React.useRef(null)
  const cardHandler = React.useRef(onCard)
  cardHandler.current = onCard
  const board = React.useMemo(() => graph && (!item.exploreProjectId || graph.textNode) && projectBoard(item, graph), [item, graph])
  const revision = React.useMemo(() => JSON.stringify([
    item.title, item.body, projectMedia(item).map(row => row.src), item.videoProject?.ratio,
    item.videoProject?.shots?.map(shot => [shot.prompt || shot.visual, shot.seconds, getActiveVideoVersionId(shot),
      getShotVideoVersions(shot).map(version => [version.id, version.src]), shot.referenceMaterials?.map(({kind,src})=>[kind,src])]) || [],
  ]), [item])
  const primaryCanvasId = item.videoProject?.toonflow?.canvasId
  const agentVideoRevision = (item.creativeRuns || []).filter(run=>(run.canvasId || primaryCanvasId) === activeCanvas && run.stage === 'execute')
    .flatMap(run=>run.steps.filter(step=>step.nodeId && ['video','footage'].includes(step.recipe?.kind))
      .map(step=>[step.nodeId,step.requestId,step.status,step.versionId,step.error]))
  const syncPrimaryVideos = activeCanvas === primaryCanvasId && agentVideoRevision.length > 0
  const canvasMediaRevision = JSON.stringify([
    ...(item.workflowRuns || []).filter(run=>run.canvasId === activeCanvas && run.nodeId).map(run=>[run.requestId,run.status]),
    ...agentVideoRevision,
    ...(item.creativeImageSets || []).filter(set=>(set.canvasId || item.videoProject?.toonflow?.canvasId) === activeCanvas)
      .flatMap(set=>set.images.filter(row=>row.status === 'completed' && row.src).map(row=>row.src)),
    ...(item.creativeAudioProductions || []).filter(row=>(row.canvasId || item.videoProject?.toonflow?.canvasId) === activeCanvas && row.output?.src)
      .map(row=>row.output.src),
  ])
  const resetEditorBinding = React.useCallback(() => {
    releaseProjectEditor(id,currentEditor.current?.sessionId)
    currentEditor.current = null
    setEditingVideo(false)
    const current = getDesk().activeProjectCanvas
    if (current?.itemId === id && current.editor) setDesk({ activeProjectCanvas:{ ...current, editor:null } })
  }, [id])
  React.useLayoutEffect(() => {
    const present = recentSelection.current
    const selected = present?.directory === activeDirectory && present?.canvasId === activeCanvas ? present : null
    if (foreground && getDesk().focusId === id && projectVisible && activeCanvas) setDesk({ activeProjectCanvas: { itemId: id, canvasId: activeCanvas, connectionId,
      ...(selected && { selectedNodeIds:selected.selectedNodeIds,selectedMediaOutputs:selected.selectedMediaOutputs }),
      ...(currentEditor.current?.canvasId === activeCanvas && { editor:currentEditor.current }) } })
    else if (getDesk().activeProjectCanvas?.itemId === id) setDesk({ activeProjectCanvas: null })
  }, [id, foreground, activeCanvas, activeDirectory, projectVisible, connectionId])
  React.useEffect(() => {
    if (!canvas || !board || activeCanvas !== board.canvasId || imported !== revision) return
    frame.current?.contentWindow?.postMessage({ type: 'deepoperation:project-board', board }, new URL(canvas).origin)
  }, [board, canvas, activeCanvas, imported, revision])
  React.useEffect(() => {
    if (!foreground || !focus || !projectVisible || !graph || !canvas || busy || submittedFocus.current === focus.requestId) return
    const nodeId = (boardReady && board?.targets[focus.target]) || (focus.canvasId && focus.target)
    if (!nodeId) return
    submittedFocus.current = focus.requestId
    frame.current?.contentWindow?.postMessage({ type: 'deepoperation:focus-card', directory: graph.directory,
      canvasId: focus.canvasId || graph.canvasId, nodeId, requestId: focus.requestId, itemId: id }, new URL(canvas).origin)
  }, [foreground, focus, boardReady, board, canvas, busy, id, graph, projectVisible])
  React.useEffect(() => {
    if (!foreground || !destination || !projectVisible || (imported === null && !error) || busy || waitingForExport || !connectionId || !canvas) return
    const target = frame.current?.contentWindow
    if (!target) return
    const origin = new URL(canvas).origin
    const requestId = crypto.randomUUID()
    let settled = false
    const finish = error => {
      settled = true
      if (getDesk().focusId !== id || getDesk().projectCanvasDestination !== destination) return
      setDesk({projectCanvasDestination:null})
      if (error) toast(t(error),{error:true,title:t('无法打开原任务画布')})
    }
    const receive = event => {
      const message = event.data
      if (event.source !== target || event.origin !== origin || message?.type !== 'deepoperation:task-canvas-opened' ||
          message.requestId !== requestId || message.directory !== projectDirectory || message.canvasId !== destination.canvasId) return
      finish(message.error)
    }
    window.addEventListener('message',receive)
    const timer = setTimeout(()=>{
      target.postMessage({type:'deepoperation:cancel-task-canvas',requestId},origin)
      finish(t('打开原任务画布超时，请重试。'))
    },15000)
    target.postMessage({type:'deepoperation:open-task-canvas',requestId,directory:projectDirectory,canvasId:destination.canvasId},origin)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('message',receive)
      if (!settled) target.postMessage({type:'deepoperation:cancel-task-canvas',requestId},origin)
    }
  },[foreground,destination,projectVisible,projectDirectory,imported,error,connectionId,canvas,busy,waitingForExport,id])
  const sendAppearance = React.useCallback(() => {
    const root = frame.current?.closest('.md-root')
    if (!canvas || !frame.current?.contentWindow || !root) return
    const style = getComputedStyle(root)
    const value = name => style.getPropertyValue(name).trim()
    frame.current.contentWindow.postMessage({ type: 'deepoperation:appearance', theme: document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light', palette: {
      background: value('--dsw-alias-bg-base'), surface: value('--dsw-alias-bg-layer-2'),
      text: value('--dsw-alias-label-primary'), secondary: value('--dsw-alias-label-secondary'),
      border: value('--dsw-alias-border-l2'), accent: value('--dsw-alias-link'),
      primary: value('--primary'), primaryText: value('--on-primary'), hover: value('--hover'),
      active: value('--active'), danger: value('--dsw-alias-danger'),
    }, fontFamily: style.fontFamily, radius: Number.parseFloat(value('--r-md')) }, new URL(canvas).origin)
  }, [canvas])

  React.useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      releaseProjectEditor(id,currentEditor.current?.sessionId)
      if (getDesk().activeProjectCanvas?.itemId === id) setDesk({ activeProjectCanvas: null })
    }
  }, [])

  React.useEffect(() => {
    let stopped = false
    async function startCanvas() {
      if (pendingCanvasImport) await pendingCanvasImport.catch(() => {})
      if (stopped) return
      const url = await openToonflowView()
      if (!stopped) setCanvas(url)
    }
    startCanvas().catch(err => { if (!stopped) setError(err.message) })
    return () => { stopped = true }
  }, [startAttempt])

  React.useEffect(() => {
    if (!canvas || !frameLoaded) return undefined
    let stopped = false
    let checking = false
    const expectedPort = Number(new URL(canvas).port)
    async function check() {
      if (document.hidden || stopped || checking) return
      checking = true
      try {
        const { port } = await request('toonflow/status')
        if (stopped || port === expectedPort) return
        stopped = true
        if (projectVisible && activeCanvas) canvasToRestore.current = activeCanvas
        setError('')
        setCanvas('')
        setFrameLoaded(false)
        resetEditorBinding()
        currentConnection.current = ''
        setConnectionId('')
        setHasWorkspace(false)
        setActiveDirectory('')
        setActiveCanvas('')
        setBoardReady(false)
        setImported(null)
        setDeferredCanvas('')
        setStartAttempt(attempt => attempt + 1)
      } catch { /* Keep the current editor during a temporary host disconnect. */ }
      finally { checking = false }
    }
    const timer = setInterval(check, 4000)
    document.addEventListener('visibilitychange', check)
    return () => {
      stopped = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [canvas, frameLoaded, projectVisible, activeCanvas, resetEditorBinding])

  React.useEffect(() => {
    if (!canvas) return undefined
    const targetOrigin = new URL(canvas).origin
    let sourceSyncTimer
    let workflowOnly = true
    const receive = event => {
      if (event.source !== frame.current?.contentWindow || event.origin !== targetOrigin) return
      if (event.data?.type === 'deepoperation:agent-video-sources') {
        const {directory,canvasId} = event.data
        const connectionId = currentConnection.current
        const current = getDesk().activeProjectCanvas
        if (!connectionId || directory !== currentDirectory.current || current?.itemId !== id ||
            current.connectionId !== connectionId || current.canvasId !== canvasId) return
        workflowOnly &&= event.data.workflowOnly === true
        clearTimeout(sourceSyncTimer)
        sourceSyncTimer = setTimeout(()=>{
          const syncOnlyWorkflow = workflowOnly
          workflowOnly = true
          const active = getDesk().activeProjectCanvas
          if (active?.itemId !== id || active.canvasId !== canvasId || active.connectionId !== connectionId) return
          const primary = getDesk().state?.items.find(row=>row.id === id)?.videoProject?.toonflow?.canvasId
          void request('toonflow/import',{id,connectionId,expectedActiveCanvasId:canvasId,
            ...((syncOnlyWorkflow || canvasId !== primary) && {workflowCanvasId:canvasId}),
            ...(syncOnlyWorkflow && {workflowSourcesOnly:true}),reveal:false}).then(data=>{
            const latest = getDesk().activeProjectCanvas
            if (latest?.itemId === id && latest.canvasId === canvasId && latest.connectionId === connectionId && data.warnings?.length) {
              setWarnings(data.warnings)
            }
          }).catch(()=>{})
        },100)
        return
      }
      if (event.data?.type === 'deepoperation:freecut-exported' && event.data.directory === currentDirectory.current) {
        void request('video/freecut/exports/sync',{itemId:id}).catch(()=>{})
      }
      if (event.data?.type === 'deepoperation:freecut' && typeof event.data.active === 'boolean') {
        const { active, directory, canvasId, editorId, sessionId, name, revision, videoCount } = event.data
        if (!directory || directory !== currentDirectory.current || typeof canvasId !== 'string' || typeof editorId !== 'string' ||
            typeof sessionId !== 'string' || !/^[a-f0-9-]{36}$/i.test(sessionId)) return
        if (!active && currentEditor.current?.sessionId !== sessionId) return
        if (!active || currentEditor.current?.sessionId !== sessionId) releaseProjectEditor(id,currentEditor.current?.sessionId)
        currentEditor.current = active ? { editorId, sessionId, name, canvasId,...(Number.isSafeInteger(videoCount) && videoCount >= 0 && {videoCount}),
          revision:typeof revision === 'string' && revision.length <= 256 ? revision : undefined } : null
        setEditingVideo(active)
        const current = getDesk().activeProjectCanvas
        if (current?.itemId === id && current.canvasId === canvasId) setDesk({
          activeProjectCanvas:{ ...current, editor:currentEditor.current },
        })
      }
      if (event.data?.type === 'deepoperation:canvas-loading' && typeof event.data.active === 'boolean') setFrameLoading(event.data.active)
      if (event.data?.type === 'deepoperation:canvas-connected' && typeof event.data.connectionId === 'string' && event.data.connectionId && event.data.connectionId !== currentConnection.current) {
        currentConnection.current = event.data.connectionId
        setConnectionId(event.data.connectionId)
        setError('')
      }
      if (event.data?.type === 'deepoperation:canvas-disconnected' && event.data.connectionId === currentConnection.current) {
        releaseProjectEditor(id,currentEditor.current?.sessionId)
        currentConnection.current = ''
        setConnectionId('')
      }
      if (event.data?.type === 'deepoperation:appearance-ready') sendAppearance()
      if (event.data?.type === 'deepoperation:card-focused' && event.data.itemId === id && event.data.requestId === submittedFocus.current) {
        focusDone.current?.(event.data.requestId)
        if (event.data.error) toast(event.data.error, { error: true, title: '无法定位画布内容' })
      }
      if (event.data?.type === 'deepoperation:board-ready' && event.data.itemId === id) setBoardReady(true)
      if (event.data?.type === 'deepoperation:open-card' && event.data.itemId === id) cardHandler.current?.(event.data.action)
      if (event.data?.type === 'deepoperation:workflow-request') {
        const { requestId, directory, canvasId, nodeId, operation, payload } = event.data
        const current = getDesk().activeProjectCanvas
        const expected = currentDirectory.current
        const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 256
        if (!validId(requestId)) return
        const reply = value => event.source?.postMessage({ type:'deepoperation:workflow-response', requestId, ...value }, targetOrigin)
        if (!expected || directory !== expected || current?.itemId !== id || canvasId !== current.canvasId || !validId(nodeId)) {
          return reply({ error:'画布已切换，请在原工作流节点重试。' })
        }
        let result
        if (operation === 'catalog') result = request('workflows/catalog')
        else if (operation === 'detail' && validId(payload?.workflowId)) result = request('workflows/detail?' + new URLSearchParams({ workflowId:payload.workflowId }))
        else if (operation === 'quote') {
          try { return reply({ result:workflowQuote(payload.spec, payload.inputs) }) }
          catch (error) { return reply({ error:error.message }) }
        }
        else if (operation === 'check' && validId(payload?.requestId)) {
          result = request('workflows/runs?' + new URLSearchParams({ id })).then(({runs})=>{
            const run = runs.find(run=>run.canvasId === canvasId && run.nodeId === nodeId && run.requestId === payload.requestId)
            if (!payload.refresh || !run?.localPort || run.status !== 'unknown') return {run}
            return request('workflows/status?' + new URLSearchParams({id,requestId:run.requestId}))
          })
        }
        else if (operation === 'close-missing' && validId(payload?.requestId)) {
          result = request('workflows/local/close-missing',{id,canvasId,nodeId,requestId:payload.requestId,confirmed:payload.confirmed})
        }
        else if (operation === 'start' && payload && validId(payload.requestId) && validId(payload.workflowId)) {
          const connectionId = currentConnection.current
          if (!connectionId) return reply({ error:'画布正在重新连接，请稍后重试。' })
          result = request('workflows/start', { ...payload, id, canvasId, nodeId, connectionId })
        } else return reply({ error:'工作流操作无效。' })
        void result.then(result => reply({ result })).catch(error => reply({ error:error.message, status:error.status }))
      }
      if (event.data?.type === 'deepoperation:canvas-workspace') setHasWorkspace(true)
      if (event.data?.type === 'deepoperation:canvas-selection') {
        const {directory,canvasId,nodeIds,mediaOutputs}=event.data
        if (typeof directory !== 'string' || typeof canvasId !== 'string' || !Array.isArray(nodeIds) ||
            !nodeIds.every(value=>typeof value === 'string' && value.length > 0 && value.length <= 256)) return
        const current=getDesk().activeProjectCanvas
        const previous=recentSelection.current
        const nextSelection=new Set(nodeIds.slice(0,100))
        const selectedNodeIds=previous?.directory === directory && previous?.canvasId === canvasId
          ? previous.selectedNodeIds.filter(nodeId=>nextSelection.delete(nodeId)) : []
        const selectedMediaOutputs=Array.isArray(mediaOutputs) ? mediaOutputs.slice(0,100) : undefined
        const selection={directory,canvasId,selectedNodeIds:[...selectedNodeIds,...nextSelection],selectedMediaOutputs}
        recentSelection.current=selection
        if (current?.itemId === id && current.connectionId === currentConnection.current &&
            current.canvasId === canvasId && directory === currentDirectory.current) {
          setDesk({activeProjectCanvas:{...current,selectedNodeIds:selection.selectedNodeIds,selectedMediaOutputs}})
        }
        return
      }
      if (event.data?.type === 'deepoperation:active-canvas' && typeof event.data.directory === 'string' && typeof event.data.canvasId === 'string') {
        setActiveDirectory(event.data.directory)
        setHasWorkspace(true)
        setActiveCanvas(event.data.canvasId)
      }
      if (event.data?.type === 'deepoperation:canvas-flushed' && event.data.id === reply.current?.id) {
        reply.current.finish(event.data.error)
      }
      if (event.data?.type === 'deepoperation:select-video-version') {
        const { itemId, index, versionId, id: requestId } = event.data
        if (itemId !== id || !Number.isSafeInteger(index) || index < 0 || typeof versionId !== 'string' || !versionId || versionId.length > 128 ||
            typeof requestId !== 'string' || requestId.length > 128) return
        const expected = getDesk().state?.items.find(row => row.id === id)
        const respond = (error, selectionRevision) => event.source.postMessage({
          type:'deepoperation:video-version-selected', id:requestId, error, selectionRevision,
        },targetOrigin)
        void request('video/version', { id, index, versionId }).then(async data => {
          const updated = data.state?.items.find(row => row.id === id)
          await applyVideoCommand(id, updated, expected)
          respond('',data.selectionRevision)
        }).catch(error => respond(error?.message || '切换视频版本失败。'))
      }
    }
    const observer = new MutationObserver(sendAppearance)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme', 'class', 'style'] })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
    window.addEventListener('message', receive)
    return () => {
      clearTimeout(sourceSyncTimer)
      observer.disconnect()
      window.removeEventListener('message', receive)
      reply.current?.finish()
    }
  }, [canvas, id, sendAppearance])

  React.useEffect(() => {
    if (!frameLoaded || connectionId) return
    const timeout = setTimeout(() => setError(t('视频画布尚未连接，请等待页面加载后重试。')), 15000)
    return () => clearTimeout(timeout)
  }, [frameLoaded, connectionId])

  React.useImperativeHandle(control, () => ({
    async flush() {
      const target = frame.current?.contentWindow
      if (!hasWorkspace || !target || !canvas) return
      const id = crypto.randomUUID()
      return new Promise((resolve, reject) => {
        const finish = error => {
          clearTimeout(timeout)
          reply.current = null
          if (error) reject(new Error(error))
          else resolve()
        }
        const timeout = setTimeout(() => finish(t('保存画布超时，请重试。')), 8000)
        reply.current = { id, finish }
        target.postMessage({ type: 'deepoperation:flush-canvas', id }, new URL(canvas).origin)
      })
    },
  }), [canvas, hasWorkspace])

  const importProject = React.useCallback(async () => {
    if (!connectionId || inFlight.current || !active.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    const pending = request('toonflow/import', { id, connectionId, reveal: imported === null, restoreCanvasId: canvasToRestore.current || undefined })
    pendingCanvasImport = pending
    try {
      const data = await pending
      if (active.current && connectionId === currentConnection.current) {
        setWaitingForExport(Boolean(data.waitingForExport))
        if (data.waitingForExport) return
        setReferenceLinksPending(data.referenceLinksPending === true)
        if (data.deferred) { setDeferredCanvas(data.canvasId); setWarnings(data.warnings || []); return }
        canvasToRestore.current = ''
        setDeferredCanvas('')
        importedConnection.current = connectionId
        setGraph(data.graph)
        setImported(revision)
        setWarnings(data.warnings || [])
      }
    } catch (err) {
      if (active.current && connectionId === currentConnection.current) setError(err.message)
    } finally {
      if (pendingCanvasImport === pending) pendingCanvasImport = undefined
      inFlight.current = false
      if (active.current) setBusy(false)
    }
  }, [id, connectionId, imported, revision])

  React.useEffect(() => {
    if (foreground && frameLoaded && connectionId && !busy && !error && !waitingForExport && (imported !== revision || importedConnection.current !== connectionId) &&
        (!deferredCanvas || deferredCanvas === activeCanvas)) void importProject()
  }, [foreground, frameLoaded, connectionId, busy, error, waitingForExport, imported, revision, importProject, deferredCanvas, activeCanvas])
  React.useEffect(()=>{
    if (!foreground || !waitingForExport || busy || error) return
    const timer = setTimeout(importProject,1800)
    return ()=>clearTimeout(timer)
  },[foreground,waitingForExport,busy,error,importProject])
  React.useEffect(() => {
    if (!foreground || !frameLoaded || !connectionId || !projectVisible || !activeCanvas || imported === null) return
    let current = true
    void (async () => {
      if (canvasMediaRevision === '[]') {
        const { runs } = await request('workflows/runs?' + new URLSearchParams({ id }))
        if (!current || !runs.some(run => run.canvasId === activeCanvas && run.nodeId)) return
      }
      const data = await request('toonflow/import',{id,connectionId,expectedActiveCanvasId:activeCanvas,
        ...(!syncPrimaryVideos && {workflowCanvasId:activeCanvas}),reveal:false})
      if (current && data.warnings?.length) setWarnings(data.warnings)
    })().catch(error => { if (current && error.status !== 403) toast(error.message, { error:true, title:'同步生成结果失败' }) })
    return () => { current = false }
  }, [id, foreground, connectionId, activeCanvas, frameLoaded, projectVisible, imported, canvasMediaRevision, syncPrimaryVideos])

  async function retry() {
    if (connectionId && projectVisible) { void importProject(); return }
    if (projectVisible && activeCanvas) {
      try { await control?.current?.flush() }
      catch (err) { setError(err.message); return }
      canvasToRestore.current = activeCanvas
    }
    currentConnection.current = ''
    resetEditorBinding()
    setConnectionId('')
    setCanvas('')
    setFrameLoaded(false)
    setHasWorkspace(false)
    setActiveDirectory('')
    setActiveCanvas('')
    setDeferredCanvas('')
    setBoardReady(false)
    setImported(null)
    setError('')
    setStartAttempt(attempt => attempt + 1)
  }

  const connecting = frameLoading || !projectVisible || (imported === null && !error)
  return <section className={`md-project-graph${connecting ? ' is-connecting' : ''}${editingVideo ? ' is-editing-video' : ''}`} aria-label={t('无限画布')} aria-busy={!error && (connecting || busy)}>
    {canvas ? <iframe key={startAttempt} ref={frame} title={t('无限画布')} src={canvas} allow="clipboard-write" referrerPolicy="no-referrer"
      onLoad={() => {
        currentConnection.current = ''
        recentSelection.current = null
        resetEditorBinding()
        setConnectionId('')
        setHasWorkspace(false)
        setActiveDirectory('')
        setActiveCanvas('')
        setBoardReady(false)
        setImported(null)
        setDeferredCanvas('')
        setFrameLoaded(true)
        sendAppearance()
        frame.current?.contentWindow?.postMessage({ type: 'deepoperation:request-connection' }, new URL(canvas).origin)
      }} /> : null}
    {connecting || error || warnings.length ? <div className={`md-project-graph-status${connecting && !error ? ' is-loading' : ''}`}>
      {error ? <>
        <p role="alert">{error}</p>
        <button type="button" className="md-btn is-small" onClick={retry}>{t('重试')}</button>
      </> : waitingForExport ? <p role="status">{t('正在后台导出成片，完成后会打开原画布。')}</p>
        : connecting ? <Loading label={t('正在加载画布…')} compact={false} /> : null}
      {warnings.length ? <p role="status">{warnings.join(' ')}</p> : null}
      {referenceLinksPending && <button type="button" className="md-btn is-small" onClick={retry} disabled={busy}>{t('重试同步')}</button>}
    </div> : null}
  </section>
})

export function useVideoProjectStatus(id, generating) {
  const [planning, setPlanning] = React.useState(null)
  const previousStage = React.useRef(null)
  React.useEffect(() => {
    let stopped = false
    let inFlight = false
    let timer
    async function poll() {
      if (stopped || document.hidden || inFlight) return
      inFlight = true
      const expected = getDesk().state?.items.find(row => row.id === id)
      try {
        const data = await request(`video/status?id=${encodeURIComponent(id)}`)
        if (!stopped) {
          updateVideoProject(id, data, expected)
          setPlanning(data.planning)
          const finished = previousStage.current && !data.planning
          previousStage.current = data.planning
          if (finished && !getDesk().thinking) {
            const before = getDesk().state.chat
            const { state } = await request('state')
            if (!stopped && !getDesk().thinking && getDesk().state.chat === before) {
              setDesk(s => ({ state: { ...s.state, chat: state.chat } }))
            }
          }
        }
      } catch { /* 后台任务仍由主机继续处理。 */ }
      inFlight = false
      if (!stopped && !document.hidden) timer = setTimeout(poll, generating || previousStage.current ? 3000 : 15000)
    }
    function visibilityChanged() {
      clearTimeout(timer)
      if (!document.hidden) void poll()
    }
    document.addEventListener('visibilitychange', visibilityChanged)
    void poll()
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', visibilityChanged)
    }
  }, [id, generating])
  return planning
}

export function VideoStudio({ item, onReference, onVideo, shotIndex }) {
  const id = item.id
  const project = item.videoProject
  const saved = getDesk().videoDrafts[id]
  const [settingsDraft, setSettingsDraft] = React.useState(saved?.settings || null)
  const [panel, setPanel] = React.useState(() => {
    if (saved?.panel?.index === shotIndex && saved.panel.mode === 'edit') return saved.panel
    const shot = project?.shots?.[shotIndex]
    if (!shot) return null
    const values = Object.fromEntries(SHOT_FIELDS.map(([key]) => [key, shot[key] || '']))
    return { index: shotIndex, mode: 'edit', values, expected: { ...values } }
  })
  const [busy, setBusy] = React.useState(null)
  const [error, setError] = React.useState(null)
  const requestInFlight = React.useRef(false)
  const shots = project?.shots || []
  const reference = item.videoIntent === 'reference'
  const settings = settingsDraft || project || FALLBACK_SETTINGS
  const hasStarted = shots.some(shot => shot.video || shot.videoTask)
  const parametersLocked = shots.some(shot => (shot.video && shot.video.status !== 'failed') || shot.videoTask)
  const canUseDraftShots = !reference && !shots.length && item.production?.shots?.length > 0
  const planning = busy === 'plan'

  function remember(nextSettings, nextPanel) {
    setSettingsDraft(nextSettings)
    setPanel(nextPanel)
    const savedSettings = nextSettings?.dirty ? nextSettings : null
    const savedPanel = nextPanel?.dirty ? nextPanel : null
    setDesk(current => {
      if (!savedSettings && !savedPanel && !current.videoDrafts[id]) return {}
      const videoDrafts = { ...current.videoDrafts }
      if (savedSettings || savedPanel) videoDrafts[id] = { settings: savedSettings, panel: savedPanel }
      else delete videoDrafts[id]
      return { videoDrafts }
    })
  }

  async function execute(key, path, input) {
    if (requestInFlight.current) return false
    requestInFlight.current = true
    setBusy(key)
    setError(null)
    const expected = getDesk().state?.items.find(row => row.id === id)
    const submittedDraft = getDesk().videoDrafts[id]
    try {
      const data = await request(path, { id, ...input })
      const updated = data.state?.items.find(row => row.id === id)
      await applyVideoCommand(id, updated, expected)
      return getDesk().videoDrafts[id] === submittedDraft
    } catch (err) {
      setError({ key, message: err.message })
      toast(err.message || t('请稍后重试。'), { error: true, title: t(key === 'plan' ? '分镜生成失败' : '视频操作失败') })
      return false
    } finally {
      requestInFlight.current = false
      setBusy(null)
    }
  }

  function parameters(values) {
    return { ratio: values.ratio, seconds: Number(values.seconds), style: (values.style || '').trim() }
  }

  async function plan(source) {
    if (shots.length && !window.confirm(t('重新生成会替换当前分镜。继续吗？'))) return
    const values = parameters(settings)
    if (reference && ((!settingsDraft && !shots.length) || !values.ratio)) delete values.ratio
    if (await execute('plan', 'video/storyboard', { ...values, source: reference ? 'reference' : source })) remember(null, null)
  }

  async function saveSettings() {
    if (!shots.length) return plan()
    const saved = await execute('settings', 'video/storyboard/save', { ...parameters(settings), shots: shots.map(() => ({})) })
    if (saved) remember(null, panel)
  }

  function editShot(index) {
    const values = Object.fromEntries(SHOT_FIELDS.map(([key]) => [key, shots[index][key] || '']))
    setError(null)
    remember(settingsDraft, { index, mode: 'edit', values, expected: { ...values } })
  }

  async function saveShot(index) {
    const current = getDesk().state?.items.find(row => row.id === id)?.videoProject
    if (!current?.shots[index]) {
      setError({ key: index, message: t('分镜已变化，请重新打开。') })
      return
    }
    const saved = await execute(index, 'video/storyboard/save', {
      ...parameters(current), shots: current.shots.map((_, i) => i === index ? panel.values : {}),
      expectedShot: { index, ...panel.expected },
    })
    if (saved) remember(settingsDraft, null)
  }

  return <section className="md-storyboard" aria-label={t('分镜与视频')}>
    <style>{css}</style>
    {shotIndex == null ? <header className="md-storyboard-head">
      <div>
        <h2>{t('分镜与视频')}</h2>
        {!settingsDraft ? <p className="md-storyboard-summary">{[shots.length ? t('{n} 镜', { n: shots.length }) : '', reference && !shots.length ? t('按参考视频比例') : settings.ratio, t('默认每镜 {n} 秒', { n: settings.seconds }), settings.style].filter(Boolean).join(' · ')}</p> : null}
      </div>
      <div className="md-storyboard-actions">
        {!parametersLocked && !settingsDraft ? <button type="button" className="md-btn is-small" disabled={busy !== null || panel?.dirty} onClick={() => { setError(null); setSettingsDraft(parameters(reference && !shots.length ? { ...settings, ratio: '' } : settings)) }}>{t('视频设置')}</button> : null}
        {canUseDraftShots ? <button type="button" className="md-btn is-small" disabled={busy !== null || Boolean(settingsDraft)} onClick={() => plan('production')}>{t('沿用稿件分镜')}</button> : null}
        {!hasStarted && !settingsDraft ? <button type="button" className="md-btn is-small is-primary" disabled={busy !== null || panel?.dirty} onClick={() => plan()}><Icon name="spark" size={13} />{t(planning ? (reference ? '正在分析参考片并生成分镜…' : '正在生成分镜…') : shots.length ? '重新生成分镜' : reference ? '分析参考片并生成分镜' : '生成分镜')}</button> : null}
      </div>
    </header> : null}
    {shotIndex == null && project?.referenceNotice ? <p className="md-storyboard-summary">{t(project.referenceNotice)}</p> : null}
    {shotIndex == null && project?.referenceSummary ? <p className="md-storyboard-summary">{t('参考视频')} · {project.referenceSummary.duration} {t('秒')}{project.referenceSummary.tempo ? ` · ${project.referenceSummary.tempo} BPM` : ''}</p> : null}
    {settingsDraft ? <VideoSettings settings={settingsDraft} busy={busy !== null} locked={parametersLocked} reference={reference && !shots.length}
      submit={t(shots.length ? '保存设置' : planning ? '正在生成分镜…' : '生成分镜')}
      onChange={(key, value) => remember({ ...settingsDraft, [key]: value, dirty: true }, panel)}
      onSave={saveSettings} onCancel={() => { remember(null, panel); setError(null) }} /> : null}
    {error && typeof error.key === 'string' ? <p className="md-idea-hint is-error" role="alert">{error.message}</p> : null}
    {shotIndex != null && shots[shotIndex] ? <ShotDocument shot={shots[shotIndex]} panel={panel} busy={busy !== null}
      error={error?.key === shotIndex ? error.message : null} onEdit={() => editShot(shotIndex)} onSave={() => saveShot(shotIndex)}
      onCancel={() => { remember(settingsDraft, null); setError(null) }}
      onChange={values => remember(settingsDraft, { ...panel, values, dirty: true })}
      onVideo={() => onVideo(shotIndex)} onReference={onReference && (() => onReference(shots[shotIndex], shotIndex))} /> : !shots.length ? <div className="md-storyboard-empty">
      <Icon name="film" size={22} />
      <p role={planning ? 'status' : undefined}>{t(planning ? '正在根据项目素材设计分镜…' : '生成分镜后，可逐镜编辑、预览和生成视频。')}</p>
    </div> : null}
  </section>
}
