import React from 'react'
import { mentionPattern, mentionToken, materialTag } from '../src/material-mention.js'
import { Icon } from './ui.jsx'
import { t } from './i18n.js'

const icons = { text:'list', image:'image', video:'film', audio:'play', link:'link' }
export function MaterialThumbnail({row}) {
  const preview = row.preview || materialTag(row, '').preview
  const [failed, setFailed] = React.useState(null)
  return <span className="md-reference-thumbnail" data-kind={row.kind}>
    {preview && failed !== preview ? <img src={preview} alt="" loading="lazy" decoding="async" onError={() => setFailed(preview)} /> : <Icon name={icons[row.kind] || 'list'} size={15} />}
  </span>
}

export function UserMessageBody({message}) {
  const tags = message.turnTags || []
  const inline = tags.filter(tag => Number.isInteger(tag.offset) && tag.offset >= 0 && message.text.startsWith(tag.text, tag.offset)).sort((a,b) => a.offset-b.offset)
  let start = 0
  const parts = []
  for (const tag of inline) {
    if (tag.offset < start) continue
    parts.push(message.text.slice(start,tag.offset), <span className="md-inline-material" key={tag.key}><MaterialThumbnail row={tag}/>{tag.text}</span>)
    start = tag.offset + tag.text.length
  }
  const extra = tags.filter(tag => !inline.includes(tag))
  return <>{extra.length > 0 && <div className="md-turn-chips">{extra.map(tag => <span key={tag.key}>{tag.kind && <MaterialThumbnail row={tag}/>} {tag.text}</span>)}</div>}
    {parts}{message.text.slice(start)}</>
}

function contents(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue
  if (node.dataset?.mention) return mentionToken(node.dataset.mention)
  if (node.nodeName === 'BR') return '\n'
  return Array.from(node.childNodes, (child,i) => (i && ['DIV','P'].includes(child.nodeName) ? '\n' : '') + contents(child)).join('')
}

function rangeOffsets(root) {
  const sel = window.getSelection()
  if (!sel?.rangeCount || !root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) return null
  const range = sel.getRangeAt(0)
  function count(end, offset) {
    const before = document.createRange()
    before.selectNodeContents(root)
    before.setEnd(end,offset)
    return contents(before.cloneContents()).length
  }
  return [count(range.startContainer,range.startOffset),count(range.endContainer,range.endOffset)]
}

