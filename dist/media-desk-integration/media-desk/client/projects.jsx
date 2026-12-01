import React from 'react'
import brand from '../../assets/icon.png'
import { HomeReply } from './chat.jsx'
import { TopicRecommendations, useTopicRecommendationCards } from './planning.jsx'
import { TurnChips, TurnChoices, turnPayload, turnTags, rememberChatModel, useConversationChoices } from './turn-choices.jsx'
import { dispatchOps, getDesk, newCreationRequestId, openItem, request, sendChat, setDesk, uploadFile, useDesk } from './desk.js'
import { t } from './i18n.js'
import { findReferenceLink, PROJECT_WORKFLOWS, resolveProjectInput, storyboardBriefDocument } from '../src/project-input.js'
import { projectOriginalMedia } from '../src/project-board.js'
import { projectMaterialKey } from '../src/material-mention.js'
import { Dialog, Icon, IconButton } from './ui.jsx'
import { DOCUMENT_TYPES } from '../src/upload-limits.js'
import { coverCandidatesOf, isIdea } from './util.js'

const FILE_TYPES = [...Object.keys(DOCUMENT_TYPES), 'image/jpeg,image/png,image/webp,image/gif,.mp4,.mov,.m4v,.webm,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg'].join(',')
const ICONS = { link: 'link', image: 'image', video: 'film', audio: 'play', text: 'pen' }
const SOURCE_LABEL = { subtitle: '字幕', transcript: '音频转写', description: '视频简介', web: '网页正文' }
const PRESET_SKILL_LABELS = {
  'deepoperation-content-plan': '内容策划',
  'deepoperation-douyin': '抖音内容创作',
  'deepoperation-visual': '图片与视频生成',
  'deepoperation-xiaohongshu': '小红书图文创作',
}
const CREATIVE_SKILL = /创作|视频|分镜|脚本|写作|图文|文案|剪辑|video|storyboard|writing|creative|content|filmmaking/i

function MaterialList({ materials, onRemove, busy }) {
  if (!materials.length) return null
  return <ul className="md-material-list" aria-label="项目素材">
    {materials.map((material, index) => <li key={material.id || projectMaterialKey(material)}>
      {material.src ? <a href={material.src} download={material.kind === 'text' ? material.title : undefined} title={[material.title || material.src, material.project].filter(Boolean).join(' · ')} target="_blank" rel="noreferrer">
        {material.kind === 'image' ? <img src={material.src} alt="" loading="lazy" /> : <Icon name={ICONS[material.kind]} />}
        <span>{material.title || (material.kind === 'link' ? material.src : '参考素材')}{material.basis ? <small>{SOURCE_LABEL[material.basis]}</small> : null}{material.kind === 'text' && (material.truncated || !material.text) ? <small>{t(material.truncated ? '已提取前 8,000 字' : '仅原件，无可提取文字')}</small> : null}</span>
      </a> : <span className="md-material-text" title={[material.project, material.text].filter(Boolean).join('\n')}><Icon name="pen" /><span>{material.title}</span></span>}
      {onRemove ? <IconButton icon="close" label={`移除 ${material.title || '素材'}`} disabled={busy} onClick={() => onRemove(index)} /> : null}
    </li>)}
  </ul>
}

