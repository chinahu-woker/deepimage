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
import { chatKey, inConversation, matchesTaskDestination } from '../src/project-chat.js'
import { getShotVideoTask } from '../src/video-versions.js'
import { documentReferenceError, referenceLimitError } from '../../src/reference-limits.js'
import { MaterialThumbnail, MentionEditor, UserMessageBody } from './mention-editor.jsx'
import { mentionToken, mentionPattern, expandMentions } from '../src/material-mention.js'
// 侧边对话：一句话改一切。解析和执行都在 Host，这里只负责展示回执。
import React from 'react'
import { FreeCutDeliveryExport } from './freeCutDeliveryExport.jsx'
import { FreeCutSubtitle } from './freeCutSubtitle.jsx'
import { clearChat, getDesk, openItem, openProjectChat, request, sendChat, setDesk, toast, undo, useDesk, watchProjectChat } from './desk.js'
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

function Message({ message, canUndoThis, onReceipt, onEdit, editor, resume, generation, hideRun, historyFocus, onPlanHistory, onUseSource, onUseOutput, onOpenDeliveries, beforeTaskNavigate }) {
  const planFocus = React.useMemo(()=> historyFocus || (message.creativePlanHistory ? {version:message.creativePlanVersion} : undefined),
    [historyFocus,message.creativePlanHistory,message.creativePlanVersion])
  const [editingImages,setEditingImages] = React.useState(false)
  if (message.role === 'user') return <div className="md-msg is-user">
    {editor || <UserMessageBody message={message} />}
    {onEdit && !editor && <IconButton icon="pen" size={14} className="md-resend-trigger" label={t('编辑并重新发送')} onClick={onEdit} />}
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
  return (
    <div className="md-msg is-bot" data-project-message={message.id} tabIndex={-1}>
      {message.text && !message.sourceSearch && !task?.recovered && !repeatsFailure && <p>{message.text}</p>}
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
      {task && <p role={failed ? 'alert' : 'status'} className={failed ? 'md-msg-error' : 'md-msg-note'}>
        {t(labels[task.status] || '正在生成，完成后会回到原节点。')}{task.error ? ` · ${task.error}` : ''}
      </p>}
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
      {message.receipts?.map((receipt, index) => <Receipt key={index} receipt={receipt} onReceipt={onReceipt} />)}
      {!task?.recovered && message.errors?.map((error, index) => <p key={index} className="md-msg-error">{error === 'data/args/direction must be equal to one of the allowed values'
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

function ChatMessages({ itemId, threadId, thinking, active, top, onReceipt, creative, fallbackTurn, resume, feedback, feedbackKey, generations, onUseSource, onUseOutput, onOpenDeliveries, beforeTaskNavigate }) {
  const all = useDesk(s => s.state.chat)
  const pin = useDesk(s => s.projectChatPin)
  const scoped = React.useMemo(()=>all.filter(row=>inConversation(row,itemId,threadId)),[all,itemId,threadId])
  const archived = pin && inConversation(pin,itemId,threadId) &&
    scoped.findLast(row=>row.taskRecord && matchesTaskDestination(row,pin))
  const chat = React.useMemo(()=>scoped.filter(row=>!row.taskRecord || row === archived),[scoped,archived])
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
  React.useEffect(() => {
    if (inDestination || jumped.current === (chat.at(-1)?.id || '')) return
    if (scroller.current) scroller.current.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [chat, thinking, active?.id, feedbackKey, inDestination])
  const lastBot = [...chat].reverse().find(m => m.role === 'assistant')
  const runMessage = new Map()
  for (const message of chat) {
    if (message.creativeRunId && (!message.creativePlanFollowup || !runMessage.has(message.creativeRunId))) {
      runMessage.set(message.creativeRunId,message.id)
    }
  }
  return <div className="md-dock-scroll" ref={scroller} role="log">
    {top}
    {chat.map(message => <React.Fragment key={message.id}>
      {message.taskRecord && <div className="md-task-record-header">
        <span>{t('创作任务记录')}</span>
        <button type="button" className="md-btn is-small" onClick={()=>setDesk({projectChatPin:null,projectChatDestination:null,projectCanvasDestination:null})}>{t('收起任务')}</button>
      </div>}
      <Message message={message} canUndoThis={message === lastBot && message.undoable} onReceipt={onReceipt} onUseSource={onUseSource}
      onOpenDeliveries={onOpenDeliveries} onUseOutput={onUseOutput} beforeTaskNavigate={beforeTaskNavigate}
      hideRun={Boolean(message.creativeRunId && runMessage.get(message.creativeRunId) !== message.id)}
      historyFocus={historyFocus && historyFocus.runId === message.creativeRunId ? historyFocus : undefined} onPlanHistory={setHistoryFocus}
      generation={generations?.[message.id]}
      onEdit={creative && message.role === 'user' && !message.briefReplyTo && !editing ? () => setEditing(message.id) : undefined}
      editor={editing === message.id && <ResendMessage message={message} fallbackTurn={fallbackTurn} onClose={() => setEditing(null)} />}
      resume={message === chat.at(-1) && !message.taskRecord && resume} />
    </React.Fragment>)}
    {active && !chat.some(row => row.turnId === active.id) && <Message message={{ role: 'user', text: active.text }} />}
    {active?.exportProgress && <div className="md-msg is-bot">
      <p role="status">{active.exportProgress.status === 'packaging' ? t('正在打包可编辑剪辑工程…')
        : active.exportProgress.status === 'saving' ? t('正在保存成片到原画布…')
        : t('正在导出成片 · {percent}%', {percent:Math.max(0,Math.min(100,Math.round(active.exportProgress.progress || 0)))})}</p>
    </div>}
    {active?.steps?.length ? <div className="md-msg is-bot">
      <p role="status">{active.steps.at(-1).label}</p>
      {active.steps.length > 1 && <details><summary>{t('查看执行步骤（{n}）', { n: active.steps.length })}</summary>
        <ol>{active.steps.map((step, i) => <li key={i}>{step.label}</li>)}</ol>
      </details>}
    </div> : null}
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

export function ChatPanel({ itemId, threadId, head, defaultModel, workbenchModel, top = null, suggestions, placeholder, disabled = false, creative = false, planning, workflowSuggestion, onReference, referenceOpen, onReceipt, onOpenDeliveries, beforeTaskNavigate }) {
  const key = chatKey(itemId, threadId)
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
  const activeId = activity?.active?.id || legacyTurn
  const busy = Boolean(activeId || thinkingHere)
  const progress = activity?.steering ? t('正在切换到新的引导……') : planning || true
  const quote = useDesk(s => s.chatQuote)
  const draft = useDesk(s => creative ? s.creativeDrafts[key] : undefined)
  const [savedComposer] = React.useState(() => creative && readComposerDraft(key))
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
      writeComposerDraft(key,{text,references,choices,pendingWorkflow})
    } else writeComposerDraft(key)
  }, [creative, key, text, references, choices, pendingWorkflow])
  const input = React.useRef(null)
  const [clearing, setClearing] = React.useState(false)
  const submitting = React.useRef(false)
  const [accepting, setAccepting] = React.useState(false)
  const canSend = !disabled && !clearing && !accepting && (creative || (!thinking && !planning))
  const composer = React.useRef(null)
  composer.current = {key,text,references,canSend}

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
    const limit = documentReferenceError(pendingReferences) || referenceLimitError(pendingReferences,{requireDuration:false,requireVisual:false})
    if (limit) throw new Error(t(limit))
    const {material:row} = await request('project/source-search/reference',{itemId,threadId,messageId,sourceId:source.id})
    useProjectReference(row)
  }

  function useProjectReference(row) {
    const current = composer.current
    const field = input.current
    if (!current || current.key !== key || !field || !current.canSend) throw new Error(t('请在原对话引用素材。'))
    const next = [...current.references.filter(material=>material.id !== row.id),row]
    const issue = documentReferenceError(next) || referenceLimitError(next,{requireDuration:false,requireVisual:false})
    if (issue) throw new Error(t(issue))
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
      const fromComposer = value === undefined
      const onDispatch = fromComposer ? ()=>{
        // The host may accept the request before a reloaded page can observe the response.
        try { sessionStorage.removeItem(composerStorageKey(key)) } catch {}
      } : undefined
      try {
        if (!await sendChat(message, { ...options, projectId: itemId, threadId, delivery: true, onDispatch })) return
        if (fromComposer) {
          writeComposerDraft(key)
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
  const clearProjectChat = async () => {
    if (!canSend || busy || planning || !window.confirm(t('清空当前对话的聊天内容？简报、素材、分镜和创作任务都会保留。'))) return
    setClearing(true)
    try { await clearChat(itemId, threadId) } finally { setClearing(false) }
  }
  const [cancellingTurn, setCancellingTurn] = React.useState(false)
  async function cancelActiveTurn() {
    if (!itemId || !activity?.active?.id || cancellingTurn) return
    setCancellingTurn(true)
    try {
      await request('chat/queue', { focusId: itemId, turnId: activity.active.id, threadId, action: 'cancel' })
      toast(t('已请求停止当前任务'))
    } catch (error) {
      toast(error.message, { error: true })
    } finally { setCancellingTurn(false) }
  }
  const activeSteps = activity?.active?.steps || []
  const latestStepLabel = activeSteps.at(-1)?.label || progress || planning || t('正在处理当前请求…')
  return (
    <div className="md-chat">
      <header className="md-dock-head" data-window-drag="">{head}
        {creative && (choices.models?.text?.label || defaultModel) ? <span className="md-engine">{choices.models?.text?.label || defaultModel}</span> : null}
        {creative && hasChat ? <IconButton icon="trash" label={t('清空项目对话')} disabled={!canSend || busy || !!planning} onClick={clearProjectChat} /> : null}
      </header>
      {creative && activity?.active ? (
        <div className="md-active-turn-bar" role="status">
          <div className="md-active-turn-head">
            <span className="md-pulse-dot" aria-hidden="true" />
            <span className="md-active-turn-label">{latestStepLabel}</span>
            <button type="button" className="md-btn is-small md-stop-btn" disabled={cancellingTurn} onClick={cancelActiveTurn}>
              {t(cancellingTurn ? '停止中…' : '停止')}
            </button>
          </div>
          {activeSteps.length > 1 && (
            <details className="md-agent-trace">
              <summary>{t('执行步骤（{n}）', { n: activeSteps.length })}</summary>
              <ol>{activeSteps.map((step, idx) => <li key={idx}>{step.label || step.tool || step.type}</li>)}</ol>
            </details>
          )}
        </div>
      ) : null}
      <ChatMessages threadId={threadId} itemId={itemId} active={activity?.active} generations={activity?.generations} thinking={!project && (busy ? progress : planning)} creative={creative} fallbackTurn={fallbackTurn}
        onOpenDeliveries={onOpenDeliveries} beforeTaskNavigate={beforeTaskNavigate}
        feedback={project && <ProjectFeedback project={project} live={live} activity={busy && !activity?.active?.exportProgress ? progress : planning} pendingVideo={pendingVideo} onReceipt={onReceipt} />} feedbackKey={feedbackKey + ':' + busy + ':' + (planning || '') + ':' + (pendingVideo?.shots || []).join(',')}
        resume={!busy && pendingVideo && (!canvasId || canvasId === pendingVideo.canvasId) && { shots:pendingVideo.shots, run:resumeVideo, busy:!canSend }}
        top={top} onReceipt={onReceipt} onUseSource={creative && itemId ? useSearchSource : undefined}
        onUseOutput={creative && itemId ? useProjectReference : undefined} />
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
