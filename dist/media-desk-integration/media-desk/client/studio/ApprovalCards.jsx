import React from 'react'
import { t } from '../i18n.js'
import { approvalDisplay,approvalState } from '../../src/studio/approval-display.js'

export function ApprovalCards({approvals,project,decisions,onDecide,onBatch}) {
  if(!approvals.length)return null
  const groups=Object.values(approvals.filter(row=>row.status==='pending' && !decisions[row.id]?.busy && row.runId).reduce((groups,row)=>{(groups[row.runId] ||= []).push(row);return groups},{})).filter(rows=>rows.length>1)
  const grouped=new Set(groups.flatMap(rows=>rows.map(row=>row.id)))
  return <section className="md-chat-approvals" aria-label={t('费用确认')}>
    {onBatch && groups.map(rows=>{
      const quotes=rows.map(row=>row.quote),currency=quotes[0]?.currency
      const known=Boolean(currency) && quotes.every(q=>q?.known!==false && q?.currency===currency && Number.isFinite(Number(q.price)) && q.price!=='' && q.price!=null)
      const total=known ? (currency==='CNY'?'¥':currency || '')+quotes.reduce((sum,q)=>sum+Number(q.price),0).toFixed(2) : t('部分费用按实际用量结算')
      return <div className="md-approval-card" key={'batch-'+rows[0].runId}><header><strong>{t('本轮费用确认')}</strong><span>{rows.length} 项</span></header><p>{total}</p><footer><button className="md-btn" onClick={()=>onBatch(rows,false)}>{t('全部拒绝')}</button><button className="md-btn is-primary" onClick={()=>onBatch(rows,true)}>{t('全部确认')}（{rows.length} 项{known?'，'+t('合计')+total:''}）</button></footer></div>
    })}
    {approvals.map(approval=>{
      const info=approvalDisplay(approval,project),action=decisions[approval.id] || {},view=approvalState(approval,project,action)
      return <article className={'md-approval-card'+(view.compact ? ' is-compact' : '')} key={approval.id} aria-label={t('费用确认：{name}',{name:t(info.title)})} aria-busy={Boolean(action.busy)}>
        <header><strong>{t(info.title)}</strong><span>{t(view.status)}</span></header>
        {info.subject && <p className="md-approval-subject">{info.subject}{info.subjects.length>1 && t(' 等 {n} 份作品',{n:info.subjects.length})}</p>}
        <p className="md-approval-meta">{[info.model,info.frameCount && t('{n} 个采样画面',{n:info.frameCount}),info.range && t('{range} 秒',{range:info.range}),
          info.duration != null && t('{n} 秒',{n:info.duration}),info.resolution,info.ratio].filter(Boolean).join(' · ')}</p>
        {!view.compact && <p className="md-approval-price">{t('费用')} · {t(info.price)}</p>}
        <details className="md-approval-more"><summary>{t('查看详情')}</summary>
          <dl><dt>{t('账号')}</dt><dd>{info.account || t('当前配置账号')}</dd>
            {info.subjects.length>1 && <><dt>{t('范围')}</dt><dd>{info.subjects.map(ref=><div key={ref.resourceId}>{ref.title || ref.resourceId}</div>)}</dd></>}
            {view.compact && <><dt>{t('费用')}</dt><dd>{t(info.price)}</dd></>}
            {info.reason && <><dt>{t('原因')}</dt><dd>{info.reason}</dd></>}
            {info.prompt && <><dt>{t('提示词')}</dt><dd className="md-approval-prompt">{info.prompt}</dd></>}
            {Object.keys(info.parameters).length>0 && <><dt>{t('参数')}</dt><dd><pre>{JSON.stringify(info.parameters,null,2)}</pre></dd></>}
          </dl>
        </details>
        {(action.error || view.error) && <p className="md-msg-error" role="alert">{action.error || view.error}</p>}
        {(!onBatch || !grouped.has(approval.id)) && (view.canApprove || view.canReject || view.canRetry) && <footer>
          {view.canReject && <button type="button" className="md-btn is-quiet" onClick={()=>onDecide(approval,false)}>{t(view.compact ? '取消本次操作' : '拒绝')}</button>}
          {(view.canApprove || view.canRetry) && <button type="button" className="md-btn is-primary" onClick={()=>onDecide(approval,true)}>
            {t(view.canRetry ? '重试执行' : info.generation ? '确认费用并生成' : '允许并执行')}
          </button>}
        </footer>}
      </article>
    })}
  </section>
}
