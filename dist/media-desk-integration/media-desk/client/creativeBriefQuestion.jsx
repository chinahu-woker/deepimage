import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { sendChat, useDesk } from './desk.js'
import { t } from './i18n.js'

export function CreativeBriefQuestion({message}) {
  const {id,itemId,threadId,creativeBriefQuestion:question} = message
  const key = chatKey(itemId,threadId)
  const pending = useDesk(state=>{
    const activity = state.projectChats[key]
    return activity?.active?.briefReplyTo === id || Boolean(activity?.waiting?.some(row=>row.briefReplyTo === id))
  })
  const wrongCanvas = useDesk(state=>{
    const canvas = state.activeProjectCanvas
    return Boolean(question.canvasId && canvas?.itemId === itemId && canvas.canvasId && canvas.canvasId !== question.canvasId)
  })
  const storageKey = 'deepoperation:creative-brief-answer:' + key + '/' + id
  const [text,setText] = React.useState(()=>{
    try { return sessionStorage.getItem(storageKey) || '' } catch { return '' }
  })
  React.useEffect(()=>{
    try {
      if (question.status === 'open' && text) sessionStorage.setItem(storageKey,text)
      else sessionStorage.removeItem(storageKey)
    } catch { /* The form remains usable when browser storage is unavailable. */ }
  },[storageKey,text,question.status])
  const [sending,setSending] = React.useState(false)
  const submitting = React.useRef(false)
  const blocked = sending || pending || wrongCanvas
  async function answer(value) {
    if (submitting.current || blocked || !value.trim()) return
    submitting.current = true
    setSending(true)
    try {
      await sendChat(value.trim(),{creative:true,delivery:true,projectId:itemId,threadId,source:{},briefReplyTo:id})
    } finally {
      submitting.current = false
      setSending(false)
    }
  }
  if (question.status === 'answered') return <p className="md-muted">{t('已补充创作方向')}</p>
  return <section className="md-creative-run" aria-label={t('补充创作方向')}>
    {!!question.choices?.length && <div className="md-creative-run-actions">
      {question.choices.map(choice=><button key={choice.label} className="md-btn is-small" type="button"
        disabled={blocked} onClick={()=>answer(choice.answer)}>{choice.label}</button>)}
    </div>}
    <form className="md-creative-run-fields" onSubmit={event=>{event.preventDefault(); void answer(text)}}>
      <label>
        {t('补充创作方向')}
        <input value={text} maxLength={1200} disabled={blocked} onChange={event=>setText(event.target.value)}
          placeholder={t('用一句话补充主题或偏好')} />
      </label>
      <div className="md-creative-run-actions">
        <button type="submit" className="md-btn is-primary is-small" disabled={blocked || !text.trim()}>{t('继续策划')}</button>
      </div>
    </form>
    {(sending || pending) && <p className="md-msg-note" role="status">{t('正在衔接原请求…')}</p>}
    {wrongCanvas && <p className="md-muted">{t('请回到这条请求的原画布。')}</p>}
  </section>
}
