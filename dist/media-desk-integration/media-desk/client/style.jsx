import { Loading } from './loading.jsx'
// 风格：按博主类型分板块的预设，加上从自己账号提炼的专属风格。选哪张，就按哪张写。
import React from 'react'
import { dispatchOps, exportSkills, extractStyle, getDesk, learnSkills, request, setDesk, useDesk } from './desk.js'
import { ConnectDialog } from './connect.jsx'
import { lang, t, useLang } from './i18n.js'
import { Dialog, Icon, IconButton, Segmented } from './ui.jsx'
import { sampleCover, samplePending, StyleSampleDialog, StyleSamplePreview, updateStyleSample } from './style-sample.jsx'
import { STYLE_CATEGORIES, styleIcon } from './util.js'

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
      onDelete: style.preset ? undefined : () => dispatchOps([{ op: 'delete_style', id: style.id }], { label: t('删除风格「{name}」', { name: style.name }) }),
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

const SKILL_PAGE_SIZE = 12

function applySyncedStyles(styles, baseline) {
  const incoming = new Map(styles.map(style => [style.id, style]))
  setDesk(({ state }) => {
    const updated = state.styles.map(style => {
      const synced = incoming.get(style.id)
      incoming.delete(style.id)
      if (!synced) return style
      const before = baseline.get(style.id)
      // Ignore rows edited in this browser while the refresh was in flight.
      return before && JSON.stringify(before) === JSON.stringify(style) ? synced : style
    })
    for (const [id, style] of incoming) if (!baseline.has(id)) updated.push(style)
    return { state: { ...state, styles: updated } }
  })
}

function MiniMaxSkillStyles({ styles, active, activeId, onSample }) {
  const [unavailable, setUnavailable] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [category, setCategory] = React.useState('')
  const [limit, setLimit] = React.useState(SKILL_PAGE_SIZE)
  const [detail, setDetail] = React.useState(null)
  const categories = [...new Set(styles.map(row => row.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN'))
  const term = query.trim().toLowerCase()
  const filtered = styles.filter(style => (!category || style.category === category) && (!term ||
    [style.name, style.sourceSkill.slug, style.sourceSkill.author, style.category].some(value => value?.toLowerCase().includes(term))))
  React.useEffect(() => {
    if (!active) return
    let stopped = false
    let timer
    async function refresh() {
      let retryIn = 5 * 60_000
      const baseline = new Map(getDesk().state.styles.map(style => [style.id, style]))
      try {
        const data = await request('style/sync-minimax', {})
        if (stopped) return
        applySyncedStyles(data.styles, baseline)
        setUnavailable(!data.ok)
        retryIn = data.retryIn
      } catch {
        if (!stopped) setUnavailable(true)
      } finally {
        if (!stopped) timer = setTimeout(refresh, retryIn)
      }
    }
    void refresh()
    return () => { stopped = true; clearTimeout(timer) }
  }, [active])

  return <section className="md-style-section md-minimax-styles" aria-label={t('MiniMax 技能目录')}>
    {!styles.length ? <p className="md-muted">{unavailable ? t('技能目录暂不可用，稍后自动重试。') : <Loading label={t('正在读取技能目录…')} />}</p> : null}
    {styles.length ? <>
      <div className="md-minimax-style-filters">
        <label className="md-search"><Icon name="search" size={15} /><input type="search" aria-label="搜索 MiniMax 技能" placeholder="搜索名称或作者" value={query} onChange={event => { setQuery(event.target.value); setLimit(SKILL_PAGE_SIZE) }} /></label>
      </div>
      <div className="md-style-filter md-minimax-categories" aria-label="MiniMax 技能分类">
        {['', ...categories].map(name => <button type="button" key={name} aria-pressed={category === name}
          className={category === name ? 'is-on' : ''} onClick={() => { setCategory(name); setLimit(SKILL_PAGE_SIZE) }}>{name || t('全部')}</button>)}
      </div>
      {filtered.length ? <div className="md-style-grid">{filtered.slice(0, limit).map(style => (
        <StyleCard key={style.id} style={style} active={style.id === activeId && style.sourceSkill.mode !== 'catalog'} onDetails={setDetail} onSample={onSample} />
      ))}</div> : <p className="md-muted">没有匹配的技能。</p>}
      {filtered.length > limit ? <button type="button" className="md-btn is-small" onClick={() => setLimit(value => value + SKILL_PAGE_SIZE)}>查看更多（{filtered.length - limit}）</button> : null}
    </> : null}
    {detail ? <Dialog title={detail.name} width={560} onClose={() => setDetail(null)}>
      <div className="md-form md-minimax-skill-detail">
        <p className="md-muted">{[detail.sourceSkill.author, detail.sourceSkill.version ? `v${detail.sourceSkill.version}` : '', detail.category].filter(Boolean).join(' · ')}</p>
        {detail.summary ? <p>{detail.summary}</p> : null}
        {detail.creativeGuidance ? <p className="md-minimax-guidance">{detail.creativeGuidance}</p> :
          <p className="md-muted">这项技能需要原应用或外部工具，可在 MiniMax Design 查看原工作流。</p>}
        <div className="md-form-foot">
          <a className="md-inline-link" href={detail.sourceSkill.url || 'https://design.minimax.cn/'} target="_blank" rel="noreferrer">MiniMax Design</a>
          <span className="md-grow" />
          {detail.sourceSkill.mode !== 'catalog' ? <button type="button" className="md-btn" onClick={() => { setDetail(null); editStyle(detail) }}>编辑风格</button> : null}
        </div>
      </div>
    </Dialog> : null}
  </section>
}

export function StyleView({ SkillManager }) {
  useLang()
  const [section, setSection] = React.useState('styles')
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
          { value: 'styles', label: t('创作风格') },
          { value: 'skills', label: t('对话技能') },
        ]} />
      </div> : null}
      <div hidden={section !== 'styles'}>
        <CreativeStyles active={section === 'styles'} onExported={showExportedSkill} onSample={setSampleId} />
      </div>
      {SkillManager && skillsVisited ? <div hidden={section !== 'skills'}>
        <SkillManager active={section === 'skills'} reveal={reveal} />
      </div> : null}
    </div>
    {sampleStyle ? cover
      ? <StyleSamplePreview key={sampleId} style={sampleStyle} cover={cover} onClose={() => setSampleId(null)} />
      : <StyleSampleDialog key={sampleId} style={sampleStyle} onClose={() => setSampleId(null)} /> : null}
    </>
  )
}

