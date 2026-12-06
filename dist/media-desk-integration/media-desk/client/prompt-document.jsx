import React from 'react'
import { Icon, IconButton } from './ui.jsx'
import { t } from './i18n.js'
import { MentionEditor } from './mention-editor.jsx'
import { expandMentions, mentionPattern } from '../src/material-mention.js'
import { isPromptDocument, promptDocumentTitle } from '../src/prompt-document.js'

export function PromptDocument({text, rows, onChange, onRemove, disabled}) {
  const dialog = React.useRef(null)
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState('')
  const visible = React.useMemo(() => rows ? expandMentions(text, rows).text : text, [text,rows])
  const title = promptDocumentTitle(visible) || t('长文档')
  React.useLayoutEffect(() => { if (open) dialog.current?.showModal() }, [open])
  function close() { dialog.current?.close() }
  return <div className="md-prompt-document">
    <button type="button" className="md-prompt-file" aria-haspopup="dialog" disabled={disabled}
      onClick={() => { setDraft(text); setOpen(true) }}>
      <Icon name="document" size={18}/><span><strong>{title}</strong><small>{t('文本文档 · {n} 字符', {n:visible.length.toLocaleString()})}</small></span>
    </button>
    {onRemove && <IconButton icon="close" label={t('移除文档')} onClick={onRemove} disabled={disabled}/>}
    {open && <dialog ref={dialog} className="md-prompt-dialog" aria-label={t('文档全文')} onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation() }} onClose={() => { setOpen(false); setDraft('') }}>
      <header><strong>{title}</strong><IconButton icon="close" label={t('关闭')} onClick={close}/></header>
      {onChange ? <>{rows && mentionPattern().test(text) ? <MentionEditor value={draft} rows={rows} label={t('文档正文')} multiline onEdit={setDraft}/> : <textarea aria-label={t('文档正文')} value={draft} onChange={e => setDraft(e.target.value)}/>}
        <footer><button type="button" className="md-btn" onClick={close}>{t('取消')}</button>
        <button type="button" className="md-btn is-primary" disabled={disabled || !draft.trim()} onClick={() => {onChange(draft); close()}}>{t('保存修改')}</button></footer></>
      : <pre tabIndex={0}>{visible}</pre>}
    </dialog>}
  </div>
}

// Keep the full tokenized message in the parent. Only the prefix is folded,
// so selection, insertion, and material offsets still refer to the original.
export const DocumentMentionEditor = React.forwardRef(function DocumentMentionEditor(
  {value,rows,documentLength,onFold,onEdit,onMention,...props}, ref
) {
  const input = React.useRef(null)
  const end = Math.min(value.length, documentLength ?? (isPromptDocument(value) ? value.length : 0))
  const document = value.slice(0,end)
  const note = value.slice(end)
  React.useImperativeHandle(ref, () => ({
    get form() { return input.current.form },
    get isComposing() { return input.current.isComposing },
    focus(options) { input.current.focus(options) },
    selection() { return input.current.selection().map(at => at + end) },
    setSelectionRange(from,to=from) { input.current.setSelectionRange(Math.max(0,from-end),Math.max(0,to-end)) },
    moveAfterRender(at) { input.current.moveAfterRender(Math.max(0,at-end)) },
    insertText(text) { input.current.insertText(text) },
  }),[end])
  function replaceDocument(next) {
    onFold(next.length)
    onEdit(next + note)
  }
  function editNote(next) {
    const message = document + next
    onFold(isPromptDocument(next) ? message.length : end)
    onEdit(message)
  }
  return <>
    {document && <PromptDocument text={document} rows={rows} disabled={props.disabled} onChange={replaceDocument} onRemove={() => {replaceDocument(''); input.current.focus()}}/>}
    <MentionEditor {...props} ref={input} value={note} rows={rows} onEdit={editNote}
      placeholder={document ? t('补充创作要求…') : props.placeholder}
      onMention={(at,next) => onMention?.(end+at,document+next)}/>
  </>
})
