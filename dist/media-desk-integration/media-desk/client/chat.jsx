import { Loading } from './loading.jsx'
import { chatKey, inConversation } from '../src/project-chat.js'
import { getShotVideoTask } from '../src/video-versions.js'
import { documentReferenceError } from '../../src/reference-limits.js'
import { MentionEditor, UserMessageBody } from './mention-editor.jsx'
import { mentionToken, mentionPattern, expandMentions } from '../src/material-mention.js'
// 侧边对话：一句话改一切。解析和执行都在 Host，这里只负责展示回执。
import React from 'react'
import { clearChat, getDesk, openItem, sendChat, setDesk, undo, useDesk, watchProjectChat } from './desk.js'
import { ResendMessage } from './resend-message.jsx'
import { QueuedMessages } from './queued-messages.jsx'
import { ProjectFeedback } from './project-feedback.jsx'
import { t } from './i18n.js'
import { Icon, IconButton } from './ui.jsx'
import { TurnChips, TurnChoices, turnPayload, turnTags, useConversationChoices } from './turn-choices.jsx'
import { h3AgentTemplates } from '@toonflow/node-shared/promptTemplates'

const SUGGESTIONS = [
  '记一下：地铁广告牌那句「慢一点也算到达」可以当开头',
  '接下来有什么排期？',
  '以后标题都不要超过 20 个字',
  '把今天最好的灵感一键成稿',
]

const shotFieldNames = { shot: '景别', visual: '画面', voice: '口播', prompt: '视频提示词', seconds: '时长' }
function shotValue(field, value) {
  if (value === null || value === '') return t('未填写')
  return field === 'seconds' ? t('{n} 秒', { n: value }) : value
}

function Receipt({ receipt, onReceipt }) {
  const item = useDesk(s => receipt.kind === 'item' && s.state.items.some(row => row.id === receipt.target))
  if (receipt.kind === 'download' && /^\/media-desk\/files\/(?:embedding-[a-f0-9-]+\.json|(?:ocr|asr)-[a-f0-9-]+\.md)$/.test(receipt.href || '')) {
    return <a className="md-receipt" href={receipt.href} download><Icon name="download" size={15} /><span>{receipt.text}</span></a>
  }
  const clickable = item || (receipt.kind === 'workspace' && onReceipt)
  const Tag = clickable ? 'button' : 'div'
  const link = (
    <Tag type={clickable ? 'button' : undefined} className="md-receipt" onClick={clickable ? () => item ? openItem(receipt.target) : onReceipt(receipt.target, receipt) : undefined}>
      <span className="md-receipt-check"><Icon name="check" size={11} stroke={2.2} /></span>
      <span>{receipt.text}</span>
    </Tag>
  )
  if (!receipt.changes?.length) return link
  return <div className="md-shot-receipt">{link}
    <details><summary>{t('查看修改前后')}</summary>
      {receipt.changes.map(({ field, before, after }) => <section key={field} aria-label={t(shotFieldNames[field])}>
        <strong>{t(shotFieldNames[field])}</strong>
        <dl><dt>{t('修改前')}</dt><dd>{shotValue(field, before)}</dd>
          <dt>{t('修改后')}</dt><dd>{shotValue(field, after)}</dd></dl>
      </section>)}
    </details>
  </div>
}

function Message({ message, canUndoThis, onReceipt, onEdit, editor, resume }) {
  if (message.role === 'user') return <div className="md-msg is-user">
    {editor || <UserMessageBody message={message} />}
    {onEdit && !editor && <IconButton icon="pen" size={14} className="md-resend-trigger" label={t('编辑并重新发送')} onClick={onEdit} />}
  </div>
  return (
    <div className="md-msg is-bot">
      <p>{message.text}</p>
      {message.receipts?.map((receipt, index) => <Receipt key={index} receipt={receipt} onReceipt={onReceipt} />)}
      {message.errors?.map((error, index) => <p key={index} className="md-msg-error">{error === 'data/args/direction must be equal to one of the allowed values'
        ? t('助手传入的画布操作方向无效，这一步未执行。') : error}</p>)}
      {message.notice ? <p className="md-msg-note">{message.notice}</p> : null}
      {resume && <button type="button" className="md-resume-task" onClick={resume.run} disabled={resume.busy}>
        <Icon name="play" size={13} />{t('继续第 {shots} 镜视频任务', { shots: resume.shots.join('、') })}</button>}
      <footer>
        <span>{message.engine === 'local' ? t('本地规则') : ''}</span>
        {canUndoThis ? <button type="button" onClick={undo}><Icon name="undo" size={12} />{t('撤销')}</button> : null}
      </footer>
    </div>
  )
}

