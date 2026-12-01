import React from 'react'
import { getDesk, request, useDesk } from './desk.js'
import { t } from './i18n.js'
import { chatKey } from '../src/project-chat.js'
import { workflowStepLabels } from '../src/workflow-chain-intent.js'

function money(value) {
  return '¥' + (value/1000).toFixed(3).replace(/(\.\d{2})0$/,'$1')
}
function estimated(quote) {
  if (quote.seconds == null) return null
  return [Math.max(quote.minimum,quote.offPeak*quote.seconds),Math.max(quote.minimum,quote.peak*quote.seconds)].sort((a,b)=>a-b)
}
function range([low,high]) {
  return low === high ? money(low) : money(low) + '–' + money(high)
}
function WorkflowRecipeDetails({step}) {
  const estimate = estimated(step.quote)
  const rates = [step.quote.offPeak,step.quote.peak].sort((a,b)=>a-b)
  return <>
    <p className="md-muted">{step.workflowName} · {step.quote.kind === 'local_comfyui' ? t('本机运行') : estimate ? t('中转预计 {price}',{price:range(estimate)})
      : t('中转 {price}/秒，最低 {min}',{price:range(rates),min:money(step.quote.minimum)})}</p>
    {step.settings.length > 0 && <p className="md-muted">{step.settings.map(setting=>setting.field + ' ' +
      (typeof setting.value === 'boolean' ? t(setting.value ? '是' : '否') : setting.value)).join(' · ')}</p>}
    {step.prompt && <details className="md-creative-run-delivery">
      <summary>{t('提示词')}</summary><p>{step.prompt}</p>
    </details>}
    {step.references.map((ref,index)=><p className="md-muted" key={index}>
      {ref.fields.join('、')} · {ref.title}{ref.uploadToRelay ? t(ref.upstream ? '（本批产物将传到中转站）' : '（参考素材将传到中转站）') :
        ref.upstream ? t('（本批产物）') : ''}
    </p>)}
  </>
}
function blockingStep(steps,step) {
  if (step?.status === 'failed' || step?.status === 'unknown') return step
  if (step?.status !== 'waiting') return
  for (const {upstream} of step.references) {
    if (!upstream) continue
    const blocked = blockingStep(steps,steps.find(row=>row.key === upstream))
    if (blocked) return blocked
  }
}

