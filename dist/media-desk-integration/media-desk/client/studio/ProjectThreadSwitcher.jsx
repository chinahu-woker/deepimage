import React from 'react'
import { inConversation } from '../../src/project-chat.js'
import { Icon, positionPopover } from '../ui.jsx'

export function ProjectThreadSwitcher({ itemId, threads, threadId, chat, foreground, onSelect }) {
  const trigger = React.useRef(null)
  const panel = React.useRef(null)
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const rows = threads.map(({ id }, index) => {
    const messages = chat.filter(row => !row.taskRecord && inConversation(row, itemId, id) && row.text?.trim())
    const first = messages.find(row => row.role === 'user')
    return { id, title:first?.text.replace(/\s+/g, ' ').slice(0, 80) || (index ? `新对话 ${index + 1}` : '创作助手'),
      preview:messages.at(-1)?.text.replace(/\s+/g, ' ').slice(0, 100) || '开始新的创作' }
  })
  const selected = rows.find(row => row.id === threadId)

  React.useEffect(() => {
    const el = panel.current
    const update = () => setOpen(el.matches(':popover-open'))
    el.addEventListener('toggle', update)
    return () => el.removeEventListener('toggle', update)
  }, [])
  React.useEffect(() => {
    if (!foreground) panel.current?.hidePopover()
  }, [foreground])
  React.useEffect(() => {
    if (!open) return
    const update = () => {
      const rect = trigger.current?.getBoundingClientRect()
      if (!rect || rect.bottom <= 0 || rect.top >= window.innerHeight) panel.current?.hidePopover()
      else positionPopover(trigger.current, panel.current, 360)
    }
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open])

  function toggle() {
    const el = panel.current
    if (el.matches(':popover-open')) { el.hidePopover(); return }
    positionPopover(trigger.current, el, 360)
    el.showPopover()
    el.querySelector('[aria-checked="true"]')?.focus()
  }
  function choose(id) {
    panel.current.hidePopover()
    onSelect(id)
    trigger.current?.focus()
  }
  function navigate(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      panel.current.hidePopover()
      trigger.current?.focus()
      return
    }
    const buttons = [...panel.current.querySelectorAll('[role="menuitemradio"]')]
    const index = buttons.indexOf(document.activeElement)
    const next = event.key === 'ArrowDown' ? (index + 1) % buttons.length
      : event.key === 'ArrowUp' ? (index - 1 + buttons.length) % buttons.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null
    if (next !== null) { event.preventDefault(); buttons[next]?.focus() }
  }

  return <div className="md-project-thread-switcher">
    <h1><button ref={trigger} type="button" className="md-project-thread-trigger" onClick={toggle}
      aria-label={`切换项目对话，${selected?.title || '创作助手'}`} aria-haspopup="menu" aria-expanded={open} aria-controls={id}>
      <span><small>项目对话</small><strong title={selected?.title}>{selected?.title || '创作助手'}</strong></span>
      <Icon name="chevD" size={15}/>
    </button></h1>
    <div id={id} ref={panel} popover="auto" className="md-turn-popover md-project-thread-popover" role="menu" aria-label="项目对话" onKeyDown={navigate}>
      <header><span>切换对话</span></header>
      <div className="md-project-thread-list">
        {rows.map(row => <button key={row.id} type="button" role="menuitemradio" aria-checked={row.id === threadId} onClick={() => choose(row.id)}>
          <span><strong>{row.title}</strong><small>{row.preview}</small></span>
          {row.id === threadId && <Icon name="check" size={16}/>}
        </button>)}
      </div>
    </div>
  </div>
}
