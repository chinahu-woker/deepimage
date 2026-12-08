// 通用小组件：图标、按钮、对话框、提示。
import React from 'react'
import { Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import { setDesk, undo, useDesk } from './desk.js'
import { t } from './i18n.js'
import { coverCandidatesOf } from './util.js'

export function HelpTip({ label, text, portal = true }) {
  if (!text) return null
  return <Tooltip label={text} side="top" delayMs={120} focusDelayMs={0} openOnClick portal={portal}>
    <button type="button" className="model-help-trigger" aria-label={t('{name}说明', { name: label })}>?</button>
  </Tooltip>
}

export function inputSummary(inputs) {
  const names = { text: '文本', image: '图片', audio: '音频', video: '视频', file: '文件' }
  if (!inputs?.length) return t('输入未声明')
  return [t(inputs.length > 1 ? '多模态' : '单模态'), inputs.map(kind => t(names[kind] || kind)).join(' / ')].join(' · ')
}

const PATHS = {
  document: 'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 16h6',
  home: 'M3 10.5 12 3l9 7.5M5.5 9v11h5v-6h3v6h5V9',
  chart: 'M4 4v16h17M8 16v-4m5 4V7m5 9v-7',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  steer: 'M3 6v3a5 5 0 0 0 5 5h12m-5-5 5 5-5 5',
  send: 'M12 19V5M6 11l6-6 6 6',
  stop: 'M6 6h12v12H6z',
  check: 'M5 12.5l4.5 4.5L19 7',
  chevL: 'M14.5 5.5L8 12l6.5 6.5',
  chevR: 'M9.5 5.5L16 12l-6.5 6.5',
  chevD: 'M6 9.5l6 6 6-6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  chat: 'M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 4v-4h0A2.5 2.5 0 0 1 5 13.5z',
  scatter: 'M4 5h6v7H4zM13 4h7v5h-7zM6 15h5v5H6zM14 12h6v8h-6z',
  wall: 'M4 4h7v10H4zM13 4h7v6h-7zM4 16h7v4H4zM13 12h7v8h-7z',
  list: 'M4 6h16M4 12h16M4 18h16',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  model: 'M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  skill: 'M11 4H6v5h1a2 2 0 0 1 0 4H6v5h5v-1a2 2 0 0 1 4 0v1h5v-5h-1a2 2 0 0 1 0-4h1V4h-5v1a2 2 0 0 1-4 0z',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4',
  branch: 'M6 4v8a4 4 0 0 0 4 4h6M6 4a2 2 0 1 0 0 .01M18 16a2 2 0 1 0 0 .01M6 12a4 4 0 0 1 4-4h6M18 8a2 2 0 1 0 0 .01',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13',
  pin: 'M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  upload: 'M12 16V5M7 10l5-5 5 5M5 19h14',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3.5v4M15 3.5v4',
  zoomIn: 'M12 6v12M6 12h12',
  zoomOut: 'M6 12h12',
  target: 'M12 4v3M12 17v3M4 12h3M17 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  play: 'M8 5.5v13l11-6.5z',
  undo: 'M8 6L4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
  refresh: 'M19 8a8 8 0 0 0-14-1L4 9M5 16a8 8 0 0 0 14 1l1-2M4 4v5h5M20 20v-5h-5',
  edit: 'M4 20l1-4L16 5l3 3L8 19z',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  upRight: 'M7 17L17 7M8 7h9v9',
  image: 'M4 5h16v14H4zM4 16l5-4.5 4 3.5 3-2.5 4 3.5M15.5 9.5a1 1 0 1 0 0 .01',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  approval: 'M7 12V7a1.5 1.5 0 0 1 3 0v4-6a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-4-5a1.5 1.5 0 0 1 2.3-2l.7.8',
  approvalAssist: 'M12 3l7 3v5c0 4.2-2.7 7.5-7 10-4.3-2.5-7-5.8-7-10V6zM9 12l2 2 4-4',
  approvalFull: 'M12 3l7 3v5c0 4.2-2.7 7.5-7 10-4.3-2.5-7-5.8-7-10V6zM12 8v5m0 3h.01',
  expand: 'M14 5h5v5M10 19H5v-5M19 5l-6 6M5 19l6-6',
  save: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  folder: 'M4 7h6l2 2h10v10H4z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  // 带齿的齿轮。原来的圆加八条短线看起来像太阳，会被当成切换深浅色的按钮
  gear: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
}

export function Icon({ name, size = 16, fill = false, stroke = 1.6 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}

export function IconButton({ icon, label, onClick, active, tone, size = 16, className = '', ...rest }) {
  return (
    <button type="button" className={`md-icon-btn ${active ? 'is-active' : ''} ${tone ? `is-${tone}` : ''} ${className}`} aria-label={label} title={label} onClick={onClick} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  )
}

export function Segmented({ value, options, onChange, label }) {
  return (
    <div className="md-seg" role="radiogroup" aria-label={label}>
      {options.map(option => (
        <button key={option.value} type="button" role="radio" aria-checked={value === option.value} className={value === option.value ? 'is-on' : ''} onClick={() => onChange(option.value)} title={option.title ?? option.label}>
          {option.icon ? <Icon name={option.icon} size={15} /> : null}
          {option.label ? <span>{option.label}</span> : null}
        </button>
      ))}
    </div>
  )
}

export function positionPopover(anchor, panel, preferredWidth = 440, fitContent = false) {
  const rect = anchor.getBoundingClientRect()
  const width = Math.max(0, Math.min(preferredWidth, document.documentElement.clientWidth - 24))
  const height = document.documentElement.clientHeight
  const below = height - rect.bottom - 20
  const above = rect.top - 20
  panel.style.width = width + 'px'
  const preferredHeight = fitContent ? Math.min(460, panel.scrollHeight + panel.offsetHeight - panel.clientHeight) : 380
  const flip = below < preferredHeight && above > below
  panel.style.left = Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - width - 12)) + 'px'
  panel.style.maxHeight = Math.max(0, Math.min(460, flip ? above : below)) + 'px'
  panel.style.top = flip ? 'auto' : rect.bottom + 8 + 'px'
  panel.style.bottom = flip ? height - rect.top + 8 + 'px' : 'auto'
}