export function WorkflowChainCard({itemId,threadId,runId,onReceipt}) {
  const [local,setLocal] = React.useState(null)
  const [actionError,setActionError] = React.useState('')
  const [busy,setBusy] = React.useState('')
  const actionLock = React.useRef(false)
  const synced = useDesk(state=>state.projectChats[chatKey(itemId,threadId)]?.workflowChains?.find(row=>row.id === runId))
  const editor = useDesk(state=>state.activeProjectCanvas?.itemId === itemId ? state.activeProjectCanvas.editor : null)
  const run = local && (!synced || local.version > synced.version) ? local : synced

  async function act(action,stepKey,repairId) {
    if (!run || actionLock.current) return
    const canvas = getDesk().activeProjectCanvas
    if (action === 'group' && (canvas?.itemId !== itemId || canvas.canvasId !== run.canvasId || !canvas.connectionId)) {
      setActionError(t('请回到本批工作流所在画布后打开剪辑。'))
      return
    }
    actionLock.current = true
    setBusy(action)
    setActionError('')
    try {
      const scope = action === 'group' ? {canvasId:canvas.canvasId,connectionId:canvas.connectionId} : {}
      const {run:next} = await request('chat/runs/action',{kind:'workflowChain',itemId,threadId,runId,version:run.version,action,stepKey,repairId,...scope})
      setLocal(next)
    } catch (error) {
      setActionError(error.message)
    } finally {
      actionLock.current = false
      setBusy('')
    }
  }

  if (!run) return <p role="status">{t('正在读取工作流任务…')}</p>
  const relaySteps = run.steps.filter(step=>step.quote.kind !== 'local_comfyui')
  const estimates = relaySteps.map(step=>estimated(step.quote)).filter(Boolean)
  const subtotal = estimates.reduce(([low,high],[min,max])=>[low+min,high+max],[0,0])
  const unknown = relaySteps.length-estimates.length
  const done = run.steps.filter(step=>step.status === 'completed').length
  const videoCount = run.steps.reduce((total,step)=>total + (step.status === 'completed' ? (step.outputs || []).filter(output=>output.kind === 'video').length : 0),0)
  const editingThisGroup = editor && editor.editorId === run.editGroup?.id
  const canStop = !run.stop && run.steps.some(step=>['waiting','submitting'].includes(step.status))
  const canResume = run.stop && run.steps.some(step=>step.status === 'paused' || step.status === 'failed')
  const preview = run.stage === 'preview'
  const previewAccountMismatch = preview && run.steps.some(step=>step.accountMismatch)
  const blocked = step=>step.status === 'waiting' && step.references.some(ref=>ref.upstream &&
    run.steps.find(source=>source.key === ref.upstream)?.status !== 'completed')
  return <section id={'workflow-chain-' + runId} tabIndex={-1} className="md-creative-run" aria-label={t('工作流执行任务')} aria-busy={Boolean(busy)}>
    <div className="md-creative-run-head">
      <strong>{t('工作流执行')}</strong>
      <span role="status">{preview ? t('待确认') : done + '/' + run.steps.length}</span>
    </div>
    {previewAccountMismatch && <p className="md-muted">{t('请切回预览时使用的中转账户。')}</p>}
    {preview && <p className="md-muted">{[
      relaySteps.length < run.steps.length && t('本机步骤不计中转费用。'),
      estimates.length > 0 && t('中转已知预计费用 {fee}',{fee:range(subtotal)}),
      unknown > 0 && t('{n} 项按实际产物时长结算，暂无法估算总价',{n:unknown}),
    ].filter(Boolean).join(' · ')}</p>}
    <ol className="md-creative-run-shots">
      {run.steps.map((step,index)=>{
        const blockedBy = blocked(step) && blockingStep(run.steps,step)
        return <li key={step.key}>
        <details open={preview ? true : undefined} data-workflow-step={step.key}>
          <summary>{t('第 {n} 步',{n:index+1})} · {step.title}
            <span>{t(blockedBy ? '上游待处理' : blocked(step) ? '等待上游' :
              step.accountMismatch && step.status === 'waiting' ? '等待中转账户' : workflowStepLabels[step.status])}</span></summary>
          <WorkflowRecipeDetails step={step}/>
          <div className="md-creative-run-actions">
            {onReceipt && <button type="button" className="md-btn is-small" onClick={()=>onReceipt('canvas',{
              nodeId:step.nodeId,canvasId:run.canvasId,
            })}>{t('定位节点')}</button>}
            {step.status === 'failed' && step.failureStage === 'delivery' && <button type="button" className="md-btn is-small" disabled={Boolean(busy) || step.accountMismatch}
              onClick={()=>act('recheck',step.key)}>{t('重新获取原结果')}</button>}
            {!run.stop && step.status === 'failed' && (!step.failureStage || step.failureStage === 'missing') && !run.repair?.steps.some(row=>row.key === step.key) &&
              <button type="button" className="md-btn is-small" disabled={Boolean(busy) || step.accountMismatch}
              onClick={()=>act('retry',step.key)}>{t('按本次参数重试')}</button>}
          </div>
        </details>
        {step.accountMismatch && !preview && ['waiting','running','submitting','failed','unknown'].includes(step.status) &&
          <p className="md-muted" role="status">{t('切回本步骤使用的中转账户后继续。')}</p>}
        {step.error && <p className="md-msg-error" role={step.status === 'failed' ? 'alert' : undefined}>{step.error}</p>}
        {blockedBy && <p className="md-muted">{t('等待处理上游「{name}」',{name:blockedBy.title})}</p>}
      </li>})}
    </ol>
    {run.repair && <section className="md-creative-run-delivery" aria-label={t('工作流重试预览')}>
      <strong>{t('工作流重试预览')}</strong>
      <ol className="md-creative-run-shots">{run.repair.steps.map(step=><li key={step.key}>
        <details open><summary>{step.title}</summary><WorkflowRecipeDetails step={step}/></details>
      </li>)}</ol>
      <div className="md-creative-run-actions">
        <button type="button" className="md-btn md-primary is-small" disabled={Boolean(busy) || run.stop || run.repair.steps.some(step=>step.accountMismatch)}
          onClick={()=>act('applyRepair',undefined,run.repair.id)}>{t('确认并重试')}</button>
        <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
          onClick={()=>act('discardRepair',undefined,run.repair.id)}>{t('取消重试预览')}</button>
      </div>
    </section>}
    {(actionError || run.groupError) && <p className="md-msg-error" role="alert">{actionError || run.groupError}</p>}
    <div className="md-creative-run-actions">
      {preview && <button type="button" className="md-btn md-primary is-small" disabled={Boolean(busy) || previewAccountMismatch}
        onClick={()=>act('confirm')}>{t('确认并后台运行')}</button>}
      {canStop && <button type="button" className="md-btn is-small" disabled={busy}
        onClick={()=>act('stop')}>{t('暂停后续提交')}</button>}
      {canResume && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
        onClick={()=>act('resume')}>{t('继续剩余工作流')}</button>}
      {editingThisGroup && editor.videoCount < run.editGroup.count && <p className="md-muted" role="status">
        {t('新片段已同步，返回画布后重新打开剪辑组即可导入。')}
      </p>}
      {!editingThisGroup && (videoCount > 0 || run.editGroup) && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
        onClick={()=>act('group')}>{t(busy === 'group' ? '正在打开剪辑…' : done < run.steps.length && !run.editGroup
          ? '剪辑已完成视频' : '在 FreeCut 打开剪辑组')}</button>}
    </div>
  </section>
}