function AddMaterial({ disabled, onUpload, onLink }) {
  const [open, setOpen] = React.useState(false)
  const root = React.useRef(null)
  const popupId = React.useId()

  React.useEffect(() => {
    if (!open) return
    const closeOutside = event => {
      if (!root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return <div className="md-project-add" ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
    onKeyDown={event => {
      if (!open || event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      root.current?.querySelector('button')?.focus()
      setOpen(false)
    }}>
    <IconButton icon="plus" label={t('添加素材')} className="md-project-add-trigger" disabled={disabled}
      aria-controls={popupId} aria-expanded={open} onClick={() => setOpen(value => !value)} />
    <div id={popupId} className="md-project-add-options" hidden={!open}>
      <button type="button" onClick={() => { setOpen(false); onUpload() }}><Icon name="upload" size={15} />{t('上传图片、视频、音频或文档')}</button>
      <button type="button" onClick={() => { setOpen(false); onLink() }}><Icon name="link" size={15} />{t('添加链接')}</button>
    </div>
  </div>
}

function MaterialInput({ materials, onChange, busy, setBusy, disabled, focusBriefForLink, editor, children }) {
  const fileInput = React.useRef(null)
  const linkInput = React.useRef(null)
  const uploading = React.useRef(false)
  const [fileOver, setFileOver] = React.useState(false)
  const [showLink, setShowLink] = React.useState(false)
  const [link, setLink] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const locked = busy || disabled
  const upload = () => fileInput.current?.click()

  async function addFiles(files) {
    if (locked || uploading.current || !files.length) return
    uploading.current = true
    setBusy(true)
    setNotice('')
    const added = []
    const errors = []
    try {
      for (const file of files) {
        try {
          const material = await uploadFile(file)
          added.push({ ...material, title: file.name })
        } catch (error) { errors.push(`${file.name}：${error.message}`) }
      }
      if (added.length) onChange([...materials, ...added])
      if (errors.length) setNotice(errors.join(' · '))
    } finally {
      uploading.current = false
      setBusy(false)
    }
  }

  async function addLink() {
    if (locked) return
    setNotice('')
    let url
    try { url = new URL(link.trim()) } catch { setNotice('请输入完整的网址。'); return }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 2048) {
      setNotice('请输入有效的 HTTP 或 HTTPS 链接。')
      return
    }
    if (materials.some(row => row.src === url.href)) { setNotice('这个链接已添加。'); return }
    let material = { kind: 'link', src: url.href, title: url.hostname }
    setBusy(true)
    try { material = await request('project/link-material', { url: url.href }) }
    catch { setNotice('已保留参考链接。你可以在简报里补充摘要。') }
    finally { setBusy(false) }
    if (!materials.some(row => row.src === material.src)) onChange([...materials, material])
    setLink('')
    setShowLink(false)
  }

  return <div className="md-material-input" data-file-over={fileOver && !locked || undefined}
    onDragOver={event => {
      if (!event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      event.dataTransfer.dropEffect = locked ? 'none' : 'copy'
      if (!locked) setFileOver(true)
    }}
    onDragLeave={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFileOver(false)
    }}
    onDrop={event => {
      setFileOver(false)
      if (!event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      event.stopPropagation()
      void addFiles(Array.from(event.dataTransfer.files))
    }}
    onPaste={event => {
      const files = Array.from(event.clipboardData.files)
      if (!files.length || locked) return
      event.preventDefault()
      void addFiles(files)
    }}>
    {editor}
    <MaterialList materials={materials} busy={locked} onRemove={index => onChange(materials.filter((_, i) => i !== index))} />
    <div className={children ? 'md-project-composer-tools' : 'md-project-actions'}>
      {children ? <AddMaterial disabled={locked} onUpload={upload}
        onLink={focusBriefForLink || (() => { if (showLink) linkInput.current?.focus(); else setShowLink(true) })} /> : <>
        <button type="button" className="md-btn is-small" disabled={locked} onClick={upload}><Icon name="upload" size={14} />{t('上传图片、视频、音频或文档')}</button>
        <button type="button" className="md-btn is-small" disabled={locked} aria-expanded={showLink} onClick={() => setShowLink(value => !value)}><Icon name="link" size={14} />{t('添加链接')}</button>
      </>}
      {children}
    </div>
    <input hidden ref={fileInput} type="file" accept={FILE_TYPES} multiple onChange={event => {
      const files = Array.from(event.target.files)
      event.target.value = ''
      if (files.length && !locked) void addFiles(files)
    }} />
    {showLink && !focusBriefForLink ? <div className="md-project-link-entry">
      <label className="md-field"><span className="md-sr">参考链接</span><input ref={linkInput} autoFocus value={link} disabled={locked} placeholder="https://…" onChange={event => setLink(event.target.value)} onKeyDown={event => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); void addLink() }
      }} /></label>
      <button type="button" className="md-btn" disabled={locked || !link.trim()} onClick={addLink}>添加</button>
      {children ? <IconButton icon="close" label={t('关闭链接输入')} disabled={locked} onClick={() => setShowLink(false)} /> : null}
    </div> : null}
    {busy ? <p className="md-idea-hint" role="status">正在添加素材…</p> : null}
    {notice ? <p className="md-idea-hint" role="status">{notice}</p> : null}
  </div>
}

export function ProjectHome({ active }) {
  const thinking = useDesk(s => s.thinking)
  const skillCatalogRevision = useDesk(s => s.skillCatalogRevision)
  const [brief, setBrief] = React.useState('')
  const [error, setError] = React.useState('')
  const [homeTurn, setHomeTurn] = React.useState(null)
  const [materials, setMaterials] = React.useState([])
  const [choices, setChoices, clearMessageChoices] = useConversationChoices('workbench')
  const [skillCatalog, setSkillCatalog] = React.useState(null)
  const input = React.useRef(null)
  const starting = React.useRef(false)
  const creationRequest = React.useRef(null)
  const [busy, setBusy] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [showAllSkills, setShowAllSkills] = React.useState(false)
  const mode = choices.skill?.kind === 'workflow' ? choices.skill.id : 'assistant'
  const locked = saving || thinking
  const document = storyboardBriefDocument(materials, choices.skill)
  const canStart = !busy && !locked && Boolean(brief.trim() || document || (mode !== 'inspiration' && materials.length))
  const recommended = [...PROJECT_WORKFLOWS, ...(skillCatalog?.choices || [])
    .filter(row => row.kind === 'skill' && CREATIVE_SKILL.test([row.label, row.description].join(' '))).slice(0, 8)]
    .filter(row => row.kind !== 'workflow' || row.id !== 'brief')
  const visibleSkills = showAllSkills ? recommended : recommended.slice(0, 4)

  React.useEffect(() => {
    let live = true
    request('project/creative-skills').then(catalog => {
      if (!live) return
      setSkillCatalog({ ...catalog, choices: (catalog.choices || []).map(row => row.kind === 'skill' && Object.hasOwn(PRESET_SKILL_LABELS, row.id)
        ? { ...row, label: PRESET_SKILL_LABELS[row.id] } : row) })
    }).catch(() => {})
    return () => { live = false }
  }, [skillCatalogRevision])

  React.useEffect(() => {
    if (!active) setHomeTurn(null)
  }, [active])

  function updateChoices(next) {
    setChoices(next)
    setError('')
  }

  async function start(event) {
    event.preventDefault()
    if (!canStart || starting.current || getDesk().thinking) return
    const intent = resolveProjectInput(brief, { ...choices, materials, catalog: skillCatalog?.choices })
    if (intent.error) { setError(t(intent.error)); return }
    starting.current = true
    setError('')
    setHomeTurn(null)
    const { body, skill, url } = intent
    const turnChoices = { ...choices, skill }
    try {
      if (intent.mode === 'assistant') {
        setHomeTurn({ pending: true })
        setBrief('')
        const sent = await sendChat(body, { workbench: true, materials, turn: turnPayload(turnChoices), tags: turnTags(turnChoices) })
        setHomeTurn(current => current && sent?.answer ? { replyId: sent.answer.id } : null)
        if (sent) {
          setBrief('')
          if (!sent.answer?.errors?.length) {
            setMaterials([])
            clearMessageChoices()
          }
          if (getDesk().view === 'home' && !getDesk().focusId) input.current?.focus({ preventScroll: true })
        } else { setBrief(brief); setError(t('发送失败，请重试。')) }
        return
      }
      setSaving(true)
      const workflow = intent.mode === 'brief' ? undefined : intent.mode
      const title = (intent.title && t(intent.title)) || (body.split(/[。！？\n]/)[0] || '').slice(0, 60) || materials[0]?.title || t('新建项目')
      const operation = { op: 'add_item', title, body, materials,
        ...(workflow ? { videoIntent: workflow } : {}), ...(url ? { url } : {}),
      }
      const signature = JSON.stringify(operation)
      if (creationRequest.current?.signature !== signature) {
        const id = newCreationRequestId()
        creationRequest.current = { signature, id }
      }
      const result = await dispatchOps([operation], { label: t('新建创作项目'), silent: true, creationRequestId: creationRequest.current.id })
      const id = result?.receipts[0]?.target
      if (!id || result.errors?.length) { setError(result?.errors?.[0] || t('创建项目失败，请重试。')); return }
      creationRequest.current = null
      if (choices.models?.text) rememberChatModel(id, choices.models.text)
      setBrief('')
      setMaterials([])
      clearMessageChoices()
      setSaving(false)
      if (getDesk().view === 'home' && !getDesk().focusId) {
        openItem(id)
        setDesk({ studioDock: true })
      }
      const message = body || (materials.some(material => material.kind === 'video') ? t('分析上传视频的画面和语音。') : '')
      if (message && !await sendChat(message, { creative: true, delivery: true, projectId: id, workflow, turn: turnPayload(turnChoices), tags: turnTags(turnChoices) })) {
        setDesk(s => ({ creativeDrafts: { ...s.creativeDrafts, [id]: { text: message, choices: turnChoices, workflow } } }))
      }
    } finally {
      starting.current = false
      setSaving(false)
    }
  }

  function startBrief() {
    updateChoices({ ...choices, skill: PROJECT_WORKFLOWS.find(row => row.id === 'brief') })
    input.current?.focus()
  }

  return <div className="md-project-home"><div className="md-project-inner">
    <section className="md-project-intro" aria-labelledby="md-create-title">
    <h1 id="md-create-title"><img src={brand} alt="" />{t('今天要做点什么？')}</h1>
    <form className="md-project-composer" aria-label={t('创作与工作台对话')} aria-busy={locked} onSubmit={start}>
      <TurnChips choices={choices} onChange={updateChoices} disabled={locked || busy} />
      <MaterialInput materials={materials} onChange={rows => { setMaterials(rows); setError('') }} busy={busy} setBusy={setBusy} disabled={locked}
        focusBriefForLink={mode === 'reference' ? () => input.current?.focus() : null}
        editor={<textarea ref={input} className="md-project-composer-brief" rows={4} aria-label={t('创作与工作台消息')} value={brief} maxLength={12000}
        disabled={locked} onChange={event => { setBrief(event.target.value); setError('') }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
            event.preventDefault()
            if (canStart) event.currentTarget.form?.requestSubmit()
          }
        }}
        placeholder={t(document ? '可直接发送附件生成分镜草案，或输入具体创作要求…'
          : mode === 'reference' ? '粘贴抖音链接，或填写其他参考视频和创作要求…'
          : mode === 'inspiration' ? '写下一个视频灵感，可加上目标时长和风格…'
            : mode === 'brief' ? '输入创作简报…' : '输入创作请求、查询排期，或记下一个灵感…')} />}>
        <TurnChoices choices={choices} onChange={updateChoices} disabled={locked || busy} inputRef={input}
          workflowSkills={PROJECT_WORKFLOWS} skillCatalog={skillCatalog} />
        <button type="submit" className="md-send md-project-send" disabled={!canStart}
          aria-label={t('发送')} title={t('发送')}>
          <Icon name="send" size={18} />
        </button>
      </MaterialInput>
      {error ? <p className="md-idea-hint is-error" role="alert">{error}</p> : null}
    </form>
    <div className="md-project-quick-skills" role="group" aria-label={t('推荐技能')}>
      {visibleSkills.map(row => {
        const picked = choices.skill?.kind === row.kind && choices.skill.id === row.id
        return <button type="button" key={row.kind + ':' + row.id} className="md-btn md-project-skill"
          aria-pressed={picked} disabled={locked || busy} title={t(row.description || row.label)}
          onClick={() => { updateChoices({ ...choices, skill: picked ? null : row }); input.current?.focus({ preventScroll: true }) }}>
          <Icon name={row.icon || 'skill'} size={14} /><span>{t(row.label)}</span>
        </button>
      })}
      {recommended.length > 4 ? <button type="button" className="md-btn md-project-skill is-more"
        aria-expanded={showAllSkills} onClick={() => setShowAllSkills(v => !v)}>
        <span>{t(showAllSkills ? '收起' : '全部技能 ▾')}</span>
      </button> : null}
    </div>
    {active && homeTurn && <HomeReply {...homeTurn} />}
    </section>
    <ProjectLibrary onNewProject={startBrief} disabled={locked || busy} />
  </div></div>
}

