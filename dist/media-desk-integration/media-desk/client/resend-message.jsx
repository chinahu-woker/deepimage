import { MAX_PROJECT_MESSAGE, MESSAGE_LIMIT_ERROR, isPromptDocument } from '../src/prompt-document.js'
import { PromptDocument } from './prompt-document.jsx'
import React from 'react'
import { expandMentions, mentionToken, mentionPattern } from '../src/material-mention.js'
import { MentionEditor } from './mention-editor.jsx'
import { sendChat } from './desk.js'
import { t } from './i18n.js'

function originalDraft(message) {
  const prefix = message.resend?.prefixLength || 0
  let text = message.text.slice(prefix)
  const rows = (message.turnTags || []).filter(tag => tag.kind).map(tag => ({
    id: tag.key, title: tag.text.replace(/^@/, ''), kind: tag.kind, preview: tag.preview,
    at: Number.isInteger(tag.offset) ? tag.offset - prefix : -1,
  }))
  const extra = []
  for (const row of [...rows].sort((a, b) => b.at - a.at)) {
    const label = '@' + row.title
    if (row.at >= 0 && text.startsWith(label, row.at)) text = text.slice(0, row.at) + mentionToken(row.id) + text.slice(row.at + label.length)
    else extra.unshift(mentionToken(row.id))
  }
  return { rows, text: [...extra, text].join(' ') }
}

export async function resendOriginal(message,fallbackTurn,{value,regenerate=false}={}) {
  const {rows}=originalDraft(message)
  const editing=value!==undefined
  const ids=editing ? new Set([...value.matchAll(mentionPattern())].map(match=>match[1])) : null
  const references=editing ? rows.filter(row=>ids.has(row.id)) : rows
  const {text,offsets}=editing ? expandMentions(isPromptDocument(value) ? value : value.trim(),references) : {
    text:message.sentText,offsets:Object.fromEntries(rows.filter(row=>row.at>=0).map(row=>[row.id,row.at])),
  }
  if(text.length>MAX_PROJECT_MESSAGE)throw new Error(t(MESSAGE_LIMIT_ERROR))
  const source={...message.resend,replayMessageId:message.id,...(regenerate && {regenerateOf:message.id})}
  if(editing && source.shotMaterialId && !ids.has(source.shotMaterialId))delete source.shotReference
  return sendChat(text,{creative:true,delivery:true,projectId:message.itemId,threadId:message.threadId,source,
    turn:source.turn || fallbackTurn,workflow:source.workflow,editorial:source.editorial,references,mentionOffsets:offsets})
}

export function ResendMessage({ message, onSubmit, disabled, onClose }) {
  const original = React.useMemo(() => originalDraft(message), [message.id])
  const [value, setValue] = React.useState(original.text)
  const [sending, setSending] = React.useState(false)
  const lock = React.useRef(false)
  const field = React.useRef(null)
  const [error, setError] = React.useState('')
  React.useEffect(() => { field.current?.focus(); field.current?.setSelectionRange(original.text.length) }, [])
  async function submit() {
    if (!value.trim() || lock.current) return
    if(disabled)return
    lock.current = true
    setSending(true)
    try {
      if(await onSubmit(value))onClose()
    } catch(cause){
      setError(cause.message)
    } finally { lock.current = false; setSending(false) }
  }
  return <form className="md-resend-form" onSubmit={e => { e.preventDefault(); submit() }}
    onKeyDown={e => { if (e.key === 'Escape' && !e.nativeEvent.isComposing && !sending) { e.preventDefault(); e.stopPropagation(); onClose() } }}>
    {(isPromptDocument(original.text) || isPromptDocument(value)) ? <PromptDocument text={value} rows={original.rows} disabled={sending || disabled} onChange={v => {setValue(v); setError('')}}/> : <MentionEditor ref={field} label={t('编辑已发送的消息')} value={value} rows={original.rows} disabled={sending || disabled}
      onEdit={v => { setValue(v); setError('') }} onSend={submit} />}
    {error && <small role="alert">{error}</small>}
    <div><button type="button" disabled={sending} onClick={onClose}>{t('取消')}</button>
      <button type="submit" disabled={sending || disabled || !value.trim()}>{t('重新发送')}</button></div>
  </form>
}
