import { MaterialThumbnail } from './mention-editor.jsx'
import { REFERENCE_SELECTION_LIMITS, referenceChangeError, documentReferenceError, referenceLimitError } from '../../src/reference-limits.js'
import React from 'react'
import { request, setDesk } from './desk.js'
import { t } from './i18n.js'
import { Icon, positionPopover } from './ui.jsx'

const types = { text: '文档', image: '图片', video: '视频', audio: '音频', link: '链接' }
const sections = { shots: '分镜镜头', documents: '项目文档', assets: '参考素材' }
const isMedia = row => ['image','video','audio'].includes(row.kind)


export function ReferencePicker({ itemId, opener, onBusy, onClose }) {
  const panel = React.useRef(null)
  const search = React.useRef(null)
  const pending = React.useRef(false)
  const [catalog, setCatalog] = React.useState(null)
  const [query, setQuery] = React.useState('')
  const [type, setType] = React.useState('')
  const [tab, setTab] = React.useState(opener.initialTab || 'materials')
  const [canvasSelection, setCanvasSelection] = React.useState(null)
  const [library, setLibrary] = React.useState(null)
  const [readingLibrary, setReadingLibrary] = React.useState(false)
  const [catalogError, setCatalogError] = React.useState('')
  const [libraryError, setLibraryError] = React.useState('')
  const [canvasError, setCanvasError] = React.useState('')
  const [error, setError] = React.useState('')
  const [retry, setRetry] = React.useState(false)
  const [load, setLoad] = React.useState(0)
  const [saving, setSaving] = React.useState(false)
  const results = React.useId()
  const limits = opener.referenceLimits || REFERENCE_SELECTION_LIMITS

  React.useEffect(() => {
    if (tab !== 'canvas') return
    let active = true
    setCanvasSelection(null)
    setCanvasError('')
    const params = new URLSearchParams({id:itemId,...opener.canvasScope})
    const endpoint=opener.currentCanvas && opener.canvasScope?.canvasId ? 'project/materials?' : 'workflows/selection?'
    if(endpoint.startsWith('project/'))params.set('scope','canvas-references')
    request(endpoint + params).then(data => {
      if (active) setCanvasSelection(data.materials)
    }).catch(err => { if (active) setCanvasError(err.message) })
    return () => { active = false }
  }, [tab, itemId, load, opener.canvasScope, opener.currentCanvas])

  React.useEffect(() => {
    if (tab !== 'library') return
    let active = true
    setReadingLibrary(true)
    setLibraryError('')
    request('project/library-assets?id=' + encodeURIComponent(itemId)).then(data => {
      if (active) setLibrary(data.materials)
    }).catch(err => { if (active) setLibraryError(err.message) })
      .finally(()=>{ if(active) setReadingLibrary(false) })
    return () => { active = false }
  }, [tab, itemId, load])

  React.useLayoutEffect(() => {
    const el = panel.current
    const anchor = opener.anchor
    function reposition() {
      const rect = anchor.getBoundingClientRect()
      if (!anchor.isConnected || !rect.width || rect.bottom < 0 || rect.top > window.innerHeight) { onClose(null); return }
      positionPopover(anchor, el, Math.min(408, Math.max(320, rect.width)))
    }
    function toggled() {
      if (!el.matches(':popover-open')) onClose(null)
    }
    function outside(event) {
      if (el.contains(event.target)) return
      if (pending.current) {
        event.preventDefault()
        event.stopPropagation()
      } else onClose(null)
    }
    el.addEventListener('toggle', toggled)
    el.showPopover()
    reposition()
    search.current.focus({ preventScroll: true })
    const observer = new ResizeObserver(reposition)
    observer.observe(anchor)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    document.addEventListener('click',outside,true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
      document.removeEventListener('click',outside,true)
      el.removeEventListener('toggle', toggled)
    }
  }, [opener, onClose])

  React.useEffect(() => {
    let live = true
    setCatalogError('')
    request('project/materials?id=' + encodeURIComponent(itemId)).then(data => {
      if (live) setCatalog(data)
    }).catch(err => { if (live) setCatalogError(err.message) })
    return () => { live = false }
  }, [itemId, load])

  const accepts = (row,source) => opener.accepts ? opener.accepts(row,source) : !opener.mediaOnly || isMedia(row)
  const all = [...(catalog?.references || []), ...(catalog?.materials || [])].filter(row=>accepts(row,'materials'))
  const available = new Map(all.map(row=>[row.id,row]))
  const selected = (opener.selection ?? catalog?.references ?? []).map(row=>available.get(row.id) || row)
  const selectedIds = new Set(selected.map(row => row.id))
  const selectedLibrary = new Map(selected.filter(row=>row.librarySourceId).map(row=>[row.librarySourceId,row]))
  const isSelected = row => selectedIds.has(row.id) || (tab === 'library' && selectedLibrary.has(row.id))
  const selectedMedia = selected.filter(isMedia)
  const visibleError = error || catalogError || (tab === 'library' ? libraryError : tab === 'canvas' ? canvasError : '')
  const needle = query.trim().toLowerCase()
  const groups = new Map()
  const displayed = tab === 'selected' ? selected : tab === 'canvas' ? canvasSelection : tab === 'library' ? library : all
  const reading = !catalog || !displayed || tab === 'library' && readingLibrary
  for (const row of displayed || []) {
    if (tab !== 'selected' && !accepts(row,tab)) continue
    if (type && type !== row.kind) continue
    const section = Number.isInteger(row.shotIndex) ? 'shots' : row.section || (row.kind === 'text' ? 'documents' : 'assets')
    const canvas = opener.mediaOnly && row.itemId === itemId && row.canvasId
    const folder = tab === 'library' && row.libraryPath?.split('/').slice(0,-1).join('/')
    const label = tab === 'library' ? folder || t('素材库') : canvas ? t('画布素材 · {name}',{name:row.canvas || row.canvasId})
      : row.itemId === itemId ? t(sections[section]) : row.project || t('已引用')
    if (needle && ![row.title, label, t(types[row.kind])].some(value => value?.toLowerCase().includes(needle))) continue
    const key = tab === 'library' ? 'library:' + folder : canvas ? 'canvas:' + canvas : row.itemId === itemId ? section : row.itemId || 'selected'
    if (!groups.has(key)) groups.set(key, { label, rows: [] })
    groups.get(key).rows.push(row)
  }

  function dismiss() {
    onClose(null)
    requestAnimationFrame(() => opener.focus?.focus({ preventScroll: true }))
  }

  async function choose(row) {
    if (pending.current || reading || catalogError || libraryError && tab === 'library' || canvasError && tab === 'canvas') return
    const pickedCopy = tab === 'library' && selectedLibrary.get(row.id)
    const fromLibrary = tab === 'library' && !pickedCopy
    if (pickedCopy) row = pickedCopy
    if (opener.onChoose && !fromLibrary) {
      opener.onChoose(row)
      dismiss()
      return
    }
    const ids = selected.map(material => material.id)
    setRetry(false)
    const removing = selectedIds.has(row.id)
    const rows = removing ? selected.filter(material => material.id !== row.id) : [...selected, row]
    const issue = opener.mediaOnly
      ? !removing && referenceLimitError(rows.map(({kind})=>({kind})),{requireDuration:false,requireVisual:false,limits})
      : opener.onSelectionChange
      ? documentReferenceError(rows)
      : referenceChangeError(selected, rows, removing,{limits})
    if (issue && !opener.onChoose) { setError(issue); return }
    if (opener.onSelectionChange && !fromLibrary) {
      opener.onSelectionChange(rows)
      opener.onPick?.()
      dismiss()
      return
    }
    pending.current = true
    setSaving(true)
    onBusy?.(true)
    setError('')
    try {
      if (fromLibrary) {
        const { material } = await request('project/library-assets',{itemId,path:row.libraryPath,id:row.id})
        if (!panel.current?.matches(':popover-open')) return
        if (opener.onChoose) {
          opener.onChoose(material)
          dismiss()
          return
        }
        row=material
        const current=[...selected.filter(item=>item.id !== material.id),material]
        if (opener.onSelectionChange) {
          opener.onSelectionChange(current)
          opener.onPick?.()
          dismiss()
          return
        }
      }
      const next = removing ? ids.filter(id => id !== row.id) : [...new Set([...ids,row.id])]
      const { state } = await request('project/references', { id: itemId, materialIds: next, expectedMaterialIds: ids })
      const saved = state.items.find(item => item.id === itemId)
      setDesk(current => ({ state: { ...current.state, items: current.state.items.map(item => item.id === itemId ? { ...item, creativeReferences: saved.creativeReferences } : item) } }))
      if (panel.current?.matches(':popover-open')) {
        opener.onPick?.()
        dismiss()
      }
    } catch (err) {
      if (panel.current) { setError(err.message); setRetry(err.status === 409) }
    } finally {
      pending.current = false
      setSaving(false)
      onBusy?.(false)
    }
  }

  function onKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (!pending.current) dismiss()
    }
    if (event.target !== search.current && !event.target.closest('.md-reference-results')) return
    const buttons = [...panel.current.querySelectorAll('.md-reference-results button:not(:disabled)')]
    const index = buttons.indexOf(event.target)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!buttons.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = index < 0 ? (step > 0 ? 0 : buttons.length - 1) : (index + step + buttons.length) % buttons.length
      buttons[next].focus()
    } else if (event.key === 'Enter' && event.target === search.current) {
      event.preventDefault()
      buttons[0]?.click()
    }
  }

  return <section className="md-reference-popover" ref={panel} role="dialog" aria-label={t(opener.label || '引用已有素材')} popover="manual" onKeyDown={onKey}>
    <header className="md-reference-tabs">
      {[['materials', '素材', all.length], ['library','素材库',library?.filter(row=>accepts(row,'library')).length],
        ...(!opener.onChoose ? [['selected', '已引用', selected.length]] : []),
        ...(opener.onSelectionChange || opener.onChoose ? [['canvas',opener.currentCanvas ? '当前画布' : '画布选中',canvasSelection?.filter(row=>accepts(row,'canvas')).length]] : [])].map(([active, label, count]) =>
        <button key={label} type="button" disabled={saving} aria-controls={results} aria-pressed={tab === active} onClick={() => {
          setError(''); setRetry(false); if (active !== tab) {
            if (active === 'library') setReadingLibrary(true)
            setTab(active)
          }
        }}>
          {t(label)}{catalog && count != null && <small>{count}</small>}
        </button>)}
    </header>
    <div className="md-reference-filters">
      <label className="md-search"><Icon name="search" size={15} /><input ref={search} type="search" aria-label={t('搜索素材')} placeholder={t('搜索素材')} value={query} onChange={event => setQuery(event.target.value)} /></label>
      {!opener.accepts && <label className="md-reference-type"><select aria-label={t('素材类型')} value={type} onChange={event => setType(event.target.value)}>
        <option value="">{t('类型')}</option>{Object.entries(types).filter(([kind])=>!opener.mediaOnly || isMedia({kind}))
          .map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
      </select><Icon name="chevD" size={12} /></label>}
    </div>
    {catalog && !opener.onSelectionChange && !opener.onChoose && <p className="md-turn-state" title={t('素材提交时按所选模型的数量和时长上限校验，参考视频超限时自动截取。')}>
      {t('生成参考')} {selectedMedia.length}/{limits.media} · {t('图片')} {selectedMedia.filter(row => row.kind === 'image').length}/{limits.image} · {t('视频')} {selectedMedia.filter(row => row.kind === 'video').length}/{limits.video} · {t('音频')} {selectedMedia.filter(row => row.kind === 'audio').length}/{limits.audio}
    </p>}
    {visibleError && <div className="md-turn-state" role="alert">{t(visibleError)} {(retry || Boolean(catalogError || (tab === 'library' ? libraryError : tab === 'canvas' && canvasError))) && <button type="button" onClick={() => {
      setError(''); setRetry(false); if (tab === 'library') setReadingLibrary(true); setLoad(n => n + 1)
    }}>{t('刷新素材')}</button>}</div>}
    {!visibleError && (saving || reading) && <p className="md-turn-state" role="status">{t(saving ? '正在引用素材…' : '正在读取素材…')}</p>}
    <div className="md-reference-results" id={results} aria-busy={saving || (reading && !visibleError)}>
      {!reading && !saving && !visibleError && !groups.size && <p className="md-turn-state">{t(needle || type ? '没有匹配的素材。' : tab === 'selected' ? '还没有引用素材。' : tab === 'library'
        ? '素材库里还没有可引用的素材。'
        : tab === 'canvas' ? (opener.canvasEmptyLabel || (opener.onChoose ? '请在画布选中已有输出的音频节点。' : '请在画布选中已有输出的图片、视频或音频节点。'))
          : opener.emptyLabel || (opener.onChoose ? '工作台还没有可用的配乐音频。' : '工作台还没有可引用的素材。'))}</p>}
      {[...groups].map(([key, { label, rows }]) => <section key={key} aria-label={label}>
        <h3>{label}</h3>
        {rows.slice().sort((a,b) => key === 'shots' ? (a.shotIndex ?? Infinity) - (b.shotIndex ?? Infinity) || Number(a.kind === 'text') - Number(b.kind === 'text') : 0).map(row => <button key={row.id} type="button" aria-pressed={isSelected(row)}
          disabled={saving || retry || reading || Boolean(catalogError || (tab === 'library' ? libraryError : tab === 'canvas' && canvasError))}
          onClick={() => choose(row)} title={row.libraryPath || row.title + ' · ' + row.project}>
          <MaterialThumbnail row={row} />
          <span className="md-reference-name">{row.title}</span>
          {isSelected(row) && <Icon name="check" size={14} />}
        </button>)}
      </section>)}
    </div>
  </section>
}