export function CompactPopover({ label, width, className, trigger, children }) {
  const id = React.useId()
  const panel = React.useRef(null)
  const anchor = React.useRef(null)
  const [open, setOpen] = React.useState(false)
  const close = () => {
    if (panel.current?.matches(':popover-open')) panel.current.hidePopover()
  }
  const updatePosition = () => {
    const element = panel.current
    if (!element?.matches(':popover-open')) return
    const rect = anchor.current?.getBoundingClientRect()
    if (!rect?.height || rect.bottom <= 0 || rect.top >= window.innerHeight) close()
    else positionPopover(anchor.current, element, width, true)
  }
  function toggle(event) {
    event.preventDefault()
    if (panel.current.matches(':popover-open')) {
      close()
      return
    }
    anchor.current = event.currentTarget
    panel.current.showPopover({source: anchor.current})
    updatePosition()
  }

  React.useLayoutEffect(() => {
    const element = panel.current
    const observer = new ResizeObserver(updatePosition)
    const updateOpen = () => {
      const visible = element.matches(':popover-open')
      setOpen(visible)
      observer.disconnect()
      if (visible && anchor.current) {
        observer.observe(anchor.current.closest('form') || anchor.current)
        updatePosition()
      }
    }
    element.addEventListener('toggle', updateOpen)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      observer.disconnect()
      element.removeEventListener('toggle', updateOpen)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [width])

  return <>
    {trigger({ popovertarget: id, 'aria-controls': id, 'aria-expanded': open, 'aria-haspopup': 'dialog',
      onClick: toggle })}
    <div id={id} ref={panel} popover="auto" role="dialog" aria-label={label} className={`md-compact-popover ${className}`}>
      {children(close)}
    </div>
  </>
}

export function Dialog({ title, onClose, children, width = 440, sectioned = false }) {
  const ref = React.useRef(null)
  // onClose 每次渲染都可能是新函数；放进 ref，免得每打一个字焦点就被抢走
  const close = React.useRef(onClose)
  close.current = onClose
  React.useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && ref.current?.getClientRects().length) {
        event.stopPropagation()
        close.current()
      }
    }
    window.addEventListener('keydown', onKey, true)
    const body = ref.current
    ;(body?.querySelector('.md-dialog-head ~ * input, .md-dialog-head ~ * textarea, .md-dialog-head ~ * select') ?? body?.querySelector('.md-dialog-head ~ * button'))?.focus()
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  return (
    <div className="md-dialog-mask" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className={`md-dialog${sectioned ? ' is-sectioned' : ''}`} role="dialog" aria-modal="true" aria-label={title} style={{ width }} ref={ref}>
        <div className="md-dialog-head">
          <h2>{title}</h2>
          <IconButton icon="close" label={t('关闭')} onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  )
}

