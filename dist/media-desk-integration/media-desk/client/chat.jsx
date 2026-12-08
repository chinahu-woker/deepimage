import {flushElementEditor} from './studio/element-selection.js'
import { MAX_PROJECT_MESSAGE, MESSAGE_LIMIT_ERROR, isPromptDocument } from '../src/prompt-document.js'
import { DocumentMentionEditor, PromptDocument } from './prompt-document.jsx'
import { CreativeRunCard } from './creativeRunCard.jsx'
import { CreativeTaskProgress } from './creativeTasks.jsx'
import { CreativeBriefBatch } from './creativeBriefBatch.jsx'
import { BriefDeliveryLink } from './creativeBriefDelivery.jsx'
import { CreativeBriefQuestion } from './creativeBriefQuestion.jsx'
import { CreativeImageSet } from './creativeImageSet.jsx'
import { CreativeAudioProduction } from './creativeAudioProduction.jsx'
import { WorkflowChainCard } from './workflowChainCard.jsx'
import { CreativeSkillDraft } from './creativeSkillDraft.jsx'
import { campaignPackageHref } from './creativeCampaign.jsx'
import { FreeCutDraft } from './freeCutDraft.jsx'
import { FreeCutVideoEdit } from './freeCutVideoEdit.jsx'
import { CanvasPhotoEdit } from './canvasPhotoEdit.jsx'
import { ShotTakePlayers } from './shotTakeHistory.jsx'
import { VisualDraft } from './visualDraft.jsx'
import { Loading } from './loading.jsx'
import { CallChip, GenerationCalls } from './agent-activity.jsx'
import { projectChatTimeline } from './project-chat-timeline.js'
import { ExecutionSteps,MessageErrors } from './chat-execution.jsx'
import { AgentAppearance,AgentPrompt,AgentCopyButton,AgentStatus } from './agent-ui.jsx'
import { ResourceOutputs,ResourceReferences } from './studio/ResourceOutputs.jsx'
import { chatKey, inConversation, matchesTaskDestination } from '../src/project-chat.js'
import { getShotVideoTask } from '../src/video-versions.js'
import { documentReferenceError, referenceLimitError, REFERENCE_SELECTION_LIMITS } from '../../src/reference-limits.js'
import { MaterialThumbnail, MentionEditor, UserMessageBody } from './mention-editor.jsx'
import { mentionToken, mentionPattern, expandMentions } from '../src/material-mention.js'
import { MaterialInput } from './projects.jsx'
// 画布创作对话：Host 执行项目工具，这里展示上下文、进度与产物回执。
import React from 'react'
import { FreeCutDeliveryExport } from './freeCutDeliveryExport.jsx'
import { FreeCutSubtitle } from './freeCutSubtitle.jsx'
import { clearChat, getDesk, openItem, openProjectChat, request, sendChat, setDesk, toast, undo, updateQueuedChat, useDesk, watchProjectChat } from './desk.js'
import { ResendMessage, resendOriginal } from './resend-message.jsx'
import { QueuedMessages } from './queued-messages.jsx'
import { ProjectFeedback } from './project-feedback.jsx'
import { t } from './i18n.js'
import { Icon, IconButton } from './ui.jsx'
import { renderMarkdown } from './util.js'
import { TurnChips, TurnChoices, turnPayload, turnTags, useConversationChoices } from './turn-choices.jsx'
import { h3AgentTemplates } from '@toonflow/node-shared/promptTemplates'

const shotFieldNames = { shot: '景别', visual: '画面', voice: '口播', prompt: '视频提示词', seconds: '时长' }
function shotValue(field, value) {
  if (value === null || value === '') return t('未填写')
  return field === 'seconds' ? t('{n} 秒', { n: value }) : value
}

function receiptIconName(receipt) {
  const txt = String(receipt?.text || '')
  if (receipt?.kind === 'download') return 'download'
  if (/图片|画稿|定妆|首帧|海报/.test(txt)) return 'image'
  if (/视频|镜头|成片|分镜|剪辑/.test(txt)) return 'film'
  if (/音频|配音|音乐|音效|旁白/.test(txt)) return 'play'
  if (/文件夹|素材|资产/.test(txt)) return 'folder'
  if (/脚本|剧本|文档|方案/.test(txt)) return 'list'
  return 'check'
}

