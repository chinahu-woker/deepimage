import React from 'react'
import { Icon } from './ui.jsx'
import { t } from './i18n.js'
import { ThoughtLine, CallChip } from './agent-activity.jsx'

const toolLabels={studio_project:'读取项目与素材',studio_resource:'读取作品版本',studio_composition:'组织创作作品',studio_canvas:'画布操作',studio_document:'作品编辑',studio_timeline:'时间线操作',studio_inspect:'检查与修复产物',read_workbench_skill:'加载创作技能',read_image:'查看图片',generate_image:'图片生成操作',generate_video:'视频生成操作',studio_generate:'准备生成确认',studio_wait_approval:'等待费用确认'}

export function ExecutionSteps({receipts}) {
  if(!receipts.length)return null
  const durationMs=receipts.reduce((sum,row)=>sum+(row.durationMs || 0),0)
  return <ThoughtLine label={t('执行 {n} 个操作',{n:receipts.length})} failed={receipts.some(row=>row.status === 'error')} durationMs={durationMs || undefined}>
    {receipts.map((receipt,index)=><CallChip key={receipt.callId || index}
      label={t(toolLabels[receipt.tool] || toolLabels[receipt.text.split(' · ')[0]] || receipt.text)}
      status={receipt.status || 'done'} durationMs={receipt.durationMs}/>)}
  </ThoughtLine>
}

export function MessageErrors({errors,reply=''}) {
  if(!errors?.length)return null
  const rows=errors.map(value=>String(value))
  const parsed=rows.map(value=>{try{return JSON.parse(value.slice(value.indexOf('{')))}catch{return null}})
  if(!parsed.some(Boolean) && rows.every(value=>value.length<200))return rows.map((error,index)=><p key={index} className="md-msg-error">{error === 'data/args/direction must be equal to one of the allowed values' ? t('助手传入的画布操作方向无效，这一步未执行。') : error}</p>)
  const first=parsed.find(Boolean)
  const summary=parsed.some(error=>error?.code === 'RUN_STOPPED') ? '任务已停止，已有结果保留。'
    : (typeof first?.message === 'string' && first.message.trim()) || (first?.code === 'REVISION_CONFLICT' ? '画布内容已变化，本次修改未应用。'
      : first?.code === 'INVALID_ARGUMENT' ? '部分操作参数不匹配，本轮未完成。'
        : '部分操作未完成，请查看详情。')
  return <div className="md-message-failure" role="status">{!reply.includes(summary) && <p>{t(summary)}</p>}
    <details><summary>{t('查看错误详情（{n}）',{n:errors.length})}</summary><pre>{rows.join('\n\n')}</pre></details>
  </div>
}