/** 字段驱动的通用编辑框，风格、规则和数据都用它。 */
export function FormDialog() {
  const dialog = useDesk(s => s.dialog)
  const [values, setValues] = React.useState({})
  React.useEffect(() => {
    if (dialog) setValues(dialog.initial ?? {})
  }, [dialog])
  if (!dialog) return null
  const close = () => setDesk({ dialog: null })
  const submit = (event) => {
    event.preventDefault()
    dialog.onSubmit(values)
    close()
  }
  return (
    <Dialog title={dialog.title} onClose={close}>
      <form onSubmit={submit} className="md-form">
        {dialog.fields.map(field => (
          field.type === 'hidden' ? <p key={field.name} className="md-muted">{field.label}</p> : <label key={field.name} className="md-field">
            <span>{field.label}</span>
            {field.type === 'textarea' ? (
              <textarea rows={field.rows ?? 3} value={values[field.name] ?? ''} placeholder={field.placeholder} required={field.required} onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))} />
            ) : field.type === 'select' ? (
              <select value={values[field.name] ?? ''} required={field.required} onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))}>
                {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input type={field.type ?? 'text'} value={values[field.name] ?? ''} placeholder={field.placeholder} required={field.required} onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))} />
            )}
            {field.hint ? <small>{field.hint}</small> : null}
          </label>
        ))}
        <div className="md-form-foot">
          {dialog.onDelete ? <button type="button" className="md-btn is-danger" onClick={() => { dialog.onDelete(); close() }}>{t('删除')}</button> : null}
          <span style={{ flex: 1 }} />
          <button type="button" className="md-btn" onClick={close}>{t('取消')}</button>
          <button type="submit" className="md-btn is-primary">{dialog.submitLabel ?? t('保存')}</button>
        </div>
      </form>
    </Dialog>
  )
}

export function Toast() {
  const toast = useDesk(s => s.toast)
  if (!toast) return null
  return (
    <div key={toast.key} className={`md-toast ${toast.error ? 'is-error' : ''}`} role={toast.error ? 'alert' : 'status'}>
      {toast.undo ? <Icon name="check" size={14} /> : null}
      <span>{toast.text}</span>
      {toast.undo ? <button type="button" onClick={undo}>{t('撤销')}</button> : null}
    </div>
  )
}

export function Empty({ title, hint, action }) {
  return (
    <div className="md-empty">
      <p className="md-empty-title">{title}</p>
      {hint ? <p>{hint}</p> : null}
      {action}
    </div>
  )
}

export function CoverMedia({ item, fallback = null }) {
  const candidates = React.useMemo(() => coverCandidatesOf(item), [item])
  const signature = candidates.map(row => `${row.kind}:${row.src}`).join('|')
  const [index, setIndex] = React.useState(0)
  const [visible, setVisible] = React.useState(() => typeof IntersectionObserver !== 'function')
  const hostRef = React.useRef(null)
  React.useEffect(() => { setIndex(0) }, [signature])
  const current = candidates[index]
  React.useEffect(() => {
    if (visible || current?.kind !== 'video' || typeof IntersectionObserver !== 'function') return
    const node = hostRef.current
    if (!node) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true)
        observer.disconnect()
      }
    }, { rootMargin: '120px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible, current?.kind, signature])
  if (!current) return fallback
  const advance = () => setIndex(prev => prev + 1)
  if (current.kind === 'video') {
    if (!visible) return <span ref={hostRef} className="md-cover-placeholder" aria-hidden="true" />
    const src = current.src.includes('#') ? current.src : `${current.src}#t=0.1`
    return <video src={src} muted playsInline preload="metadata" draggable={false} onError={advance} />
  }
  return <img src={current.src} alt="" loading="lazy" draggable={false} onError={advance} />
}
