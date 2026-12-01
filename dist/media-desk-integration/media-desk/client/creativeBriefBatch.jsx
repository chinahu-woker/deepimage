import React from 'react'
import {getDesk,loadDesk,openProjectChat,request,setDesk,useDesk} from './desk.js'
import {chatKey} from '../src/project-chat.js'
import {t} from './i18n.js'
import {CreativeBriefDelivery} from './creativeBriefDelivery.jsx'
import {CreativeBriefQuality} from './creativeBriefQuality.jsx'
import {CreativeSourceDiscovery} from './creativeSourceDiscovery.jsx'
import {CreativeApprovalCosts} from './creativeApprovalCosts.jsx'
import {CreativeBriefAutomaticDelivery,CreativeBriefRenders,creativeBatchOutputLabel} from './creativeBriefRenders.jsx'

const labels = {draft:'待确认',needsReview:'需要确认或处理',running:'制作中',completed:'已完成',partial:'部分完成',failed:'生成失败',stopped:'已停止'}

export function CreativeBriefBatch({message}) {
  const {itemId,threadId,creativeBriefBatchId:batchId} = message
  const key = chatKey(itemId,threadId)
  const live = useDesk(state=>state.projectChats[key]?.creativeBriefBatches?.[batchId])
  const [opened,setOpened] = React.useState({})
  const [pending,setPending] = React.useState(null)
  const [error,setError] = React.useState(null)
  const [picked,setPicked] = React.useState(null)
  const busy = React.useRef(false)
  const active = React.useRef(true)
  React.useEffect(()=>{active.current = true; return ()=>{active.current = false}},[])
  const review = live?.review
  const selectable = live?.directions.filter(row=>!row.missing && row.stage !== 'execute') || []
  const selected = selectable.map(row=>row.id).filter(id=>(picked || (review?.status === 'review' && !review.shot ? review.plans.map(plan=>plan.id) : [])).includes(id))
  const shotReview = review?.status === 'review' && review.shot
  const selectedReview = review?.status === 'review' && (shotReview || selected.length === review.plans.length && review.plans.every(plan=>selected.includes(plan.id)))

  async function generate(action) {
    if (busy.current) return
    busy.current = true
    setError(null)
    setPending(action)
    const canvas = getDesk().activeProjectCanvas
    const canvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
    try {
      const {batch} = await request('chat/creative-batch/generate',{itemId,threadId,batchId,canvasId,action,
        ...(action === 'prepare' ? {directionIds:selected} : action === 'cancelShot' && live.shotFollowup?.status === 'preparing'
          ? {followupId:live.shotFollowup.id} : {reviewId:review.id})})
      setDesk(current=>({projectChats:{...current.projectChats,[key]:{...current.projectChats[key],
        creativeBriefBatches:{...current.projectChats[key]?.creativeBriefBatches,[batchId]:batch}}}}))
      if (active.current) setPicked(null)
    } catch (failure) {
      if (active.current) setError({id:'batch',message:failure.message})
    } finally {
      busy.current = false
      if (active.current) setPending(null)
    }
  }

  async function open(row) {
    if (busy.current) return
    busy.current = true
    setError(null)
    setPending(row.id)
    const canvas = getDesk().activeProjectCanvas
    const canvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
    try {
      const {batch} = await request('chat/creative-batch/open',{itemId,threadId,batchId,directionId:row.id,canvasId})
      const projectId = batch.directions.find(direction=>direction.id === row.id)?.projectId
      if (!projectId) throw new Error(t('方案项目暂不可用。'))
      if (active.current) setOpened(current=>({...current,[row.id]:projectId}))
      if (!getDesk().state?.items.some(project=>project.id === projectId)) await loadDesk()
      const current = getDesk()
      const currentCanvasId = current.activeProjectCanvas?.itemId === itemId ? current.activeProjectCanvas.canvasId : undefined
      const expectedCanvasId = canvasId || batch.canvasId
      if (!active.current || current.focusId !== itemId || expectedCanvasId && currentCanvasId && currentCanvasId !== expectedCanvasId) return
      if (!openProjectChat(projectId)) throw new Error(t('方案项目暂不可用。'))
    } catch (failure) {
      if (active.current) setError({id:row.id,message:failure.message})
    } finally {
      busy.current = false
      if (active.current) setPending(null)
    }
  }

  if (!live) return null
  return <section id={'creative-batch-' + batchId} className="md-creative-run" aria-label={t(live.series ? '连续短剧方案' : '独立视频方案')} tabIndex={-1}>
    {live.series && <>
      <div className="md-creative-run-head"><strong>{live.series.title}</strong><span>{t('共 {n} 集',{n:live.directions.length})}</span></div>
      <p>{live.series.premise}</p>
      <details>
        <summary>{t('共同人物与场景')}</summary>
        {live.series.visualDesign.direction && <p className="md-muted">{live.series.visualDesign.direction}</p>}
        <ul>{live.series.visualDesign.assets.map(asset=><li key={asset.key}>
          <strong>{t(asset.kind === 'character' ? '人物' : '场景')} · {asset.name}</strong>
          <p>{asset.description}</p>
          {live.series.imageSources?.[asset.key] && <p className="md-muted">{t('参考图')} · {live.series.imageSources[asset.key].title}</p>}
          {live.series.voices?.find(row=>row.name === asset.name)?.description && <p className="md-muted">
            {t('音色')} · {live.series.voices.find(row=>row.name === asset.name).description}</p>}
        </li>)}</ul>
      </details>
    </>}
    <CreativeSourceDiscovery discovery={live.sourceDiscovery} />
    <ol className="md-creative-run-shots">
      {live.directions.map(row=>{
        const projectId = row.projectId || opened[row.id]
        const state = row.missing ? '方案项目已移除' : row.awaitingCanvas ? '等待连接方案画布' : ['failed','partial','needsReview','stopped'].includes(row.status) ? labels[row.status]
          : row.exports ? '已导出' : row.readyToEdit ? '可剪辑' : labels[row.status] || '方案草案'
        const seconds = row.shots.reduce((sum,shot)=>sum + shot.seconds,0)
        return <li key={row.id}>
          <div className="md-creative-run-head"><strong>{row.title}</strong><span role="status">{t(state)}</span></div>
          {!row.missing && row.stage !== 'execute' && <label>
            <input type="checkbox" checked={selected.includes(row.id)} disabled={Boolean(pending)} onChange={event=>setPicked(event.target.checked
              ? [...selected,row.id] : selected.filter(id=>id !== row.id))} /> {t('选择生成 {name}',{name:row.title})}
          </label>}
          <p>{row.angle}</p>
          <p className="md-muted">{t('开场')} · {row.hook}</p>
          {row.bridge && <p className="md-muted">{t('与上一集的衔接')} · {row.bridge}</p>}
          <details>
            <summary>{t('查看分镜草案')} · {row.ratio} · {t('{n} 秒',{n:seconds})}</summary>
            <ol>{row.shots.map((shot,index)=><li key={index}>
              <strong>{t('第 {n} 镜',{n:index + 1})} · {t('{n} 秒',{n:shot.seconds})}</strong>
              <p>{[shot.shot,shot.visual].filter(Boolean).join(' · ')}</p>
              {shot.voice && <p>{t('口播')} · {shot.voice}</p>}
            </li>)}</ol>
          </details>
          {row.stage === 'execute' && <p className="md-muted">{t('已完成 {done}/{total} 镜',{done:row.done,total:row.shots.length})}</p>}
          {row.error && <p className="md-msg-error">{row.error}</p>}
          {row.awaitingCanvas && row.canvasError && <p className="md-msg-error">{row.canvasError}</p>}
          {row.errors?.map(failure=><p className="md-msg-error" key={`${failure.number}/${failure.narration ? failure.line || 0 : 'video'}`}>
            {t('第 {n} 镜',{n:failure.number})}{failure.narration && ` · ${t('配音')}`} · {failure.message}</p>)}
          {error?.id === row.id && <p className="md-msg-error" role="alert">{error.message}</p>}
          {!row.missing && <button className="md-btn is-small" type="button" disabled={Boolean(pending)}
            onClick={()=>open({...row,projectId})}>{t(pending === row.id ? '正在准备生成预览…' : projectId ? '打开方案项目' : '创建方案项目')}</button>}
        </li>
      })}
    </ol>
    {live.shotFollowup?.status === 'preparing' && <div id={'creative-batch-followup-' + batchId} className="md-creative-run-actions">
      <p role="status" className="md-msg-note">
        {t('正在核对《{title}》第 {n} 镜的原画布和费用。',{title:live.shotFollowup.title,n:live.shotFollowup.number})}
      </p>
      <button className="md-btn is-small" type="button" disabled={Boolean(pending)} onClick={()=>generate('cancelShot')}>
        {t('关闭本镜预览')}</button>
    </div>}
    {live.shotFollowup?.error && <p role="alert" className="md-msg-error">{live.shotFollowup.error}</p>}
    {selectable.length > 0 && !shotReview && live.shotFollowup?.status !== 'preparing' && <div className="md-creative-run-actions">
      <button className="md-btn is-small" type="button" disabled={!selected.length || Boolean(pending)} onClick={()=>generate('prepare')}>
        {t(pending === 'prepare' ? '正在准备生成预览…' : '核对所选方案的费用')}</button>
    </div>}
    {selectedReview && <section aria-label={t('批次生成预览')}>
      <strong>{t('批次生成预览')}</strong>
      <p className="md-muted">{t(shotReview ? '本次更新指定镜头。费用按模型实际用量结算。'
        : '确认后，每个方案将按此处显示的生成配置分别开始。费用按各模型实际用量结算。')}</p>
      {!shotReview && live.deliveryOptions && <p className="md-muted">{t('本次确认的方案完成后会自动导出并打包。{format}',
        {format:creativeBatchOutputLabel(live.deliveryOptions)})}</p>}
      {review.notice && <p className="md-msg-note" role="status">{review.notice}</p>}
      {review.sharedImageConflict && <p className="md-msg-error" role="alert">{t(review.sharedImageConflict)}</p>}
      <CreativeApprovalCosts costs={review.approvalCosts} />
      {!!review.sharedImages?.length && <div>
        <strong>{t('共用参考图，每张只生成一次')}</strong>
        <ul>{review.sharedImages.map((image,index)=><li key={index}>
          {[image.title,image.model,image.size,t('暂无费用估算')].filter(Boolean).join(' · ')}</li>)}</ul>
      </div>}
      <ol className="md-creative-run-shots">
        {review.plans.map(plan=><li key={plan.id}>
          <strong>{plan.title}{plan.ratio && ` · ${plan.ratio}`}</strong>
          {plan.stale && <p className="md-msg-error">{t('方案已变化，请更新批次预览。')}</p>}
          {plan.error && <p className="md-msg-error">{plan.error}</p>}
          <ul>{plan.steps?.map((step,index)=><li key={index}>
            {[t('第 {n} 镜',{n:step.number}),step.narration && t('配音'),step.route || t('暂无可用模型'),step.price || t('暂无费用估算')].filter(Boolean).join(' · ')}
            {step.output && <p className="md-muted">{[step.output.resolution,step.output.duration && t('{n} 秒',{n:step.output.duration})].filter(Boolean).join(' · ')}</p>}
            {!!step.references?.length && <ul className="md-muted">{step.references.map((ref,index)=><li key={index}>
              {[ref.role === 'first_frame' ? t('首帧') : ref.role === 'last_frame' ? t('尾帧') : undefined,ref.title,ref.file && ref.file !== ref.title && ref.file].filter(Boolean).join(' · ')}
            </li>)}</ul>}
            {!!step.prerequisites?.length && <p className="md-muted">{step.prerequisites.join('、')}</p>}
            {step.paidImages?.map((image,index)=><p key={index} className="md-muted">
              {[t('生成参考图'),t(image.title),image.model,image.size,t('暂无费用估算')].filter(Boolean).join(' · ')}</p>)}
            {step.error && <p className="md-msg-error">{step.error}</p>}
          </li>)}</ul>
          {plan.poster && <p>{[t('海报'),plan.poster.model,plan.poster.price || t('暂无费用估算')].filter(Boolean).join(' · ')}</p>}
          {!!plan.poster?.references?.length && <p className="md-muted">{plan.poster.references.join('、')}</p>}
          {[[plan.music,plan.music?.kind === 'vocal' ? 'AI 演唱音轨' : 'AI 创作配乐'],[plan.autoAudit,'模型复核']].filter(([extra])=>extra).map(([extra,label])=>
            <p className="md-muted" key={label}>{[t(label),extra.model,t('按模型实际用量结算')].filter(Boolean).join(' · ')}</p>)}
          {!!plan.cutAudit?.cuts?.length && <p className="md-muted">{[t('镜头衔接复核'),plan.cutAudit.cuts.map(number=>`${number - 1} → ${number}`).join('、'),
            plan.cutAudit.model,t('按模型实际用量结算')].filter(Boolean).join(' · ')}</p>}
        </li>)}
      </ol>
      <div className="md-creative-run-actions">
        <button className="md-btn is-primary is-small" type="button" disabled={!review.canConfirm || Boolean(pending)} onClick={()=>generate('confirm')}>
          {t(pending === 'confirm' ? '正在确认批次…' : shotReview ? '确认生成第 {n} 镜' : '确认生成所选 {n} 条',
            {n:review.shot || review.plans.length})}</button>
        {shotReview && <button className="md-btn is-small" type="button" disabled={Boolean(pending)} onClick={()=>generate('cancelShot')}>
          {t('关闭本镜预览')}</button>}
      </div>
    </section>}
    {review?.status === 'approved' && <p role="status">{t(review.shot ? '已确认第 {n} 镜，进度会更新到这里。' : '已确认 {n} 条方案，进度会更新到这里。',
      {n:review.shot || review.plans.length})}</p>}
    {live.quality && <CreativeBriefQuality {...{itemId,threadId,batchId}} projects={live.quality}
      repairPending={['preparing','review'].includes(live.shotFollowup?.status)} />}
    {live.autoDeliveries?.map(delivery=><CreativeBriefAutomaticDelivery key={delivery.id} {...{itemId,threadId,batchId,delivery}}
      canvasId={live.canvasId} packages={live.delivery?.packages} projectPending={Boolean(pending)}
      onOpen={id=>open(live.directions.find(direction=>direction.id === id))} />)}
    <CreativeBriefRenders {...{itemId,threadId,batchId}} canvasId={live.canvasId} directions={live.directions} render={live.render}
      packages={live.delivery?.packages} />
    {live.delivery && <CreativeBriefDelivery {...{itemId,threadId,batchId}} delivery={{...live.delivery,
      packages:live.delivery.packages.filter(row=>row.key !== live.render?.packageKey &&
        !live.autoDeliveries?.some(delivery=>delivery.packageKey === row.key || delivery.partialPackageKeys?.includes(row.key)))}} />}
    {error?.id === 'batch' && <p className="md-msg-error" role="alert">{error.message}</p>}
  </section>
}