function Receipt({ receipt, onReceipt }) {
  const item = useDesk(s => receipt.kind === 'item' && s.state.items.some(row => row.id === receipt.target))
  if (receipt.kind === 'download' && /^\/media-desk\/files\/(?:embedding-[a-f0-9-]+\.json|(?:ocr|asr)-[a-f0-9-]+\.md)$/.test(receipt.href || '')) {
    return <a className="md-receipt md-action-pill" href={receipt.href} download><Icon name="download" size={14} /><span>{receipt.text}</span><span className="md-pill-chev" aria-hidden="true">›</span></a>
  }
  const clickable = item || (receipt.kind === 'workspace' && onReceipt)
  const Tag = clickable ? 'button' : 'div'
  const iconName = receiptIconName(receipt)
  const link = (
    <Tag type={clickable ? 'button' : undefined} className={`md-receipt md-action-pill${clickable ? ' is-clickable' : ''}`} onClick={clickable ? () => item ? openItem(receipt.target) : onReceipt(receipt.target, receipt) : undefined}>
      <span className="md-pill-icon"><Icon name={iconName} size={13} stroke={1.9} /></span>
      <span className="md-pill-label">{receipt.text}</span>
      {clickable && <span className="md-pill-chev" aria-hidden="true">›</span>}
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

function RoughCut({message}) {
  const [opening,setOpening] = React.useState(false)
  const [error,setError] = React.useState('')
  const pending = React.useRef(false)
  async function open() {
    if (pending.current) return
    const canvas = getDesk().activeProjectCanvas
    if (canvas?.itemId !== message.itemId || !canvas?.connectionId) {
      setError(t('画布尚未连接，请在原项目中打开粗剪。'))
      return
    }
    pending.current = true
    setOpening(true)
    setError('')
    try {
      await request('chat/cuts/open',{itemId:message.itemId,threadId:message.threadId,messageId:message.id,
        canvasId:canvas.canvasId,connectionId:canvas.connectionId})
    } catch (cause) { setError(t(cause.message)) }
    finally { pending.current = false; setOpening(false) }
  }
  return <>
    <details><summary>{t('查看片段顺序')}</summary>
      <ol>{message.roughCut.clips.map(({title},index)=><li key={index}>{title}</li>)}</ol>
    </details>
    <button type="button" className="md-resume-task" onClick={open} disabled={opening}>
      <Icon name="play" size={13} />{t(opening ? '正在打开粗剪…' : '在 FreeCut 打开粗剪')}
    </button>
    {error && <p className="md-msg-error" role="alert">{error}</p>}
  </>
}

function SourceSearch({search,onUse}) {
  const [pending,setPending] = React.useState(null)
  const [feedback,setFeedback] = React.useState(null)
  const inFlight = React.useRef(false)
  const origin = {project:'本项目',canvas:'项目画布',library:'素材库',otherProject:'其他项目'}
  async function use(row) {
    if (inFlight.current) return
    inFlight.current = true
    setPending(row.id)
    setFeedback(null)
    try {
      await onUse(row)
      setFeedback({id:row.id,text:t('已加入输入框')})
    } catch (error) {
      setFeedback({id:row.id,text:error.message,error:true})
    } finally { inFlight.current = false; setPending(null) }
  }
  return <section className="md-creative-run md-source-search" aria-label={t('素材查找结果')}>
    <div className="md-creative-run-head"><strong>{search.query}</strong>
      <span>{[search.project && t(search.projectLabel || '本项目'),search.library && t(search.libraryLabel || '素材库'),
        ...(search.crossProjects || []).map(name=>t(name))].filter(Boolean).join(' · ')}</span>
    </div>
    {search.total ? <>
      <p className="md-muted">{search.total > search.results.length
        ? t('找到 {total} 份，显示前 {shown} 份',{total:search.total,shown:search.results.length})
        : t('找到 {n} 份匹配素材',{n:search.total})}</p>
      <ul>{search.results.map(row=><li key={row.id}>
        <MaterialThumbnail row={row} />
        <div><strong>{row.title}</strong>
          <p className="md-muted">{[row.matchingProjectTitle,row.sourceProjectTitle || t(origin[row.origin]),row.libraryPath || row.canvas].filter(Boolean).join(' · ')}</p>
          {row.excerpt && <p>{row.excerpt}</p>}
          {feedback?.id === row.id && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'md-msg-error' : 'md-muted'}>{feedback.text}</p>}
        </div>
        {onUse && <button className="md-btn is-small" type="button" onClick={()=>use(row)} disabled={Boolean(pending)}
          aria-label={t('引用 {name}',{name:row.title})}>{t(pending === row.id ? '正在加入…' : '引用')}</button>}
      </li>)}</ul>
    </> : <p className="md-muted">{t('未找到匹配的本地素材。可以换用文件名、产品名或文档中的关键词。')}</p>}
    {search.skippedDocuments > 0 && <p className="md-muted">{t('{n} 份素材库文档未能提取文字。',{n:search.skippedDocuments})}</p>}
    {search.limitedDocuments > 0 && <p className="md-muted">{t('{n} 份长文档仅检索前 8000 个字符。',{n:search.limitedDocuments})}</p>}
  </section>
}

function Message({ message, canvasBound, canUndoThis, onReceipt, onEdit, onResend, onRegenerate, historyDisabled, editor, resume, generation, hideRun, historyFocus, onPlanHistory, onUseSource, onUseOutput, onOpenDeliveries, beforeTaskNavigate }) {
  const planFocus = React.useMemo(()=> historyFocus || (message.creativePlanHistory ? {version:message.creativePlanVersion} : undefined),
    [historyFocus,message.creativePlanHistory,message.creativePlanVersion])
  const [editingImages,setEditingImages] = React.useState(false)
  if (message.role === 'user') return <div className="md-msg is-user" data-project-message={message.id}>
    <div className="md-user-bubble">
      <ResourceReferences references={message.resourceReferences} onReceipt={onReceipt}/>
      {editor || (canvasBound && isPromptDocument(message.text) ? <PromptDocument text={message.text}/> : canvasBound ? <AgentPrompt><UserMessageBody message={message}/></AgentPrompt> : <UserMessageBody message={message}/>)}
    </div>
    {!editor && (onEdit || onResend) && <div className="md-user-message-actions">
      {onEdit && <IconButton icon="pen" size={14} label={t('编辑消息')} disabled={historyDisabled} onClick={onEdit}/>}
      {onResend && <IconButton icon="send" size={14} label={t('重新发送')} disabled={historyDisabled} onClick={onResend}/>}
    </div>}
  </div>
  const task = generation || message.generation
  const generatedFile = task?.hasMedia && '/media-desk/chat/generation/media?' + new URLSearchParams({
    itemId:message.itemId,threadId:message.threadId || 'main',messageId:message.id,
  })
  const failed = task?.status === 'failed'
  const repeatsFailure = failed && task.error && message.text === `生成失败：${task.error}`
  const file = message.freeCutExport
  const projectHandoff = message.projectHandoff
  const handoffDownload = projectHandoff && '/media-desk/chat/timeline/project-handoff?' + new URLSearchParams({
    itemId:message.itemId,threadId:message.threadId || 'main',messageId:message.id,
  })
  const campaignPackage = message.creativeCampaignPackage && campaignPackageHref({...message,runId:message.creativeRunId,packageKey:message.creativeCampaignPackage})
  const exportedVideo = file?.src && /^media-desk\/files\/canvas-[\w-]+\.mp4$/.test(file.src) ? '/' + file.src : ''
  const labels = { completed:'生成已完成，可在原节点查看。', failed:'生成失败', cancelled:'生成任务已取消。', submitting:'正在提交生成任务。', queued:'生成任务已排队。', waiting:'正在复查原生成任务。', unknown:'提交结果待核对，请查看原任务。' }
  const skillBadge = message.skill?.label || message.skill?.name || (typeof message.skill === 'string' ? message.skill : '')
  const hasRichMarkdown = typeof message.text === 'string' && /(?:^|\n)(?:#{1,3}\s|[-*•]\s|\d+\.\s)|\*\*[^*]+\*\*/.test(message.text)
  const executionReceipts=(message.receipts || []).filter(receipt=>receipt.kind === 'harness' || receipt.kind === 'studio-tool')
  const outputReceipts=(message.receipts || []).filter(receipt=>receipt.kind !== 'harness' && receipt.kind !== 'studio-tool' && !receipt.resourceId)
  return (
    <div className="md-msg is-bot" data-project-message={message.id} tabIndex={-1}>
      {skillBadge && <div className="md-skill-pill"><Icon name="skill" size={12} /><span>{t('内置 Skill')}</span><code>{skillBadge}</code></div>}
      <ExecutionSteps receipts={executionReceipts}/>
      {!canvasBound && <ResourceOutputs receipts={message.receipts || []} projectId={message.itemId} turnId={message.turnId} onReceipt={onReceipt}/>}
      {outputReceipts.length > 0 && <div className="md-action-pills">
        {outputReceipts.map((receipt, index) => <Receipt key={index} receipt={receipt} onReceipt={onReceipt} />)}
      </div>}
      {message.text && !message.sourceSearch && !task?.recovered && !repeatsFailure && (
        hasRichMarkdown
          ? <div className="md-msg-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(message.text) }} />
          : <p>{message.text}</p>
      )}
      {canvasBound && <ResourceOutputs receipts={message.receipts || []} projectId={message.itemId} turnId={message.turnId} onReceipt={onReceipt} collapsed/>}
      {message.creativeTaskProgress && <CreativeTaskProgress message={message} beforeNavigate={beforeTaskNavigate} />}
      {message.projectDeliveryLookup && onOpenDeliveries && <button type="button" className="md-btn is-small" onClick={onOpenDeliveries}>{t('打开交付记录')}</button>}
      {message.creativeBriefQuestion && <CreativeBriefQuestion message={message} />}
      {message.sourceSearch && <SourceSearch search={message.sourceSearch} onUse={onUseSource && (row=>onUseSource(message.id,row))} />}
      {handoffDownload && <div>
        <p className="md-muted">{projectHandoff.title}</p>
        <a className="md-btn is-small" href={handoffDownload} download>{t(projectHandoff.format === 'freecut' ? '下载 FreeCut 工程包' : '下载 OTIOZ 剪辑工程')}</a>
        {projectHandoff.captions && <p className="md-muted">{t('包内另附 SRT 字幕。')}</p>}
        {projectHandoff.warnings?.map(warning=><p key={warning} className="md-muted">{t(warning)}</p>)}
      </div>}
      {message.freeCutExportJob && <FreeCutDeliveryExport message={message} />}
      {campaignPackage && <a className="md-btn is-small" href={campaignPackage} download>{t('下载品牌交付包')}</a>}
      {message.creativeBriefDelivery && <BriefDeliveryLink itemId={message.itemId} threadId={message.threadId} {...message.creativeBriefDelivery} />}
      {message.shotTakeCompare && <ShotTakePlayers {...message.shotTakeCompare} />}
      {task && <div role={failed ? 'alert' : 'status'}><CallChip label={t(labels[task.status] || '正在生成，完成后会回到原节点。')} status={failed || task.status === 'unknown' ? 'error' : task.status === 'completed' ? 'done' : task.status === 'cancelled' ? 'idle' : 'running'} startedAt={task.createdAt} endedAt={['completed','failed','cancelled','unknown'].includes(task.status) ? task.updatedAt : undefined}/>{task.error && <p className="md-msg-error">{task.error}</p>}</div>}
      {generatedFile && <a className="md-btn is-small" href={generatedFile} download>{t(message.generation?.kind === 'audio' ? '下载本次音频' : '下载本次图片')}</a>}
      {message.creativeImageSetId && <CreativeImageSet message={message} onReceipt={onReceipt} onUseOutput={onUseOutput}
        onEditingChange={message.creativeRunId ? setEditingImages : undefined} />}
      {message.creativeRunId && !hideRun && <CreativeRunCard itemId={message.itemId} threadId={message.threadId} runId={message.creativeRunId}
        onReceipt={onReceipt} openExportId={message.creativeExportId} editingImages={editingImages}
        historyFocus={planFocus} />}
      {message.creativeBriefBatchId && <CreativeBriefBatch message={message} />}
      {message.creativeAudioProductionId && <CreativeAudioProduction message={message} />}
      {message.creativeBriefBatchFocus && <button type="button" className="md-resume-task" onClick={()=>{
        const card = document.getElementById('creative-batch-' + message.creativeBriefBatchFocus)
        card?.focus({preventScroll:true})
        card?.scrollIntoView({block:'start'})
      }}>{t('查看原方案预览')}</button>}
      {message.creativeBriefBatchParent && getDesk().state?.items.some(row=>row.id === message.creativeBriefBatchParent.itemId) &&
        <button type="button" className="md-resume-task" onClick={()=>{
          const {itemId,threadId,batchId,canvasId} = message.creativeBriefBatchParent
          openProjectChat(itemId,threadId,{batchId,canvasId})
        }}>
          {t('返回原视频方案')}
        </button>}
      {message.workflowChainId && <WorkflowChainCard itemId={message.itemId} threadId={message.threadId}
        runId={message.workflowChainId} onReceipt={onReceipt} />}
      {message.workflowChainFollowupId && <button type="button" className="md-resume-task" onClick={()=>{
        const card = document.getElementById('workflow-chain-' + message.workflowChainFollowupId)
        const step = message.workflowChainStepKey && [...(card?.querySelectorAll('[data-workflow-step]') || [])]
          .find(row=>row.dataset.workflowStep === message.workflowChainStepKey)
        if (step) step.open = true
        const target = step?.querySelector('summary') || card
        target?.scrollIntoView({block:'start'})
        target?.focus({preventScroll:true})
      }}>{t('查看工作流任务')}</button>}
      {message.creativePlanFollowup && hideRun && <button type="button" className="md-resume-task" onClick={() => {
        const card = document.getElementById('creative-run-' + message.creativeRunId)
        const taskShots = message.creativeTaskShots?.map(number=>card?.querySelector(`details[data-creative-shot="${number}"]`)).filter(Boolean)
        for (const detail of taskShots || []) detail.open = true
        const exports = message.creativeExportId && card?.querySelector('details[data-creative-exports]')
        if (exports) exports.open = true
        const campaign = message.creativeCampaignPackage && card?.querySelector('details[data-creative-campaign]')
        if (campaign) campaign.open = true
        const packageLink = campaign && [...campaign.querySelectorAll('[data-campaign-package-key]')]
          .find(link=>link.dataset.campaignPackageKey === message.creativeCampaignPackage)
        const cut = message.creativeCutAudit && card?.querySelector('details[data-cut-review]')
        const cutPair = cut && [...cut.querySelectorAll('[data-cut-audit]')].find(row=>message.creativeCutAudit.includes(row.dataset.cutAudit))
        if (message.creativePlanHistory) onPlanHistory?.({runId:message.creativeRunId,version:message.creativePlanVersion})
        const details = exports ? [...exports.querySelectorAll('details[data-creative-export]')].find(row=>row.dataset.creativeExport === message.creativeExportId)
          : message.creativePlanHistory ? card?.querySelector('details[data-plan-history]')
          : cut ? cut
          : message.creativeDeliveryAudit ? card?.querySelector('details[data-delivery-audit]')
          : message.creativeVisualFocus ? card?.querySelector('details[data-visual-settings]')
          : message.creativeShotComparison ? [...(card?.querySelectorAll('details[data-shot-comparison]') || [])]
            .find(row=>row.dataset.shotComparison === message.creativeShotComparison)
          : message.shotTakeCompare ? taskShots?.[0]?.querySelector('details[data-take-compare]') : taskShots?.[0]
        if (details) details.open = true
        const destination = packageLink || cutPair || details?.querySelector('summary') || card
        destination?.scrollIntoView({block:'start'})
        destination?.focus({preventScroll:true})
      }}>{message.creativeShotComparison ? t('查看试拍预览') : message.creativeTaskShots?.length === 1 ? t('查看第 {n} 镜任务',{n:message.creativeTaskShots[0]})
        : t(message.creativeTaskShots?.length ? '查看原生成任务' : message.creativePlanHistory ? '查看分镜历史' : message.creativeCampaignPackage ? '查看品牌交付' : message.creativeDeliveryPackage ? '查看成片交付包' : message.creativeExportId ? '查看导出成片审核' : message.creativeCutAudit ? '查看镜头衔接复核' : message.creativeDeliveryAudit ? '查看成片审核' : message.creativeVisualFocus ? '查看参考图设定' : '查看生成预览')}</button>}
      {message.creativeSkillDraft && <CreativeSkillDraft itemId={message.itemId} threadId={message.threadId} messageId={message.id}
        draft={message.creativeSkillDraft} saved={message.savedCreativeSkill} />}
      {message.freeCutVideoEdit && <FreeCutVideoEdit message={message} />}
      {message.canvasPhotoEdit && <CanvasPhotoEdit message={message} />}
      {message.timelineDraft && <FreeCutDraft message={message} />}
      {exportedVideo && <div>
        <video controls preload="metadata" src={exportedVideo} aria-label={file.title || t('成片')} style={{width:'100%'}} />
        <a className="md-receipt" href={exportedVideo} download={`${file.title || t('成片')}.mp4`}>
          <Icon name="download" size={15} /><span>{t('下载成片')}</span>
        </a>
        <FreeCutSubtitle file={file} />
      </div>}
      {message.roughCut && <RoughCut message={message} />}
      {message.visualDraft && <VisualDraft message={message} />}
      {!task?.recovered && <MessageErrors errors={message.errors} reply={message.text || ''}/>}
      {message.notice ? <p className="md-msg-note">{message.notice}</p> : null}
      {resume && <button type="button" className="md-resume-task" onClick={resume.run} disabled={resume.busy}>
        <Icon name="play" size={13} />{t('继续第 {shots} 镜视频任务', { shots: resume.shots.join('、') })}</button>}
      <footer className={canvasBound ? 'md-agent-message-actions' : undefined}>
        {canvasBound && message.text && <AgentCopyButton text={message.text}/>}
        {onRegenerate && <button type="button" disabled={historyDisabled} title={t('重新生成回复')} aria-label={t('重新生成回复')} onClick={onRegenerate}><Icon name="refresh" size={14}/>{t('重新生成')}</button>}
        <span>{message.engine === 'local' ? t('本地规则') : ''}</span>
        {canUndoThis ? <button type="button" onClick={undo}><Icon name="undo" size={12} />{t('撤销')}</button> : null}
      </footer>
    </div>
  )
}

function ChatMessages({ itemId, threadId, thinking, active, transcriptHandoff, top, onReceipt, creative, canvasBound, pendingStatus, historyDisabled, historyAction, fallbackTurn, resume, feedback, feedbackKey, generations, onUseSource, onUseOutput, onOpenDeliveries, beforeTaskNavigate,studioActivity }) {
  const all = useDesk(s => s.state.chat)
  const pin = useDesk(s => s.projectChatPin)
  const scoped = React.useMemo(()=>all.filter(row=>inConversation(row,itemId,threadId)),[all,itemId,threadId])
  const archived = pin && inConversation(pin,itemId,threadId) &&
    scoped.findLast(row=>row.taskRecord && matchesTaskDestination(row,pin))
  const chat = React.useMemo(()=>scoped.filter(row=>!row.internal && (!row.taskRecord || row === archived)),[scoped,archived])
  const [editing, setEditing] = React.useState(null)
  const [historyFocus,setHistoryFocus] = React.useState(null)
  const scroller = React.useRef(null)
  const jumped = React.useRef(null)
  const destination = useDesk(state=>state.projectChatDestination)
  const destinationRun = useDesk(state=>state.projectChats[chatKey(itemId,threadId)]?.runs?.find(row=>row.id === destination?.runId))
  const destinationBatch = useDesk(state=>state.projectChats[chatKey(itemId,threadId)]?.creativeBriefBatches?.[destination?.batchId])
  const destinationImageSet = useDesk(state=>state.projectChats[chatKey(itemId,threadId)]?.creativeImageSets?.[destination?.imageSetId])
  const inDestination = destination && destination.itemId === itemId && destination.threadId === (threadId || 'main')
  React.useLayoutEffect(()=>{
    if (!inDestination || !scroller.current) return
    const list = scroller.current
    let target
    if (destination.batchId && destinationBatch) {
      target = document.getElementById('creative-batch-' + destination.batchId)
    } else if (destination.runId && destinationRun) {
      const card = document.getElementById('creative-run-' + destination.runId)
      if (!card || !list.contains(card)) return
      target = card
      if (destination.exportId) {
        const exports = card.querySelector('details[data-creative-exports]')
        if (exports) exports.open = true
        const row = [...(exports?.querySelectorAll('[data-creative-export]') || [])]
          .find(element=>element.dataset.creativeExport === destination.exportId)
        if (row) {row.open = true; target = row.querySelector('summary') || card}
      } else if (destination.mixedPackageKey || destination.variantPackageKey) {
        if ((destinationRun.version || 0) < (destination.runVersion || 0)) return
        const mixed = Boolean(destination.mixedPackageKey)
        const pack = mixed ? destinationRun.mixedDelivery : destinationRun.output?.variantPackage
        if (pack?.packageKey === (destination.mixedPackageKey || destination.variantPackageKey)) {
          target = card.querySelector(mixed ? '[data-mixed-package]' : '[data-variant-package]') || card
        } else toast(t('交付包版本已更新，已定位到原任务。'))
      } else if (destination.packageKey) {
        const campaign = card.querySelector('details[data-creative-campaign]')
        if (campaign) campaign.open = true
        target = [...(campaign?.querySelectorAll('[data-campaign-package-key]') || [])]
          .find(element=>element.dataset.campaignPackageKey === destination.packageKey) || card
      } else if (destination.poster) {
        if ((destinationRun.campaign?.poster?.version || 0) < destination.posterVersion) return
        const campaign = card.querySelector('details[data-creative-campaign]')
        if (campaign) campaign.open = true
        const poster = campaign?.querySelector('[data-delivery-poster]')
        if (poster) target = poster
        else toast(t('原任务的图片已更新，请查看当前任务。'))
      }
    } else if (destination.messageId) {
      target = [...list.querySelectorAll('[data-project-message]')].find(row=>row.dataset.projectMessage === destination.messageId)
      if (destination.imageSetId) {
        if (!destinationImageSet || (destinationImageSet.version || 0) < destination.imageSetVersion) return
        const image = [...(target?.querySelectorAll('[data-delivery-image]') || [])]
          .find(element=>element.dataset.deliveryImage === String(destination.imageNumber))
        if (image) target = image
        else if (target) toast(t('原任务的图片已更新，请查看当前任务。'))
      }
    }
    if (!target || !list.contains(target)) return
    jumped.current = chat.at(-1)?.id || ''
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
    setDesk(state=>state.projectChatDestination === destination ? {projectChatDestination:null} : {})
  },[chat,destination,destinationRun,destinationBatch,destinationImageSet,inDestination])
  const approvalKey = studioActivity?.approvals?.map(row=>row.id).join(':')
  React.useEffect(() => {
    if (inDestination || jumped.current === (chat.at(-1)?.id || '')) return
    if (scroller.current) scroller.current.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [chat, thinking, active?.id, active?.replyText, feedbackKey, inDestination,approvalKey,studioActivity?.open])
  const lastBot = [...chat].reverse().find(m => m.role === 'assistant')
  const questionIds=React.useMemo(()=>new Set(chat.filter(row=>row.role==='user').map(row=>row.id)),[chat])
  React.useEffect(()=>{
    if(editing && !questionIds.has(editing.id))setEditing(null)
  },[editing,questionIds])
  const previous=chat.findLast(row=>row.role==='user' && !row.taskRecord)
  const question=previous?.regenerateOf && questionIds.has(previous.regenerateOf)
    ? chat.find(row=>row.id===previous.regenerateOf) : previous
  const lastAnswer=chat.findLast(row=>row.role==='assistant' && !row.taskRecord)
  const paired=previous?.turnId ? previous.turnId===lastAnswer?.turnId
    : previous && chat.indexOf(lastAnswer)===chat.indexOf(previous)+1
  const replayable=question && !question.briefReplyTo
  const fetchOriginal=message=>request('chat/replay?'+new URLSearchParams({itemId,threadId:threadId || 'main',messageId:message.id}))
  function editOriginal(message) {
    void historyAction(async current=>{
      const original=await fetchOriginal(message)
      if(current())setEditing(original)
    }).catch(err=>toast(err.message,{error:true}))
  }
  function repeat(regenerate) {
    void historyAction(async current=>{
      const original=await fetchOriginal(question)
      return current() && resendOriginal(original,fallbackTurn,{regenerate})
    }).catch(err=>toast(err.message,{error:true}))
  }
  const runMessage = new Map()
  for (const message of chat) {
    if (message.creativeRunId && (!message.creativePlanFollowup || !runMessage.has(message.creativeRunId))) {
      runMessage.set(message.creativeRunId,message.id)
    }
  }
  const visible = chat.filter(message=>!(message.role==='user' && questionIds.has(message.regenerateOf)))
  const live = [...(transcriptHandoff || []).filter(turn=>turn.id !== active?.id),...(active ? [active] : [])]
  const timeline = projectChatTimeline(visible,live,pendingStatus,studioActivity)
  function renderSlot(section) {
    if (!section) return null
    const status = section.pending && <AgentStatus key={section.pending.runId} {...section.pending}/>
    const activeTurn = section.live?.find(turn=>turn.id === section.pending?.runId)
    return <>
      {!activeTurn && status}
      {section.live?.map(turn=><React.Fragment key={turn.id}>
        {turn.showPrompt && !questionIds.has(turn.regenerateOf) && <Message canvasBound={canvasBound} message={{role:'user',text:turn.text}}/>}
        {turn === activeTurn && status}
        {turn.replyText && <div className="md-msg is-bot"><div className="md-msg-md" dangerouslySetInnerHTML={{__html:renderMarkdown(turn.replyText)}} /></div>}
        {turn.exportProgress && <div className="md-msg is-bot"><p role="status">{turn.exportProgress.status === 'packaging' ? t('正在打包可编辑剪辑工程…')
          : turn.exportProgress.status === 'saving' ? t('正在保存成片到原画布…')
          : t('正在导出成片 · {percent}%',{percent:Math.max(0,Math.min(100,Math.round(turn.exportProgress.progress || 0)))})}</p></div>}
        {!creative && turn.steps?.length ? <div className="md-msg is-bot">
          <p role="status">{turn.steps.at(-1).label}</p>
          {turn.steps.length > 1 && <details><summary>{t('查看执行步骤（{n}）',{n:turn.steps.length})}</summary>
            <ol>{turn.steps.map((step,i)=><li key={i}>{step.label}</li>)}</ol></details>}
        </div> : null}
      </React.Fragment>)}
      <GenerationCalls jobs={section.jobs}/>
      {section.approvals.length > 0 && studioActivity?.renderApprovals?.(section.approvals)}
    </>
  }
  return <div className="md-dock-scroll" ref={scroller} role="log">
    {top}
    {(timeline.orphans.jobs.length > 0 || timeline.orphans.approvals.length > 0) && <section aria-label={t('未关联到消息的任务')}>
      <p className="md-muted">{t('未关联到消息的任务')}</p>{renderSlot(timeline.orphans)}
    </section>}
    {visible.map(message => <React.Fragment key={message.id}>
      {message.taskRecord && <div className="md-task-record-header">
        <span>{t('创作任务记录')}</span>
        <button type="button" className="md-btn is-small" onClick={()=>setDesk({projectChatPin:null,projectChatDestination:null,projectCanvasDestination:null})}>{t('收起任务')}</button>
      </div>}
      <Message message={message} canvasBound={canvasBound} canUndoThis={message === lastBot && message.undoable} onReceipt={onReceipt} onUseSource={onUseSource}
      onOpenDeliveries={onOpenDeliveries} onUseOutput={onUseOutput} beforeTaskNavigate={beforeTaskNavigate}
      hideRun={Boolean(message.creativeRunId && runMessage.get(message.creativeRunId) !== message.id)}
      historyFocus={historyFocus && historyFocus.runId === message.creativeRunId ? historyFocus : undefined} onPlanHistory={setHistoryFocus}
      generation={generations?.[message.id]}
      historyDisabled={historyDisabled}
      onEdit={creative && message.role==='user' && !message.briefReplyTo && !message.taskRecord && !editing ? ()=>editOriginal(message) : undefined}
      onResend={creative && !editing && replayable && message===question ? ()=>repeat(false) : undefined}
      onRegenerate={creative && !editing && replayable && paired && message===lastAnswer ? ()=>repeat(true) : undefined}
      editor={editing?.id===message.id && <ResendMessage message={editing} disabled={historyDisabled}
        onSubmit={value=>historyAction(()=>resendOriginal(editing,fallbackTurn,{value}))} onClose={()=>setEditing(null)}/>}
      resume={message === chat.at(-1) && !message.taskRecord && resume} />
      {renderSlot(timeline.slots.get(message.id))}
    </React.Fragment>)}
    {timeline.trailing.map(key=><React.Fragment key={key}>{renderSlot(timeline.slots.get(key))}</React.Fragment>)}
    {feedback}
    {thinking && !pendingStatus ? <div className="md-msg is-bot"><Loading dots label={typeof thinking === 'string' ? thinking : ''} /></div> : null}
  </div>
}

/** 每个项目有独立对话，工作台对话使用空项目 ID。 */
const composerDrafts = new Map()
const composerStorageKey = key => 'deepoperation:project-composer:' + key

function readComposerDraft(key) {
  if (composerDrafts.has(key)) return composerDrafts.get(key)
  try {
    const saved=JSON.parse(sessionStorage.getItem(composerStorageKey(key)))
    if (typeof saved?.text === 'string' && Array.isArray(saved.references)) return saved
  } catch { /* The current session still retains drafts in memory. */ }
}

function writeComposerDraft(key,draft) {
  if (draft) composerDrafts.set(key,draft)
  else composerDrafts.delete(key)
  try {
    if (draft) sessionStorage.setItem(composerStorageKey(key),JSON.stringify({
      ...draft,references:draft.references.map(({text,...metadata})=>metadata),
    }))
    else sessionStorage.removeItem(composerStorageKey(key))
  } catch { /* Storage availability should not block editing. */ }
}

export function ChatPanel({ itemId, threadId, head, defaultModel, workbenchModel, top = null, placeholder, disabled = false, creative = false, canvasBound = false, planning, onReference, referenceOpen, onReceipt, onOpenDeliveries, beforeTaskNavigate,studioActivity }) {
  const key = chatKey(itemId, threadId)
  const InputEditor = canvasBound ? DocumentMentionEditor : MentionEditor
  const hasChat = useDesk(s => s.state.chat.some(m => !m.taskRecord && inConversation(m, itemId, threadId)))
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
  const activeId = activity?.active?.id || activity?.studioRun?.id || legacyTurn
  const currentStudioRun = activity?.studioRun?.id === activeId ? activity?.studioRun : null
  const busy = Boolean(activeId || thinkingHere)
  const progress = activity?.cancelling ? t('正在停止当前任务…') : activity?.steering ? t('正在切换到新的引导……') : planning || true
  const quote = useDesk(s => s.chatQuote)
  const draft = useDesk(s => creative ? s.creativeDrafts[key] : undefined)
  const [savedComposer] = React.useState(() => creative && readComposerDraft(key))
  const [text, setText] = React.useState(savedComposer?.text || '')
  const [documentLength, setDocumentLength] = React.useState(savedComposer?.documentLength)
  const [references, setReferences] = React.useState(savedComposer?.references || [])
  const knownReferences = React.useRef(new Map())
  React.useEffect(() => {
    for (const row of references) knownReferences.current.set(row.id, row)
  }, [references])
  const [choices, setChoices, clearMessageChoices, restoreDraftChoices] = useConversationChoices(creative ? key : null, savedComposer?.choices)
  const [inputError, setInputError] = React.useState('')
  const [pendingWorkflow, setPendingWorkflow] = React.useState(savedComposer?.pendingWorkflow || null)
  React.useLayoutEffect(() => {
    if (!creative) return
    const savedChoices = {models:choices.models, skill:choices.pendingSkill || choices.skill}
    if (text || references.length || pendingWorkflow || savedChoices.skill) {
      writeComposerDraft(key,{text,documentLength,references,choices:savedChoices,pendingWorkflow})
    } else writeComposerDraft(key)
  }, [creative, key, text, documentLength, references, choices, pendingWorkflow])
  const input = React.useRef(null)
  const [clearing, setClearing] = React.useState(false)
  const submitting = React.useRef(false)
  const [accepting, setAccepting] = React.useState(false)
  const [addingFiles,setAddingFiles]=React.useState(false)
  const canSend = !disabled && !clearing && !accepting && !(activity?.opening && !activity.active && !activity.studioRun) && (creative || (!thinking && !planning))
  const canvasContext = useDesk(state => creative && state.activeProjectCanvas?.itemId === itemId ? state.activeProjectCanvas : null)
  const selectedCount = canvasContext?.selectedNodeIds?.length || 0
  const composer = React.useRef(null)
  composer.current = {key,text,references,canSend}

  function insertTemplate(event) {
    const template = h3AgentTemplates.find(row => row.id === event.currentTarget.value)
    event.currentTarget.value = ''
    const field = input.current
    if (!template || !field) return
    const prefix = text && text + '\n\n'
    const next = prefix + template.prompt
    if (expandMentions(next,references).text.length > MAX_PROJECT_MESSAGE) {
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
    if(canvasBound) {
      const issue=documentReferenceError(next)
      if(issue)throw new Error(t(issue))
      if(quote?.material && !next.some(row=>row.id === quote.material.id))setDesk({chatQuote:null})
      const saved=readComposerDraft(key) || {text,choices,documentLength}
      const strip=value=>value.replace(mentionPattern(),(token,id)=>next.some(row=>row.id === id) ? token : '')
      writeComposerDraft(key,{...saved,text:strip(saved.text),references:next})
      setText(strip)
    }
    setReferences(next)
    if (getDesk().creativeDrafts[key]) setDesk(s => ({
      creativeDrafts: { ...s.creativeDrafts, [key]: { ...s.creativeDrafts[key], references: next } },
    }))
  }

  async function useSearchSource(messageId,source) {
    if (!composer.current?.canSend) throw new Error(t('当前输入框暂不可用。'))
    const original = source.sourceProject || {id:source.sourceItemId,materialId:source.id,revision:source.revision}
    if (composer.current.references.some(row=>row.id === source.id || row.librarySourceId === source.id ||
        row.sourceProject && row.sourceProject.id === original.id &&
        row.sourceProject.materialId === original.materialId && row.sourceProject.revision === original.revision)) {
      input.current?.focus()
      return
    }
    const pendingReferences = [...composer.current.references,source]
    const limit = documentReferenceError(pendingReferences) || (!canvasBound && referenceLimitError(pendingReferences,{requireDuration:false,requireVisual:false,limits:REFERENCE_SELECTION_LIMITS}))
    if (limit) throw new Error(t(limit))
    const {material:row} = await request('project/source-search/reference',{itemId,threadId,messageId,sourceId:source.id})
    useProjectReference(row)
  }

  function useProjectReference(row) {
    const current = composer.current
    const field = input.current
    if (!current || current.key !== key || !field || !current.canSend) throw new Error(t('请在原对话引用素材。'))
    const next = [...current.references.filter(material=>material.id !== row.id),row]
    const issue = documentReferenceError(next) || (!canvasBound && referenceLimitError(next,{requireDuration:false,requireVisual:false,limits:REFERENCE_SELECTION_LIMITS}))
    if (issue) throw new Error(t(issue))
    if(canvasBound) {
      discardRecoveredDraft();setInputError('')
      composer.current={...current,references:next}
      changeReferences(next);field.focus();return
    }
    const token = mentionToken(row.id)
    if (!current.text.includes(token)) {
      const prefix = current.text.trimEnd()
      const value = [prefix,token].filter(Boolean).join(' ') + ' '
      discardRecoveredDraft()
      setInputError('')
      composer.current = {...current,references:next,text:value}
      changeReferences(next)
      setText(value)
      field.moveAfterRender(value.length)
    }
    field.focus()
  }

  function openReferences(at = null, currentText = text) {
    if(addingFiles)return
    const field = input.current
    const [start,end] = field.selection()
    const binding=canvasContext?.getBinding ? canvasContext.getBinding() : canvasContext
    const canvasScope=binding?.canvasId ? {canvasId:binding.canvasId,
      ...(binding.connectionId && {connectionId:binding.connectionId})} : undefined
    onReference({ anchor:field.form, focus:field, selection:references, canvasScope, currentCanvas:canvasBound && Boolean(canvasScope),
      initialTab:canvasBound && at !== null && canvasScope ? 'canvas' : 'materials', onSelectionChange:next => {
      if(canvasBound) {
        discardRecoveredDraft();setInputError('');changeReferences(next)
        if(at !== null){setText(currentText.slice(0,at)+currentText.slice(at+1));field.moveAfterRender(at)}
        return
      }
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
    if (!canvasBound && quote?.material && !value.includes(mentionToken(quote.material.id))) setDesk({ chatQuote:null })
    discardRecoveredDraft()
    setInputError('')
    setText(value)
    const ids = [...value.matchAll(mentionPattern())].map(match => match[1])
    if(!canvasBound)setReferences(previous => {
      if (previous.length === ids.length && previous.every((row,index) => ids[index] === row.id)) return previous
      return ids.map(id => knownReferences.current.get(id) || previous.find(row => row.id === id)).filter(Boolean)
    })
  }

  React.useEffect(() => {
    if (!draft) return
    setReferences(draft.references || [])
    setDocumentLength(undefined)
    setText(canvasBound ? draft.text : [...(draft.references || []).filter(row => !draft.text.includes(mentionToken(row.id))).map(row => mentionToken(row.id)),draft.text].join(' '))
    restoreDraftChoices(draft.choices)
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
      if(!canvasBound)setText(text.slice(0,from) + token + text.slice(to))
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
  const send = async () => {
    if(input.current?.isComposing)return
    const expanded = expandMentions(isPromptDocument(text) ? text : text.trim(), references)
    const message=expanded.text || (canvasBound && references.length ? t('根据所附素材开始创作。') : '')
    const offsets=expanded.offsets
    if (creative && message.length > MAX_PROJECT_MESSAGE) { setInputError(t(MESSAGE_LIMIT_ERROR)); return }
    if (!message || addingFiles || choices.pendingSkill || !canSend || submitting.current || (!creative && getDesk().thinking)) return
    const workflow = pendingWorkflow?.text === message ? pendingWorkflow.name : undefined
    const activeChoices = creative ? choices : workbenchModel ? { models: { text: workbenchModel } } : null
    const options = { creative, workflow, references, mentionOffsets: offsets,
      ...(activeChoices && { turn: turnPayload(activeChoices), tags: turnTags(activeChoices) }) }
    if (creative) {
      submitting.current = true
      setAccepting(true)
      const onDispatch = ()=>{
        // The host may accept the request before a reloaded page can observe the response.
        try { sessionStorage.removeItem(composerStorageKey(key)) } catch {}
      }
      try {
        await flushElementEditor(itemId)
        if (!await sendChat(message, { ...options, projectId: itemId, threadId, delivery: true, onDispatch,
          // 确定被拒绝的发送没有进入队列，草稿需要在刷新后仍然保留。
          onRejected: () => writeComposerDraft(key,{text,documentLength,references,choices:{models:choices.models,skill:choices.pendingSkill || choices.skill},pendingWorkflow}) })) return
        writeComposerDraft(key)
        setReferences([])
        setDocumentLength(undefined)
        setText('')
        clearMessageChoices()
        setPendingWorkflow(null)
        discardRecoveredDraft()
        knownReferences.current.clear()
      } finally {
        submitting.current = false
        setAccepting(false)
      }
    } else {
      setText('')
      if (!await sendChat(message, options)) setText(message)
    }
  }
  const historyDisabled=!canSend || !activity || busy || Boolean(activity.waiting?.length)
  const mounted=React.useRef(false)
  React.useLayoutEffect(()=>{mounted.current=true;return ()=>{mounted.current=false}},[])
  async function historyAction(action) {
    if(historyDisabled || submitting.current)return false
    submitting.current=true
    setAccepting(true)
    const current=()=>{
      const activity=getDesk().projectChats[key]
      return mounted.current && !activity?.active && !activity?.studioRun && !activity?.waiting?.length
    }
    try {return current() && await action(current)} finally {submitting.current=false;setAccepting(false)}
  }
  const pendingVideo = activity?.resumeVideo
  const canvasId = useDesk(s => itemId && s.activeProjectCanvas?.itemId === itemId ? s.activeProjectCanvas.canvasId : undefined)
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
  function recoverGeneration(approval,title) {
    const {canvasPath,nodeId}=approval.binding.nativeInput || approval.binding
    return sendChat(t('请处理「{title}」的生成阻塞。先核对并复用原结果，仍缺失时为原节点准备重试确认。',{title}),{
      creative:true,delivery:true,projectId:itemId,threadId,references:[],turn:turnPayload({models:choices.models}),
      source:{canvasId:canvasPath,selectedNodeIds:[nodeId],recoveryApprovalId:approval.id}
    })
  }
  const clearProjectChat = async () => {
    if (!canSend || busy || planning || !window.confirm(t('清空当前对话的聊天内容？简报、素材、分镜和创作任务都会保留。'))) return
    setClearing(true)
    try { await clearChat(itemId, threadId) } finally { setClearing(false) }
  }
  const [cancellingTurn, setCancellingTurn] = React.useState(false)
  const [approvalPanelOpen,setApprovalPanelOpen]=React.useState(false)
  const actionableApprovals=studioActivity?.actionableApprovals || []
  const panelIds=new Set(approvalPanelOpen ? actionableApprovals.map(row=>row.id) : [])
  const cancelLock=React.useRef(false)
  const isStopping = Boolean(cancellingTurn || activity?.cancelling || activity?.steering)
  async function cancelActiveTurn() {
    if (!itemId || !activeId || isStopping || cancelLock.current) return
    cancelLock.current=true
    setCancellingTurn(true)
    try {
      await updateQueuedChat(itemId, { turnId: activeId, threadId, action: 'cancel' })
      toast(t('已请求停止当前任务'))
    } catch (error) {
      toast(error.message, { error: true })
    } finally { cancelLock.current=false;setCancellingTurn(false) }
  }
  const activeSteps = activity?.active?.steps || []
  const latestStepLabel = activity?.cancelling
    ? t('正在停止当前任务…')
    : activeSteps.findLast(step=>step.status === 'running')?.label
      || (activeSteps.at(-1)?.type !== 'thinking' ? activeSteps.at(-1)?.label : '')
      || (typeof progress === 'string' ? progress : '')
      || (typeof planning === 'string' ? planning : '')
      || (currentStudioRun && t(({queued:'等待执行',running:'正在执行本轮创作…',checking:'检查中',repairing:'正在修复',awaiting_approval:'等待确认',awaiting_generation:'等待原生成任务'})[currentStudioRun.status] || '正在执行本轮创作…'))
      || t('正在执行本轮创作…')
  async function importComposerMaterials(materials) {
    const data=await request('ops',{label:t('添加创作素材'),ops:[{op:'update_item',id:itemId,materials,originalMaterialKeys:[],keptMaterialKeys:[]}]})
    if(data.errors?.length)throw new Error(data.errors[0])
    setDesk({state:data.state,canUndo:true})
    const catalog=await request('project/materials?id='+encodeURIComponent(itemId))
    return materials.map(material=>{
      const row=catalog.materials.find(row=>row.src === material.src)
      if(!row)throw new Error(t('素材未能加入当前项目，请重试。'))
      return row
    })
  }
  const composerEditor=<>
        {canvasBound && (canvasContext?.editor || !canvasContext?.canvasId) && <div className="md-canvas-context">
          <Icon name={canvasContext?.editor ? 'film' : 'target'} size={13}/>
          <span>{t(canvasContext?.editor ? '当前时间线' : '画布正在连接…')}</span>
        </div>}
        {quote && !quote.material ? (
          <div className="md-composer-ctx">
            <Icon name="target" size={12} />
            <span>{quote.text ? t('{label}：{text}', { label: quote.label, text: quote.text }) : quote.label}</span>
            <button type="button" aria-label={t('取消引用')} onClick={() => setDesk({ chatQuote: null })}><Icon name="close" size={11} /></button>
          </div>
        ) : null}
        {creative ? <TurnChips choices={choices} onChange={setChoices} disabled={!canSend} /> : null}
        {inputError && <span className="md-msg-error" role="alert">{inputError}</span>}
        {creative ? <InputEditor ref={input} value={text} rows={references} placeholder={placeholder} disabled={!canSend}
          documentLength={documentLength} onFold={setDocumentLength}
          onEdit={edit} onSend={() => send()} onMention={(at,value) => { if (canSend && onReference) openReferences(at,value) }} /> : <textarea
          ref={input}
          rows={1}
          aria-label={t('给助手发消息')}
          value={text}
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
  </>
  const composerControls=<>
        {studioActivity?.permission}
        {onReference && !canvasBound ? <button type="button" className="md-reference-button" disabled={!canSend} aria-haspopup="dialog" aria-expanded={referenceOpen} aria-label={t('引用已有素材')} title={t('引用已有素材')} onClick={() => openReferences()}>{canvasBound ? <Icon name="plus" size={18}/> : '@'}</button> : null}
        {creative ? <TurnChoices choices={choices} onChange={setChoices} disabled={!canSend} inputRef={input} compactModel={canvasBound} defaultModel={defaultModel} /> : null}
        {creative && !canvasBound ? <label className="md-template-select">
          {t('模板')}<Icon name="chevD" size={12} />
          <select defaultValue="" title={t('插入提示词模板')} aria-label={t('插入提示词模板')} disabled={!canSend} onChange={insertTemplate}>
            <option value="" disabled>{t('模板')}</option>
            <optgroup label={t('H3 视频提示词')}>
              {h3AgentTemplates.map(row => <option key={row.id} value={row.id}>{t(row.label)}</option>)}
            </optgroup>
          </select>
        </label> : null}
        {creative && selectedCount > 0 && <button type="button" className="md-btn is-small" disabled={!canSend || text.includes('@画布选区')}
          aria-label={t('引用画布选区')}
          onClick={() => { setText(value => (value ? value + ' ' : '') + '@画布选区'); input.current?.focus() }}>
          @画布选区 · {selectedCount}
        </button>}
        {creative && busy && <button type="button" className="md-send" aria-label={t(isStopping ? '停止中…' : '停止')} title={t(isStopping ? '停止中…' : '停止')} disabled={isStopping || !activeId} onClick={cancelActiveTurn}><Icon name="stop" size={14} fill /></button>}
        {Boolean(!creative || !busy || text.trim() || references.length) && <button type="submit" className="md-send" aria-label={t('发送')} disabled={(!text.trim() && !(canvasBound && references.length)) || addingFiles || !!choices.pendingSkill || !canSend}><Icon name="send" size={15} /></button>}
  </>
  return (
    <div className={`md-chat${canvasBound ? ' md-agent-ui' : ''}`}>
      {canvasBound && <AgentAppearance/>}
      <header className="md-dock-head" data-window-drag="">{head}
        {creative && !canvasBound && (choices.models?.text?.label || defaultModel) ? <span className="md-engine">{choices.models?.text?.label || defaultModel}</span> : null}
        {creative && hasChat ? <IconButton icon="trash" label={t('清空项目对话')} disabled={!canSend || busy || !!planning} onClick={clearProjectChat} /> : null}
      </header>
      {!canvasBound && creative && (activity?.active || activity?.studioRun) ? (
        <div className="md-active-turn-bar" role="status">
          <div className="md-active-turn-head">
            <span className="md-pulse-dot" aria-hidden="true" />
            <span className="md-active-turn-label">{latestStepLabel}</span>
          </div>
          {activeSteps.length > 1 && (
            <details className="md-agent-trace">
              <summary>{t('执行步骤（{n}）', { n: activeSteps.length })}</summary>
              <ol>{activeSteps.map((step, idx) => <li key={idx}>{step.label || step.tool || step.type}</li>)}</ol>
            </details>
          )}
        </div>
      ) : null}
      <ChatMessages threadId={threadId} itemId={itemId} active={activity?.active || activity?.opening} generations={activity?.generations} thinking={!project && (busy ? progress : planning)} creative={creative} historyAction={historyAction} historyDisabled={historyDisabled} fallbackTurn={fallbackTurn}
        studioActivity={studioActivity && {...studioActivity,approvals:studioActivity.approvals.filter(row=>!panelIds.has(row.id)),
          renderApprovals:rows=>studioActivity.renderApprovals(rows,recoverGeneration)}} transcriptHandoff={activity?.transcriptHandoff}
        canvasBound={canvasBound} pendingStatus={canvasBound && creative && busy ? {runId:activeId,startedAt:activity?.active?.startedAt || currentStudioRun?.createdAt,label:latestStepLabel,status:currentStudioRun?.status,steps:activeSteps,stopping:isStopping} : null}
        onOpenDeliveries={onOpenDeliveries} beforeTaskNavigate={beforeTaskNavigate}
        feedback={project && <ProjectFeedback project={project} live={live} activity={busy && !activity?.active?.exportProgress ? progress : planning} pendingVideo={pendingVideo} onReceipt={onReceipt} compact={canvasBound}/>} feedbackKey={feedbackKey + ':' + busy + ':' + (planning || '') + ':' + (pendingVideo?.shots || []).join(',')}
        resume={!busy && pendingVideo && (!canvasId || canvasId === pendingVideo.canvasId) && { shots:pendingVideo.shots, run:resumeVideo, busy:!canSend }}
        top={top} onReceipt={onReceipt} onUseSource={creative && itemId ? useSearchSource : undefined}
        onUseOutput={creative && itemId ? useProjectReference : undefined} />
      {actionableApprovals.length > 0 && <div className="md-chat-pending-bar">
        <button type="button" className="md-btn is-small" aria-expanded={approvalPanelOpen}
          onClick={()=>setApprovalPanelOpen(!approvalPanelOpen)}>{t('待处理操作（{n}）',{n:actionableApprovals.length})}</button>
      </div>}
      {approvalPanelOpen && actionableApprovals.length > 0 && <div className="md-chat-pending-approvals">
        {studioActivity.renderApprovals(actionableApprovals,recoverGeneration)}
      </div>}
      {creative && <QueuedMessages threadId={threadId} key={key} itemId={itemId} activity={activity} />}
      <form className={`md-composer${creative ? ' has-actions' : ''}${canvasBound ? ' has-attachments' : ''}`} data-busy={busy} onSubmit={(event) => { event.preventDefault(); send() }}>
        {canvasBound ? <MaterialInput importDestination={{kind:'material',projectId:itemId}} scopeKey={key} materials={references} onChange={changeReferences} busy={addingFiles} setBusy={setAddingFiles} disabled={!canSend}
          onReference={onReference && (()=>openReferences())} onPasteText={value=>input.current?.insertText(value)} onImport={importComposerMaterials}
          editor={composerEditor}>{composerControls}</MaterialInput> : <>{composerEditor}{composerControls}</>}
      </form>
    </div>
  )
}
