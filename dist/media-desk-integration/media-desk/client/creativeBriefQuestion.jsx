import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { sendChat, useDesk } from './desk.js'
import { t } from './i18n.js'
import { Icon } from './ui.jsx'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function parseAnsweredRows(question) {
  if (!question.answeredText) return []
  const lines = question.answeredText.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  if (Array.isArray(question.items) && question.items.length) {
    return question.items.map((item, idx) => {
      const matched = lines.find(l => l.startsWith(item.question) || l.startsWith(`${idx + 1}.`) || l.startsWith(`- ${item.question}`))
      const value = matched ? matched.replace(/^[-*\d.\s]*/, '').replace(item.question, '').replace(/^[：:\s]+/, '').trim() : ''
      return { question: item.question, answer: value || item.choices.find(c => c.recommended)?.label || item.choices[0]?.label || '' }
    }).filter(r => r.answer)
  }
  const matchedChoice = (question.choices || []).find(c => c.answer === question.answeredText || c.label === question.answeredText)
  return [{
    question: question.question,
    answer: matchedChoice ? `${matchedChoice.label}${matchedChoice.recommended ? t('（推荐）') : ''}` : question.answeredText,
  }]
}

export function CreativeBriefQuestion({ message }) {
  const { id, itemId, threadId, creativeBriefQuestion: question } = message
  const key = chatKey(itemId, threadId)
  const pending = useDesk(state => {
    const activity = state.projectChats[key]
    return activity?.active?.briefReplyTo === id || Boolean(activity?.waiting?.some(row => row.briefReplyTo === id))
  })
  const wrongCanvas = useDesk(state => {
    const canvas = state.activeProjectCanvas
    return Boolean(question.canvasId && canvas?.itemId === itemId && canvas.canvasId && canvas.canvasId !== question.canvasId)
  })
  const storageKey = 'deepoperation:creative-brief-answer:' + key + '/' + id
  const [text, setText] = React.useState(() => {
    try { return sessionStorage.getItem(storageKey) || '' } catch { return '' }
  })
  const [collapsed, setCollapsed] = React.useState(false)
  const items = Array.isArray(question.items) && question.items.length ? question.items : null
  const singleChoices = !items && Array.isArray(question.choices) && question.choices.length ? question.choices : null

  const [singlePick, setSinglePick] = React.useState(() => {
    if (!singleChoices) return ''
    const def = singleChoices.find(c => c.recommended) || singleChoices[0]
    return def?.label || ''
  })
  const [picks, setPicks] = React.useState(() => {
    if (!items) return {}
    return Object.fromEntries(items.map(item => {
      const def = item.choices.find(c => c.recommended) || item.choices[0]
      return [item.id, def?.label || '']
    }))
  })

  React.useEffect(() => {
    try {
      if (question.status === 'open' && text) sessionStorage.setItem(storageKey, text)
      else sessionStorage.removeItem(storageKey)
    } catch { /* The form remains usable when browser storage is unavailable. */ }
  }, [storageKey, text, question.status])

  const [sending, setSending] = React.useState(false)
  const submitting = React.useRef(false)
  const blocked = sending || pending || wrongCanvas

  async function answer(value) {
    if (submitting.current || blocked || !value.trim()) return
    submitting.current = true
    setSending(true)
    try {
      await sendChat(value.trim(), { creative: true, delivery: true, projectId: itemId, threadId, source: {}, briefReplyTo: id })
    } finally {
      submitting.current = false
      setSending(false)
    }
  }

  function submitCard(event) {
    event.preventDefault()
    if (items) {
      const lines = items.map(item => {
        const chosenLabel = picks[item.id]
        const chosen = item.choices.find(c => c.label === chosenLabel) || item.choices[0]
        return `${item.question}：${chosen?.label || ''}${chosen?.answer && chosen.answer !== chosen.label ? `（${chosen.answer}）` : ''}`
      })
      if (text.trim()) lines.push(`${t('额外补充')}：${text.trim()}`)
      void answer(lines.join('\n'))
      return
    }
    if (text.trim()) {
      void answer(text.trim())
      return
    }
    if (singleChoices) {
      const chosen = singleChoices.find(c => c.label === singlePick) || singleChoices[0]
      if (chosen) void answer(chosen.answer || chosen.label)
    }
  }

  if (question.status === 'answered') {
    const rows = parseAnsweredRows(question)
    return (
      <details className="md-brief-confirm is-answered" open>
        <summary>
          <span className="md-brief-confirm-head">
            <Icon name="chat" size={14} />
            <span>{t('问题确认')}</span>
          </span>
          <span className="md-brief-chev" aria-hidden="true"><Icon name="chevD" size={14} /></span>
        </summary>
        <div className="md-brief-confirm-body">
          {rows.length ? rows.map((row, idx) => (
            <div key={idx} className="md-brief-answered-row">
              <div className="md-brief-q">{row.question}</div>
              <div className="md-brief-a">
                <Icon name="check" size={13} stroke={2.4} />
                <span>{row.answer}</span>
              </div>
            </div>
          )) : <p className="md-muted">{t('已补充创作方向')}</p>}
        </div>
      </details>
    )
  }

  const canSubmit = !blocked && (Boolean(items) || Boolean(text.trim()) || Boolean(singlePick))

  return (
    <div className={`md-brief-shell${collapsed ? ' is-collapsed' : ''}`}>
      {collapsed ? (
        <button type="button" className="md-brief-wait-pill" onClick={() => setCollapsed(false)}>
          <span className="md-brief-wait-icon"><Icon name="chat" size={14} /></span>
          <span className="md-brief-wait-text">
            <strong>{t('创作方向')}</strong>
            <span>{t('等待回答…')}</span>
          </span>
          <span className="md-brief-chev" aria-hidden="true"><Icon name="chevD" size={14} /></span>
        </button>
      ) : (
        <section className="md-brief-sheet" aria-label={t('问题确认')}>
          <header className="md-brief-sheet-head">
            <span className="md-brief-sheet-icon"><Icon name="chat" size={15} /></span>
            <h4 className="md-brief-sheet-title">{question.question}</h4>
            <button type="button" className="md-brief-collapse-btn" aria-label={t('收起')} onClick={() => setCollapsed(true)}>
              <Icon name="chevD" size={15} />
            </button>
          </header>

          <form className="md-brief-sheet-form" onSubmit={submitCard}>
            {singleChoices && (
              <div className="md-brief-card-list" role="radiogroup" aria-label={question.question}>
                {singleChoices.map((choice, idx) => {
                  const selected = !text.trim() && singlePick === choice.label
                  const hasDesc = choice.answer && choice.answer !== choice.label
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={blocked}
                      className={`md-brief-card-option${selected ? ' is-selected' : ''}`}
                      onClick={() => { setSinglePick(choice.label); if (text.trim()) setText('') }}
                    >
                      <span className="md-brief-letter">{LETTERS[idx] || idx + 1}</span>
                      <span className="md-brief-option-copy">
                        <strong>{choice.label}{choice.recommended ? t('（推荐）') : ''}</strong>
                        {hasDesc && <small>{choice.answer}</small>}
                      </span>
                      <span className={`md-brief-radio${selected ? ' is-checked' : ''}`} aria-hidden="true">
                        {selected && <Icon name="check" size={11} stroke={2.8} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {items && (
              <div className="md-brief-items">
                {items.map(item => (
                  <div key={item.id} className="md-brief-item">
                    <div className="md-brief-q">{item.question}</div>
                    <div className="md-brief-card-list is-compact" role="radiogroup" aria-label={item.question}>
                      {item.choices.map((choice, idx) => {
                        const selected = picks[item.id] === choice.label
                        const hasDesc = choice.answer && choice.answer !== choice.label
                        return (
                          <button
                            key={choice.label}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={blocked}
                            className={`md-brief-card-option${selected ? ' is-selected' : ''}`}
                            onClick={() => setPicks(prev => ({ ...prev, [item.id]: choice.label }))}
                          >
                            <span className="md-brief-letter">{LETTERS[idx] || idx + 1}</span>
                            <span className="md-brief-option-copy">
                              <strong>{choice.label}{choice.recommended ? t('（推荐）') : ''}</strong>
                              {hasDesc && <small>{choice.answer}</small>}
                            </span>
                            <span className={`md-brief-radio${selected ? ' is-checked' : ''}`} aria-hidden="true">
                              {selected && <Icon name="check" size={11} stroke={2.8} />}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <label className={`md-brief-custom-input${text.trim() ? ' is-active' : ''}`}>
              <Icon name="pen" size={14} />
              <input
                value={text}
                maxLength={1200}
                disabled={blocked}
                onChange={event => setText(event.target.value)}
                placeholder={t('输入你的回答…')}
              />
            </label>

            <footer className="md-brief-sheet-foot">
              <button type="button" className="md-brief-close-btn" disabled={blocked} onClick={() => setCollapsed(true)}>
                {t('关闭')}
              </button>
              <button type="submit" className="md-brief-submit-btn" disabled={!canSubmit}>
                <Icon name="check" size={13} stroke={2.5} />
                <span>{t('提交')}</span>
              </button>
            </footer>

            {(sending || pending) && <p className="md-msg-note" role="status">{t('正在衔接原请求…')}</p>}
            {wrongCanvas && <p className="md-muted">{t('请回到这条请求的原画布。')}</p>}
          </form>
        </section>
      )}
    </div>
  )
}
