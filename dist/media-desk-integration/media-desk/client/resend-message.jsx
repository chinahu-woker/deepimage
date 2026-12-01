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

export function ResendMessage({ message, fallbackTurn, onClose }) {
  const original = React.useMemo(() => originalDraft(message), [message.id])
  const [value, setValue] = React.useState(original.text)
  const [sending, setSending] = React.useState(false)
  const lock = React.useRef(false)
  const field = React.useRef(null)
  const [error, setError] = React.useState('')
  React.useEffect(() => { field.current?.focus(); field.current?.setSelectionRange(original.text.length) }, [])
  async function submit() {
    if (!value.trim() || lock.current) return
    const ids = new Set([...value.matchAll(mentionPattern())].map(match => match[1]))
    const references = original.rows.filter(row => ids.has(row.id))
    const { text, offsets } = expandMentions(value.trim(), references)
    if (text.length > 12000) { setError(t('消息超过 12000 字，请缩短后发送。')); return }
    lock.current = true
    setSending(true)
    try {
      const source = { ...message.resend }
      if (source.shotMaterialId && !ids.has(source.shotMaterialId)) delete source.shotReference
      const ok = await sendChat(text, { creative: true, delivery: true, projectId: message.itemId, threadId: message.threadId, source,
        turn: source.turn || fallbackTurn, workflow: source.workflow, editorial:source.editorial, references, mentionOffsets: offsets })
      if (ok) onClose()
    } finally { lock.current = false; setSending(false) }
  }
  return <form className="md-resend-form" onSubmit={e => { e.preventDefault(); submit() }}
    onKeyDown={e => { if (e.key === 'Escape' && !e.nativeEvent.isComposing && !sending) { e.preventDefault(); onClose() } }}>
    <MentionEditor ref={field} label={t('编辑已发送的消息')} value={value} rows={original.rows} disabled={sending}
      onEdit={v => { setValue(v); setError('') }} onSend={submit} />
    {error && <small role="alert">{error}</small>}
    <div><button type="button" disabled={sending} onClick={onClose}>{t('取消')}</button>
      <button type="submit" disabled={sending || !value.trim()}>{t('重新发送')}</button></div>
  </form>
}