function ChatMessages({ itemId, threadId, thinking, active, top, onReceipt, creative, fallbackTurn, resume, feedback, feedbackKey }) {
  const all = useDesk(s => s.state.chat)
  const chat = React.useMemo(() => all.filter(m => inConversation(m, itemId, threadId)), [all, itemId, threadId])
  const [editing, setEditing] = React.useState(null)
  const scroller = React.useRef(null)
  React.useEffect(() => {
    if (scroller.current) scroller.current.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [chat, thinking, active?.id, feedbackKey])
  const lastBot = [...chat].reverse().find(m => m.role === 'assistant')
  return <div className="md-dock-scroll" ref={scroller} role="log">
    {top}
    {chat.map(message => <Message key={message.id} message={message} canUndoThis={message === lastBot && message.undoable} onReceipt={onReceipt}
      onEdit={creative && message.role === 'user' && !editing ? () => setEditing(message.id) : undefined}
      editor={editing === message.id && <ResendMessage message={message} fallbackTurn={fallbackTurn} onClose={() => setEditing(null)} />}
      resume={message === chat.at(-1) && resume} />)}
    {active && !chat.some(row => row.turnId === active.id) && <Message message={{ role: 'user', text: active.text }} />}
    {feedback}
    {thinking ? <div className="md-msg is-bot"><Loading dots label={typeof thinking === 'string' ? thinking : ''} /></div> : null}
  </div>
}

export function HomeReply({ replyId, pending }) {
  const reply = useDesk(s => replyId && s.state.chat.find(message => message.id === replyId && message.role === 'assistant'))
  const canUndo = useDesk(s => s.canUndo)
  if (!pending && !reply) return null
  return <div className="md-home-reply" role="status" aria-label={t('本次回复')}>
    {pending ? <p className="md-msg"><Loading dots label="" /></p> : <Message message={reply} canUndoThis={canUndo && reply.undoable} />}
  </div>
}

/** 每个项目有独立对话，工作台对话使用空项目 ID。 */
const composerDrafts = new Map()

export function ChatPanel({ itemId, threadId, head, defaultModel, workbenchModel, top = null, suggestions, placeholder, disabled = false, creative = false, planning, workflowSuggestion, onReference, referenceOpen, onReceipt }) {
  const key = chatKey(itemId, threadId)
  const hasChat = useDesk(s => s.state.chat.some(m => inConversation(m, itemId, threadId)))
  const thinking = useDesk(s => s.thinking)
  const thinkingHere = useDesk(s => s.thinking && (!threadId || threadId === 'main') && s.thinkingItemId === (itemId ?? null))
  const activity = useDesk(s => creative ? s.projectChats[key] : null)
  const project = useDesk(s => creative && itemId ? s.state.items.find(item => item.id === itemId) : null)
  const live = useDesk(s => creative && itemId ? s.live?.[itemId] : null)
  const production = project?.production
  const assets = [production?.cover, ...(production?.images || []), ...(production?.shots || [])].filter(Boolean)
  const feedbackKey = JSON.stringify([production?.status, production?.stage, (production?.article || live?.text || '').length,
    assets.map(asset => [asset.status, asset.src]), project?.videoProject?.shots?.map(shot => getShotVideoTask(shot))])
  React.useEffect(() => creative ? watchProjectChat(itemId, threadId) : undefined, [creative, itemId, threadId])
  const legacyTurn = useDesk(s => thinkingHere ? s.thinkingTurnId : null)
  const activeId = activity?.active?.id || legacyTurn
  const busy = Boolean(activeId || thinkingHere)
  const progress = activity?.steering ? t('正在切换到新的引导……') : planning || true
  const quote = useDesk(s => s.chatQuote)
  const draft = useDesk(s => creative ? s.creativeDrafts[key] : undefined)
  const savedComposer = creative && composerDrafts.get(key)
  const [text, setText] = React.useState(savedComposer?.text || '')
  const [references, setReferences] = React.useState(savedComposer?.references || [])
  const knownReferences = React.useRef(new Map())
  React.useEffect(() => {
    for (const row of references) knownReferences.current.set(row.id, row)
  }, [references])
  const [choices, setChoices, clearMessageChoices] = useConversationChoices(creative ? key : null, savedComposer?.choices)
  const [inputError, setInputError] = React.useState('')
  const [pendingWorkflow, setPendingWorkflow] = React.useState(savedComposer?.pendingWorkflow || null)
  React.useLayoutEffect(() => {
    if (!creative) return
    if (text || references.length || pendingWorkflow || choices.skill || Object.keys(choices.models || {}).some(kind => kind !== 'text')) {
      composerDrafts.set(key, { text, references, choices, pendingWorkflow })
    } else composerDrafts.delete(key)
  }, [creative, key, text, references, choices, pendingWorkflow])
  const input = React.useRef(null)
  const [clearing, setClearing] = React.useState(false)
  const submitting = React.useRef(false)
  const [accepting, setAccepting] = React.useState(false)
  const canSend = !disabled && !clearing && !accepting && (creative || (!thinking && !planning))

  function insertTemplate(event) {
    const template = h3AgentTemplates.find(row => row.id === event.currentTarget.value)
    event.currentTarget.value = ''
    const field = input.current
    if (!template || !field) return
    const prefix = text && text + '\n\n'
    const next = prefix + template.prompt
    if (expandMentions(next,references).text.length > 12000) {
      setInputError(t('草稿和模板合计超过字数上限，请缩短草稿后重试。'))
      return
    }
    discardRecoveredDraft()
    setText(next)
    requestAnimationFrame(() => {
      const field = input.current
      if (!field) return
      field.focus()
      const slot = /【[^】]+】/.exec(template.prompt)
      if (slot) field.setSelectionRange(prefix.length + slot.index, prefix.length + slot.index + slot[0].length)
    })
  }

  function changeReferences(next) {
    setReferences(next)
    if (getDesk().creativeDrafts[key]) setDesk(s => ({
      creativeDrafts: { ...s.creativeDrafts, [key]: { ...s.creativeDrafts[key], references: next } },
    }))
  }

  function openReferences(at = null, currentText = text) {
    const field = input.current
    const [start,end] = field.selection()
    onReference({ anchor:field.form, focus:field, selection:references, onSelectionChange:next => {
      const added = next.find(row => !references.some(old => old.id === row.id))
      const removed = references.find(row => !next.some(current => current.id === row.id))
      if (removed && quote?.material?.id === removed.id) setDesk({ chatQuote:null })
      const value = currentText
      const from = at ?? start, to = at === null ? end : at + 1
      const token = added ? mentionToken(added.id) : ''
      const before = value.slice(0,from)
      const withoutRemoved = str => removed ? str.replace(mentionToken(removed.id),'') : str
      const nextText = withoutRemoved(before + token + value.slice(to))
      discardRecoveredDraft()
      field.moveAfterRender(withoutRemoved(before).length + token.length)
      setInputError('')
      setReferences([...nextText.matchAll(mentionPattern())].map(match => next.find(row => row.id === match[1])).filter(Boolean))
      setText(nextText)
    } })
  }

  function edit(value) {
    if (quote?.material && !value.includes(mentionToken(quote.material.id))) setDesk({ chatQuote:null })
    discardRecoveredDraft()
    setInputError('')
    setText(value)
    const ids = [...value.matchAll(mentionPattern())].map(match => match[1])
    setReferences(previous => {
      if (previous.length === ids.length && previous.every((row,index) => ids[index] === row.id)) return previous
      return ids.map(id => knownReferences.current.get(id) || previous.find(row => row.id === id)).filter(Boolean)
    })
  }

  React.useEffect(() => {
    if (!draft) return
    setReferences(draft.references || [])
    setText([...(draft.references || []).filter(row => !draft.text.includes(mentionToken(row.id))).map(row => mentionToken(row.id)),draft.text].join(' '))
    setChoices(draft.choices)
    setPendingWorkflow(draft.workflow ? { text: draft.text.trim(), name: draft.workflow } : null)
  }, [draft, itemId])

  React.useLayoutEffect(() => {
    const el = input.current
    if (!el || creative) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [text])
  React.useEffect(() => {
    const field = input.current
    if (!quote || !field) return
    if (quote.material && creative && !references.some(row => row.id === quote.material.id)) {
      const rows = [...references, quote.material]
      const issue = documentReferenceError(rows)
      if (issue) { setInputError(issue); setDesk({ chatQuote:null }); return }
      const token = mentionToken(quote.material.id), [from,to] = field.selection()
      field.moveAfterRender(from + token.length)
      setReferences(rows)
      setText(text.slice(0,from) + token + text.slice(to))
    }
    field.focus()
  }, [quote])

  function discardRecoveredDraft() {
    if (!draft) return
    setDesk(s => {
      const creativeDrafts = { ...s.creativeDrafts }
      delete creativeDrafts[key]
      return { creativeDrafts }
    })
  }
  const send = async (value, suggestedWorkflow) => {
    const raw = (value ?? text).trim()
    const {text:message, offsets} = expandMentions(raw, references)
    if (creative && message.length > 12000) { setInputError('消息超过 12000 字，请缩短后发送。'); return }
    if (!message || !canSend || submitting.current || (!creative && getDesk().thinking)) return
    const workflow = suggestedWorkflow || (pendingWorkflow?.text === message ? pendingWorkflow.name : undefined)
    const activeChoices = creative ? choices : workbenchModel ? { models: { text: workbenchModel } } : null
    const options = { creative, workflow, references, mentionOffsets: offsets,
      ...(activeChoices && { turn: turnPayload(activeChoices), tags: turnTags(activeChoices) }) }
    if (creative) {
      submitting.current = true
      setAccepting(true)
      try {
        if (!await sendChat(message, { ...options, projectId: itemId, threadId, delivery: true })) return
        if (value === undefined) {
          composerDrafts.delete(key)
          changeReferences([])
          setText('')
          clearMessageChoices()
          setPendingWorkflow(null)
          discardRecoveredDraft()
          knownReferences.current.clear()
        }
      } finally {
        submitting.current = false
        setAccepting(false)
      }
    } else {
      if (value === undefined) setText('')
      if (!await sendChat(message, options) && value === undefined) setText(message)
    }
  }
  const pendingVideo = activity?.resumeVideo
  const canvasId = useDesk(s => s.activeProjectCanvas?.itemId === itemId ? s.activeProjectCanvas.canvasId : undefined)
  const fallbackTurn = choices.models?.text ? { models: { text: choices.models.text.selection } } : undefined
  async function resumeVideo() {
    if (!canSend || submitting.current || !pendingVideo) return
    submitting.current = true
    setAccepting(true)
    try {
      await sendChat('继续任务', { creative:true, delivery:true, projectId:itemId, threadId, references:[],
        source:{canvasId:pendingVideo.canvasId}, resumeFrom:pendingVideo.origin, turn:fallbackTurn })
    } finally { submitting.current = false; setAccepting(false) }
  }
  const clearProjectChat = async () => {
    if (!canSend || busy || planning || !window.confirm(t('清空当前对话的记录？简报、素材和分镜都会保留。'))) return
    setClearing(true)
    try { await clearChat(itemId, threadId) } finally { setClearing(false) }
  }
  return (
    <div className="md-chat">
      <header className="md-dock-head" data-window-drag="">{head}
        {creative && (choices.models?.text?.label || defaultModel) ? <span className="md-engine">{choices.models?.text?.label || defaultModel}</span> : null}
        {creative && hasChat ? <IconButton icon="trash" label={t('清空项目对话')} disabled={!canSend || busy || !!planning} onClick={clearProjectChat} /> : null}
      </header>
      <ChatMessages threadId={threadId} itemId={itemId} active={activity?.active} thinking={!project && (busy ? progress : planning)} creative={creative} fallbackTurn={fallbackTurn}
        feedback={project && <ProjectFeedback project={project} live={live} activity={busy ? progress : planning} pendingVideo={pendingVideo} onReceipt={onReceipt} />} feedbackKey={feedbackKey + ':' + busy + ':' + (planning || '') + ':' + (pendingVideo?.shots || []).join(',')}
        resume={!busy && pendingVideo && (!canvasId || canvasId === pendingVideo.canvasId) && { shots:pendingVideo.shots, run:resumeVideo, busy:!canSend }}
        top={top} onReceipt={onReceipt} />
      {(suggestions?.length || workflowSuggestion) && !planning && !busy ? (
        <div className="md-suggest">
          {workflowSuggestion ? <button type="button" disabled={!canSend} onClick={() => send(workflowSuggestion.message, workflowSuggestion.name)}>{t('分析参考片并生成分镜')}</button> : null}
          {suggestions.slice(0, hasChat ? 2 : 4).map(row => <button type="button" key={row} onClick={() => send(row)} disabled={!canSend}>{row}</button>)}
        </div>
      ) : null}
      {creative && <QueuedMessages threadId={threadId} key={key} itemId={itemId} activity={activity} />}
      <form className={`md-composer${creative ? ' has-actions' : ''}`} onSubmit={(event) => { event.preventDefault(); send() }}>
        {quote && !quote.material ? (
          <div className="md-composer-ctx">
            <Icon name="target" size={12} />
            <span>{quote.text ? t('{label}：{text}', { label: quote.label, text: quote.text }) : quote.label}</span>
            <button type="button" aria-label={t('取消引用')} onClick={() => setDesk({ chatQuote: null })}><Icon name="close" size={11} /></button>
          </div>
        ) : null}
        {creative ? <TurnChips choices={choices} onChange={setChoices} disabled={!canSend} /> : null}
        {inputError && <span className="md-msg-error" role="alert">{inputError}</span>}
        {creative ? <MentionEditor ref={input} value={text} rows={references} placeholder={placeholder} disabled={!canSend}
          onEdit={edit} onSend={() => send()} onMention={(at,value) => { if (canSend && onReference) openReferences(at,value) }} /> : <textarea
          ref={input}
          rows={1}
          aria-label={t('给助手发消息')}
          value={text}
          maxLength={creative ? 12000 : undefined}
          disabled={disabled || thinking}
          placeholder={placeholder}
          onChange={event => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              send()
            }
          }}
        />}
        {creative ? <TurnChoices choices={choices} onChange={setChoices} disabled={!canSend} inputRef={input} /> : null}
        {creative ? <label className="md-template-select">
          {t('模板')}<Icon name="chevD" size={12} />
          <select defaultValue="" title={t('插入提示词模板')} aria-label={t('插入提示词模板')} disabled={!canSend} onChange={insertTemplate}>
            <option value="" disabled>{t('模板')}</option>
            <optgroup label={t('H3 视频提示词')}>
              {h3AgentTemplates.map(row => <option key={row.id} value={row.id}>{t(row.label)}</option>)}
            </optgroup>
          </select>
        </label> : null}
        {onReference ? <button type="button" className="md-reference-button" disabled={!canSend} aria-haspopup="dialog" aria-expanded={referenceOpen} aria-label={t('引用已有素材')} title={t('引用已有素材')} onClick={() => openReferences()}>@</button> : null}
        <button type="submit" className="md-send" aria-label={t('发送')} disabled={!text.trim() || !canSend}><Icon name="send" size={15} /></button>
      </form>
    </div>
  )
}

