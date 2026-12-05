import React from 'react'

const preference = 'deepoperation.studio.chatWidth'
const minWidth = 280
const maxWidth = workspace => Math.max(minWidth, Math.min(560, Math.floor(workspace.clientWidth * .45)))

export function ChatDivider() {
  const handle = React.useRef(null)
  const drag = React.useRef(null)
  React.useLayoutEffect(() => {
    const button = handle.current
    const split = button.closest('.md-canvas-workspace')
    let saved
    try { saved = Number(localStorage.getItem(preference)) } catch {}
    if (saved >= minWidth) split.style.setProperty('--md-chat-width', saved + 'px')
    const measure = () => {
      button.setAttribute('aria-valuemax', String(maxWidth(split)))
      button.setAttribute('aria-valuenow', String(Math.round(button.parentElement.getBoundingClientRect().width)))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(split)
    observer.observe(button.parentElement)
    return () => { observer.disconnect(); split.classList.remove('is-resizing-chat') }
  }, [])
  function resize(split, width, save) {
    const next = Math.round(Math.min(maxWidth(split), Math.max(minWidth, width)))
    split.style.setProperty('--md-chat-width', next + 'px')
    if (save) try { localStorage.setItem(preference, String(next)) } catch {}
  }
  function end(event, cancelled) {
    const active = drag.current
    if (active?.id !== event.pointerId) return
    drag.current = null
    if (cancelled) active.split.style.setProperty('--md-chat-width', active.previous)
    else resize(active.split, active.width + active.start - event.clientX, true)
    active.split.classList.remove('is-resizing-chat')
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  return <div ref={handle} role="separator" tabIndex={0} aria-label="调整创作对话宽度" aria-orientation="vertical" aria-valuemin={minWidth} className="md-chat-divider"
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return
      const button = event.currentTarget, split = button.closest('.md-canvas-workspace')
      button.setPointerCapture(event.pointerId)
      drag.current = { id: event.pointerId, start: event.clientX, width: button.parentElement.getBoundingClientRect().width, split, previous: split.style.getPropertyValue('--md-chat-width') }
      split.classList.add('is-resizing-chat')
      event.preventDefault()
    }}
    onPointerMove={event => { const d = drag.current; if (d?.id === event.pointerId) resize(d.split, d.width + d.start - event.clientX, false) }}
    onPointerUp={event => end(event, false)} onPointerCancel={event => end(event, true)} onLostPointerCapture={event => end(event, true)}
    onKeyDown={event => {
      const button = event.currentTarget, split = button.closest('.md-canvas-workspace')
      const width = button.parentElement.getBoundingClientRect().width
      const steps = { ArrowLeft: width + 24, ArrowRight: width - 24, Home: minWidth, End: maxWidth(split) }
      if (!Object.hasOwn(steps, event.key)) return
      event.preventDefault()
      resize(split, steps[event.key], true)
    }} />
}
