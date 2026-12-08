import React from 'react'
import brand from '../../assets/icon.png'
import { MAX_PROJECT_MESSAGE, MESSAGE_LIMIT_ERROR } from '../src/prompt-document.js'
import { TopicRecommendations, useTopicRecommendationCards } from './planning.jsx'
import { TurnChips, TurnChoices, turnPayload, rememberModels, useConversationChoices } from './turn-choices.jsx'
import { dispatchOps, fetchModels, getDesk, openItem, openProjectChat, request, setDesk, toast, uploadFile, useDesk } from './desk.js'
import { t } from './i18n.js'
import { findReferenceLink, PROJECT_WORKFLOWS, resolveProjectInput, storyboardBriefDocument } from '../src/project-input.js'
import { projectOriginalMedia } from '../src/project-board.js'
import { projectMaterialKey } from '../src/material-mention.js'
import { Dialog, Icon, IconButton } from './ui.jsx'
import { COMPOSER_FILE_ACCEPT,COMPOSER_FILE_TYPES,clipboardFiles,clipboardText } from '../src/composer-files.js'
import { ComposerAttachments } from './composer-attachments.jsx'
import { DocumentMentionEditor } from './prompt-document.jsx'
import { coverCandidatesOf, isIdea } from './util.js'
import { projectOpenedAt,projectOpenLabel } from './project-open-time.js'

const ICONS = { link: 'link', image: 'image', video: 'film', audio: 'play', text: 'pen' }
const SOURCE_LABEL = { subtitle: '字幕', transcript: '音频转写', description: '视频简介', web: '网页正文' }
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

function AddMaterial({ disabled, onUpload, onLink,onReference }) {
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
      {[['image','image','图片'],['video','film','视频'],['text','document','文本与文档'],['audio','play','音频']].map(([kind,icon,label])=><button type="button" key={kind} onClick={()=>{setOpen(false);onUpload(kind)}}><Icon name={icon} size={15}/>{t(label)}</button>)}
      {onReference && <button type="button" onClick={()=>{setOpen(false);onReference()}}><Icon name="folder" size={15}/>{t('选择已有素材')}</button>}
      <button type="button" onClick={() => { setOpen(false); onLink() }}><Icon name="link" size={15} />{t('添加链接')}</button>
    </div>
  </div>
}

const composerUploads=new Map()
function uploadSession(key) {
  if(!composerUploads.has(key))composerUploads.set(key,{snapshot:{uploads:[],uploading:false},uploading:{current:false},objectUrls:{current:new Set()},queue:[],listeners:new Set(),current:null})
  return composerUploads.get(key)
}

