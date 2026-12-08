import { Loading } from './loading.jsx'
import { mergeSkillChoices, readSkillCatalogue } from './skill-catalogue.js'
import React from 'react'
import { dispatchOps, exportSkills, extractStyle, learnSkills, request, setDesk, useDesk } from './desk.js'
import { ConnectDialog } from './connect.jsx'
import { lang, t, useLang } from './i18n.js'
import { Dialog, Icon, IconButton, Segmented } from './ui.jsx'
import { sampleCover, samplePending, StyleSampleDialog, StyleSamplePreview, updateStyleSample } from './style-sample.jsx'
import { renderMarkdown, styleIcon } from './util.js'
import { isRetiredCreativeStyle } from '../src/studio/skill-labels.js'

function AddStyleDialog({ initialTab, onClose, onConnect }) {
  const [tab, setTab] = React.useState(initialTab)
  const [text, setText] = React.useState('')
  const [urls, setUrls] = React.useState('')
  const [name, setName] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    const ok = await extractStyle(tab === 'text' ? { text, name } : { urls: urls.split(/\s+/).filter(Boolean), name })
    setBusy(false)
    if (ok) onClose()
  }
  return (
    <Dialog title={t('添加我的风格')} onClose={onClose} width={520}>
      <div className="md-capture-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'text'} className={tab === 'text' ? 'is-on' : ''} onClick={() => setTab('text')}>{t('贴内容')}</button>
        <button type="button" role="tab" aria-selected={tab === 'url'} className={tab === 'url' ? 'is-on' : ''} onClick={() => setTab('url')}>{t('贴链接')}</button>
      </div>
      <form className="md-form" onSubmit={submit}>
        {tab === 'text' ? (
          <label className="md-field">
            <span>{t('内容')}</span>
            <textarea rows={8} required value={text} onChange={e => setText(e.target.value)} placeholder={t('贴几篇你写过的稿子，越多越准。')} />
          </label>
        ) : (
          <label className="md-field">
            <span>{t('链接')}</span>
            <textarea rows={4} required value={urls} onChange={e => setUrls(e.target.value)} placeholder={t('你自己发过的内容链接\n一行一个，最多 5 个')} />
            <small>{t('只读公开页面。小红书、抖音、B 站和 TikTok、Instagram、X 要登录才能看，')}<button type="button" className="md-inline-link" onClick={onConnect}>{t('改用导入账号')}</button>{t('。')}</small>
          </label>
        )}
        <label className="md-field">
          <span>{t('名字（可选）')}</span>
          <input value={name} onChange={e => setName(e.target.value)} placeholder={t('比如我的口播风格')} />
        </label>
        <div className="md-form-foot">
          <span style={{ flex: 1 }} />
          <button type="button" className="md-btn" onClick={onClose}>{t('取消')}</button>
          <button type="submit" className="md-btn is-primary" disabled={busy}>{busy ? <Loading label={t('正在提炼…')} /> : t('提炼风格')}</button>
        </div>
      </form>
    </Dialog>
  )
}

function editStyle(style) {
  const sep = lang() === 'en' ? ', ' : '、'
  setDesk({
    dialog: {
      title: t('编辑风格'),
      initial: { ...style, icon: styleIcon(style), words: (style.words ?? []).join(sep), avoid: (style.avoid ?? []).join(sep) },
      fields: [
        { name: 'name', label: t('名字'), required: true },
        { name: 'icon', label: t('图标'), hint: t('一个 emoji') },
        { name: 'summary', label: t('一句话概括'), type: 'textarea', rows: 2 },
        { name: 'tone', label: t('语气'), type: 'textarea', rows: 2 },
        { name: 'sentences', label: t('句式'), type: 'textarea', rows: 2 },
        { name: 'opening', label: t('开头'), type: 'textarea', rows: 2 },
        { name: 'structure', label: t('结构'), type: 'textarea', rows: 2 },
        ...(style.sourceSkill ? [{ name: 'creativeGuidance', label: '创作方法', type: 'textarea', rows: 5 }] : []),
        { name: 'words', label: t('常用词'), hint: t('用顿号分隔') },
        { name: 'avoid', label: t('绝不要'), hint: t('用顿号分隔') },
      ],
      onSubmit: (values) => {
        const list = value => String(value ?? '').split(/[、,，]/).map(v => v.trim()).filter(Boolean)
        dispatchOps([{ op: 'update_style', id: style.id, name: values.name, icon: values.icon ?? '', summary: values.summary ?? '', tone: values.tone ?? '', sentences: values.sentences ?? '', opening: values.opening ?? '', structure: values.structure ?? '', creativeGuidance: values.creativeGuidance, words: list(values.words), avoid: list(values.avoid) }], { label: t('修改风格') })
      },
      onDelete: () => dispatchOps([{ op: 'delete_style', id: style.id }], { label: t('删除风格「{name}」', { name: style.name }) }),
    },
  })
}

