import React from 'react'
import { t } from '../i18n.js'
import { approvalDisplay,approvalState } from '../../src/studio/approval-display.js'

export function GenerationPermission({enabled,ready,onChange}) {
  const [open,setOpen]=React.useState(false)
  const [busy,setBusy]=React.useState(false)
  const [error,setError]=React.useState('')
  return <div className="md-generation-permission">
    <button type="button" className="md-btn is-small" aria-expanded={open} onClick={()=>{setOpen(!open);setError('')}} disabled={!ready}>
      {t(enabled ? '全部允许' : '逐项确认')}
    </button>
    {open && <div className="md-generation-permission-options">
      <strong>{t('本对话的生成权限')}</strong>
      <p>{t('开启后，本对话的图片、视频和音频可自动提交，并按当前账号计费。原请求结果未知时，重新生成仍需确认。')}</p>
      {error && <p className="md-msg-error" role="alert">{error}</p>}
      <button type="button" className="md-btn is-small" disabled={busy} onClick={async()=>{
        setBusy(true)
        try {await onChange(!enabled);setOpen(false)}
        catch(error) {setError(error.message)}
        finally {setBusy(false)}
      }}>{t(enabled ? '切换为逐项确认' : '开启全部允许')}</button>
    </div>}
  </div>
}

function RecoverGeneration({approval,title,onRecover}) {
  const [busy,setBusy]=React.useState(false)
  return <button type="button" className="md-btn is-quiet" disabled={busy} onClick={async()=>{
    setBusy(true)
    try {await onRecover(approval,title)} finally {setBusy(false)}
  }}>{t(busy ? '正在发送…' : '让助理处理')}</button>
}

export function ApprovalCards({approvals,project,decisions,onDecide,onBatch,onRecover}) {
  if(!approvals.length)return null
  const groups=Object.values(approvals.filter(row=>row.status==='pending' && !decisions[row.id]?.busy && row.runId).reduce((groups,row)=>{(groups[row.runId] ||= []).push(row);return groups},{})).filter(rows=>rows.length>1)
  const grouped=new Set(groups.flatMap(rows=>rows.map(row=>row.id)))
  return <section className="md-chat-approvals" aria-label={t('费用确认')}>
    {onBatch && groups.map(rows=>{
      const quotes=rows.map(row=>row.quote),currency=quotes[0]?.currency
      const known=Boolean(currency) && quotes.every(q=>q?.known!==false && q?.currency===currency && Number.isFinite(Number(q.price)) && q.price!=='' && q.price!=null)
      const total=known ? (currency==='CNY'?'¥':currency || '')+quotes.reduce((sum,q)=>sum+Number(q.price),0).toFixed(2) : t('部分费用按实际用量结算')
      const replacements=rows.filter(row=>row.binding.replacesJobId).length
      return <div className="md-approval-card" key={'batch-'+rows[0].runId}><header><strong>{t('本轮费用确认')}</strong><span>{rows.length} 项</span></header><p>{total}</p>
        {replacements > 0 && <p className="md-approval-subject">{t('其中 {n} 项为重新生成。原请求是否扣费尚未确认，重新生成会提交新请求并可能另行扣费。',{n:replacements})}</p>}
        <footer><button className="md-btn" onClick={()=>onBatch(rows,false)}>{t('全部拒绝')}</button><button className="md-btn is-primary" onClick={()=>onBatch(rows,true)}>{t('全部确认')}（{rows.length} 项{known?'，'+t('合计')+total:''}）</button></footer></div>
    })}
    {approvals.map(approval=>{
      const replacement=project?.jobs?.find(job=>job.request?.alternativeApprovalId === approval.id)
      const info=approvalDisplay(approval,project),action=decisions[approval.id] || {},view=approvalState(approval,project,action)
      return <article className={'md-approval-card'+(view.compact ? ' is-compact' : '')} key={approval.id} aria-label={t('费用确认：{name}',{name:t(info.title)})} aria-busy={Boolean(action.busy)}>
        <header><strong>{t(info.title)}</strong><span>{t(view.status)}</span></header>
        {info.subject && <p className="md-approval-subject">{info.subject}{info.subjects.length>1 && t(' 等 {n} 份作品',{n:info.subjects.length})}</p>}
        <p className="md-approval-meta">{[info.model,info.frameCount && t('{n} 个采样画面',{n:info.frameCount}),info.range && t('{range} 秒',{range:info.range}),
          info.duration != null && t('{n} 秒',{n:info.duration}),info.resolution,info.ratio].filter(Boolean).join(' · ')}</p>
        {!view.compact && (replacement || approval.reason?.startsWith('原分析模型明确失败')) && <p className="md-approval-subject">{t('原模型已失败，申请换用此候选模型。确认后仅提交本次请求。')}</p>}
        {info.replacement && <p className="md-approval-subject">{t('原请求是否扣费尚未确认，重新生成会提交新请求并可能另行扣费。')}</p>}
        {!view.compact && <p className="md-approval-price">{t('费用')} · {t(info.price)}</p>}
        {(view.replaced || view.stoppedTracking) && view.error ? <details><summary>{t('查看原请求错误')}</summary><p>{view.error}</p></details>
          : (action.error || view.error) && <p className="md-msg-error" role="alert">{action.error || view.error}</p>}
        {(!onBatch || !grouped.has(approval.id)) && (view.canApprove || view.canReject || view.canRetry || view.canRecover && onRecover) && <footer>
          {view.canRecover && onRecover && <RecoverGeneration approval={approval} title={info.title} onRecover={onRecover}/>}
          {view.canReject && <button type="button" className="md-btn is-quiet" onClick={()=>onDecide(approval,false)}>{t(view.compact ? '取消本次操作' : '拒绝')}</button>}
          {(view.canApprove || view.canRetry) && <button type="button" className="md-btn is-primary" onClick={()=>onDecide(approval,true)}>
            {t(view.canRetry ? '重试执行' : info.replacement ? '确认费用并重新生成' : info.generation ? '确认费用并生成' : '允许并执行')}
          </button>}
        </footer>}
      </article>
    })}
  </section>
}
