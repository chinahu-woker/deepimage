import { generationJobsForThread } from './agent-activity.jsx'
import { Loading } from './loading.jsx'
import { ChatDivider } from './chat-divider.jsx'
import { ProjectOverlays } from './studio/ProjectOverlays.jsx'
import { useStudioProject } from './studio/use-project.js'
import { ApprovalCards } from './studio/ApprovalCards.jsx'
import { GenerationPermission } from './studio/GenerationPermission.jsx'
import { approvalState, conversationApprovals } from '../src/studio/approval-display.js'
import { ResourceViewer } from './studio/ResourceOutputs.jsx'
import { ProjectThreadSwitcher } from './studio/ProjectThreadSwitcher.jsx'
// 创作项目共用同一份简报、素材、分镜与对话。
import React from 'react'
import { boardDocument } from '../src/project-board.js'
import { chatKey } from '../src/project-chat.js'
import { ChatPanel } from './chat.jsx'
import { downloadCover } from './cover.js'
import { WorkflowPanel } from './workflows.jsx'
import { ProjectMaterials } from './projects.jsx'
import { ProjectDeliveries } from './projectDeliveries.jsx'
import { CreativeTasks, CreativeTasksButton, useCreativeTasks } from './creativeTasks.jsx'
import { ReferencePicker } from './reference-picker.jsx'
import { cancelProduce, closeItem, dispatchOps, getDesk, projectChatStorageKey, regenAsset, request, revealSaved, runProduce, saveProduced, setDesk, toast, useDesk } from './desk.js'
import { plural, t } from './i18n.js'
import { Icon, IconButton } from './ui.jsx'
import { ProjectCanvas, useVideoProjectStatus, VideoStudio } from './video-studio.jsx'
import { DramaWorkspace, DramaShotActions } from './drama-workspace.jsx'
import { SPRING_SNAP, SPRING_SOFT, fmtWhen, reducedMotion, renderMarkdown, textLength, toLocalInput } from './util.js'

const isBusy = asset => ['pending', 'running'].includes(asset?.status)

function unescapeJson(text) {
  try {
    return JSON.parse(`"${text}"`)
  } catch {
    return text
  }
}

function AutoText({ value, onCommit, className, label, disabled }) {
  const [draft, setDraft] = React.useState(value ?? '')
  const ref = React.useRef(null)
  React.useEffect(() => setDraft(value ?? ''), [value])
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [draft])
  return (
    <textarea ref={ref} rows={1} aria-label={label} className={className} value={draft} disabled={disabled}
      onChange={e => setDraft(e.target.value)} onBlur={() => { if (draft.trim() && draft !== (value ?? '')) onCommit(draft) }} />
  )
}

function askAbout(label, text = '') {
  setDesk({ chatQuote: { label, text }, studioDock: true })
}

/** 一张图。空的时候只有底色和淡淡的记号，不放文字。 */
function Plate({ asset, paper = false, mark = null, alt = '', onOpen, onRetry }) {
  const status = asset?.status ?? 'idle'
  const clickable = Boolean(asset?.src && onOpen)
  const retry = onRetry && ['failed', 'skipped', 'idle'].includes(status) && !asset?.src
  return (
    <div className={`md-plate ${paper ? 'is-paper' : 'is-wash'} ${clickable ? 'is-clickable' : ''}`} data-status={status} onClick={clickable ? onOpen : undefined} role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} onKeyDown={clickable ? (event) => { if (event.key === 'Enter') onOpen(event) } : undefined} aria-label={clickable ? t('查看 {name}', { name: alt }).trim() : undefined}>
      {asset?.src ? <img key={asset.src} src={asset.src} alt={alt} draggable={false} /> : mark ? <span className="md-plate-mark" aria-hidden="true">{mark}</span> : null}
      {['pending', 'running'].includes(status) ? <span className="md-asset-loading"><Loading label={t(status === 'pending' ? '等待生成' : '正在生成…')} /></span> : null}
      {retry ? <button type="button" className="md-plate-failed" title={asset?.error} onClick={(event) => { event.stopPropagation(); onRetry() }}><Icon name="refresh" size={12} />{status === 'failed' ? t('没画成，重画') : t('画这张')}</button>
        : status === 'failed' ? <span className="md-plate-failed" title={asset.error}><Icon name="refresh" size={12} />{t('没画成')}</span> : null}
    </div>
  )
}

/** 进度：放在对话栏里，像助手在汇报。 */
function ProgressCard({ production, live, settings }) {
  const running = production.status === 'running'
  const ready = settings?.imageReady || (production.cover && !production.needsProvider)
  const isPost = production.format === 'post'
  const words = textLength(production.article || live?.text || '')
  const visuals = [production.cover, ...(production.images ?? [])].filter(Boolean)
  const shots = production.shots ?? []
  const count = list => list.filter(a => a.src).length
  const planned = production.stage !== 'brief'
  const steps = [
    { label: t('标题和封面字'), done: planned, active: !planned },
    { label: isPost ? '正文' : production.article ? t('脚本 {n} 字', { n: words, s: plural(words, '', 's') }) : words ? t('正在写 {n} 字', { n: words, s: plural(words, '', 's') }) : t('脚本'), done: Boolean(production.article), active: planned && !production.article },
    ...(ready ? [
      { label: t('封面和配图 {done}/{total}', { done: count(visuals), total: visuals.length || 1 + (settings?.imageCount ?? 2) }), done: planned && visuals.length > 0 && !visuals.some(isBusy), active: visuals.some(isBusy) },
      ...(!isPost ? [{ label: shots.length || settings?.shotCountMode === 'fixed' ? t('分镜 {done}/{total}', { done: count(shots), total: shots.length || settings?.shotCount || 0 }) : t('正在设计分镜'), done: planned && shots.length > 0 && !shots.some(isBusy), active: shots.some(isBusy) || !planned }] : []),
    ] : []),
  ]
  return (
    <div className="md-progress-card">
      {steps.map((step, index) => (
        <div key={index} className={`md-progress-step ${step.done ? 'is-done' : step.active && running ? 'is-active' : ''}`}>
          <i>{step.done ? <Icon name="check" size={10} stroke={2.6} /> : null}</i>
          <span>{step.active && running ? <Loading label={step.label} /> : step.label}</span>
        </div>
      ))}
      {running ? <button type="button" className="md-link-btn" onClick={() => cancelProduce(production.id)}>{t('取消')}</button> : null}
    </div>
  )
}

