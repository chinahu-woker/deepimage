import React from 'react'
import {getDesk,request,setDesk} from './desk.js'
import {chatKey} from '../src/project-chat.js'
import {briefExportLabel,BriefDeliveryLink} from './creativeBriefDelivery.jsx'
import {t} from './i18n.js'

const labels = {
  waiting:'等待镜头与剪辑组就绪',reading:'读取原剪辑稿',review:'待确认导出',queued:'等待渲染',submitting:'正在开始导出',
  rendering:'正在渲染',saving:'正在保存成片',completed:'已导出并检查',failed:'需要处理',cancelled:'已停止',
}

export function creativeBatchOutputLabel(options) {
  const size = options.shortEdge === 2160 ? '4K' : options.shortEdge && `${options.shortEdge}p`
  return [[size,'MP4'].filter(Boolean).join(' '),options.subtitleMode === 'sidecar' && t('独立 SRT 字幕')].filter(Boolean).join(' + ')
}

export function CreativeBriefAutomaticDelivery({itemId,threadId,batchId,canvasId,delivery,packages,onOpen,projectPending}) {
  const [busy,setBusy] = React.useState('')
  const [error,setError] = React.useState('')
  const [reviewed,setReviewed] = React.useState({})
  const pending = React.useRef(false)
  const completed = delivery.jobs.filter(job=>job.status === 'completed')
  const allExported = completed.length === delivery.jobs.length
  const packing = allExported && (!delivery.packageKey || delivery.rebuilding) && !delivery.packageError
  const receipt = packages?.find(row=>row.key === delivery.packageKey)
  const partials = [...(delivery.partialPackageKeys || [])].reverse().flatMap(key=>packages?.filter(row=>row.key === key) || [])

  async function apply(action,details) {
    if (pending.current) return
    pending.current = true
    setBusy(details?.directionId || action)
    setError('')
    try {
      const activeCanvas = getDesk().activeProjectCanvas
      const {batch} = await request('chat/creative-batch/render',{itemId,threadId,batchId,
        canvasId:activeCanvas?.itemId === itemId ? activeCanvas.canvasId : undefined,
        renderId:delivery.id,version:delivery.version,action,...details})
      const updated = batch.autoDeliveries?.find(row=>row.id === delivery.id)
      const key = chatKey(itemId,threadId)
      setDesk(state=>{
        const chat = state.projectChats[key]
        const prior = chat?.creativeBriefBatches?.[batchId]
        if (!updated || !prior?.autoDeliveries?.some(row=>row.id === updated.id)) return {}
        const next = {...prior,autoDeliveries:prior.autoDeliveries.map(row=>row.id === updated.id ? {
          ...(row.version < updated.version ? updated : row),
          partialPackageKeys:[...new Set([...(row.partialPackageKeys || []),...(updated.partialPackageKeys || [])])],
        } : row)}
        if (batch.delivery) {
          const packages = [...new Map([...batch.delivery.packages,...(prior.delivery?.packages || [])].map(row=>[row.key,row])).values()]
            .sort((a,b)=>a.createdAt - b.createdAt)
          next.delivery = {...(prior.delivery || batch.delivery),packages}
        }
        return {projectChats:{...state.projectChats,[key]:{...chat,creativeBriefBatches:{...chat.creativeBriefBatches,[batchId]:next}}}}
      })
    } catch (failure) { setError(failure.message) }
    finally { pending.current = false; setBusy('') }
  }

  return <section aria-label={t('批次自动交付')} aria-busy={Boolean(busy) || packing}>
    <div className="md-creative-run-head"><strong>{t('批次自动交付')}</strong><span>{creativeBatchOutputLabel(delivery.options)}</span></div>
    <ol className="md-creative-run-shots">{delivery.jobs.map(job=>{
      const chosen = job.replacements?.find(file=>file.selection === reviewed[job.id])
      return <li key={job.id}>
      <div className="md-creative-run-head"><strong>{job.title}</strong><span role="status">
        {t(labels[job.status])}{job.status === 'rendering' && Number.isFinite(job.progress) && ` · ${job.progress}%`}
      </span></div>
      {job.width && job.height && <p className="md-muted">{job.width} × {job.height}{job.fps && ` · ${job.fps} fps`}
        {job.hasSubtitles && ` · ${t('独立 SRT 字幕')}`}</p>}
      {job.reviewedVersion && <p className="md-muted">{t('已采用核对后的成片 V{n}',{n:job.reviewedVersion})}</p>}
      {job.error && <p className="md-msg-error" role={job.status === 'failed' ? 'alert' : undefined}>{job.error}</p>}
      {job.status === 'failed' && job.canOpen && <div className="md-creative-run-actions">
        {onOpen && <button className="md-btn is-small" type="button" disabled={projectPending} onClick={()=>onOpen(job.id)}>{t('打开方案处理')}</button>}
        {job.replacements?.length > 0 && <>
          <label>{t('已核对的成片')} <select value={chosen?.selection || ''} disabled={Boolean(busy)}
            onChange={event=>setReviewed({...reviewed,[job.id]:event.target.value})}>
            <option value="">{t('选择成片版本')}</option>
            {job.replacements.map(file=><option key={file.selection} value={file.selection}>{briefExportLabel(file)}</option>)}
          </select></label>
          <button className="md-btn is-small" type="button" disabled={!chosen || Boolean(busy)}
            onClick={()=>apply('adoptAutoExport',{directionId:job.id,exportId:chosen.id,selection:chosen.selection})}>
            {t(busy === job.id ? '正在核对成片…' : '使用所选成片继续交付')}
          </button>
        </>}
      </div>}
      {job.replacements?.length === 0 && <p className="md-muted">{t('从 FreeCut 导出符合本批规格的完整时间线并添加到画布，即可回来继续交付。')}</p>}
    </li>})}</ol>
    {packing && <p role="status" className="md-msg-note">{t('正在打包本次导出的成片…')}</p>}
    {delivery.packageError && !delivery.jobs.some(job=>job.error === delivery.packageError) && <p role="alert" className="md-msg-error">{delivery.packageError}</p>}
    <div className="md-creative-run-actions">
      {receipt && <BriefDeliveryLink {...{itemId,threadId,batchId,canvasId}} packageKey={receipt.key} videos={receipt.videos} />}
      {!delivery.rebuilding && (receipt && allExported || delivery.retryable) && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={()=>apply('retryAutoPackage')}>{t('重新打包')}</button>}
      {!allExported && completed.length > 0 && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={()=>apply('packageCompletedAutoExports',{selections:completed.map(job=>({directionId:job.id,selection:job.exportSelection}))})}>
        {busy === 'packageCompletedAutoExports' ? t('正在打包本次导出的成片…') : t('先打包已完成的 {n} 条',{n:completed.length})}
      </button>}
    </div>
    {partials.length > 0 && <details open={!receipt || undefined}>
      <summary>{t('已打包的部分成片')}</summary>
      {partials.map(archive=><BriefDeliveryLink key={archive.key} {...{itemId,threadId,batchId,canvasId}} partial
        packageKey={archive.key} videos={archive.videos} />)}
    </details>}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
  </section>
}

