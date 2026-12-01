import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { holdProjectEditor, request, setDesk, useDesk } from './desk.js'
import { t } from './i18n.js'
import {FreeCutSubtitle} from './freeCutSubtitle.jsx'

const stages = {
  review:'待确认',
  queued:'等待导出',
  submitting:'正在导出',
  rendering:'正在导出',
  saving:'正在保存成片到原画布…',
  completed:'已完成',
  failed:'导出失败',
}

export function FreeCutDeliveryExport({message}) {
  const {id,itemId,threadId,freeCutExportJob} = message
  const draft = freeCutExportJob || message.timelineDraft
  const key = chatKey(itemId,threadId)
  const batch = useDesk(state=>state.projectChats[key]?.deliveryExports?.[id])
  const canvas = useDesk(state=>state.activeProjectCanvas)
  const [shortEdge,setShortEdge] = React.useState(null)
  const [subtitleMode,setSubtitleMode] = React.useState(null)
  const [retrySizes,setRetrySizes] = React.useState({})
  const [action,setAction] = React.useState('')
  const [error,setError] = React.useState('')
  const busy = React.useRef(false)
  const sameEditor = canvas?.itemId === itemId && canvas.canvasId === draft.canvasId &&
    canvas.connectionId && canvas.editor?.editorId === draft.groupId && canvas.editor.sessionId
  const canOperate = Boolean(sameEditor && !action)
  const size = shortEdge ?? (batch?.options.shortEdge ? String(batch.options.shortEdge) : '')
  const sidecar = subtitleMode ?? batch?.options.subtitleMode === 'sidecar'
  const optionsChanged = batch?.canPrepare &&
    (size !== String(batch.options.shortEdge || '') || sidecar !== (batch.options.subtitleMode === 'sidecar'))

  async function act(kind,sequenceId) {
    if (!sameEditor || busy.current) return
    busy.current = true
    setAction(kind)
    setError('')
    const edit = ['confirm','resume'].includes(kind) ? holdProjectEditor(itemId,threadId,canvas.editor.sessionId) : undefined
    try {
      const {batch:next} = await request('chat/timeline/delivery-export',{
        itemId,threadId,messageId:id,action:kind,version:batch?.version,sequenceId,
        connectionId:canvas.connectionId,sessionId:canvas.editor.sessionId,
        ...(kind === 'prepare' && {options:{...batch?.options,shortEdge:size ? Number(size) : undefined,subtitleMode:sidecar ? 'sidecar' : undefined}}),
        ...(kind === 'retry' && retrySizes[sequenceId] && {options:{shortEdge:Number(retrySizes[sequenceId])}}),
      })
      setDesk(state=>{
        const activity = state.projectChats[key] || {}
        const current = activity.deliveryExports?.[id]
        if (current && (current.version > next.version ||
            current.version === next.version && current.progressVersion >= next.progressVersion)) return {}
        return {projectChats:{...state.projectChats,[key]:{...activity,deliveryExports:{...activity.deliveryExports,[id]:next}}}}
      })
      edit?.follow({messageId:id})
    } catch (failure) {
      if (!failure.status || failure.status >= 500) edit?.follow({messageId:id,uncertain:true,priorVersion:batch?.version})
      else edit?.release()
      setError(failure.message)
    }
    finally { busy.current = false; setAction('') }
  }

  return <div className="md-creative-run-fields" role={freeCutExportJob ? 'region' : undefined}
    aria-label={t(freeCutExportJob ? '成片导出任务' : '批量导出交付版本')} aria-busy={Boolean(action)}>
    {!freeCutExportJob && (!batch || batch.canPrepare) && <>
      <label className="md-creative-run-model">{t('MP4 导出分辨率')}
        <select aria-label={t('MP4 导出分辨率')} value={size} onChange={event=>setShortEdge(event.target.value)} disabled={!canOperate}>
          <option value="">{t('沿用各序列分辨率')}</option>
          {[360,480,540,720,1080,1440,2160].map(edge=><option key={edge} value={edge}>{edge === 2160 ? '4K' : edge + 'p'}</option>)}
        </select>
      </label>
      <label><input type="checkbox" checked={sidecar} disabled={!canOperate}
        onChange={event=>setSubtitleMode(event.target.checked)} /> {t('字幕单独导出为 SRT')}</label>
      <div className="md-creative-run-actions"><button type="button" className="md-btn is-small"
        disabled={!canOperate || Boolean(batch && !optionsChanged)}
        onClick={()=>act('prepare')}>{t(action === 'prepare' ? '正在读取导出规格…' : batch ? '更新导出预览' : '准备批量导出')}</button></div>
    </>}
    {batch && <>
      {freeCutExportJob && batch.options.range === 'marked' && <p className="md-muted">{t('入出点范围')}</p>}
      {batch.options.subtitleMode === 'sidecar' && <p className="md-muted">{t('MP4 + 独立 SRT 字幕')}</p>}
      <ul className="md-creative-run-shots">
        {batch.jobs.map(job=>{
          const file = job.file?.src
          const href = /^media-desk\/files\/canvas-[\w-]+\.mp4$/.test(file || '') ? '/' + file : ''
          return <li key={job.id}>
            <div className="md-creative-run-head"><strong>{job.name}</strong>
              <span role="status">{job.status === 'rendering' && Number.isFinite(job.progress)
                ? t('正在导出成片 · {percent}%',{percent:job.progress}) : t(stages[job.status])}</span></div>
            {job.width && <p className="md-muted">{job.width} × {job.height} · {job.fps} fps · MP4</p>}
            {job.error && <p className="md-msg-error">{job.error}</p>}
            {href && <a className="md-receipt" href={href} download={`${job.name}.mp4`} aria-label={t('下载 {name}',{name:job.name})}>{t('下载成片')}</a>}
            <FreeCutSubtitle file={job.file} title={job.name} />
            {job.file?.subtitle === null && <p className="md-muted">{t('导出范围内没有字幕')}</p>}
            {job.status === 'failed' && <>
              <label className="md-creative-run-model">{t('MP4 导出分辨率')}
                <select aria-label={t('MP4 导出分辨率')} value={retrySizes[job.id] || ''} onChange={event=>setRetrySizes(current=>({...current,[job.id]:event.target.value}))}
                  disabled={!canOperate || Boolean(batch.waiting)}>
                  <option value="">{t('沿用本次分辨率')}</option>
                  {[360,480,720,1080].map(size=><option key={size} value={size}>{size}p</option>)}
                </select>
              </label>
              <div className="md-creative-run-actions"><button type="button" className="md-btn is-small"
                disabled={!canOperate || Boolean(batch.waiting)} onClick={()=>act('retry',job.id)}>{t('重新准备此版')}</button></div>
            </>}
            {job.retryReview && <div className="md-creative-run-actions"><button type="button" className="md-btn is-primary is-small"
              disabled={!canOperate || Boolean(batch.waiting)}
              onClick={()=>act('confirm',job.id)}>{t('确认导出此版')}</button></div>}
          </li>
        })}
      </ul>
      <div className="md-creative-run-actions">
        {batch.jobs.some(job=>job.status === 'review' && !job.retryReview) && <button type="button" className="md-btn is-primary is-small" disabled={!canOperate || Boolean(batch.waiting || optionsChanged)}
          onClick={()=>act('confirm')}>{t(action === 'confirm' ? '正在核对序列…' : '确认导出')}</button>}
        {batch.waiting && <button type="button" className="md-btn is-primary is-small" disabled={!canOperate}
          onClick={()=>act('resume')}>{t(freeCutExportJob ? '继续导出' : '继续批量导出')}</button>}
      </div>
      {batch.waiting && <p role="status" className="md-muted">{batch.waiting}</p>}
    </>}
    {!sameEditor && (!batch || batch.jobs.some(job=>job.status !== 'completed')) &&
      <p className="md-muted">{t('在原 FreeCut 剪辑组中准备或继续导出。')}</p>}
    {error && <p role="alert" className="md-msg-error">{error}</p>}
  </div>
}