function StyleCard({ style, active, onDetails, onSample }) {
  const skill = style.sourceSkill
  const catalogueOnly = skill?.mode === 'catalog'
  const cover = sampleCover(style)
  const pending = samplePending(style)
  const label = pending ? t('样片生成中…') : t('生成样片')
  return (
    <article className={`md-style ${active ? 'is-active' : ''}`}>
      {cover ? <button type="button" className="md-style-cover has-sample"
        aria-label={t('{name} · {action}', { name: style.name, action: t('查看样片') })} onClick={() => onSample(style.id)}
        onPointerEnter={event => { if (event.pointerType === 'mouse') event.currentTarget.querySelector('video')?.play().catch(() => {}) }}
        onPointerLeave={event => event.currentTarget.querySelector('video')?.pause()}>
        {cover.kind === 'video' ? <>
          <video src={cover.src} poster={style.sampleImage?.src} preload="metadata" muted playsInline loop aria-hidden="true" />
          <span className="md-style-cover-play"><Icon name="play" size={14} /></span>
        </> : <img src={cover.src} alt="" loading="lazy" />}
      </button> : <button type="button" className="md-style-cover"
        aria-label={t('{name} · {action}', { name: style.name, action: label })} onClick={() => onSample(style.id)}>
        <span className="md-style-cover-action">{pending ? <Loading label={label} /> : <><Icon name="image" size={15} />{label}</>}</span>
      </button>}
      <header>
        <div>
          <strong>{style.name}</strong>
          <small>{active ? t('正在使用') : [style.category && t(style.category), catalogueOnly ? '目录参考' : skill?.author].filter(Boolean).join(' · ') || style.source || t('手动')}</small>
        </div>
        <span className="md-grow" />
        {skill && onDetails ? <IconButton icon="eye" label={`查看「${style.name}」详情`} onClick={() => onDetails(style)} /> :
          <IconButton icon="edit" label={t('编辑「{name}」', { name: style.name })} onClick={() => editStyle(style)} />}
      </header>
      {style.summary ? <p className="md-style-summary">{style.summary}</p> : null}
      <footer>
        {catalogueOnly ? <small>依赖原应用或外部工具</small> :
          <button type="button" className={`md-pill is-small ${active ? '' : 'is-primary'}`} onClick={() => dispatchOps([{ op: 'set_style', id: active ? null : style.id }], { label: t('切换风格'), silent: true })}>{active ? t('不用了') : skill ? '使用此风格' : t('用这个写')}</button>}
      </footer>
    </article>
  )
}