/** 选到了模型但调用失败：把服务返回的原因摆出来，不说成「没连上」。 */
function ModelAlert({ model, error }) {
  return (
    <div className="md-model-alert" role="status">
      <strong>{t('模型 {model} 调用失败', { model })}</strong>
      <p>{error.length > 280 ? `${error.slice(0, 280)}…` : error}</p>
    </div>
  )
}

export function ChatDock() {
  const [choices] = useConversationChoices('workbench')
  const selected = choices.models?.text
  const model = useDesk(s => selected?.label || s.model)
  const modelOk = useDesk(s => selected ? undefined : s.modelOk)
  const modelError = useDesk(s => s.modelError)
  const hasChat = useDesk(s => s.state.chat.some(m => !m.itemId))
  const thinkingHome = useDesk(s => s.thinking && s.thinkingItemId === null)
  return (
    <aside className="md-dock" aria-label={t('对话助手')}>
      <ChatPanel workbenchModel={selected}
        head={(
          <>
            <h2>{t('助手')}</h2>
            <span className={`md-engine ${!model ? '' : modelOk === false ? 'is-down' : 'is-live'}`} title={!model ? t('当前没有可用模型，只能处理常见说法') : modelOk === false ? `${t('模型 {model} 调用失败，现在只能处理常见说法。', { model })}${modelError ? `\n${modelError}` : ''}` : t('使用 DeepSeek Harness 当前模型 {model}', { model })}>
              <i />{!model ? t('本地规则') : modelOk === false ? t('模型调用失败') : model}
            </span>
            <span style={{ flex: 1 }} />
            {hasChat ? <IconButton icon="refresh" label={t('清空对话')} disabled={thinkingHome} onClick={() => clearChat()} /> : null}
            <IconButton icon="close" label={t('收起对话')} onClick={() => setDesk({ dockOpen: false })} />
          </>
        )}
        top={model && modelOk === false && modelError ? <ModelAlert model={model} error={modelError} /> : null}
        suggestions={SUGGESTIONS.map(row => t(row))}
        placeholder={t('想改什么，直接说')}
      />
    </aside>
  )
}