export function CreativeBriefRenders({itemId,threadId,batchId,canvasId,directions,render,packages}) {
  const [choice,setChoice] = React.useState(null)
  const [shortEdge,setShortEdge] = React.useState('')
  const [subtitleMode,setSubtitleMode] = React.useState(null)
  const [action,setAction] = React.useState('')
  const [error,setError] = React.useState('')
  const busy = React.useRef(false)
  const ready = directions.filter(row=>row.readyToEdit && row.status === 'completed')
  const selected = ready.filter(row=>!choice || choice.includes(row.id)).map(row=>row.id)
  const jobs = render?.jobs || []
  const active = jobs.some(job=>['reading','queued','submitting','rendering','saving'].includes(job.status))
  const review = jobs.filter(job=>job.status === 'review').length
  const packing = jobs.length > 0 && jobs.every(job=>job.status === 'completed') && !render.packageKey && !render.packageError
  const receipt = packages?.find(row=>row.key === render?.packageKey)
  const sidecar = subtitleMode ?? render?.options?.subtitleMode === 'sidecar'
  if (!ready.length && !render) return null

  async function run(next,directionId) {
    if (busy.current) return
    busy.current = true
    setAction(next)
    setError('')
    const canvas = getDesk().activeProjectCanvas
    const currentCanvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
    try {
      const {batch} = await request('chat/creative-batch/render',{itemId,threadId,batchId,canvasId:currentCanvasId,action:next,
        renderId:render?.id,version:render?.version,directionId,
        ...(next === 'prepare' && {directionIds:selected,...(shortEdge && {shortEdge:Number(shortEdge)}),...(sidecar && {subtitleMode:'sidecar'})})})
      const key = chatKey(itemId,threadId)
      setDesk(state=>{
        const chat = state.projectChats[key]
        const prior = chat?.creativeBriefBatches?.[batchId]
        if (!prior || prior.render?.id === batch.render.id && prior.render.version > batch.render.version) return {}
        return {projectChats:{...state.projectChats,[key]:{...chat,creativeBriefBatches:{
          ...chat.creativeBriefBatches,[batchId]:{...prior,render:batch.render},
        }}}}
      })
    } catch (failure) { setError(failure.message) }
    finally { busy.current = false; setAction('') }
  }

  return <section aria-label={t('批量导出成片')} aria-busy={Boolean(action)}>
    <div className="md-creative-run-head"><strong>{t('批量导出成片')}</strong><span>MP4</span></div>
    {!active && !review && !packing && ready.length > 0 && <details open={!render || undefined}>
      <summary>{t('选择本次导出的方案')}</summary>
      <ol className="md-creative-run-shots">{ready.map(row=><li key={row.id}>
        <label><input type="checkbox" checked={selected.includes(row.id)} disabled={Boolean(action)}
          onChange={event=>setChoice(event.target.checked ? [...selected,row.id] : selected.filter(id=>id!==row.id))} /> {row.title}</label>
      </li>)}</ol>
      <div className="md-creative-run-actions">
        <label>{t('MP4 导出分辨率')} <select value={shortEdge} disabled={Boolean(action)} onChange={event=>setShortEdge(event.target.value)}>
          <option value="">{t('沿用剪辑稿尺寸')}</option><option value="720">720p</option><option value="1080">1080p</option>
        </select></label>
        <label><input type="checkbox" checked={sidecar} disabled={Boolean(action)}
          onChange={event=>setSubtitleMode(event.target.checked)} /> {t('字幕单独导出为 SRT')}</label>
        <button className="md-btn is-small" type="button" disabled={!selected.length || Boolean(action)} onClick={()=>run('prepare')}>
          {t('读取所选 FreeCut 剪辑稿')}</button>
      </div>
    </details>}
    {render?.options?.subtitleMode === 'sidecar' && <p className="md-muted">{t('MP4 + 独立 SRT 字幕')}</p>}
    {jobs.length > 0 && <ol className="md-creative-run-shots">{jobs.map(job=><li key={job.id}>
      <div className="md-creative-run-head"><strong>{job.title}</strong><span role="status">
        {t(labels[job.status])}{job.status === 'rendering' && Number.isFinite(job.progress) && ` · ${job.progress}%`}
      </span></div>
      {job.width && job.height && <p className="md-muted">{job.sequenceName && `${t(job.sequenceName)} · `}{job.width} × {job.height} · {job.fps} fps
        {Number.isFinite(job.duration) && ` · ${job.duration.toFixed(2)} s`}</p>}
      {job.error && <p className="md-msg-error">{job.error}</p>}
      {job.status === 'completed' && job.hasSubtitles === false && <p className="md-muted">{t('导出范围内没有字幕')}</p>}
      {job.status === 'failed' && <button className="md-btn is-small" type="button" disabled={Boolean(action)}
        onClick={()=>run('retry',job.id)}>{t('重新读取此方案')}</button>}
    </li>)}</ol>}
    <div className="md-creative-run-actions">
      {review > 0 && !active && <button className="md-btn is-small is-primary" type="button" disabled={Boolean(action)}
        onClick={()=>run('confirm')}>{t('确认导出 {n} 条',{n:review})}</button>}
      {jobs.some(job=>['reading','review','queued'].includes(job.status)) && <button className="md-btn is-small" type="button" disabled={Boolean(action)}
        onClick={()=>run('cancel')}>{t('停止尚未开始的导出')}</button>}
    </div>
    {packing && <p role="status" className="md-msg-note">{t('正在打包本次导出的成片…')}</p>}
    {render?.packageError && <p className="md-msg-error" role="alert">{render.packageError}{' '}
      <button className="md-btn is-small" type="button" disabled={Boolean(action)} onClick={()=>run('retryPackage')}>{t('重新打包')}</button>
    </p>}
    {receipt && <BriefDeliveryLink {...{itemId,threadId,batchId,canvasId}} packageKey={receipt.key} videos={receipt.videos} />}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
  </section>
}
