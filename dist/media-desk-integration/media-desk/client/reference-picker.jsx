import { MaterialThumbnail } from './mention-editor.jsx'
import { REFERENCE_LIMITS, referenceChangeError, documentReferenceError } from '../../src/reference-limits.js'
import React from 'react'
import { request, setDesk } from './desk.js'
import { t } from './i18n.js'
import { Icon, positionPopover } from './ui.jsx'

const types = { text: '文档', image: '图片', video: '视频', audio: '音频', link: '链接' }
const sections = { shots: '分镜镜头', documents: '项目文档', assets: '参考素材' }


export function ReferencePicker({ itemId, opener, onBusy, onClose }) {
  const panel = React.useRef(null)
  const search = React.useRef(null)
  const pending = React.useRef(false)
  const [catalog, setCatalog] = React.useState(null)
  const [query, setQuery] = React.useState('')
  const [type, setType] = React.useState('')
  const [tab, setTab] = React.useState('materials')
  const [canvasSelection, setCanvasSelection] = React.useState(null)
  const [error, setError] = React.useState('')
  const [retry, setRetry] = React.useState(false)
  const [load, setLoad] = React.useState(0)
  const [saving, setSaving] = React.useState(false)
  const results = React.useId()

  React.useEffect(() => {
    if (tab !== 'canvas') return
    let active = true
    setCanvasSelection(null)
    request('workflows/selection?id=' + encodeURIComponent(itemId)).then(data => {
      if (active) setCanvasSelection(data.materials)
    }).catch(err => { if (active) { setError(err.message); setCanvasSelection([]) } })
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
    el.addEventListener('toggle', toggled)
    el.showPopover()
    reposition()
    search.current.focus({ preventScroll: true })
    const observer = new ResizeObserver(reposition)
    observer.observe(anchor)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
      el.removeEventListener('toggle', toggled)
    }
  }, [opener, onClose])

  React.useEffect(() => {
    let live = true
    request('project/materials?id=' + encodeURIComponent(itemId)).then(data => {
      if (live) setCatalog(data)
    }).catch(err => { if (live) { setRetry(true); setError(err.message) } })
    return () => { live = false }
  }, [itemId, load])

  const selected = opener.selection ?? catalog?.references ?? []
  const selectedIds = new Set(selected.map(row => row.id))
  const selectedMedia = selected.filter(row => ['image', 'video', 'audio'].includes(row.kind))
  const all = [...(catalog?.references || []), ...(catalog?.materials || [])]
  const needle = query.trim().toLowerCase()
  const groups = new Map()
  for (const row of tab === 'selected' ? selected : tab === 'canvas' ? canvasSelection || [] : all) {
    if (type && type !== row.kind) continue
    const section = Number.isInteger(row.shotIndex) ? 'shots' : row.section || (row.kind === 'text' ? 'documents' : 'assets')
    const label = row.itemId === itemId ? t(sections[section]) : row.project
    if (needle && ![row.title, label, t(types[row.kind])].some(value => value?.toLowerCase().includes(needle))) continue
    const key = row.itemId === itemId ? section : row.itemId
    if (!groups.has(key)) groups.set(key, { label, rows: [] })
    groups.get(key).rows.push(row)
  }

  function dismiss() {
    onClose(null)
    requestAnimationFrame(() => opener.focus?.focus({ preventScroll: true }))
  }

  async function choose(row) {
    if (pending.current || !catalog) return
    const ids = selected.map(material => material.id)
    const next = selectedIds.has(row.id) ? ids.filter(id => id !== row.id) : [...ids, row.id]
    setRetry(false)
    const removing = selectedIds.has(row.id)
    const rows = removing ? selected.filter(material => material.id !== row.id) : [...selected, row]
    const issue = opener.onSelectionChange
      ? documentReferenceError(rows)
      : referenceChangeError(selected, rows, removing)
    if (issue) { setError(issue); return }
    if (opener.onSelectionChange) {
      opener.onSelectionChange(rows)
      opener.onPick?.()
      dismiss()
      return
    }
    pending.current = true
    setSaving(true)
    onBusy(true)
    setError('')
    try {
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
      onBusy(false)
    }
  }

  function onKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      dismiss()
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

  return <section className="md-reference-popover" ref={panel} role="dialog" aria-label={t('引用已有素材')} popover="auto" onKeyDown={onKey}>
    <header className="md-reference-tabs">
      {[['materials', '素材', all.length], ['selected', '已引用', selected.length], ...(opener.onSelectionChange ? [['canvas','画布选中',canvasSelection?.length]] : [])].map(([active, label, count]) =>
        <button key={label} type="button" aria-controls={results} aria-pressed={tab === active} onClick={() => { setError(''); setTab(active) }}>
          {t(label)}{catalog && count != null && <small>{count}</small>}
        </button>)}
    </header>
    <div className="md-reference-filters">
      <label className="md-search"><Icon name="search" size={15} /><input ref={search} type="search" aria-label={t('搜索素材')} placeholder={t('搜索素材')} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className="md-reference-type"><select aria-label={t('素材类型')} value={type} onChange={event => setType(event.target.value)}>
        <option value="">{t('类型')}</option>{Object.entries(types).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
      </select><Icon name="chevD" size={12} /></label>
    </div>
    {catalog && !opener.onSelectionChange && <p className="md-turn-state" title={t('参考视频和音频各最多 3 段，各累计最多 15 秒。音频需要搭配图像或视频。')}>
      {t('生成参考')} {selectedMedia.length}/{REFERENCE_LIMITS.media} · {t('图片')} {selectedMedia.filter(row => row.kind === 'image').length}/{REFERENCE_LIMITS.image} · {t('视频')} {selectedMedia.filter(row => row.kind === 'video').length}/{REFERENCE_LIMITS.video} · {t('音频')} {selectedMedia.filter(row => row.kind === 'audio').length}/{REFERENCE_LIMITS.audio}
    </p>}
    {error && <div className="md-turn-state" role="alert">{t(error)} {retry && <button type="button" onClick={() => { setError(''); setRetry(false); setCatalog(null); setLoad(n => n + 1) }}>{t('刷新素材')}</button>}</div>}
    {!error && !catalog && <p className="md-turn-state" role="status">{t('正在读取素材…')}</p>}
    <div className="md-reference-results" id={results} aria-busy={saving || (!catalog && !error)}>
      {catalog && !groups.size && <p className="md-turn-state">{t(needle || type ? '没有匹配的素材。' : tab === 'selected' ? '还没有引用素材。' : tab === 'canvas' ? (canvasSelection ? '请在画布选中已有输出的图片、视频或音频节点。' : '正在读取素材…') : '工作台还没有可引用的素材。')}</p>}
      {[...groups].map(([key, { label, rows }]) => <section key={key} aria-label={label}>
        <h3>{label}</h3>
        {rows.slice().sort((a,b) => key === 'shots' ? (a.shotIndex ?? Infinity) - (b.shotIndex ?? Infinity) || Number(a.kind === 'text') - Number(b.kind === 'text') : 0).map(row => <button key={row.id} type="button" aria-pressed={selectedIds.has(row.id)}
          disabled={saving || retry} onClick={() => choose(row)} title={row.title + ' · ' + row.project}>
          <MaterialThumbnail row={row} />
          <span className="md-reference-name">{row.title}</span>
          {selectedIds.has(row.id) && <Icon name="check" size={14} />}
        </button>)}
      </section>)}
    </div>
  </section>
}