export function MaterialInput({ materials, onChange, busy, setBusy, disabled, focusBriefForLink, editor, children,onImport,onReference,onPasteText,scopeKey,importDestination }) {
  const fileInput = React.useRef(null)
  const linkInput = React.useRef(null)
  const localKey=React.useId()
  const session=React.useMemo(()=>uploadSession(scopeKey || localKey),[scopeKey,localKey])
  const subscribe=React.useCallback(listener=>{session.listeners.add(listener);return ()=>session.listeners.delete(listener)},[session])
  const progress=React.useSyncExternalStore(subscribe,()=>session.snapshot)
  const {uploads}=progress,{uploading,objectUrls}=session,current=session
  current.current={materials,onChange,onImport,setBusy}
  function setUploads(update) {
    session.snapshot={uploads:typeof update === 'function' ? update(session.snapshot.uploads) : update,uploading:uploading.current}
    for(const listener of session.listeners)listener()
  }
  React.useLayoutEffect(()=>{setBusy(progress.uploading)},[progress.uploading])
  const [fileOver, setFileOver] = React.useState(false)
  const [showLink, setShowLink] = React.useState(false)
  const [link, setLink] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const locked = busy || disabled
  const upload = kind => {if(fileInput.current){fileInput.current.accept=COMPOSER_FILE_TYPES[kind] || COMPOSER_FILE_ACCEPT;fileInput.current.click()}}

  function removePending(id) {
    const row=uploads.find(row=>row.id === id)
    if(row){URL.revokeObjectURL(row.src);objectUrls.current.delete(row.src)}
    setUploads(rows=>rows.filter(row=>row.id !== id))
  }

  async function addFiles(files,retry) {
    if (disabled || busy && !uploading.current || !files.length && !retry) return
    setNotice('')
    const errors = []
    const pending=retry ? [{...retry,error:undefined}] : files.map(file=>{
      const src=URL.createObjectURL(file);objectUrls.current.add(src)
      return {id:crypto.randomUUID(),file,title:file.name,src,kind:file.type.startsWith('video/') || /\.(?:mp4|mov|m4v|webm|mkv|avi|mts|m2ts)$/i.test(file.name) ? 'video' : file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') ? 'audio' : 'text'}
    })
    setUploads(rows=>[...rows.filter(row=>!pending.some(next=>next.id === row.id)),...pending])
    for(const row of pending)if(!row.material){row.upload=uploadFile(row.file,{destination:importDestination});void row.upload.catch(()=>{})}
    session.queue.push(...pending)
    if(uploading.current)return
    uploading.current = true
    current.current.setBusy(true)
    setUploads(rows=>rows)
    try {
      while(session.queue.length) {
        const row=session.queue.shift()
        try {
          const material=row.material || {...await (row.upload || uploadFile(row.file)),title:row.file.name}
          row.material=material
          const imported=await current.current.onImport?.([material]) || [material]
          const existing=current.current.materials
          const next=[...existing,...imported.filter(item=>!existing.some(old=>projectMaterialKey(old) === projectMaterialKey(item)))]
          current.current={...current.current,materials:next}
          current.current.onChange(next)
          setUploads(rows=>rows.filter(item=>item.id !== row.id))
          URL.revokeObjectURL(row.src);objectUrls.current.delete(row.src)
        } catch (error) {
          errors.push(`${row.file.name}：${error.message}`)
          setUploads(rows=>rows.map(item=>item.id === row.id ? {...row,error:error.message} : item))
        }
      }
      if (errors.length) setNotice(errors.join(' · '))
    } finally {
      uploading.current = false
      setUploads(rows=>rows)
      current.current.setBusy(false)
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
    try {
      try { material = await request('project/link-material', { url: url.href }) }
      catch { setNotice('已保留参考链接。你可以在简报里补充摘要。') }
      const imported=await current.current.onImport?.([material]) || [material]
      if (!current.current.materials.some(row => row.src === material.src)) current.current.onChange([...current.current.materials,...imported])
      setLink('')
      setShowLink(false)
    }catch(error){setNotice(error.message)}
    finally {current.current.setBusy(false)}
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
    onPasteCapture={event => {
      const files = clipboardFiles(event.clipboardData)
      if (!files.length) return
      event.preventDefault()
      if(disabled || busy && !uploading.current)return
      const text=clipboardText(event.clipboardData,files)
      if(text)onPasteText?.(text)
      void addFiles(files)
    }}>
    {children ? <ComposerAttachments materials={materials} pending={uploads} disabled={locked} onRemove={index=>onChange(materials.filter((_,i)=>i !== index))}
      onRetry={row=>addFiles([],row)} onDismissPending={removePending}/> : null}
    {editor}
    {!children && <MaterialList materials={materials} busy={locked} onRemove={index => onChange(materials.filter((_, i) => i !== index))} />}
    <div className={children ? 'md-project-composer-tools' : 'md-project-actions'}>
      {children ? <AddMaterial disabled={locked} onUpload={upload} onReference={onReference}
        onLink={focusBriefForLink || (() => { if (showLink) linkInput.current?.focus(); else setShowLink(true) })} /> : <>
        <button type="button" className="md-btn is-small" disabled={locked} onClick={upload}><Icon name="upload" size={14} />{t('上传图片、视频、音频或文档')}</button>
        <button type="button" className="md-btn is-small" disabled={locked} aria-expanded={showLink} onClick={() => setShowLink(value => !value)}><Icon name="link" size={14} />{t('添加链接')}</button>
      </>}
      {children}
    </div>
    <input hidden ref={fileInput} type="file" accept={COMPOSER_FILE_ACCEPT} multiple onChange={event => {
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
    {busy && !children ? <p className="md-idea-hint" role="status">正在添加素材…</p> : null}
    {notice ? <p className="md-idea-hint" role="status">{notice}</p> : null}
  </div>
}

export function ProjectHome() {
  const skillCatalogRevision = useDesk(s => s.skillCatalogRevision)
  const currentModel = useDesk(s => s.model)
  const [brief, setBrief] = React.useState('')
  const [briefDocumentLength,setBriefDocumentLength]=React.useState()
  const [error, setError] = React.useState('')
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
  const intent = resolveProjectInput(brief, { ...choices, materials, catalog: skillCatalog?.choices })
  const locked = saving
  const document = storyboardBriefDocument(materials, choices.skill)
  const canStart = !busy && !locked && Boolean(brief.trim() || materials.length)
  const recommended = [...PROJECT_WORKFLOWS, ...(skillCatalog?.choices || [])
    .filter(row => row.kind === 'skill').slice(0, 8)]
    .filter(row => row.kind !== 'workflow' || row.id !== 'brief')
  const visibleSkills = showAllSkills ? recommended : recommended.slice(0, 4)

  React.useEffect(() => {
    let live = true
    request('project/creative-skills').then(catalog => {
      if (!live) return
      setSkillCatalog(catalog)
    }).catch(() => {})
    return () => { live = false }
  }, [skillCatalogRevision])

  function updateChoices(next) {
    setChoices(next)
    setError('')
  }

  async function start(event) {
    event.preventDefault()
    if (!canStart || starting.current) return
    const requestedMode = intent.mode || mode
    const workflow = ['reference','inspiration'].includes(requestedMode) ? requestedMode : undefined
    const message = brief.trim() ? brief : intent.body || (materials.some(row => row.kind === 'video')
      ? t('分析上传视频的画面和语音。') : t('根据所附素材开始创作。'))
    if (message.length > MAX_PROJECT_MESSAGE) { setError(t(MESSAGE_LIMIT_ERROR)); return }
    const title = (intent.title && t(intent.title)) || ((intent.body || brief).trim().split(/[。！？\n]/)[0] || '').slice(0,60) || materials[0]?.title || t('新建项目')
    const skill = intent.skill || (choices.skill?.kind !== 'workflow' ? choices.skill : null)
    const payload = {creative:true,workbench:true,message,materials,workflow,turn:turnPayload({...choices,skill}),
      projectStart:{title,url:intent.url}}
    const signature = JSON.stringify(payload)
    if (creationRequest.current?.signature !== signature) creationRequest.current = {signature,id:crypto.randomUUID()}
    starting.current = true
    setSaving(true)
    setError('')
    try {
      const {state, openProjectId, activity} = await request('chat/submit',{...payload,turnId:creationRequest.current.id})
      if (!openProjectId) throw new Error(t('创建项目失败，请重试。'))
      setDesk(s => ({state, projectChats:{...s.projectChats,[openProjectId]:activity}}))
      rememberModels(openProjectId, choices.models)
      if (getDesk().view === 'home' && !getDesk().focusId) openProjectChat(openProjectId)
      creationRequest.current = null
      setBrief('')
      setBriefDocumentLength(undefined)
      setMaterials([])
      clearMessageChoices()
    } catch (cause) {
      setError(cause.message || t('发送失败，请重试。'))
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
      <MaterialInput scopeKey="creation-home" materials={materials} onChange={rows => { setMaterials(rows); setError('') }} busy={busy} setBusy={setBusy} disabled={locked}
        onPasteText={text=>input.current?.insertText(text)}
        focusBriefForLink={mode === 'reference' ? () => input.current?.focus() : null}
        editor={<DocumentMentionEditor ref={input} label={t('创作与工作台消息')} value={brief} rows={[]}
        disabled={locked} documentLength={briefDocumentLength} onFold={setBriefDocumentLength}
        onEdit={value=>{setBrief(value);setError('')}} onSend={()=>{if(canStart)input.current?.form?.requestSubmit()}}
        placeholder={t(document ? '可直接发送附件生成分镜草案，或输入具体创作要求…'
          : mode === 'reference' ? '粘贴抖音链接，或填写其他参考视频和创作要求…'
          : mode === 'inspiration' ? '写下一个视频灵感，可加上目标时长和风格…'
            : mode === 'brief' ? '输入创作简报…' : '描述想在新画布中创作的内容…')} />}>
        <TurnChoices choices={choices} onChange={updateChoices} disabled={locked || busy} inputRef={input}
          skillCatalog={skillCatalog} defaultModel={currentModel}
          loadModels={fetchModels} showAnalysis={intent.mode === 'assistant'} />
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
    </section>
    <ProjectLibrary onNewProject={startBrief} disabled={locked || busy} />
  </div></div>
}

const FOLDER_FLAP_STROKE = 'M25 0.5H136.084C142.905 0.5 149.417 3.3431 154.054 8.3457L177.713 33.874C182.539 39.0808 189.317 42.04 196.416 42.04H296C309.531 42.04 320.5 53.0092 320.5 66.54V216C320.5 229.531 309.531 240.5 296 240.5H25C11.469 240.5 0.5 229.531 0.5 216V25C0.5 11.469 11.469 0.5 25 0.5Z'

/** 项目没有可用素材时的占位纸页；glyph 为项目名首字，用于区分不同项目。 */
function FolderDocPlaceholder({ glyph }) {
  return <span className="md-folder-doc" aria-hidden="true">
    <span className="md-folder-doc-head" />
    {glyph ? <span className="md-folder-doc-glyph">{glyph}</span> : null}
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
    <span className="md-folder-doc-row"><span /><span /></span>
  </span>
}

const normalizeCoverSrc = src => {
  if (typeof src !== 'string') return ''
  const trimmed = src.trim()
  if (!trimmed) return ''
  return trimmed.startsWith('media-desk/') ? '/' + trimmed : trimmed
}

/** 由项目 id 推导稳定的色相，让没有素材的项目也能通过颜色区分。 */
function folderHueOf(seed) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return (hash % 12) * 30 + 15
}

function titleGlyphOf(title) {
  return Array.from(String(title || '').trim())[0] || ''
}

function FolderSheet({ entry, slotClass, visible, glyph = '', onFailure }) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => { setFailed(false) }, [entry?.src, entry?.kind])
  const showMedia = Boolean(entry?.src) && !failed
  const videoSrc = showMedia && entry.kind === 'video' ? (entry.src.includes('#') ? entry.src : `${entry.src}#t=0.1`) : ''
  const placeholder = <FolderDocPlaceholder glyph={glyph} />
  return <span className={`md-folder-card ${slotClass}`}>
    {showMedia && entry.kind === 'image' ? (
      <>
        <img src={entry.src} alt="" loading="lazy" decoding="async" draggable={false} onError={() => { setFailed(true); onFailure?.(entry.src) }} />
        {entry.isVideo ? <span className="md-folder-badge">VIDEO</span> : null}
      </>
    ) : showMedia && entry.kind === 'video' ? (
      visible ? <>
        <video src={videoSrc} muted playsInline preload="metadata" onError={() => { setFailed(true); onFailure?.(entry.src) }} />
        <span className="md-folder-badge">VIDEO</span>
      </> : placeholder
    ) : placeholder}
  </span>
}

function ProjectFolderCard({ item,now }) {
  const ref = React.useRef(null)
  const renameInput = React.useRef(null)
  const [visible, setVisible] = React.useState(false)
  const [renaming, setRenaming] = React.useState(false)
  const [titleDraft, setTitleDraft] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [failedCovers, setFailedCovers] = React.useState(() => new Set())
  const cacheKey = `${item.id}:${item.updatedAt || ''}`
  const [canvasMedia, setCanvasMedia] = React.useState([])
  const baseCovers = React.useMemo(() => coverCandidatesOf(item), [item])

  const covers = React.useMemo(() => {
    const seen = new Set()
    const rows = []
    const push = (kind, raw, isVideo = false) => {
      const src = normalizeCoverSrc(raw)
      if (!src || !['image', 'video'].includes(kind) || seen.has(src) || failedCovers.has(src)) return
      seen.add(src)
      rows.push({ kind, src, isVideo: isVideo || kind === 'video' })
    }
    for (const row of baseCovers) push(row.kind, row.src, row.kind === 'video')
    for (const row of canvasMedia) {
      if (row.preview) push('image', row.preview, row.kind === 'video')
      if (row.src) push(row.kind, row.src, row.kind === 'video')
    }
    return rows.slice(0, 3)
  }, [baseCovers, canvasMedia, failedCovers])

  React.useEffect(() => { setFailedCovers(new Set()) }, [cacheKey])
  const failCover = src => setFailedCovers(previous => new Set([...previous, src]))

  React.useEffect(() => {
    if (visible) return
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setVisible(true); observer.disconnect() }
    }, { rootMargin: '220px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  React.useEffect(() => {
    if (!visible) return
    let active = true
    setCanvasMedia([])
    const id = encodeURIComponent(item.id)
    // 只取本项目自己的素材与显式引用的参考素材；素材库是全局共享的，不能作为项目封面。
    request('project/materials?id=' + id).then(payload => {
      const visual = row => row && ['image', 'video'].includes(row.kind) && (row.preview || row.src)
      const own = row => row.itemId === item.id
      const canvasFirst = rows => [...rows.filter(row => row.canvas), ...rows.filter(row => !row.canvas)]
      const materials = Array.isArray(payload?.materials) ? payload.materials : []
      const references = Array.isArray(payload?.references) ? payload.references : []
      const list = [...canvasFirst(materials.filter(row => visual(row) && own(row))), ...canvasFirst(references.filter(visual))]
      if (active) setCanvasMedia(list)
    }).catch(() => { /* 封面获取失败时保留基础封面与占位纸页 */ })
    return () => { active = false }
  }, [visible, item.id, cacheKey, baseCovers.length])

  React.useEffect(() => {
    if (renaming) renameInput.current?.select()
  }, [renaming])

  const openedAt=projectOpenedAt(item)

  async function saveTitle() {
    if (!renaming || busy) return
    const next = titleDraft.trim()
    setRenaming(false)
    if (!next || next === (item.title || '')) return
    setBusy(true)
    try {
      await dispatchOps([{ op: 'update_item', id: item.id, title: next }], { label: t('重命名《{title}》', { title: next }), silent: true })
    } finally { setBusy(false) }
  }

  async function removeProject(event) {
    event.stopPropagation()
    if (busy) return
    setBusy(true)
    try {
      const title = item.title || t('未命名项目')
      await dispatchOps([{ op: 'delete_item', id: item.id }], { label: t('删除《{title}》', { title }), silent: true })
      toast(t('已删除项目'), { undo: true })
    } finally { setBusy(false) }
  }

  const hue = folderHueOf(item.id)
  const glyph = titleGlyphOf(item.title)
  return <div ref={ref} className={`md-folder-item${renaming ? ' is-editing' : ''}`} role="button" tabIndex={0}
    style={{ '--folder-hue': hue }}
    aria-label={item.title || t('未命名项目')}
    onClick={() => { if (!renaming) openItem(item.id) }}
    onKeyDown={event => { if (!renaming && event.target === ref.current && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openItem(item.id) } }}>
    <span className="md-folder-stage">
      <span className="md-folder-rig" aria-hidden="true">
        <span className="md-folder-back" />
        <span className="md-folder-cards">
          <FolderSheet entry={covers[2]} slotClass="is-right" visible={visible} onFailure={failCover} />
          <FolderSheet entry={covers[1]} slotClass="is-mid" visible={visible} onFailure={failCover} />
          <FolderSheet entry={covers[0]} slotClass="is-left" visible={visible} glyph={glyph} onFailure={failCover} />
        </span>
        <span className="md-folder-flap">
          <span className="md-folder-flap-blur" />
          <svg width="321" height="241" viewBox="0 0 321 241" fill="none">
            <path className="md-folder-flap-stroke" d={FOLDER_FLAP_STROKE} />
          </svg>
        </span>
      </span>
      <span className="md-folder-actions" role="group" aria-label={t('项目操作')} onClick={event => event.stopPropagation()}>
        <button type="button" className="md-folder-action" disabled={busy} title={t('编辑名称')} aria-label={t('编辑名称')}
          onClick={() => { setTitleDraft(item.title || ''); setRenaming(true) }}>
          <Icon name="pen" size={14} />
        </button>
        <button type="button" className="md-folder-action is-danger" disabled={busy} title={t('删除项目')} aria-label={t('删除项目')}
          onClick={removeProject}>
          <Icon name="trash" size={14} />
        </button>
      </span>
    </span>
    <span className="md-folder-label">
      {renaming ? (
        <input ref={renameInput} className="md-folder-rename" value={titleDraft} maxLength={120} aria-label={t('项目名称')}
          onClick={event => event.stopPropagation()}
          onChange={event => setTitleDraft(event.target.value)}
          onBlur={saveTitle}
          onKeyDown={event => {
            event.stopPropagation()
            if (event.key === 'Enter') { event.preventDefault(); void saveTitle() }
            else if (event.key === 'Escape') { event.preventDefault(); setRenaming(false) }
          }} />
      ) : (
        <strong>{item.title || t('未命名项目')}</strong>
      )}
      <small>{projectOpenLabel(openedAt,now)}</small>
    </span>
  </div>
}

function ProjectLibrary({ onNewProject, disabled }) {
  const [now,setNow]=React.useState(Date.now)
  React.useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),60000)
    return ()=>clearInterval(timer)
  },[])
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
        {projects.map(item => <ProjectFolderCard key={item.id} item={item} now={now} />)}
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
