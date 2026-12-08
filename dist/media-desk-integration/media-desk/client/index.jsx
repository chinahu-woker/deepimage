// dsh-media-desk 浏览器半片：侧栏入口 + main 全局面板。
import React from 'react'
import brandMark from '../../assets/do-mark.svg'
import { ProjectHome } from './projects.jsx'
import { ContentView } from './content.jsx'
import { captureFiles, captureUrl, dispatchOps, getDesk, loadDesk, request, setDesk, undo, useDesk, watchProduction } from './desk.js'
import { InsightsView } from './insights.jsx'
import { loadPublishingPlanningAccounts, PublishingAccountPlanning } from './planning.jsx'
import { StyleView } from './style.jsx'
import { ScheduleView } from './schedule.jsx'
import { SettingsPanel } from './settings.jsx'
import { Studio } from './studio.jsx'
import css from './styles.css'
import { subscribeLang, t, useLang } from './i18n.js'
import { Dialog, FormDialog, Icon, IconButton, Toast } from './ui.jsx'
import { CreativeSkillDraftDialog } from './creativeSkillDraft.jsx'
import { CreativeBatchCanvas } from './creativeBatchCanvas.jsx'
import { CreativeTasks, CreativeTasksButton, useCreativeTasks } from './creativeTasks.jsx'
import { hideCanvasSessions } from './harness-workspace-list.js'
import { Loading } from './loading.jsx'
import {useBackgroundTasks} from './backgroundTasks.js'
import {MediaImportProgress} from './MediaImportProgress.jsx'

export { relayVideoInputs } from '../../src/video-pricing.js'
export { connectErrorNotices } from './desk.js'
export {connectTaskNotices} from './desk.js'

const PANEL_ID = 'deepoperation'
let hostLayout = null
export function openPluginUpdates() {
  setDesk({ view: 'tools', focusId: null, settingsOpen: 'management' })
}

export function openGateway(options = {}) {
  const { view, focusId, loginReturn } = getDesk()
  setDesk({ view: 'login', settingsOpen: false, gatewayRequest: { rememberPassword: options?.rememberPassword }, loginReturn: view === 'login' ? loginReturn : { view, focusId } })
}

export function finishLogin() {
  const destination = getDesk().loginReturn || { view: 'home', focusId: null }
  setDesk({ ...destination, gatewayRequest: null, loginReturn: null })
}

const NAV = [
  { id: 'home', label: '创作' },
  { id: 'content', label: '内容发布' },
  { id: 'insights', label: '复盘' },
  { id: 'style', label: '技能与风格' },
  { id: 'publish', label: '账号' },
  { id: 'tools', label: '工具' },
]

const VIEWS = { schedule: ScheduleView, insights: InsightsView, style: StyleView }

function CaptureDialog() {
  const capture = useDesk(s => s.capture)
  const [tab, setTab] = React.useState('text')
  const [text, setText] = React.useState('')
  const [url, setUrl] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const fileInput = React.useRef(null)
  React.useEffect(() => {
    if (!capture) return
    setTab(capture.tab ?? 'text')
    setText('')
    setUrl('')
  }, [capture])
  if (!capture) return null
  const close = () => setDesk({ capture: null })
  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    if (tab === 'link' && url.trim()) {
      const id = await captureUrl(url.trim())
      if (id) close()
    } else if (tab === 'quote' || tab === 'text') {
      const value = text.trim()
      if (value) {
        await dispatchOps([{ op: 'add_item', kind: tab === 'quote' ? 'quote' : 'note', title: tab === 'quote' ? value : value.split(/[。！？\n]|[.!?](?=\s|$)/)[0].slice(0, 40), body: tab === 'quote' ? '' : value }], { label: t('记下灵感') })
        close()
      }
    }
    setBusy(false)
  }
  const tabs = [['text', t('笔记')], ['quote', t('金句')], ['link', t('链接')], ['file', t('图片/视频')]]
  return (
    <Dialog title={t('记下一个灵感')} onClose={close} width={480}>
      <div className="md-capture-tabs" role="tablist">
        {tabs.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={tab === id} className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <form className="md-form" onSubmit={save}>
        {tab === 'link' ? (
          <label className="md-field">
            <span>{t('链接')}</span>
            <input type="url" required value={url} onChange={e => setUrl(e.target.value)} placeholder="https://" />
            <small>{t('会自动读取页面的标题、简介和封面。')}</small>
          </label>
        ) : tab === 'file' ? (
          <button type="button" className="md-dropzone" onClick={() => fileInput.current?.click()}>
            <Icon name="upload" size={22} />
            <span>{t('选择图片或视频')}</span>
            <input ref={fileInput} type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" onChange={async (e) => { const files = [...e.target.files]; close(); await captureFiles(files) }} />
          </button>
        ) : (
          <label className="md-field">
            <span>{tab === 'quote' ? t('这句话') : t('想法')}</span>
            <textarea rows={4} required value={text} onChange={e => setText(e.target.value)} placeholder={tab === 'quote' ? t('好的选题不是想出来的……') : t('想到什么就写什么，之后再让助手补全。')} />
          </label>
        )}
        {tab === 'file' ? null : (
          <div className="md-form-foot">
            <span style={{ flex: 1 }} />
            <button type="button" className="md-btn" onClick={close}>{t('取消')}</button>
            <button type="submit" className="md-btn is-primary" disabled={busy}>{busy ? t('保存中…') : t('保存灵感')}</button>
          </div>
        )}
      </form>
    </Dialog>
  )
}