function MaterialSection({ item, live, settings, onReference }) {
  const production = item.production
  const running = production?.status === 'running'
  return (
    <div className="md-workspace-card">
      <ProjectMaterials item={item} locked={running} onReference={onReference} />
      {running ? <ProgressCard production={{ ...production, id: item.id }} live={live} settings={settings} /> : null}
      {production?.status === 'failed' ? <p className="md-idea-hint is-error">{production.error}</p> : null}
      {production?.notice ? <p className="md-idea-hint">{production.notice}</p> : null}
    </div>
  )
}

/** 视频封面：画面叠大字。没有画面时是一张渐变的纯文字封面。 */
function Poster({ production, item, onOpen, onRetry }) {
  const src = production?.cover?.src ?? (!production ? item.media?.poster ?? (item.media?.src && item.kind !== 'video' ? item.media.src : null) : null)
  const text = production?.stage === 'brief' ? '' : production?.coverText || production?.title || ''
  const status = production?.cover?.status ?? 'idle'
  return (
    <div className={`md-poster ${src ? '' : 'is-type'}`} data-status={status} onClick={production?.cover?.src ? onOpen : undefined} role={production?.cover?.src ? 'button' : undefined}>
      {['pending', 'running'].includes(status) ? <span className="md-asset-loading"><Loading label={t(status === 'pending' ? '等待生成' : '正在生成…')} /></span> : null}
      {src ? <img key={src} src={src} alt={t(production?.format === 'post' ? '图文封面' : '视频封面')} draggable={false} /> : null}
      {text ? <b>{text}</b> : null}
      {onRetry && ['failed', 'skipped'].includes(status) ? <button type="button" className="md-plate-failed" title={production?.cover?.error} onClick={(event) => { event.stopPropagation(); onRetry() }}><Icon name="refresh" size={12} />{status === 'failed' ? t('封面没画成，重画') : t('画封面')}</button> : null}
    </div>
  )
}

function Stat({ icon, value, unit }) {
  return <span className="md-hero-stat"><Icon name={icon} size={13} /><b>{value}</b>{unit}</span>
}

/** 主视觉：渐变底、大标题、数字，右边是视频封面和配图的拼贴。 */
function HeroTile({ item, live, onView }) {
  const settings = useDesk(s => s.settings)
  const production = item.production
  const running = production?.status === 'running'
  const isPost = production?.format === 'post'
  const liveTitle = production?.stage === 'brief' && live?.title ? unescapeJson(live.title) : null
  const title = liveTitle ?? production?.title ?? item.title
  const words = textLength(production?.article || live?.text || '')
  const shots = production?.shots ?? []
  const seconds = shots.reduce((sum, shot) => sum + (shot.seconds ?? 0), 0)
  const images = production?.images ?? []
  const done = production?.status === 'done'
  const pictures = [production?.cover, ...images].filter(a => a?.src).length
  const showFigures = settings?.imageReady || images.some(a => a?.src)
  const [saving, setSaving] = React.useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(`# ${production.title}\n\n${production.article}`)
    toast(t(isPost ? '正文已复制' : '脚本已复制'))
  }
  const save = async () => {
    setSaving(true)
    await saveProduced(item.id)
    setSaving(false)
  }
  const again = () => setDesk({
    dialog: {
      title: t('重新成稿'),
      submitLabel: t('重新生成'),
      fields: [{ name: 'note', label: t('现在的文章、封面和分镜会被替换，也会再消耗一次模型额度。'), type: 'hidden' }],
      onSubmit: () => runProduce(item.id),
    },
  })
  const figures = images.length ? images : [null, null].slice(0, settings?.imageCount ?? 2)
  return (
    <section className={`md-tile md-tile-hero ${running ? 'is-running' : ''}`}>
      <div className="md-hero-copy">
        <AutoText className={`md-hero-title ${production ? '' : 'is-idle'}`} label={t('标题')} value={title} disabled={!done} onCommit={next => dispatchOps([{ op: 'update_production', id: item.id, title: next }], { label: t('修改标题'), silent: true })} />
        <div className="md-hero-stats">
          {words ? <Stat icon="pen" value={words} unit={t('字', { s: plural(words, '', 's') })} /> : null}
          {shots.length ? <Stat icon="film" value={shots.length} unit={t('镜', { s: plural(shots.length, '', 's') })} /> : null}
          {seconds ? <Stat icon="clock" value={seconds} unit={t('秒')} /> : null}
          {pictures ? <Stat icon="image" value={pictures} unit={t('张图', { s: plural(pictures, '', 's') })} /> : null}
        </div>
        {done ? (
          <div className="md-hero-actions">
            <button type="button" className="md-pill is-primary" onClick={copy}><Icon name="copy" size={14} />{t(isPost ? '复制正文' : '复制脚本')}</button>
            <button type="button" className="md-pill" onClick={save} disabled={saving}><Icon name="save" size={14} />{saving ? t('保存中…') : t('保存')}</button>
            <button type="button" className="md-pill" onClick={() => downloadCover({ src: production.cover?.src, text: production.coverText || production.title }, production.title).catch(err => toast(err.message, { error: true }))}><Icon name="image" size={14} />{t('下载封面')}</button>
            <label className="md-pill md-date-pill">
              <Icon name="calendar" size={14} />{item.scheduledAt ? fmtWhen(item.scheduledAt) : t('排期')}
              <input type="datetime-local" aria-label={t('排期')} value={toLocalInput(item.scheduledAt)} onClick={(event) => { try { event.currentTarget.showPicker() } catch { /* 不支持时用原生交互 */ } }} onChange={(event) => {
                const when = event.target.value ? new Date(event.target.value).toISOString() : null
                dispatchOps([{ op: 'schedule_item', id: item.id, scheduledAt: when }], { label: t('修改排期'), silent: true })
              }} />
            </label>
          </div>
        ) : null}
      </div>
      <div className="md-collage">
        <div className="md-collage-main"><Poster production={production} item={item} onOpen={() => onView('cover')} onRetry={settings?.imageReady && production?.status === 'done' && production.cover ? () => regenAsset(item.id, 'cover') : undefined} /></div>
        {showFigures ? figures.map((image, i) => <div key={i} className={`md-collage-side is-${i}`}><Plate asset={image} alt={image?.caption ?? t('配图 {n}', { n: i + 1 })} onOpen={image?.src ? () => onView(`image:${i}`) : undefined} onRetry={image && settings?.imageReady && production?.status === 'done' ? () => regenAsset(item.id, `image:${i}`) : undefined} /></div>) : null}
      </div>
      <div className="md-hero-corner">
        {production?.savedAt ? <IconButton icon="folder" label={t('打开保存的文件夹')} onClick={() => revealSaved(item.id)} /> : null}
        {done && !isPost ? <IconButton icon="refresh" label={t('重新成稿')} onClick={again} /> : null}
        <IconButton icon="gear" label={t('设置')} onClick={() => setDesk({ settingsOpen: true })} />
        <IconButton icon="trash" label={t('删除这条灵感')} onClick={() => {
          dispatchOps([{ op: 'delete_item', id: item.id }], { label: t('删除《{title}》', { title: item.title.slice(0, 10) }) })
          closeItem()
        }} />
      </div>
    </section>
  )
}