function select(root,start,end=start) {
  const range = document.createRange()
  function point(at) {
    for (const [i,node] of [...root.childNodes].entries()) {
      const size = contents(node).length
      if (at <= size) return node.nodeType === Node.TEXT_NODE ? [node,at] : [root,i + Number(at > 0)]
      at -= size
    }
    return [root,root.childNodes.length]
  }
  range.setStart(...point(Math.max(0,start)))
  range.setEnd(...point(Math.max(0,end)))
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

function chip(row) {
  const el = document.createElement('span')
  el.contentEditable = 'false'
  el.className = 'md-inline-material'
  el.dataset.mention = row.id
  el.title = [row.project,row.title].filter(Boolean).join(' · ')
  const tag = materialTag(row,'')
  const type = document.createElement('span')
  type.className = 'md-material-type'
  type.setAttribute('aria-hidden','true')
  type.textContent = t(({image:'图',video:'影',audio:'音',text:'文',link:'链'})[row.kind] || '文')
  if (tag.preview) {
    const img = document.createElement('img')
    img.alt = ''
    img.src = tag.preview
    img.draggable = false
    img.onerror = () => img.replaceWith(type)
    el.append(img)
  } else el.append(type)
  el.append(document.createTextNode(tag.text))
  const remove = document.createElement('button')
  remove.type = 'button'
  remove.setAttribute('aria-label',t('移除引用') + ' ' + row.title)
  remove.textContent = '×'
  el.append(remove)
  return el
}

// Keep the browser in charge of text selection, composition and native edits.
// Redraw only for external changes (picking a reference, pasting a template or restoring a draft).
export const MentionEditor = React.forwardRef(function MentionEditor({value,rows,disabled,placeholder,onEdit,onSend,onMention,label,multiline}, ref) {
  const root = React.useRef(null)
  const last = React.useRef([0,0])
  const caret = React.useRef(null)
  const composing = React.useRef(false)
  function remember() {
    const selection = rangeOffsets(root.current)
    if (selection) last.current = selection
    return last.current
  }
  React.useImperativeHandle(ref, () => ({
    get form() { return root.current.closest('form') },
    get isComposing() { return composing.current },
    focus(options) { root.current?.focus(options) },
    selection:remember,
    setSelectionRange(start,end=start) { select(root.current,start,end); last.current = [start,end] },
    moveAfterRender(at) { caret.current = at },
    insertText(text) { const [a,b]=remember();replace(a,b,text) },
  }))
  function replace(start,end,addition) {
    const current = contents(root.current)
    const next = current.slice(0,start) + addition + current.slice(end)
    caret.current = start + addition.length
    onEdit(next)
  }
  React.useLayoutEffect(() => {
    const el = root.current
    // Replacing children or restoring selection cancels the native IME range.
    // Defer both until the browser has committed its composition.
    if (composing.current) return
    el.dataset.empty = String(!value)
    if (contents(el) !== value) {
      const nodes = []
      let at = 0
      for (const match of value.matchAll(mentionPattern())) {
        nodes.push(document.createTextNode(value.slice(at,match.index)))
        const row = rows.find(row => row.id === match[1])
        if (row) nodes.push(chip(row))
        at = match.index + match[0].length
      }
      nodes.push(document.createTextNode(value.slice(at)))
      el.replaceChildren(...nodes)
    }
    if (caret.current !== null) { select(el,caret.current); last.current = [caret.current,caret.current]; caret.current = null }
  },[value,rows])
  function sync(event, data) {
    const el = root.current
    if (el.childNodes.length === 1 && el.firstChild.nodeName === 'BR') el.replaceChildren()
    const next = contents(el)
    onEdit(next)
    const [at] = remember()
    if (!composing.current && /^[@＠]$/.test(data || '') && /^[@＠]$/.test(next[at-1]) && !/[a-z0-9._%+-]/i.test(next[at-2] || '')) onMention?.(at-1,next)
  }
  return <div className="md-mention-editor" ref={root} role="textbox" aria-multiline="true" aria-label={label || t('给助手发消息')} aria-disabled={disabled}
    contentEditable={!disabled} suppressContentEditableWarning data-placeholder={placeholder}
    onBlur={() => {if(composing.current){composing.current=false;if(root.current)root.current.dataset.empty=String(!contents(root.current));sync()}remember()}} onKeyUp={remember} onPointerUp={remember}
    onCompositionStart={() => {composing.current=true;if(root.current)root.current.dataset.empty='false'}}
    onCompositionEnd={event => {
      const el=root.current,data=event.data
      // The final input and candidate-confirming Enter may follow compositionend.
      queueMicrotask(()=>{if(root.current===el && el.isConnected){composing.current=false;el.dataset.empty=String(!contents(el));sync(undefined,data)}})
    }}
    onInput={event => {
      if(event.nativeEvent.isComposing){composing.current=true;if(root.current)root.current.dataset.empty='false';return}
      if(!composing.current)sync(event,event.nativeEvent.data)
    }}
    onPaste={event => {
      if(event.defaultPrevented)return
      event.preventDefault()
      const pasted = event.clipboardData.getData('text/plain')
      const [a,b] = remember()
      replace(a,b,pasted.replace(/[\uFFF9\uFFFB]/g,''))
    }}
    onDrop={event => event.preventDefault()}
    onClick={event => { const button = event.target.closest('button'); if (button && !disabled) { const token = mentionToken(button.parentElement.dataset.mention); const at=contents(root.current).indexOf(token); if(at>=0) replace(at,at+token.length,''); root.current.focus() } }}
    onKeyDown={event => {
      // Editing keys belong to this editor, including IME candidate navigation.
      event.stopPropagation()
      if (event.nativeEvent.isComposing || composing.current || event.keyCode===229 || event.nativeEvent.keyCode===229 || event.key==='Process') return
      if (event.key === 'Backspace' || event.key === 'Delete') {
        const [a,b] = remember()
        const tokens = [...contents(root.current).matchAll(mentionPattern())]
        const hit = tokens.find(match => a === b
          ? event.key === 'Backspace' ? match.index + match[0].length === a : match.index === a
          : match.index < b && match.index + match[0].length > a)
        if (hit) {
          event.preventDefault()
          replace(a === b ? hit.index : a, a === b ? hit.index + hit[0].length : b, '')
        }
        return
      }
      if (event.key !== 'Enter') return
      event.preventDefault()
      if (multiline || event.shiftKey) { const [a,b] = remember(); replace(a,b,'\n') }
      else onSend()
    }}/>
})
