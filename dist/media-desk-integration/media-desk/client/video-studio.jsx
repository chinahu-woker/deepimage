import React from 'react'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { getActiveVideoVersionId, getShotVideoTask, getShotVideoVersions } from '../src/video-versions.js'
import { projectBoard, projectMedia } from '../src/project-board.js'
import { getDesk, request, setDesk, toast, openToonflowView } from './desk.js'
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
export const ProjectCanvas = React.forwardRef(function ProjectCanvas({ item, onCard, focus, onFocusDone }, control) {
  const id = item.id
  const [canvas, setCanvas] = React.useState('')
  const [frameLoaded, setFrameLoaded] = React.useState(false)
  const [frameLoading, setFrameLoading] = React.useState(false)
  const [connectionId, setConnectionId] = React.useState('')
  const currentConnection = React.useRef('')
  const canvasToRestore = React.useRef('')
  const [hasWorkspace, setHasWorkspace] = React.useState(false)
  const [activeDirectory, setActiveDirectory] = React.useState('')
  const [activeCanvas, setActiveCanvas] = React.useState('')
  const [deferredCanvas, setDeferredCanvas] = React.useState('')
  const [imported, setImported] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const [warnings, setWarnings] = React.useState([])
  const [startAttempt, setStartAttempt] = React.useState(0)
  const frame = React.useRef(null)
  const active = React.useRef(true)
  const inFlight = React.useRef(false)
  const reply = React.useRef(null)
  const [graph, setGraph] = React.useState(null)
  const projectVisible = Boolean(activeDirectory && activeDirectory === (graph || item.videoProject?.toonflow)?.directory)
  const [boardReady, setBoardReady] = React.useState(false)
  const focusDone = React.useRef(onFocusDone)
  focusDone.current = onFocusDone
  const submittedFocus = React.useRef(null)
  const cardHandler = React.useRef(onCard)
  cardHandler.current = onCard
  const board = React.useMemo(() => graph && projectBoard(item, graph), [item, graph])
  const revision = React.useMemo(() => JSON.stringify([
    item.title, item.body, projectMedia(item).map(row => row.src), item.videoProject?.ratio,
    item.videoProject?.shots?.map(shot => [shot.prompt || shot.visual, shot.seconds, getActiveVideoVersionId(shot), getShotVideoVersions(shot).map(version => [version.id, version.src])]) || [],
  ]), [item])
  React.useEffect(() => {
    if (projectVisible && activeCanvas) setDesk({ activeProjectCanvas: { itemId: id, canvasId: activeCanvas } })
    else if (getDesk().activeProjectCanvas?.itemId === id) setDesk({ activeProjectCanvas: null })
  }, [id, activeCanvas, projectVisible])
  React.useEffect(() => {
    if (!canvas || !board || activeCanvas !== board.canvasId || imported !== revision) return
    frame.current?.contentWindow?.postMessage({ type: 'deepoperation:project-board', board }, new URL(canvas).origin)
  }, [board, canvas, activeCanvas, imported, revision])
  React.useEffect(() => {
    if (!focus || !boardReady || !board || !canvas || busy || submittedFocus.current === focus.requestId) return
    const nodeId = board.targets[focus.target] || (focus.canvasId ? focus.target : null)
    if (!nodeId) return
    submittedFocus.current = focus.requestId
    frame.current?.contentWindow?.postMessage({ type: 'deepoperation:focus-card', directory: board.directory,
      canvasId: focus.canvasId || board.canvasId, nodeId, requestId: focus.requestId, itemId: id }, new URL(canvas).origin)
  }, [focus, boardReady, board, canvas, busy, id])
  const sendAppearance = React.useCallback(() => {
    const root = frame.current?.closest('.md-root')
    if (!canvas || !frame.current?.contentWindow || !root) return
    const style = getComputedStyle(root)
    const value = name => style.getPropertyValue(name).trim()
    frame.current.contentWindow.postMessage({ type: 'deepoperation:appearance', theme: document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light', palette: {
      background: value('--dsw-alias-bg-base'), surface: value('--dsw-alias-bg-layer-2'),
      text: value('--dsw-alias-label-primary'), secondary: value('--dsw-alias-label-secondary'),
      border: value('--dsw-alias-border-l2'), accent: value('--dsw-alias-link'),
    } }, new URL(canvas).origin)
  }, [canvas])

  React.useEffect(() => {
    active.current = true
    return () => { active.current = false; if (getDesk().activeProjectCanvas?.itemId === id) setDesk({ activeProjectCanvas: null }) }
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
  }, [canvas, frameLoaded, projectVisible, activeCanvas])

  React.useEffect(() => {
    if (!canvas) return undefined
    const targetOrigin = new URL(canvas).origin
    const receive = event => {
      if (event.source !== frame.current?.contentWindow || event.origin !== targetOrigin) return
      if (event.data?.type === 'deepoperation:canvas-loading' && typeof event.data.active === 'boolean') setFrameLoading(event.data.active)
      if (event.data?.type === 'deepoperation:canvas-connected' && typeof event.data.connectionId === 'string' && event.data.connectionId && event.data.connectionId !== currentConnection.current) {
        currentConnection.current = event.data.connectionId
        setConnectionId(event.data.connectionId)
        setError('')
      }
      if (event.data?.type === 'deepoperation:canvas-disconnected' && event.data.connectionId === currentConnection.current) {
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
      if (event.data?.type === 'deepoperation:canvas-workspace') setHasWorkspace(true)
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
        const respond = error => event.source.postMessage({ type: 'deepoperation:video-version-selected', id: requestId, error }, targetOrigin)
        void request('video/version', { id, index, versionId }).then(async data => {
          const updated = data.state?.items.find(row => row.id === id)
          await applyVideoCommand(id, updated, expected)
          respond('')
        }).catch(error => respond(error?.message || '切换视频版本失败。'))
      }
    }
    const observer = new MutationObserver(sendAppearance)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme', 'class', 'style'] })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
    window.addEventListener('message', receive)
    return () => {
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

  const importProject = React.useCallback(async (sync = false, reveal = false) => {
    if (!connectionId || inFlight.current || !active.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    const pending = request('toonflow/import', { id, connectionId, sync, syncMaterials: sync, reveal: reveal || sync || imported === null, restoreCanvasId: canvasToRestore.current || undefined })
    pendingCanvasImport = pending
    try {
      const data = await pending
      if (active.current && connectionId === currentConnection.current) {
        if (data.deferred) { setDeferredCanvas(data.canvasId); return }
        canvasToRestore.current = ''
        setDeferredCanvas('')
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
    if (frameLoaded && !busy && !error && imported !== revision && (!deferredCanvas || deferredCanvas === activeCanvas)) void importProject()
  }, [frameLoaded, busy, error, imported, revision, importProject, deferredCanvas, activeCanvas])

  async function retry() {
    if (connectionId && projectVisible) { void importProject(); return }
    if (projectVisible && activeCanvas) {
      try { await control?.current?.flush() }
      catch (err) { setError(err.message); return }
      canvasToRestore.current = activeCanvas
    }
    currentConnection.current = ''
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
  return <section className={`md-project-graph${connecting ? ' is-connecting' : ''}`} aria-label={t('无限画布')} aria-busy={!error && (connecting || busy)}>
    {canvas ? <iframe key={startAttempt} ref={frame} title={t('无限画布')} src={canvas} allow="clipboard-write" referrerPolicy="no-referrer"
      onLoad={() => {
        currentConnection.current = ''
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
      </> : connecting ? <Loading label={t('正在加载画布…')} compact={false} /> : null}
      {warnings.length ? <p role="status">{warnings.join(' ')}</p> : null}
    </div> : null}
    {!connecting && imported !== null ? <button type="button" className="md-btn is-small md-project-graph-sync" disabled={busy} onClick={() => {
      if (window.confirm(t('同步会用本项目更新节点画布中的简报和分镜。继续吗？'))) void importProject(true)
    }}>{busy ? <Loading label={t('正在同步项目…')} /> : t('同步项目')}</button> : null}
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