const FOLDER_FLAP_STROKE = 'M25 0.5H136.084C142.905 0.5 149.417 3.3431 154.054 8.3457L177.713 33.874C182.539 39.0808 189.317 42.04 196.416 42.04H296C309.531 42.04 320.5 53.0092 320.5 66.54V216C320.5 229.531 309.531 240.5 296 240.5H25C11.469 240.5 0.5 229.531 0.5 216V25C0.5 11.469 11.469 0.5 25 0.5Z'

function FolderDocPlaceholder() {
  return <span className="md-folder-doc" aria-hidden="true">
    <span className="md-folder-doc-head" />
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
  </span>
}

function FolderSheet({ entry, slotClass, visible }) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => { setFailed(false) }, [entry?.src, entry?.kind])
  const showMedia = Boolean(entry?.src) && !failed
  return <span className={`md-folder-card ${slotClass}`}>
    {showMedia && entry.kind === 'image' ? (
      <img src={entry.src} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} />
    ) : showMedia && entry.kind === 'video' ? (
      visible ? <>
        <video src={entry.src} muted playsInline preload="metadata" onError={() => setFailed(true)} />
        <span className="md-folder-badge">VIDEO</span>
      </> : <FolderDocPlaceholder />
    ) : <FolderDocPlaceholder />}
  </span>
}