/** 把配图插回文章：优先放到对应小标题那一节的末尾。 */
function ArticleBody({ production, text, onView }) {
  const sections = React.useMemo(() => text.split(/\n(?=##\s)/).map(part => ({ text: part, heading: /^##\s+(.+)/.exec(part)?.[1]?.trim() ?? '' })), [text])
  const images = production?.images ?? []
  const placed = React.useMemo(() => {
    const map = new Map()
    images.forEach((image, i) => {
      if (!image.src) return
      let at = sections.findIndex(s => image.anchor && s.heading === image.anchor)
      if (at < 0) at = Math.min(sections.length - 1, Math.round(((i + 1) * sections.length) / (images.length + 1)))
      if (!map.has(at)) map.set(at, [])
      map.get(at).push({ image, i })
    })
    return map
  }, [images, sections])
  return (
    <div className="md-article">
      {sections.map((section, index) => (
        <React.Fragment key={index}>
          {/* renderMarkdown 会先转义，模型输出里的 HTML 不会执行 */}
          <div className="md-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(section.text) }} />
          {(placed.get(index) ?? []).map(({ image, i }) => (
            <figure key={i} className="md-article-figure">
              <Plate asset={image} alt={image.caption} onOpen={() => onView(`image:${i}`)} />
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          ))}
        </React.Fragment>
      ))}
    </div>
  )
}

function ArticleTile({ item, live, open, onToggle, onView, tileRef }) {
  const production = item.production
  const running = production?.status === 'running'
  const isPost = production?.format === 'post'
  const articleLabel = t(isPost ? '正文' : '脚本')
  const scroller = React.useRef(null)
  const [editing, setEditing] = React.useState(false)
  const [picked, setPicked] = React.useState(null)
  const script = isPost ? undefined : item.drafts?.script?.text
  const article = script || production?.article || ''
  const [draft, setDraft] = React.useState(article)
  React.useEffect(() => setDraft(article), [article])
  const text = article || (live?.text ?? '').replace(/^\s*#\s+.*\n?/, '')
  const streaming = running && !article
  React.useEffect(() => {
    if (streaming && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [text, streaming])
  // 写完之后回到开头，从第一句读起
  React.useEffect(() => {
    if (article && scroller.current) scroller.current.scrollTop = 0
  }, [Boolean(article)]) // eslint-disable-line react-hooks/exhaustive-deps
  const saving = React.useRef(false)
  const save = async () => {
    if (saving.current) return
    if (draft !== article) {
      saving.current = true
      const result = await dispatchOps([!script && production?.article ? { op: 'update_production', id: item.id, article: draft } : { op: 'save_draft', id: item.id, format: 'script', text: draft, keepIdea: item.status === 'idea' }], { label: t('修改文章'), silent: true })
      saving.current = false
      if (!result || result.errors?.length) return
    }
    setEditing(false)
  }
  const copy = async () => {
    await navigator.clipboard.writeText(article)
    toast(t(isPost ? '正文已复制' : '脚本已复制'))
  }
  // 选中一段，交给助手改
  const onMouseUp = () => {
    const selection = window.getSelection()
    const value = selection?.toString().trim()
    if (!value || value.length < 4 || !article || !scroller.current?.contains(selection.anchorNode)) {
      setPicked(null)
      return
    }
    const rect = selection.getRangeAt(0).getBoundingClientRect()
    const box = tileRef.current.getBoundingClientRect()
    setPicked({ text: value, x: Math.max(70, Math.min(rect.left - box.left + rect.width / 2, box.width - 70)), y: rect.top - box.top })
  }
  const words = textLength(text)
  return (
    <>
      <header className="md-tile-head">
        <h2>{articleLabel}</h2>
        <span className="md-grow" />
        {article ? (
          <>
            {editing ? <button type="button" className="md-btn is-small" onClick={save}><Icon name="check" size={13} />{t('完成')}</button> : <IconButton icon="edit" label={t('直接修改')} onClick={() => setEditing(true)} />}
            <IconButton icon="copy" label={t(isPost ? '复制正文' : '复制脚本')} onClick={copy} />
            <IconButton icon={open ? 'close' : 'expand'} label={open ? t('收起') : t('放大阅读')} onClick={onToggle} />
          </>
        ) : null}
      </header>
      {editing ? (
        <textarea className="md-article-edit" aria-label={articleLabel} value={draft} onChange={e => setDraft(e.target.value)} onBlur={save} />
      ) : text ? (
        <div className="md-article-scroll" ref={scroller} onMouseUp={onMouseUp} onScroll={() => setPicked(null)}>
          {open || isPost ? <ArticleBody production={production} text={text} onView={onView} /> : <div className="md-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />}
        </div>
      ) : (
        <div className={`md-skeleton ${running ? '' : 'is-still'}`} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
      )}
      {picked ? (
        <button type="button" className="md-pick" style={{ left: picked.x, top: picked.y }} onMouseDown={e => e.preventDefault()} onClick={() => {
          askAbout(t('这段'), picked.text)
          setPicked(null)
          window.getSelection()?.removeAllRanges()
        }}><Icon name="chat" size={12} />{t('让助手改这段')}</button>
      ) : null}
      {words && streaming ? <span className="md-tile-foot">{t('{n} 字', { n: words, s: plural(words, '', 's') })}</span> : null}
    </>
  )
}

function ShotsTile({ item, live, count, open, onToggle, onView }) {
  const imageReady = useDesk(s => s.settings?.imageReady)
  const shots = item.production?.shots ?? []
  const visuals = live?.visuals ?? []
  // 策划案还在写的时候，分镜说明已经一格一格出现了
  const cells = shots.length ? shots : Array.from({ length: Math.max(count, visuals.length) }, (_, i) => ({ no: i + 1, visual: visuals[i] ? unescapeJson(visuals[i]) : '', status: item.production?.status === 'running' ? 'pending' : 'idle' }))
  const copy = async () => {
    const table = shots.map((s, i) => t('{no}. {shot}｜{sec} 秒\n画面：{visual}\n口播：{voice}', { no: i + 1, shot: t(s.shot), sec: s.seconds, visual: s.visual, voice: s.voice })).join('\n\n')
    await navigator.clipboard.writeText(table)
    toast(t('分镜脚本已复制'))
  }
  const total = shots.reduce((sum, shot) => sum + (shot.seconds ?? 0), 0)
  return (
    <>
      <header className="md-tile-head">
        <h2>{t('分镜头脚本')}</h2>
        {total ? <span className="md-tile-meta">{t('约 {n} 秒', { n: total })}</span> : null}
        <span className="md-grow" />
        {shots.length ? (
          <>
            <IconButton icon="copy" label={t('复制分镜脚本')} onClick={copy} />
            <IconButton icon={open ? 'close' : 'expand'} label={open ? t('收起') : t('放大')} onClick={onToggle} />
          </>
        ) : null}
      </header>
      <div className="md-shots" style={{ '--rows2': Math.ceil(cells.length / 2), '--rows3': Math.ceil(cells.length / 3) }}>
        {cells.map((shot, index) => (
          <figure key={index} className="md-shot">
            <Plate asset={shot} paper alt={shot.visual} mark={String(shot.no ?? index + 1).padStart(2, '0')} onOpen={shot.src ? () => onView(`shot:${index}`) : undefined} onRetry={imageReady && item.production?.status === 'done' && shot.prompt !== undefined ? () => regenAsset(item.id, `shot:${index}`) : undefined} />
            <figcaption>
              <span className="md-shot-meta"><b>{String(shot.no ?? index + 1).padStart(2, '0')}</b>{shot.shot ? ` ${t(shot.shot)} · ${t('{n} 秒', { n: shot.seconds })}` : ''}</span>
              <p>{shot.voice || shot.visual}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}

function assetList(production) {
  return [
    ...(production?.cover?.src || production?.cover ? [{ target: 'cover', asset: production.cover, label: t('视频封面') }] : []),
    ...(production?.images ?? []).map((asset, i) => ({ target: `image:${i}`, asset, label: t('配图 {n}', { n: i + 1 }), note: asset.caption })),
    ...(production?.shots ?? []).map((asset, i) => ({ target: `shot:${i}`, asset, label: t('第 {n} 镜', { n: i + 1 }), note: [asset.visual, asset.voice].filter(Boolean).join(' · '), paper: true })),
  ]
}

/** 查看大图：左右键切换，可以重画、下载，或者让助手改。 */
function Viewer({ item, target, onChange, onClose }) {
  const imageReady = useDesk(s => s.settings?.imageReady)
  const list = assetList(item.production).filter(row => row.asset?.src || isBusy(row.asset))
  const index = Math.max(0, list.findIndex(row => row.target === target))
  const current = list[index]
  const ref = React.useRef(null)
  React.useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'ArrowRight' && list[index + 1]) onChange(list[index + 1].target)
      if (event.key === 'ArrowLeft' && list[index - 1]) onChange(list[index - 1].target)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [index, list, onChange, onClose])
  React.useLayoutEffect(() => {
    if (reducedMotion()) return
    ref.current?.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: SPRING_SNAP.duration, easing: SPRING_SNAP.easing })
  }, [])
  if (!current) return null
  return (
    <div className="md-viewer" role="dialog" aria-label={current.label} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="md-viewer-card" ref={ref}>
        <div className={`md-viewer-image ${current.paper ? 'is-paper' : ''}`}>
          {current.asset.src ? <img key={current.asset.src} src={current.asset.src} alt={current.label} /> : null}
          {isBusy(current.asset) ? <span className="md-viewer-busy"><Loading label={t('正在重画…')} /></span> : null}
        </div>
        <footer>
          <div className="md-viewer-text"><b>{current.label}</b>{current.note ? <span>{current.note}</span> : null}</div>
          <IconButton icon="chevL" label={t('上一张')} disabled={!list[index - 1]} onClick={() => list[index - 1] && onChange(list[index - 1].target)} />
          <IconButton icon="chevR" label={t('下一张')} disabled={!list[index + 1]} onClick={() => list[index + 1] && onChange(list[index + 1].target)} />
          <button type="button" className="md-pill" onClick={() => { askAbout(current.label); onClose() }}><Icon name="chat" size={13} />{t('让助手改')}</button>
          {imageReady ? <button type="button" className="md-pill" disabled={isBusy(current.asset)} onClick={() => regenAsset(item.id, current.target)}><Icon name="refresh" size={13} />{t('重画')}</button> : null}
          {current.asset.src ? <a className="md-pill" href={current.asset.src} download><Icon name="save" size={13} />{t('下载')}</a> : null}
          <IconButton icon="close" label={t('关闭')} onClick={onClose} />
        </footer>
      </div>
    </div>
  )
}

function Sheet({ item, live }) {
  const settings = useDesk(s => s.settings)
  const [open, setOpen] = React.useState(null)
  const [viewing, setViewing] = React.useState(null)
  const bento = React.useRef(null)
  const tiles = React.useRef({})
  const articleRef = React.useRef(null)
  const origin = React.useRef(null)
  const closing = React.useRef(false)

  const expand = (name) => {
    const box = bento.current.getBoundingClientRect()
    const rect = tiles.current[name].getBoundingClientRect()
    origin.current = { left: `${rect.left - box.left}px`, top: `${rect.top - box.top}px`, width: `${rect.width}px`, height: `${rect.height}px` }
    setOpen(name)
  }
  const collapse = React.useCallback(() => {
    setOpen((name) => {
      if (!name || closing.current) return name
      const el = tiles.current[name]
      if (reducedMotion() || !el || !origin.current) return null
      closing.current = true
      const box = bento.current.getBoundingClientRect()
      const animation = el.animate([{ left: '0px', top: '0px', width: `${box.width}px`, height: `${box.height}px` }, origin.current], { duration: SPRING_SNAP.duration, easing: SPRING_SNAP.easing, fill: 'forwards' })
      animation.onfinish = () => {
        closing.current = false
        animation.cancel()
        setOpen(null)
      }
      return name
    })
  }, [])
  const toggle = name => (open === name ? collapse() : expand(name))

  // 格子从原位放大到铺满
  React.useLayoutEffect(() => {
    if (!open || !origin.current || reducedMotion()) return
    const box = bento.current.getBoundingClientRect()
    tiles.current[open]?.animate([origin.current, { left: '0px', top: '0px', width: `${box.width}px`, height: `${box.height}px` }], { duration: SPRING_SOFT.duration, easing: SPRING_SOFT.easing })
  }, [open])

  React.useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape' && !viewing) {
        event.preventDefault()
        collapse()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, viewing, collapse])

  const tile = name => ({
    ref: (el) => {
      tiles.current[name] = el
      if (name === 'article') articleRef.current = el
    },
    className: `md-tile md-tile-${name} ${open === name ? 'is-open' : ''}`,
  })
  return (
    <div className="md-sheet">
      <div className={`md-bento ${open ? 'has-open' : ''}`} ref={bento}>
        <HeroTile item={item} live={live} onView={setViewing} />
        <section {...tile('article')}>
          <ArticleTile item={item} live={live} open={open === 'article'} onToggle={() => toggle('article')} onView={setViewing} tileRef={articleRef} />
        </section>
        <section {...tile('shots')}>
          <ShotsTile item={item} live={live} count={settings?.shotCountMode === 'fixed' ? settings.shotCount : 0} open={open === 'shots'} onToggle={() => toggle('shots')} onView={setViewing} />
        </section>
      </div>
      {viewing ? <Viewer item={item} target={viewing} onChange={setViewing} onClose={() => setViewing(null)} /> : null}
    </div>
  )
}

function BoardDocumentEditor({ item, action, close }) {
  const doc = boardDocument(item, action)
  const [edit, setEdit] = React.useState(null)
  const [saving, setSaving] = React.useState(false)
  if (!doc) return <p role="status">这张卡片的内容已变化，请重新打开。</p>
  const saved = Object.fromEntries(doc.fields.map(({ key }) => [key, doc.owner[key] || '']))
  const values = doc.locked || !edit ? saved : edit.values
  const dirty = Boolean(edit && Object.keys(values).some(key => edit.values[key] !== edit.expected[key]))
  async function save(event) {
    event.preventDefault()
    if (saving || doc.locked || !dirty) return
    setSaving(true)
    const result = await dispatchOps([{ op: 'edit_canvas_document', id: item.id, target: action, expected: edit.expected, values }], { label: '编辑画布内容', silent: true })
    setSaving(false)
    if (result && !result.errors?.length) close()
  }
  return <form className="md-form" onSubmit={save}>
    {doc.owner.src && doc.assetTarget ? <img className="md-board-art" src={doc.owner.src} alt="当前画稿" /> : null}
    {doc.fields.map(({ key, label, limit }) => <label className="md-field" key={key}><span>{label}</span>
      <textarea rows={doc.fields.length > 1 ? 3 : 10} maxLength={limit} value={values[key]} readOnly={doc.locked}
        onChange={event => setEdit({ expected: edit?.expected || saved, values: { ...values, [key]: event.target.value } })} /></label>)}
    <div className="md-form-foot">
      {doc.assetTarget && <button type="button" className="md-btn" disabled={saving || dirty || doc.locked} onClick={() => regenAsset(item.id, doc.assetTarget)}>{doc.locked ? '生成中' : doc.owner.src ? '重新生图' : '生成图片'}</button>}
      <button type="submit" className="md-btn is-primary" disabled={!dirty || saving || doc.locked}>{saving ? '保存中…' : '保存修改'}</button>
    </div>
  </form>
}

function ProjectWorkspace({ item, live, settings, foreground }) {
  const creativeTasks = useCreativeTasks(foreground,item.id)
  const chatOpen = useDesk(s => s.studioDock)
  const timeline = useDesk(s => s.activeProjectCanvas?.itemId === item.id ? s.activeProjectCanvas.editor : null)
  const editingTimeline = !!timeline
  const model = useDesk(s => s.model)
  const [inspector, setInspector] = React.useState('')
  const [showDeliveries,setShowDeliveries] = React.useState(false)
  const [resourcePreview,setResourcePreview]=React.useState(null)
  const deliveryTrigger = React.useRef(null)
  const showWorkflows = () => setInspector('workflows')
  const [focus, setFocus] = React.useState(null)
  const [picker, setPicker] = React.useState(null)
  const [savingReference, setSavingReference] = React.useState(false)
  const canvas = React.useRef(null)
  const leaving = React.useRef(false)
  const shots = item.videoProject?.shots || []
  const production = item.production
  const running = production?.status === 'running'
  const hasDraft = Boolean(item.drafts?.script?.text || production?.article || running)
  const draftLabel = t(production?.format === 'post' ? '图文稿' : '脚本与稿件')
  const storageKey = projectChatStorageKey(item.id)
  const [selectedThread, selectThread] = React.useState(() => localStorage.getItem(storageKey) || 'main')
  const destinationThread = useDesk(state=>state.projectChatDestination?.itemId === item.id ? state.projectChatDestination.threadId : undefined)
  React.useLayoutEffect(() => {
    if (foreground) selectThread(destinationThread || localStorage.getItem(storageKey) || 'main')
    else { setPicker(null); setShowDeliveries(false);setResourcePreview(null) }
  }, [foreground, storageKey, destinationThread])
  const threads = [{ id:'main' }, ...(item.chatThreads || [])]
  const threadId = threads.some(row => row.id === selectedThread) ? selectedThread : 'main'
  const studioProject=useStudioProject(item.id,foreground)
  const generationPermissionMode=studioProject.project?.generationPermissionModes?.[threadId]
  const approvals=conversationApprovals(studioProject.project,item.id,threadId,studioProject.decisions)
  const actionableApprovals=approvals.filter(row=>{
    const action=studioProject.decisions[row.id]
    const view=approvalState(row,studioProject.project,action)
    return view.canApprove || view.canReject || view.canRetry || view.canRecover || action?.busy
  })
  const approvalKey=approvals.map(row=>row.id).join(':')
  const seenApprovals=React.useRef(new Set())
  React.useEffect(()=>{
    if(!foreground)return
    const incoming=approvals.filter(row=>!seenApprovals.current.has(row.id))
    for(const row of incoming)seenApprovals.current.add(row.id)
    if(incoming.length && !chatOpen)setDesk({studioDock:true})
  },[foreground,approvalKey,chatOpen])
  const chat = useDesk(s => s.state.chat)
  const creating = React.useRef(false)
  function switchThread(id) {
    setPicker(null)
    setDesk({ chatQuote:null,projectChatDestination:null,projectChatPin:null,projectCanvasDestination:null })
    selectThread(id)
    localStorage.setItem(storageKey, id)
  }
  function openDeliveries(event) {
    deliveryTrigger.current = event.currentTarget
    setShowDeliveries(true)
  }
  function closeDeliveries(restoreFocus) {
    setShowDeliveries(false)
    if (restoreFocus !== false) queueMicrotask(()=>deliveryTrigger.current?.focus())
  }
  function flushBeforeTaskNavigation(destination) {
    if (destination.itemId !== item.id) return canvas.current?.flush()
  }
  async function newThread() {
    if (creating.current) return
    creating.current = true
    try {
      const result = await request('chat/threads', { itemId:item.id })
      setDesk(s => ({ state:{ ...s.state, items:s.state.items.map(row => row.id === item.id ? { ...row, chatThreads:result.threads } : row) } }))
      switchThread(result.id)
    } catch (error) { toast(error.message, { error:true }) }
    finally { creating.current = false }
  }
  const sending = useDesk(s => Boolean(s.projectChats[chatKey(item.id, threadId)]?.active || (s.thinking && s.thinkingItemId === item.id)))
  const planning = useVideoProjectStatus(item.id, sending || shots.some(shot => ['submitting', 'processing'].includes((shot.videoTask || shot.video)?.status)))
  const leave = React.useCallback(async () => {
    if (leaving.current) return
    leaving.current = true
    try {
      await Promise.race([
        canvas.current?.flush(),
        new Promise(resolve => setTimeout(resolve, 1500)),
      ])
    } catch (error) {
      toast(error.message, { error: true, title: t('保存画布失败') })
    } finally {
      if (getDesk().focusId === item.id) { closeItem(); setDesk({ view:'home' }) }
      leaving.current = false
    }
  }, [item.id])
  React.useEffect(() => {
    if (!foreground) return
    const onKey = event => {
      if (event.key === 'Escape' && (document.querySelector(':popover-open') || [...document.querySelectorAll('.md-document-overlay')].some(editor=>editor.getClientRects().length))) return
      if (event.key === 'Escape' && inspector && !document.querySelector('.md-dialog-mask')) { setInspector(''); return }
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('.md-tile.is-open,.md-viewer,.md-dialog-mask') && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) void leave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [leave, inspector, foreground])
  const onReceipt = async (target, receipt) => {
    if(target === 'resource' && receipt?.resourceId) {
      setResourcePreview(receipt)
      return
    }
    if(target === 'resource-edit' && receipt?.resourceId) {
      try {
        const {resource}=await request(`v2/projects/${encodeURIComponent(item.id)}/resources/${encodeURIComponent(receipt.resourceId)}`)
        if(getDesk().focusId !== item.id)return
        if(resource.webDocumentId) {
          window.dispatchEvent(new CustomEvent('studio:open-web',{detail:{projectId:item.id,documentId:resource.webDocumentId}}))
          return
        }
        if(resource.documentId) {
          window.dispatchEvent(new CustomEvent('studio:open-document',{detail:{projectId:item.id,documentId:resource.documentId}}))
        } else if(resource.nodeId && resource.canvasId) {
          setFocus({target:resource.nodeId,canvasId:resource.canvasId,requestId:crypto.randomUUID()})
        } else toast('该素材版本已保留，可从产物预览查看。')
      } catch(error){toast(error.message,{error:true})}
      return
    }
    if (target === 'workflows') { showWorkflows(); return }
    setInspector('')
    setDesk({projectChatPin:null,projectChatDestination:null,projectCanvasDestination:null})
    if (target === 'draft' && receipt?.text === '查看图文稿') target = 'article'
    if (target === 'draft' && receipt?.text === '查看脚本') target = 'script'
    if (receipt && !receipt.nodeId && ['article', 'script'].includes(target) && boardDocument(item, target)) {
      setInspector(target)
      return
    }
    if (target !== 'canvas' || receipt?.nodeId) setFocus({ target: receipt?.nodeId || receipt?.card || target, canvasId: receipt?.canvasId, requestId: crypto.randomUUID() })
  }
  React.useEffect(()=>{
    const open=event=>{if(event.detail.projectId === item.id)void onReceipt(event.type==='studio:edit-resource' ? 'resource-edit' : 'resource',event.detail)}
    window.addEventListener('studio:open-resource',open)
    window.addEventListener('studio:edit-resource',open)
    return()=>{window.removeEventListener('studio:open-resource',open);window.removeEventListener('studio:edit-resource',open)}
  },[item.id])
  const shotIndex = /^shot:(\d+)$/.test(inspector) ? Number(inspector.slice(5)) : null
  const openCard = action => {
    if (boardDocument(item, action) || ['materials', 'plan', 'draft'].includes(action) || action === 'drama' && item.dramaPipeline ||
        (/^shot:\d+$/.test(action) && shots[Number(action.slice(5))])) setInspector(action)
  }
  const onReference = async (shot, index, versionId) => {
    try {
      const catalog = await request('project/materials?id=' + encodeURIComponent(item.id))
      if (getDesk().focusId !== item.id) return
      const material = [...catalog.references, ...catalog.materials].find(row => row.itemId === item.id && row.shotIndex === index &&
        (versionId ? row.versionId === versionId : row.kind === 'text'))
      if (!material) throw new Error('这份分镜已变化，请重新选择。')
      setDesk({ chatQuote: { label:material.title, material, shot: { index, versionId } }, studioDock:true })
    } catch (error) { toast(error.message, {error:true}) }
  }
  const exportedVideo = item.videoProject?.openfilmExport
  const hasBoard = !item.exploreProjectId || Boolean(item.videoProject?.toonflow?.textNode)
  return <>
    <main className="md-workspace-canvas md-canvas-workspace" data-agent-open={chatOpen} aria-label="项目画布">
      <section className="md-canvas-stage" aria-label="创作画布">
        <ProjectOverlays projectId={item.id} foreground={foreground} refresh={studioProject.refresh}/>
        <nav className="md-canvas-homebar" aria-label="项目导航">
          <button type="button" className="md-btn is-small" aria-label="返回创作首页" onClick={leave}><Icon name="chevL" size={15}/>创作首页</button>
          <span title={item.title}>{item.title || t('未命名项目')}</span>
          {foreground && <CreativeTasksButton compact open={creativeTasks.open} onClick={creativeTasks.launch} />}
        </nav>
    <header className="md-canvas-project-bar">
      <nav className="md-board-links" aria-label="画布分区">
        <IconButton icon="folder" label={t('素材')} onClick={() => hasBoard ? onReceipt('materials') : openCard('materials')} />
        <IconButton icon="branch" label={t('工作流')} onClick={() => showWorkflows()} />
      </nav>
      <select className="md-board-jump" value="" aria-label="画布导航" onChange={event => {
        const value = event.target.value
        if (value === 'workflows') showWorkflows()
        else if (value === 'deliveries') openDeliveries(event)
        else if (value.startsWith('open-')) openCard(value.slice(5))
        else onReceipt(value)
      }}>
        <option value="" disabled>画布导航</option>
        {hasBoard && <optgroup label="定位到画布"><option value="materials">参考资料</option><option value="documents">创作文档</option>
          {shots.length > 0 && <option value="video">分镜镜头 · {shots.length}</option>}
          {shots.map((_, i) => <option key={i} value={'shot:' + i}>{t('第 {n} 镜', { n: i + 1 })}</option>)}
        </optgroup>}
        <optgroup label="创作"><option value="workflows">运行 ComfyUI 工作流</option><option value="open-materials">编辑简报与素材</option><option value="open-draft">创作稿件</option><option value="open-plan">分镜设计与设置</option>{item.dramaPipeline && <option value="open-drama">{t('短剧工作台')}</option>}<option value="deliveries">{t('交付记录')}</option></optgroup>
      </select>
      {exportedVideo?.src ? <a className="md-btn is-small" href={exportedVideo.src} download={`${exportedVideo.title}.mp4`}>{t('下载成片')}</a> : null}
      <button type="button" className="md-btn is-small md-chat-toggle" aria-expanded={chatOpen} aria-controls={`md-canvas-agent-${item.id}`} onClick={() => setDesk({
        studioDock:!chatOpen,...(chatOpen && {projectChatPin:null,projectChatDestination:null}),
      })}>
        <Icon name="chat" size={15} />{chatOpen ? t('收起助手') : t('创作助手')}
      </button>
      {!chatOpen && <IconButton icon="gear" label={t('设置')} onClick={() => setDesk({ settingsOpen: true })} />}
    </header>
        <ProjectCanvas ref={canvas} item={item} foreground={foreground} focus={focus} onCard={openCard} onFocusDone={id => setFocus(value => value?.requestId === id ? null : value)} />
    {foreground && inspector ? <aside className="md-board-panel" aria-label="画布卡片编辑器"><header><h2>{inspector === 'workflows' ? 'ComfyUI 工作流' : inspector === 'drama' ? t('短剧工作台') : shotIndex != null ? `编辑第 ${shotIndex + 1} 镜` : inspector === 'plan' ? '分镜设计' : inspector === 'materials' ? '项目素材' : boardDocument(item, inspector)?.assetTarget ? '画稿' : boardDocument(item, inspector)?.fields[0]?.label || draftLabel}</h2>
      <IconButton icon="close" label="关闭卡片编辑器" onClick={() => setInspector('')} /></header>
      <div className="md-board-inspector">
        {inspector === 'workflows' ? <WorkflowPanel key={item.id} id={item.id} onTemplateApplied={({nodeId,canvasId,template})=>{
          onReceipt('canvas',{nodeId,canvasId})
          toast(t('已载入模板「{name}」。',{name:template.name}))
        }} onResult={async (src, canvasId) => {
          try {
            const { state } = await request('state')
            if (getDesk().focusId !== item.id) return
            setDesk({ state })
            const graph = state.items.find(row => row.id === item.id)?.videoProject?.toonflow
            const nodeId = graph?.mediaReady?.[src]
            if (!nodeId && (canvasId || item.exploreProjectId)) { toast('结果已保存，可以下载或在任务所在画布查看。'); return }
            onReceipt('asset:' + src, nodeId ? { nodeId, canvasId:canvasId || graph.canvasId } : undefined)
          } catch (error) { toast(error.message, { error:true }) }
        }} /> : inspector === 'drama' ? <DramaWorkspace key={item.id} item={item}
          showShot={index => setInspector('shot:' + index)}
          showDeliveries={() => setShowDeliveries(true)}
          onFocusCanvas={(target, extra) => {
            const graph = item.videoProject?.toonflow
            if (target === 'script') onReceipt('canvas', { nodeId: graph?.scriptNode, canvasId: graph?.canvasId })
            else if (target === 'assets') onReceipt('canvas', { nodeId: Object.values(graph?.assetNodes || {})[0], canvasId: graph?.canvasId })
            else onReceipt(target, extra)
          }} />
          : inspector === 'materials' ? <MaterialSection item={item} live={live} settings={settings} onReference={setPicker} />
          : boardDocument(item, inspector) ? <BoardDocumentEditor key={inspector} item={item} action={inspector} close={() => setInspector('')} />
          : inspector === 'plan' || shotIndex != null ? <>
            <VideoStudio key={inspector} item={item} shotIndex={shotIndex} onVideo={index => onReceipt('shot-video:' + index)} onReference={(...args) => { onReference(...args); setInspector('') }} />
            {shotIndex != null && item.dramaPipeline && <DramaShotActions item={item} index={shotIndex}
              onDirector={result => onReceipt('canvas', { nodeId: result.nodeId, canvasId: result.canvasId || item.videoProject?.toonflow?.canvasId })} />}
          </>
          : hasDraft ? <div className="md-workspace-sheet"><Sheet item={item} live={live} /></div>
          : <button type="button" className="md-btn is-primary" onClick={() => runProduce(item.id)}>一键成稿</button>}
      </div>
    </aside> : null}
      </section>
      {foreground && <aside id={`md-canvas-agent-${item.id}`} className="md-canvas-agent" aria-label="画布创作助手" hidden={!chatOpen}>
        <ChatDivider />
        <ChatPanel key={chatKey(item.id, threadId)} threadId={threadId} itemId={item.id} creative canvasBound planning={planning} defaultModel={model}
          studioActivity={{open:chatOpen,approvals,actionableApprovals,runs:studioProject.project?.runs,
            permission:<GenerationPermission ready={typeof studioProject.project?.generationPermissionAccount==='string'}
              mode={generationPermissionMode}
              onChange={async mode=>{
                if(mode==='all' || mode==='assist' && generationPermissionMode!=='all')await canvas.current?.flush()
                await studioProject.setGenerationPermission(threadId,mode)
              }}/>,
            jobs:generationJobsForThread(studioProject.project,threadId || 'main'),
            renderApprovals:(rows,onRecover)=><ApprovalCards approvals={rows} project={studioProject.project} decisions={studioProject.decisions}
              onRecover={onRecover}
              onBatch={(batch,accepted)=>studioProject.decideBatch(batch,accepted,()=>canvas.current?.flush())}
              onDecide={(approval,accepted)=>studioProject.decide(approval,accepted,()=>canvas.current?.flush())}/>}}
          head={<div className="md-chat-threads">
            <ProjectThreadSwitcher itemId={item.id} threads={threads} threadId={threadId} chat={chat} foreground={foreground} onSelect={switchThread}/>
            <IconButton icon="plus" label="新建项目对话" onClick={newThread} />
            <IconButton icon="gear" label={t('设置')} onClick={() => setDesk({ settingsOpen: true })} />
          </div>}
          placeholder={editingTimeline ? t('描述你想修改的剪辑内容…') : t('描述你想创作或修改的内容…')}
          onReference={setPicker} referenceOpen={Boolean(picker)} disabled={savingReference || editingTimeline && !timeline.revision} onReceipt={onReceipt}
          onOpenDeliveries={openDeliveries} beforeTaskNavigate={flushBeforeTaskNavigation}
        />
      </aside>}
      </main>
    {foreground && picker ? <ReferencePicker itemId={item.id} opener={picker} onBusy={setSavingReference} onClose={setPicker} /> : null}
    {foreground && resourcePreview && <ResourceViewer reference={resourcePreview} projectId={item.id} onClose={()=>setResourcePreview(null)} onReceipt={onReceipt}/>}
    {foreground && showDeliveries && <ProjectDeliveries itemId={item.id} onClose={closeDeliveries}
      beforeNavigate={flushBeforeTaskNavigation} />}
    {creativeTasks.open && <CreativeTasks itemId={item.id} targetId={creativeTasks.targetId} onClose={creativeTasks.close}
      beforeNavigate={flushBeforeTaskNavigation} />}
  </>
}

function ProjectSurface({item,foreground,origin,live,settings}) {
  const ref = React.useRef(null)
  React.useLayoutEffect(() => { ref.current.inert = !foreground }, [foreground])
  // 从卡片的位置展开成整个工作区
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!foreground || !el || reducedMotion()) return
    if (origin) {
      const box = el.getBoundingClientRect()
      const inset = `inset(${origin.y - box.top}px ${box.right - origin.x - origin.w}px ${box.bottom - origin.y - origin.h}px ${origin.x - box.left}px round 20px)`
      el.animate([{ clipPath: inset }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: SPRING_SOFT.duration, easing: SPRING_SOFT.easing })
    } else {
      el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' })
    }
    // 只在项目回到前台时播放
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foreground])

  return <div className="md-studio" ref={ref} aria-label="创作项目">
    <ProjectWorkspace item={item} live={live} settings={settings} foreground={foreground} />
  </div>
}

export function Studio() {
  const id = useDesk(s => s.focusId)
  const items = useDesk(s => s.state?.items)
  const retained = useDesk(s => s.retainedProjectEditors)
  const origin = useDesk(s => s.sheetOrigin)
  const live = useDesk(s => s.live)
  const settings = useDesk(s => s.settings)
  const hasItem = items?.some(item=>item.id === id)
  // 打开的这条被删掉或撤销掉时，退回创作首页，不留空白页
  React.useEffect(() => { if (id && !hasItem) closeItem() }, [id, hasItem])
  return items?.filter(item=>item.id === id || retained[item.id]).map(item=>
    <ProjectSurface key={item.id} item={item} foreground={item.id === id} origin={origin} live={live[item.id]} settings={settings} />)
}