function CreativeStyles({ active: isVisible, onExported, onSample }) {
  useLang()
  const styles = useDesk(s => s.state.styles ?? [])
  const activeId = useDesk(s => s.state.activeStyleId)
  const skills = useDesk(s => s.state.skills)
  const [adding, setAdding] = React.useState(null)
  const [connecting, setConnecting] = React.useState(false)
  const [category, setCategory] = React.useState('全部')
  const [exporting, setExporting] = React.useState(false)
  const pendingIds = JSON.stringify(styles.filter(samplePending).map(style => style.id))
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
  const active = styles.find(row => row.id === activeId && row.sourceSkill?.mode !== 'catalog')
  const mine = styles.filter(row => !row.preset && !row.sourceSkill)
  const imported = styles.filter(row => row.source === 'MiniMax Design' && row.sourceSkill)
  const presets = styles.filter(row => row.preset)
  const categories = STYLE_CATEGORIES.filter(name => presets.some(row => row.category === name))
  const shown = category === '全部' ? categories : categories.filter(name => name === category)
  const proposed = skills.filter(s => s.status === 'proposed')
  const rules = skills.filter(s => s.status !== 'proposed')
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
              {active ? <>{t('现在按')} <span className="md-inline-emoji" aria-hidden="true">{styleIcon(active)}</span> <b>{active.name}</b> {t('的风格写。')}</> : <>{t('选一种预设直接开写，')}<br />{t('或者抓自己的账号，提炼你的风格。')}</>}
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

        <MiniMaxSkillStyles styles={imported} active={isVisible} activeId={activeId} onSample={onSample} />

        <div className="md-style-filter" role="tablist" aria-label={t('风格分类')}>
          {['全部', ...categories].map(name => <button type="button" key={name} role="tab" aria-selected={category === name} className={category === name ? 'is-on' : ''} onClick={() => setCategory(name)}>{t(name)}</button>)}
        </div>

        {shown.map(name => (
          <section key={name} className="md-style-section" aria-label={t(name)}>
            <h2>{t(name)}</h2>
            <div className="md-style-grid">{presets.filter(row => row.category === name).map(style => <StyleCard key={style.id} style={style} active={style.id === activeId} onSample={onSample} />)}</div>
          </section>
        ))}
      </div>
      {adding ? <AddStyleDialog initialTab={adding} onClose={() => setAdding(null)} onConnect={() => { setAdding(null); setConnecting(true) }} /> : null}
      {connecting ? <ConnectDialog onClose={() => setConnecting(false)} /> : null}
    </>
  )
}
