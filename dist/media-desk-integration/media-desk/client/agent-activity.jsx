import React from 'react'
import { Icon } from './ui.jsx'
import { t } from './i18n.js'

// Thought Line / Call Chip interaction reference: reactbits.dev/micro.
// Use the real task clock and outcome; an indeterminate sweep is not a percent.
function ActivityClock({startedAt, endedAt, running, durationMs}) {
  const timer = React.useRef(null)
  const fallbackStart = React.useRef(Date.now())
  React.useEffect(() => {
    const start = Date.parse(startedAt) || fallbackStart.current
    const paint = () => {
      const ms = durationMs ?? Math.max(0, (Date.parse(endedAt) || Date.now()) - start)
      if (timer.current) timer.current.textContent = ms < 60000 ? (ms / 1000).toFixed(1) + 's' : Math.floor(ms / 60000) + 'm ' + Math.floor(ms % 60000 / 1000) + 's'
    }
    if (!running && !endedAt && durationMs == null) return
    paint()
    if (!running) return
    let interval, visible=true
    const sync=()=>{
      clearInterval(interval)
      if(visible && !document.hidden){paint();interval=setInterval(paint,100)}
    }
    const observer=typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting !== false;sync()}) : null
    if(timer.current)observer?.observe(timer.current)
    document.addEventListener('visibilitychange',sync)
    sync()
    return () => {clearInterval(interval);observer?.disconnect();document.removeEventListener('visibilitychange',sync)}
  }, [startedAt, endedAt, running, durationMs])
  return <span ref={timer} className="md-activity-clock" aria-hidden="true"/>
}

export function CallChip({label, status='running', startedAt, endedAt, durationMs}) {
  const icon = status === 'done' ? 'check' : status === 'error' ? 'close' : status === 'idle' ? 'clock' : 'bolt'
  return <span className="md-call-chip" data-status={status} aria-label={label + ' · ' + t(({running:'执行中',done:'已完成',error:'失败',idle:'等待执行'})[status])}>
    <span className="md-call-chip-fill" aria-hidden="true"/>
    <span className="md-call-chip-glyph" aria-hidden="true"><Icon name={icon} size={13}/></span>
    <span className="md-call-chip-label">{label}</span>
    <ActivityClock {...{startedAt,endedAt,durationMs}} running={status === 'running'}/>
  </span>
}

export function ThoughtLine({label, working=false, failed=false, waiting=false, startedAt, endedAt, durationMs, children}) {
  const [expanded, setExpanded] = React.useState(working)
  React.useEffect(() => setExpanded(working), [working])
  const bodyId = React.useId()
  const head = <>
    <span className="md-thought-glyph" aria-hidden="true"><Icon name={waiting ? 'clock' : failed ? 'close' : working ? 'spark' : 'check'} size={15}/></span>
    <span className="md-thought-label">{label}</span>
    <ActivityClock {...{startedAt,endedAt,durationMs}} running={working && !waiting}/>
    {children && <Icon name="chevD" size={12}/>}
  </>
  return <div className="md-thought-line" data-working={working && !waiting} data-failed={failed} data-expanded={expanded}>
    {children ? <button type="button" className="md-thought-head" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded(value => !value)}>{head}</button>
      : <div className="md-thought-head" role="status">{head}</div>}
    {children && <div id={bodyId} className="md-thought-body" hidden={!expanded}>{children}</div>}
  </div>
}


export function generationJobsForThread(project,threadId='main') {
  const runs=new Map((project?.runs || []).filter(run=>(run.threadId || 'main') === threadId).map(run=>[run.id,run]))
  return (project?.jobs || []).filter(job=>runs.has(job.request?.runId))
    .map(job=>({...job,stopped:runs.get(job.request.runId)?.status === 'cancelled'}))
    .sort((a,b)=>String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
}

export function GenerationCalls({jobs=[]}) {
  if(!jobs.length)return null
  const labels={awaiting_approval:'等待确认',queued:'已排队',submitting:'提交中',processing:'生成中',waiting:'查询原任务',checking:'检查产物',completed:'已完成',failed:'失败',cancelled:'已取消',unknown:'待核对',needs_attention:'需要处理'}
  return <div className="md-generation-calls" aria-label={t('生成进度')}>
    {jobs.map(job=>{
      const terminal=['completed','failed','cancelled','unknown','needs_attention'].includes(job.status)
      const replaced=Boolean(job.request?.replacedByJobId)
      const stoppedTracking=Boolean(job.request?.stoppedTracking)
      const status=job.stopped || replaced || stoppedTracking ? 'idle' : job.status === 'completed' ? 'done' : ['failed','unknown','needs_attention'].includes(job.status) ? 'error' : ['awaiting_approval','queued','cancelled'].includes(job.status) ? 'idle' : 'running'
      const label=t(({video:'视频生成',image:'图片生成',audio:'音频生成'})[job.kind] || '生成任务') + ' · ' + t(replaced ? '原结果未知，已发起重试' : stoppedTracking ? '原结果未知，已停止追踪' : job.stopped ? '已停止，原任务保留待核对' : labels[job.status] || job.status)
      return <CallChip key={job.id} label={label} status={status} startedAt={job.createdAt} endedAt={terminal ? job.endedAt || job.updatedAt : undefined}/>
    })}
  </div>
}
