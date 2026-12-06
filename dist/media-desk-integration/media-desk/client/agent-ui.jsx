import React from 'react'
import { Icon } from './ui.jsx'
import { t } from './i18n.js'
import css from './agent-ui.css'
import { ThoughtLine, CallChip } from './agent-activity.jsx'

// Original implementation using the host theme and existing task state.
// Visual and interaction reference: https://www.rareui.com/components
export function AgentAppearance() {
  return <style>{css}</style>
}

export function AgentPrompt({children}) {
  const [expanded,setExpanded]=React.useState(false)
  const [overflow,setOverflow]=React.useState(false)
  const content=React.useRef(null)
  const id=React.useId()
  React.useLayoutEffect(()=>{
    const element=content.current
    const measure=()=>setOverflow(element.scrollHeight>parseFloat(getComputedStyle(element).lineHeight)*4+1)
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(element)
    return()=>observer.disconnect()
  },[children])
  return <div className="md-agent-prompt" data-expanded={expanded}>
    <div id={id} ref={content} className="md-agent-prompt-text">{children}</div>
    {overflow && <button type="button" className="md-agent-prompt-toggle" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(value=>!value)}>
      {t(expanded ? '收起' : '展开')}<Icon name="chevD" size={13}/>
    </button>}
  </div>
}

export function AgentCopyButton({text}) {
  const [state,setState]=React.useState('idle')
  const reset=React.useRef(null)
  React.useEffect(()=>()=>clearTimeout(reset.current),[])
  async function copy() {
    clearTimeout(reset.current)
    try { await navigator.clipboard.writeText(text);setState('copied') }
    catch { setState('error') }
    reset.current=setTimeout(()=>setState('idle'),2200)
  }
  const label=t(state === 'copied' ? '已复制' : state === 'error' ? '复制失败，请重试' : '复制回复')
  return <button type="button" className="md-agent-copy" onClick={copy} title={label} aria-label={label}>
    <Icon name={state === 'copied' ? 'check' : 'copy'} size={14}/>
    {state !== 'idle' && <span role="status">{label}</span>}
  </button>
}

export function AgentStatus({label,status,steps=[],stopping=false,startedAt}) {
  const waiting=['queued','awaiting_approval','awaiting_generation'].includes(status)
  const calls=steps.filter(step=>step.type === 'tool').slice(-6)
  return <div className="md-agent-status" role="status" aria-live="polite">
    <ThoughtLine label={label} working={!stopping} waiting={waiting || stopping} startedAt={startedAt}>
      {calls.length ? calls.map((step,index)=><CallChip key={step.callId || index} label={step.label || step.tool}
        status={stopping && (!step.status || step.status === 'running') ? 'idle' : step.status || 'running'} startedAt={step.at} endedAt={step.endedAt}/>) : null}
    </ThoughtLine>
  </div>
}
