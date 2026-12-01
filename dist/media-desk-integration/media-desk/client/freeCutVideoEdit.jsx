import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'

const stageLabels = {
  preparing:'正在准备原视频选段',
  submitting:'正在提交画面修改',
  processing:'正在生成修改后的画面',
  waiting:'原任务待复查',
  unknown:'提交结果待核对',
  completed:'修改视频已生成',
  failed:'画面修改失败',
  discarded:'已取消画面修改',
  trackingStopped:'已结束本地追踪',
}
const continuationStates = {
  preparing:'正在截取参考帧',submitting:'正在提交续拍',processing:'正在生成续拍画面',
  completed:'新片段已生成',failed:'续拍失败',discarded:'已取消续拍',
}
const seconds = value=>Number(value.toFixed(2))

export function FreeCutVideoEdit({message}) {
  const {id,itemId,threadId,freeCutVideoEdit:edit,timelineDraft} = message
  const key = chatKey(itemId,threadId)
  const live = useDesk(state=>state.projectChats[key]?.freeCutVideoEdits?.[id])
  const canvas = useDesk(state=>state.activeProjectCanvas)
  const current = live || edit
  const extension = edit.target.extension
  const before = extension?.edge === 'before'
  const title = extension ? before ? '片头补拍' : '片尾续拍' : '画面修改'
  const stateLabel = extension && continuationStates[current.status] || stageLabels[current.status]
  const [doing,setDoing] = React.useState('')
  const [error,setError] = React.useState('')
  const [confirmStop,setConfirmStop] = React.useState(false)
  const busy = React.useRef(false)
  const sameEditor = canvas?.itemId === itemId && canvas.canvasId === edit.canvasId &&
    canvas.editor?.editorId === edit.groupId && Boolean(canvas.connectionId && canvas.editor.revision)
  const draftInEditor = timelineDraft?.status === 'pending' &&
    timelineDraft.sessionId === canvas?.editor?.sessionId && timelineDraft.revision === canvas?.editor?.revision
  const quote = extension ? t('时间线接点 {join} 秒 · 输出 {length} 秒 · {resolution}',{
    join:seconds(extension.join),length:edit.route.duration,resolution:edit.route.resolution,
  }) : Number.isFinite(edit.target.start) && t('原视频 {start}–{end} 秒 · 输出 {length} 秒 · {resolution}',{
    start:seconds(edit.target.start),end:seconds(edit.target.start + edit.target.seconds),length:edit.route.duration,resolution:edit.route.resolution,
  })

  async function act(action) {
    if (busy.current) return
    busy.current = true
    setDoing(action)
    setError('')
    try {
      const {status,draft} = await request('chat/timeline/video-edit',{itemId,threadId,messageId:id,action,
        ...(action === 'stopTracking' && {confirmed:confirmStop}),
        ...(action === 'confirm' && edit.route.quote === '暂无费用估算' && {acceptUnpriced:true}),
        ...(sameEditor && {editor:canvas.editor,connectionId:canvas.connectionId})})
      setDesk(state=>{
        const activity = state.projectChats[key] || {}
        return {
          projectChats:{...state.projectChats,[key]:{...activity,freeCutVideoEdits:{...activity.freeCutVideoEdits,[id]:status}}},
          ...(draft && {state:{...state.state,chat:state.state.chat.map(row=>row.id === id ? {...row,timelineDraft:draft} : row)}}),
        }
      })
    } catch (error) { setError(error.message) }
    finally { busy.current = false; setDoing('') }
  }

  return <section className="md-creative-run md-creative-shot-review" aria-label={t(title)} aria-busy={Boolean(doing)}>
    <div className="md-creative-run-head"><strong>{t(title)} · {edit.target.name}</strong>
      {stateLabel && <span role="status">{t(stateLabel)}</span>}
    </div>
    <p className="md-muted" title={edit.route.quoteDetails}>{edit.route.model} · {quote} · {t(edit.route.quote)}</p>
    {current.status === 'pending' && <>
      <p>{extension ? t(before ? '确认后会上传原片段首帧作为参考，生成接在前面的新画面。'
        : '确认后会上传原片段尾帧作为参考，生成接在后面的新画面。')
        : t('确认后会把当前选段的画面上传到中转站，并按该线路计费。原声留在剪辑稿中。')}</p>
      {extension && <p className="md-muted">{t('源文件 {at} 秒取帧',{at:seconds(extension.frameTime)})}
        {' · ' + t(edit.route.anchor === 'first_frame' ? '作为生成片段首帧' : '用作画面参考')}
        {extension.moves > 0 && ' · ' + t('插入时顺移 {n} 个片段',{n:extension.moves})}</p>}
      <div className="md-creative-run-actions">
        {sameEditor && <button type="button" className="md-btn is-primary is-small" disabled={Boolean(doing)} onClick={()=>act('confirm')}>
          {t(doing === 'confirm' ? '正在提交…' : edit.route.quote === '暂无费用估算' ? '费用未能估算，确认生成' : '确认生成')}
        </button>}
        <button type="button" className="md-btn is-small" disabled={Boolean(doing)} onClick={()=>act('discard')}>{t(extension ? '取消续拍' : '取消画面修改')}</button>
      </div>
    </>}
    {current.status === 'completed' && current.src && <>
      <video src={current.src} controls playsInline preload="metadata" aria-label={t(extension ? '续拍视频' : '修改后的视频')} />
      {sameEditor && !draftInEditor && timelineDraft?.status !== 'applied' && !timelineDraft?.attempted &&
        <div className="md-creative-run-actions"><button type="button" className="md-btn is-primary is-small" disabled={Boolean(doing)}
          onClick={()=>act('stage')}>{t(doing === 'stage' ? '正在准备对照预览…' : extension ? '预览插入时间线' : '预览放回原镜头')}</button></div>}
    </>}
    {!sameEditor && ['pending','completed'].includes(current.status) && timelineDraft?.status !== 'applied' &&
      <p className="md-muted">{t(extension ? '打开原 FreeCut 剪辑稿后，可以确认生成或预览插入时间线。'
        : '打开原 FreeCut 剪辑稿后，可以确认生成或预览放回原镜头。')}</p>}
    {current.status === 'waiting' && <div className="md-creative-run-actions">
      <button type="button" className="md-btn is-small" disabled={Boolean(doing)} onClick={()=>act('recheck')}>{t('复查原任务')}</button>
    </div>}
    {current.status === 'unknown' && <>
      {confirmStop && <p>{t('请先在中转站核对有没有原任务。结束本地追踪不会撤销中转站可能已接收的请求。')}</p>}
      <div className="md-creative-run-actions">
        {confirmStop && <button type="button" className="md-btn is-small" disabled={Boolean(doing)} onClick={()=>act('stopTracking')}>
          {t('已核对，结束追踪')}
        </button>}
        <button type="button" className="md-btn is-small" disabled={Boolean(doing)} onClick={()=>setConfirmStop(value=>!value)}>
          {t(confirmStop ? '继续保留任务' : '处理未确认任务')}
        </button>
      </div>
    </>}
    {(error || current.reason) && <p role="alert" className="md-msg-error">{error || current.reason}</p>}
  </section>
}