function SampleBadge() {
  const hasSample = useDesk(s => s.state.items.some(i => i.sample))
  if (!hasSample) return null
  return (
    <button type="button" className="md-sample" title={t('现在看到的内容都是示例，可以一键清空')} onClick={() => setDesk({
      dialog: {
        title: t('清空示例数据'),
        submitLabel: t('清空'),
        fields: [],
        onSubmit: () => dispatchOps([{ op: 'clear_samples' }], { label: t('清空示例数据') }),
      },
    })}>{t('示例数据 · 清空')}</button>
  )
}

const emptySubscribe = () => () => {}
const emptySnapshot = () => null

function Desk({ DefaultModels, PublishWorkspace, PlatformPost, OperationTools, OperationLogin, SkillManager, mediaForm, publishing }) {
  // 切换语言时整棵树重新渲染
  useLang()
  const ready = useDesk(s => Boolean(s.state))
  const error = useDesk(s => s.error)
  const selectedView = useDesk(s => s.view)
  const loginReturn = useDesk(s => s.loginReturn)
  const mediaSnapshot = React.useSyncExternalStore(
    mediaForm ? mediaForm.subscribe.bind(mediaForm) : emptySubscribe,
    mediaForm ? mediaForm.getSnapshot.bind(mediaForm) : emptySnapshot,
    mediaForm ? mediaForm.getSnapshot.bind(mediaForm) : emptySnapshot,
  )
  const authMissing = Boolean(OperationLogin && mediaSnapshot?.status === 'ready' && !mediaSnapshot.value?.newApiAccount?.id)
  const isLogin = selectedView === 'login' || authMissing
  const view = isLogin ? loginReturn?.view || 'home' : selectedView
  const canUndo = useDesk(s => s.canUndo)
  const settingsOpen = useDesk(s => s.settingsOpen)
  const gatewayRequest = useDesk(s => s.gatewayRequest)
  const hasVideoDrafts = useDesk(s => Object.keys(s.videoDrafts).length > 0)
  const activeProductions = useDesk(s => (s.state?.items || []).filter(item => {
    const production = item.production
    return production?.status === 'running' || [production?.cover, ...(production?.images || []), ...(production?.shots || [])].some(asset => ['pending', 'running'].includes(asset?.status))
  }).map(item => item.id).join(' '))
  const rootRef = React.useRef(null)
  const backgroundTaskQueue=useDesk(s=>Boolean(s.backgroundTaskQueue))
  useBackgroundTasks(rootRef,ready && !isLogin)
  const planningTrigger = React.useRef(null)
  const [publishingPlanning, setPublishingPlanning] = React.useState(null)
  const [width, setWidth] = React.useState(1600)
  const [visitedPanels, setVisitedPanels] = React.useState([])
  const narrow = width < 1020

  React.useEffect(() => { loadDesk() }, [])
  React.useEffect(() => {
    if (publishingPlanning || !planningTrigger.current) return
    planningTrigger.current.focus({ preventScroll: true })
    planningTrigger.current = null
  }, [publishingPlanning])
  React.useEffect(() => {
    const stop = activeProductions.split(' ').filter(Boolean).map(watchProduction)
    return () => stop.forEach(cancel => cancel())
  }, [activeProductions])
  React.useEffect(() => {
    if (!hasVideoDrafts) return undefined
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasVideoDrafts])
  React.useEffect(()=>{if(view === 'schedule')setDesk({view:'content',contentMode:'calendar'})},[view])
  React.useEffect(() => { if (view === 'content') setVisitedPanels(old => old.includes('content') ? old : [...old, 'content']) }, [view])
  React.useEffect(() => {
    if (!settingsOpen) return
    setVisitedPanels(old => old.includes('tools') ? old : [...old, 'tools'])
    setDesk({ view: 'tools', focusId: null })
  }, [settingsOpen])
  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  React.useEffect(() => {
    const onKey = (event) => {
      if(event.defaultPrevented)return
      const canvas=event.target.closest?.('.md-canvas-workspace,.md-project-canvas-workspace')
      if(canvas?.getClientRects().length)return
      if((event.target===document.body || event.target===document.documentElement) && [...document.querySelectorAll('.md-canvas-workspace,.md-project-canvas-workspace')].some(workspace=>workspace.getClientRects().length && !workspace.closest('[hidden],[inert]')))return
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable
      if ((event.metaKey || event.ctrlKey) && event.key === 'z' && !event.shiftKey && !typing && canUndo) {
        event.preventDefault()
        undo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canUndo])

  // 创作 Agent 只在项目画布中显示；展开画布时默认折叠宿主左侧边栏。
  const focused = useDesk(s => Boolean(s.focusId))
  const wasFocused = React.useRef(false)
  React.useEffect(() => {
    const opening = focused && !wasFocused.current
    wasFocused.current = focused
    if (!opening || !hostLayout?.toggleSidebar) return
    const frame = rootRef.current?.closest('#root > div > div')
    const sidebar = frame?.firstElementChild
    if (sidebar && sidebar.getBoundingClientRect().width > 120) hostLayout.toggleSidebar()
  }, [focused])
  const creationHome = view === 'home' && !focused
  const creativeTasks = useCreativeTasks(ready && creationHome && !isLogin)
  const external = view === 'publish' || view === 'tools'
  const Active = VIEWS[view]
  return (
    <div className={`md-root ${narrow ? 'is-narrow' : ''} ${width < 780 ? 'is-compact' : ''}`} ref={rootRef}>
      <style>{css}</style>
      <div className="md-ambient" aria-hidden="true" />
      {isLogin && OperationLogin ? <main className="md-login-panel"><OperationLogin loginRequest={gatewayRequest} onAuthenticated={finishLogin} /></main> : null}
      <div className={`md-main ${focused ? 'is-project-open' : creationHome ? 'is-creation-home' : ''}`} hidden={isLogin}>
        <header className="md-topbar" data-window-drag="">
          <nav className="md-nav" aria-label={t('工作台导航')}>
            {NAV.filter(entry => entry.id !== 'publish' || PublishWorkspace).filter(entry => entry.id !== 'tools' || OperationTools).map(entry => (
              <button type="button" key={entry.id} className={view === entry.id ? 'is-on' : ''} title={t(entry.label)} aria-label={t(entry.label)} aria-current={view === entry.id ? 'page' : undefined} onClick={() => {
                if (entry.id === 'publish' || entry.id === 'tools') setVisitedPanels(old => old.includes(entry.id) ? old : [...old, entry.id])
                setDesk({ view: entry.id, focusId: null, ...(entry.id === 'insights' ? { insightsSection: 'metrics', planningDestination: null } : {}) })
              }}><span>{t(entry.label)}</span></button>
            ))}
          </nav>
          <span style={{ flex: 1 }} />
          {ready && !external ? <SampleBadge /> : null}
          {canUndo && !external ? <IconButton icon="undo" label={t('撤销上一步')} onClick={undo} /> : null}
          {ready && creationHome && !isLogin && <CreativeTasksButton open={creativeTasks.open} onClick={creativeTasks.launch} />}
          <IconButton icon="gear" label={t('设置')} onClick={() => setDesk({ settingsOpen: true })} />
        </header>
        <main className="md-content">
          {error ? (
            <div className="md-page"><p className="md-muted" role="alert">{t('工作台加载失败：{error}', { error })}</p><button type="button" className="md-btn" onClick={loadDesk}>{t('重试')}</button></div>
          ) : ready ? <>
            <div className="md-project-route" hidden={view !== 'home'}><ProjectHome /></div>
            {Active ? <Active key={view} publishing={publishing} SkillManager={SkillManager} /> : null}
            {(visitedPanels.includes('content') || view === 'content') ? <div className="md-retained-content" hidden={view !== 'content'}><ContentView publishing={publishing} PlatformPost={PlatformPost} /></div> : null}
            {PublishWorkspace && (visitedPanels.includes('publish') || view === 'publish') ? <div className="md-integrated-panel md-account-page" hidden={view !== 'publish'}>
              <PublishWorkspace mode="accounts" active={view === 'publish' && !isLogin} loadAccountArtwork={loadPublishingPlanningAccounts} onAccountPlanning={(target, trigger) => {
                planningTrigger.current = trigger
                setPublishingPlanning(target)
              }} />
            </div> : null}
            {OperationTools && (visitedPanels.includes('tools') || view === 'tools') ? <div className="md-integrated-panel" hidden={view !== 'tools'}><OperationTools active={!isLogin && view === 'tools'} openSettings={settingsOpen} onSettingsOpened={() => setDesk({ settingsOpen: false })} onLogin={openGateway} WorkbenchSettings={SettingsPanel} defaultModels={DefaultModels} /></div> : null}
          </> : <div className="md-loading"><Loading label={t('正在铺开灵感…')} compact={false} /></div>}
        </main>
        {ready ? <Studio /> : null}
        {creativeTasks.open && <CreativeTasks onClose={creativeTasks.close} />}
      </div>
      {ready && !isLogin && backgroundTaskQueue && <CreativeTasks onClose={()=>setDesk({backgroundTaskQueue:false})}/>}
      <div className="md-retained-ui" hidden={isLogin}>
        {ready ? <CaptureDialog /> : null}
        {publishingPlanning ? <PublishingAccountPlanning target={publishingPlanning} onClose={() => setPublishingPlanning(null)} /> : null}
        <FormDialog />
        <CreativeSkillDraftDialog />
      </div>
      <Toast />
      {ready && !isLogin ? <MediaImportProgress/> : null}
      {ready && !isLogin ? <CreativeBatchCanvas /> : null}
    </div>
  )
}

function PanelIcon({ size = 24 }) {
  const mask = `url(${JSON.stringify(brandMark)}) center / contain no-repeat`
  return <span aria-hidden="true" style={{ display: 'inline-block', flexShrink: 0, width: size, height: size, transform: 'scale(1.25)', backgroundColor: 'currentColor', mask, WebkitMask: mask }} />
}

export const inject = ['slots']

export function apply(ctx, { DefaultModels, PublishWorkspace, PlatformPost, OperationTools, OperationLogin, SkillManager, mediaForm, publishing } = {}) {
  ctx.inject(['layout'], child => {
    hostLayout = child.layout
    return () => { if (hostLayout === child.layout) hostLayout = null }
  })
  ctx.inject(['sessions'], child => {
    child.effect(() => hideCanvasSessions(child,signal => request('chat/owned-sessions',undefined,{signal})), 'deepOperation: scope canvas conversations')
  })
  const DeskPanel = () => <Desk DefaultModels={DefaultModels} PublishWorkspace={PublishWorkspace} PlatformPost={PlatformPost} OperationTools={OperationTools} OperationLogin={OperationLogin} SkillManager={SkillManager} mediaForm={mediaForm} publishing={publishing} />
  ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, DeskPanel))
  // 侧栏的名字只在注册时读一次，换语言时重新注册
  ctx.effect(() => {
    let release = null
    const mount = () => {
      release?.()
      release = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 5,
        label: () => 'deepOperation',
      }, PanelIcon))
    }
    mount()
    const off = subscribeLang(mount)
    return () => { off(); release?.() }
  }, 'dsh-media-desk: sidebar entry')
}

export { syncedVideoReferenceLimits } from '../../src/reference-limits.js'