function VargSkillDetail({ skill, onClose }) {
  const [path, setPath] = React.useState('SKILL.md')
  const [result, setResult] = React.useState(null)
  const [retry, setRetry] = React.useState(0)
  const [previewFailed, setPreviewFailed] = React.useState(false)
  const [previewReady, setPreviewReady] = React.useState(false)
  React.useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({id:skill.id,path})
    request('project/creative-skill-preview?'+params, undefined, {signal:controller.signal})
      .then(method => { if (!controller.signal.aborted) setResult({path,method}) })
      .catch(cause => { if (!controller.signal.aborted) setResult({path,error:cause.message}) })
    return () => controller.abort()
  }, [skill.id,path,retry])
  const {method,error} = result?.path === path ? result : {}
  const cover = skill.cover
  const source = method?.provenance
  const origin = source?.sourceUrl || (source?.repository && source.repository+'/blob/'+source.commit+'/'+source.path)
  const documents = skill.documents || []
  return <Dialog title={skill.label} width={720} onClose={onClose} sectioned>
    <div className="md-varg-skill-detail">
      {documents.length > 1 ? <select className="md-varg-select" aria-label={t('技能资料')} value={path} onChange={event=>setPath(event.target.value)}>
        {documents.map(({path})=><option key={path} value={path}>
          {path === 'upstream/SKILL.md' ? t('Varg 原文') : path === 'SKILL.md' ? t('创作方法') : path.replace(/^references\//,'')}
        </option>)}
      </select> : null}
      {cover && (cover.src || cover.sourceUrl) ? <figure>
        {cover.kind === 'video' && cover.src && !previewFailed
          ? <video controls playsInline preload="none" src={cover.src} poster={cover.poster} aria-label={cover.title} onError={()=>setPreviewFailed(true)} />
          : <div className="md-varg-preview-image">
            {cover.poster && cover.poster !== cover.src && !previewReady ? <img src={cover.poster} alt={cover.title} decoding="async" /> : null}
            {cover.kind !== 'video' && cover.src && !previewFailed ? <img src={cover.src} alt={cover.title} decoding="async"
              className={cover.poster && cover.poster !== cover.src && !previewReady ? 'is-loading' : ''}
              onLoad={()=>setPreviewReady(true)} onError={()=>setPreviewFailed(true)} /> : null}
          </div>}
        {previewFailed || !cover.src ? <p>{t(previewFailed ? '预览暂时不可用' : '在原站查看预览')}</p> : null}
        <figcaption>{cover.title}{cover.sourceUrl ? <> · <a href={cover.sourceUrl} target="_blank" rel="noreferrer">{cover.credit || 'Varg AI'}</a></> : null}</figcaption>
      </figure> : null}
      {source?.cachedRevision ? <small>{t('本机已下载版本')}</small> : null}
      {error ? <p role="alert">{error} <button type="button" className="md-btn is-small" onClick={()=>{setResult(null);setRetry(n=>n+1)}}>{t('重试')}</button></p> : method ? (
        source?.adapted
          ? <div className="md-msg-md" dangerouslySetInnerHTML={{__html:renderMarkdown(method.body)}} />
          : <pre className="md-varg-skill-source">{method.body}</pre>
      ) : <Loading label={t('正在读取技能…')} />}
    </div>
    <div className="md-form-foot md-varg-skill-footer">
      {origin ? <a className="md-btn is-small" href={origin} target="_blank" rel="noreferrer">{t('查看来源')}</a> : null}
      <button type="button" className="md-btn is-primary" onClick={() => {
        const {kind,id,label} = skill
        setDesk({view:'home',focusId:null,catalogueSkill:{kind,id,label}})
      }}>{t('使用技能')}</button>
    </div>
  </Dialog>
}

const vargGroups = [
  {value:'video',label:'视频制作'},
  {value:'packaging',label:'产品包装'},
  {value:'showcase',label:'产品展示'},
]
const videoCategories = {
  research:'调研与策划',story:'剧本与导演',assets:'角色与画面',models:'模型与提示词',
  motion:'动效与预演',ads:'广告与电商视频',edit:'剪辑与交付',sound:'声音与音乐',review:'成片检查',
}
const cataloguePageSize = 24

export function VargCatalogue() {
  const [rows, setRows] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [detail, setDetail] = React.useState(null)
  const [error, setError] = React.useState('')
  const [retry, setRetry] = React.useState(0)
  const [group, setGroup] = React.useState('video')
  const [category, setCategory] = React.useState('')
  const [query, setQuery] = React.useState('')
  const [limit, setLimit] = React.useState(cataloguePageSize)
  React.useEffect(() => {
    const controller = new AbortController()
    setError('')
    setLoading(true)
    fetch('media-desk/project/creative-skills'+(retry ? '?refresh=1' : ''), {
      signal:controller.signal,headers:{Accept:'application/x-ndjson','x-media-desk-lang':lang()},
    }).then(response=>readSkillCatalogue(response,choices=>{
      if (!controller.signal.aborted) setRows(previous=>mergeSkillChoices(previous,choices))
    },controller.signal)).then(result=>{
      if (controller.signal.aborted) return
      if (result.error) setError(result.error)
      else if (Array.isArray(result.ids)) {
        const ids=new Set(result.ids)
        setRows(previous=>previous.filter(row=>ids.has(row.id)))
      }
    }).catch(cause => { if (!controller.signal.aborted) setError(cause.message) })
      .finally(()=>{if (!controller.signal.aborted) setLoading(false)})
    return () => controller.abort()
  }, [retry])
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const filtered = rows.filter(row=>{
    if (group === 'video' ? ['packaging','showcase'].includes(row.category) || category && row.category !== category : row.category !== group) return false
    const searchable = [row.label,row.description,row.id].join(' ').toLowerCase()
    return terms.every(term=>searchable.includes(term))
  })
  const resetPage = () => setLimit(cataloguePageSize)
  return <section className="md-style-section" aria-label={t('Varg 创作技能')}>
    <h2>{t('Varg 创作技能')}</h2>
    <div className="md-varg-catalogue-filters">
      <Segmented label={t('技能方向')} value={group} onChange={value=>{setGroup(value);setCategory('');resetPage()}} options={vargGroups.map(option=>({...option,label:t(option.label)}))} />
      <label className="md-search">
        <Icon name="search" size={15} />
        <input type="search" aria-label={t('搜索 Varg 技能')} placeholder={t('搜索技能')} value={query} onChange={event=>{setQuery(event.target.value);resetPage()}} />
      </label>
      {group === 'video' ? <select className="md-varg-select" aria-label={t('视频技能分类')} value={category} onChange={event=>{setCategory(event.target.value);resetPage()}}>
        <option value="">{t('全部视频分类')}</option>
        {Object.entries(videoCategories).map(([id,label])=><option key={id} value={id}>{t(label)}</option>)}
      </select> : null}
    </div>
    {loading ? <Loading label={t(rows.length ? '正在更新技能目录…' : '正在读取技能…')} /> : null}
    {error ? <p role="alert">{t(error)} <button className="md-btn is-small" type="button" onClick={() => setRetry(n => n+1)}>{t('重试')}</button></p> : null}
    {filtered.length || !loading && !error ?
      <><p className="md-varg-result-count" role="status">{filtered.length ? t('共 {count} 项技能',{count:filtered.length}) : t(rows.length ? '没有匹配的技能' : '暂无可用技能')}</p>
      <div className="md-style-grid md-varg-skill-grid">
        {filtered.slice(0,limit).map((row,index) => <button type="button" className={`md-varg-skill-card${row.cover ? '' : ' is-text'}`} style={{'--skill-enter-delay':`${Math.min(index % cataloguePageSize,16)*35}ms`}} key={row.id} onClick={() => setDetail(row)}>
          {row.cover?.poster ? <span className="md-style-cover has-sample">
            <img src={row.cover.poster} alt="" loading="lazy" decoding="async" onError={event=>{event.currentTarget.hidden=true}} />
            {row.cover.kind === 'video' || row.cover.animated ? <span className="md-style-cover-play"><Icon name="play" size={14} /></span> : null}
          </span> : null}
          <strong>{row.label}</strong>
          <span>{row.description}</span>
        </button>)}
      </div>
      {limit < filtered.length ? <button className="md-btn" type="button" onClick={()=>setLimit(n=>n+cataloguePageSize)}>{t('显示更多技能')}</button> : null}</> : null}
    {detail ? <VargSkillDetail key={detail.id} skill={detail} onClose={() => setDetail(null)} /> : null}
  </section>
}

export function StyleView({ SkillManager }) {
  useLang()
  const [section, setSection] = React.useState('varg')
  const [skillsVisited, setSkillsVisited] = React.useState(false)
  const [reveal, setReveal] = React.useState(null)
  const [sampleId, setSampleId] = React.useState(null)
  const sampleStyle = useDesk(s => s.state.styles?.find(style => style.id === sampleId))
  const cover = sampleStyle && sampleCover(sampleStyle)
  const page = React.useRef(null)
  const openSection = next => {
    if (next === section) return
    if (next === 'skills') setSkillsVisited(true)
    setSection(next)
    if (page.current) page.current.scrollTop = 0
  }
  const showExportedSkill = name => {
    if (!SkillManager) return
    setReveal({ name })
    openSection('skills')
  }

  return (
    <>
    <div className="md-board-page md-style-hub" ref={page}>
      {SkillManager ? <div className="md-style-hub-nav">
        <Segmented label={t('技能与风格')} value={section} onChange={openSection} options={[
          { value: 'varg', label: t('Varg 技能') },
          { value: 'styles', label: t('我的风格') },
          { value: 'skills', label: '我的技能' },
        ]} />
      </div> : null}
      {section === 'varg' ? <VargCatalogue /> : null}
      {section === 'styles' ? <CreativeStyles onExported={showExportedSkill} onSample={setSampleId} /> : null}
      {SkillManager && skillsVisited ? <div hidden={section !== 'skills'}>
        <SkillManager active={section === 'skills'} reveal={reveal} personal />
      </div> : null}
    </div>
    {sampleStyle ? cover
      ? <StyleSamplePreview key={sampleId} style={sampleStyle} cover={cover} onClose={() => setSampleId(null)} />
      : <StyleSampleDialog key={sampleId} style={sampleStyle} onClose={() => setSampleId(null)} /> : null}
    </>
  )
}

function CreativeStyles({ onExported, onSample }) {
  useLang()
  const styles = useDesk(s => s.state.styles ?? [])
  const activeId = useDesk(s => s.state.activeStyleId)
  const skills = useDesk(s => s.state.skills)
  const [adding, setAdding] = React.useState(null)
  const [connecting, setConnecting] = React.useState(false)
  const [exporting, setExporting] = React.useState(false)
  const mine = styles.filter(style => !isRetiredCreativeStyle(style) && (!style.sourceSkill || style.userCustomized))
  const pendingIds = JSON.stringify(mine.filter(samplePending).map(style => style.id))
  React.useEffect(() => {
    const ids = JSON.parse(pendingIds)
    if (!ids.length) return
    let stopped = false
    let timer
    async function poll() {
      await Promise.all(ids.map(async id => {
        try {
          const sample = await request(`style/sample?id=${encodeURIComponent(id)}`)
          if (!stopped) updateStyleSample(id, sample)
        } catch { /* 下轮继续查询原任务。 */ }
      }))
      if (!stopped) timer = setTimeout(poll, 3000)
    }
    timer = setTimeout(poll, 1500)
    return () => { stopped = true; clearTimeout(timer) }
  }, [pendingIds])
  const exportWritingSkill = async () => {
    setExporting(true)
    try {
      const name = await exportSkills()
      if (name) onExported(name)
    } finally {
      setExporting(false)
    }
  }
  const active = mine.find(row => row.id === activeId)
  const proposed = skills.filter(skill => !skill.sample && skill.status === 'proposed')
  const rules = skills.filter(skill => !skill.sample && skill.status !== 'proposed')
  const rule = skill => (
    <li key={skill.id} className="md-rule">
      <div>
        <strong>{skill.name}</strong>
        <p>{skill.rule}</p>
      </div>
      {skill.status === 'proposed'
        ? <button type="button" className="md-pill is-small is-primary" onClick={() => dispatchOps([{ op: 'update_skill', id: skill.id, status: 'active' }], { label: t('启用规则「{name}」', { name: skill.name }), silent: true })}>{t('启用')}</button>
        : <button type="button" className="md-pill is-small" onClick={() => dispatchOps([{ op: 'update_skill', id: skill.id, status: 'proposed' }], { label: t('停用规则「{name}」', { name: skill.name }), silent: true })}>{t('停用')}</button>}
      <IconButton icon="trash" label={t('删除规则「{name}」', { name: skill.name })} onClick={() => dispatchOps([{ op: 'delete_skill', id: skill.id }], { label: t('删除规则「{name}」', { name: skill.name }) })} />
    </li>
  )
  return (
    <>
      <div className="md-style-page">
        <section className="md-tile md-i-hero md-style-hero">
          <div className="md-hero-copy">
            <h1 className="md-i-line">
              {active ? <>{t('现在按')} <span className="md-inline-emoji" aria-hidden="true">{styleIcon(active)}</span> <b>{active.name}</b> {t('的风格写。')}</> : t('添加你的写作风格')}
            </h1>
            <div className="md-hero-actions">
              <button type="button" className="md-pill is-primary" onClick={() => setConnecting(true)}><Icon name="user" size={14} />{t('抓我的账号')}</button>
              <button type="button" className="md-pill" onClick={() => setAdding('text')}><Icon name="pen" size={14} />{t('贴内容')}</button>
              <button type="button" className="md-pill" onClick={() => setAdding('url')}><Icon name="link" size={14} />{t('贴链接')}</button>
            </div>
          </div>
        </section>

        {mine.length ? (
          <section className="md-style-section" aria-label={t('我的风格')}>
            <h2><span aria-hidden="true">✍️</span>{t('我的风格')}</h2>
            <div className="md-style-grid">{mine.map(style => <StyleCard key={style.id} style={style} active={style.id === activeId} onSample={onSample} />)}</div>
          </section>
        ) : null}

        <section className="md-tile md-rules">
          <header className="md-tile-head">
            <h2>{t('写作规则')}</h2>
            <span className="md-tile-meta">{t('每种风格都会遵守')}</span>
            <span className="md-grow" />
            <button type="button" className="md-pill is-small" onClick={learnSkills}><Icon name="spark" size={13} />{t('从数据中学习')}</button>
            <button type="button" className="md-pill is-small" onClick={exportWritingSkill} disabled={exporting}><Icon name="bolt" size={13} />{t('导出为 Skill')}</button>
          </header>
          <ul>
            {proposed.map(rule)}
            {rules.map(rule)}
            {!proposed.length && !rules.length ? <li className="md-muted md-rule-empty">{t('在对话里说「以后标题都不要超过 20 个字」，这里就会多一条。')}</li> : null}
          </ul>
        </section>

      </div>
      {adding ? <AddStyleDialog initialTab={adding} onClose={() => setAdding(null)} onConnect={() => { setAdding(null); setConnecting(true) }} /> : null}
      {connecting ? <ConnectDialog onClose={() => setConnecting(false)} /> : null}
    </>
  )
}
