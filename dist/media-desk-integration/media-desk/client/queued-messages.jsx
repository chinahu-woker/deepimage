import { MAX_PROJECT_MESSAGE, isPromptDocument } from '../src/prompt-document.js'
import { PromptDocument } from './prompt-document.jsx'
import React from 'react'
import { updateQueuedChat } from './desk.js'
import { t } from './i18n.js'
import { Icon, IconButton } from './ui.jsx'

export function QueuedMessages({ itemId, threadId, activity }) {
  const waiting = (activity?.waiting || []).filter(row=>!row.internal)
  const [edit, setEdit] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const lock = React.useRef(false)

  async function change(row, action) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await updateQueuedChat(itemId, {
        turnId: row.id, threadId, action, expectedText: action === 'edit' ? edit.original : row.text,
        ...(action === 'edit' && { message: edit.text }),
        ...(action === 'steer' && { activeId: activity.active?.id }),
      })
      if (row.id === edit?.id) setEdit(null)
    } catch (err) { setError(err.message) }
    finally { lock.current = false; setBusy(false) }
  }

  function closeEdit() { setEdit(null); setError('') }
  // A turn can leave the queue while its editor is open. Keep the draft visible.
  const rows = edit && !waiting.some(row => row.id === edit.id) ? [...waiting, { id: edit.id }] : waiting
  if (!rows.length && !error) return null
  return <div className="md-chat-pending">
    <ol className="md-chat-queue" aria-label={t('待处理消息')}>
      {rows.map(row => {
        if (row.id === edit?.id) {
          const canSave = !busy && row.mode === 'queue' && row.text === edit.original && !!edit.text.trim()
          return <li key={row.id} className="is-editing">
            <textarea autoFocus rows={2} maxLength={MAX_PROJECT_MESSAGE} value={edit.text} aria-label={t('编辑待处理消息')}
              readOnly={busy} onChange={event => setEdit({ ...edit, text: event.target.value })}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                if (event.key === 'Escape' && !busy) { event.preventDefault(); closeEdit() }
                if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); if (canSave) change(row, 'edit') }
              }} />
            <IconButton icon="check" label={t('保存')} disabled={!canSave} onClick={() => change(row, 'edit')} />
            <IconButton icon="close" label={t('取消')} disabled={busy} onClick={closeEdit} />
            {(row.mode !== 'queue' || row.text !== edit.original) && <small role="status">{t('队列已变化，你可以复制这份草稿。')}</small>}
          </li>
        }
        return <li key={row.id}>
          <Icon name="clock" size={14} />
          {isPromptDocument(row.text) ? <PromptDocument text={row.text}/> : <span className="md-queued-text" title={row.text}>{row.text}</span>}
          {row.mode === 'steer' ? <small>{t('正在引导')}</small> : <>
            {!row.briefReplyTo && !activity.active?.briefReplyTo && <button type="button" className="md-queued-steer"
              disabled={!activity.active || busy || activity.steering || !!edit}
              onClick={() => change(row, 'steer')}><Icon name="steer" size={15} />{t('引导')}</button>}
            <IconButton icon="pen" size={14} label={t('编辑待处理消息')} disabled={busy || !!edit}
              onClick={() => { setError(''); setEdit({ id: row.id, original: row.text, text: row.text }) }} />
            <IconButton icon="trash" size={14} label={t('删除待处理消息')} disabled={busy || !!edit}
              onClick={() => change(row, 'remove')} />
          </>}
        </li>
      })}
    </ol>
    {error && <div role="alert" className="md-queue-error"><span>{error}</span><IconButton icon="close" label={t('关闭')} onClick={() => setError('')} /></div>}
  </div>
}