function ProjectFolderCard({ item }) {
  const ref = React.useRef(null)
  const [visible, setVisible] = React.useState(false)
  const covers = React.useMemo(() => coverCandidatesOf(item).slice(0, 3), [item])
  const hasVideo = covers.some(entry => entry.kind === 'video')

  React.useEffect(() => {
    if (!hasVideo || visible) return
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setVisible(true); observer.disconnect() }
    }, { rootMargin: '220px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasVideo, visible])

  const shots = item.videoProject?.shots?.length
  const status = item.production?.status === 'running' ? t('稿件生成中')
    : shots ? `${shots} 个视频分镜`
      : item.production?.status === 'done' || item.drafts?.script?.text ? t('已有稿件') : t('待创作')

  return <button type="button" ref={ref} className="md-folder-item" onClick={() => openItem(item.id)}>
    <span className="md-folder-stage" aria-hidden="true">
      <span className="md-folder-rig">
        <span className="md-folder-back" />
        <span className="md-folder-cards">
          <FolderSheet entry={covers[2]} slotClass="is-right" visible={visible} />
          <FolderSheet entry={covers[1]} slotClass="is-mid" visible={visible} />
          <FolderSheet entry={covers[0]} slotClass="is-left" visible={visible} />
        </span>
        <span className="md-folder-flap">
          <span className="md-folder-flap-blur" />
          <svg width="321" height="241" viewBox="0 0 321 241" fill="none">
            <path className="md-folder-flap-stroke" d={FOLDER_FLAP_STROKE} />
          </svg>
        </span>
      </span>
    </span>
    <span className="md-folder-label">
      <strong>{item.title || t('未命名项目')}</strong>
      <small>{item.status === 'published' ? t('已发布') : status}</small>
    </span>
  </button>
}

function ProjectLibrary({ onNewProject, disabled }) {
  const items = useDesk(s => s.state.items)
  const topicCards = useTopicRecommendationCards()
  const [tab, setTab] = React.useState('projects')
  const [query, setQuery] = React.useState('')
  const ideas = React.useMemo(() => items.filter(item => isIdea(item) && !item.sample), [items])
  const activeTab = tab === 'topics' && topicCards.length > 0 ? 'topics' : 'projects'
  const needle = query.trim().toLowerCase()
  const projects = needle ? ideas.filter(item => item.title?.toLowerCase().includes(needle)) : ideas

  return <section className="md-project-library" aria-labelledby="md-project-library-title">
    <div className="md-home-bar">
      <div className="md-home-tabs" role="tablist" aria-label={t('工作区视图')}>
        <button type="button" id="md-project-library-title" role="tab" aria-selected={activeTab === 'projects'}
          className={`md-home-tab${activeTab === 'projects' ? ' is-active' : ''}`}
          onClick={() => setTab('projects')}>
          {t('创作项目')} <span>{ideas.length}</span>
        </button>
        {topicCards.length > 0 ? <button type="button" role="tab" aria-selected={activeTab === 'topics'}
          className={`md-home-tab${activeTab === 'topics' ? ' is-active' : ''}`}
          onClick={() => setTab('topics')}>
          {t('选题灵感')} <span>{topicCards.length}</span>
        </button> : null}
      </div>
      <div className="md-home-bar-right">
        {activeTab === 'projects' && ideas.length > 0 ? (
          <label className="md-search md-home-search">
            <Icon name="search" size={14} />
            <input aria-label={t('搜索项目')} placeholder={t('搜索项目')} value={query} onChange={event => setQuery(event.target.value)} />
          </label>
        ) : null}
        <button type="button" className="md-home-new" disabled={disabled} onClick={onNewProject}>
          <Icon name="plus" size={14} /><span>{t('新建项目')}</span>
        </button>
      </div>
    </div>

    {activeTab === 'topics' ? (
      <TopicRecommendations embedded />
    ) : projects.length > 0 ? (
      <div className="md-folder-grid">
        {projects.map(item => <ProjectFolderCard key={item.id} item={item} />)}
      </div>
    ) : (
      <p className="md-muted md-home-empty">{needle ? t('没有匹配的项目。') : t('还没有创作项目，从上方输入灵感或点击「新建项目」开始。')}</p>
    )}
  </section>
}

function EditMaterials({ item, onClose }) {
  const [title, setTitle] = React.useState(item.title || '')
  const [brief, setBrief] = React.useState(item.body || '')
  const [materials, setMaterials] = React.useState(item.materials || [])
  const [reference, setReference] = React.useState(item.url || '')
  const originalMaterialKeys = React.useRef(materials.map(projectMaterialKey))
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const close = () => { if (!saving && !busy) onClose() }
  async function save(event) {
    event.preventDefault()
    if (saving || busy || !title.trim()) return
    const ref = item.videoIntent === 'reference'
    const url = ref && findReferenceLink(reference)?.url
    if (ref && !url && !materials.some(row => row.kind === 'video' || row.kind === 'link')) { setError(t('请粘贴完整的视频链接，或上传本地视频。')); return }
    setSaving(true)
    const result = await dispatchOps([{ op: 'update_item', id: item.id, title: title.trim(), body: brief.trim(), materials,
      originalMaterialKeys:originalMaterialKeys.current,keptMaterialKeys:materials.map(projectMaterialKey),...(ref ? { url: url || null } : {}) }],
    { label: '修改创作素材', silent: true })
    setSaving(false)
    if (result && !result.errors?.length) onClose()
  }
  return <Dialog title="编辑简报与素材" onClose={close} width={560}>
    <form className="md-form" onSubmit={save}>
      <label className="md-field"><span>项目名称</span><input required value={title} maxLength={180} disabled={saving} onChange={event => setTitle(event.target.value)} /></label>
      <label className="md-field"><span>创作简报</span><textarea rows={4} value={brief} maxLength={40000} disabled={saving} onChange={event => setBrief(event.target.value)} /></label>
      {item.videoIntent === 'reference' ? <label className="md-field"><span>{t('参考视频链接')}</span><input value={reference} disabled={saving}
        maxLength={2600} onChange={event => { setReference(event.target.value); setError('') }} /></label> : null}
      <MaterialInput materials={materials} onChange={setMaterials} busy={busy} setBusy={setBusy} disabled={saving} />
      {error ? <p className="md-idea-hint is-error" role="alert">{error}</p> : null}
      <div className="md-form-foot">
        <button type="button" className="md-btn" disabled={saving || busy} onClick={close}>取消</button>
        <button type="submit" className="md-btn is-primary" disabled={saving || busy || !title.trim()}>{saving ? '保存中…' : '保存素材'}</button>
      </div>
    </form>
  </Dialog>
}

export function ProjectMaterials({ item, locked, onReference }) {
  const [editing, setEditing] = React.useState(false)
  const materials = [...(item.materials || [])]
  const original = projectOriginalMedia(item)
  if (item.url && !materials.some(row => row.src === item.url)) materials.unshift({ kind: 'link', src: item.url, title: '原始链接' })
  if (original?.src && ['image', 'video'].includes(item.kind) && !materials.some(row => row.src === original.src)) {
    materials.unshift({ kind: item.kind, src: original.src, title: '原始素材' })
  }
  const references = item.creativeReferences || []
  return <>
    <div className="md-project-material-head"><h2>简报与素材</h2><div className="md-project-actions">
      <button type="button" className="md-btn is-small" disabled={locked} onClick={() => setEditing(true)}><Icon name="edit" size={14} />编辑简报</button>
      <button type="button" className="md-btn is-small" onClick={event => onReference({ anchor: event.currentTarget, focus: event.currentTarget })}>{t('选择生成参考')}</button>
    </div></div>
    {item.body ? <p className="md-project-brief">{item.body}</p> : <p className="md-muted">添加创作方向或参考素材。</p>}
    <MaterialList materials={materials} />
    {references.length ? <div className="md-workspace-references">
      <small>{t('项目生成参考')}</small><MaterialList materials={references} />
    </div> : null}
    {editing ? <EditMaterials item={item} onClose={() => setEditing(false)} /> : null}
  </>
}
