import React from 'react'
import { getDesk,request,setDesk,sendChat,toast,openItem,useDesk } from './desk.js'
import { Icon } from './ui.jsx'
import { ScheduleDialog,unschedulePublication } from './publish.jsx'
import { publicationLabel } from './content-data.js'

const fields=item=>({title:item.title || '',body:item.body || '',tags:(item.tags || []).join(' ')})
export function ContentEditor({item,publishing,data,onClose,onPost}) {
  const [draft,setDraft]=React.useState(()=>fields(item)),[base,setBase]=React.useState(item.contentEntry.revision)
  const [busy,setBusy]=React.useState(false),[error,setError]=React.useState(''),[arrange,setArrange]=React.useState(false),[instruction,setInstruction]=React.useState('')
  const original=React.useRef(fields(item)),dirty=JSON.stringify(draft)!==JSON.stringify(original.current)
  const projectId=item.contentEntry.projectId,hasProject=useProject(projectId)
  React.useEffect(()=>{
    if(!dirty && item.contentEntry.revision !== base){const next=fields(item);original.current=next;setDraft(next);setBase(item.contentEntry.revision)}
  },[item,dirty,base])
  React.useEffect(()=>{if(!dirty)return;const warn=event=>{event.preventDefault();event.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty])
  const close=()=>{if(!busy && (!dirty || window.confirm('文案尚未保存，确定返回内容库吗？')))onClose()}
  const save=async()=>{
    if(!dirty)return item
    const result=await request('v2/content/update',{...draft,tags:draft.tags.split(/[\s,，]+/).filter(Boolean),itemId:item.id,baseRevision:base})
    setDesk({state:result.state});original.current=fields(result.item);setDraft(original.current);setBase(result.item.contentEntry.revision)
    return result.item
  }
  const act=async next=>{setBusy(true);setError('');try{await save();next?.();if(!next)toast('文案已保存。')}catch(error){setError(error.message)}finally{setBusy(false)}}
  const rewrite=async()=>{
    if(!instruction.trim())return
    setBusy(true);setError('')
    try {
      await save()
      const result=await sendChat(`请修改内容库草稿 ${JSON.stringify(item.id)} 的发布文案。用户要求：${instruction}\n先 studio_content.read 读取当前文案，再 studio_content.update 保存同一条目，携带最新 baseRevision。保留素材，不重新入库，不实际发布。`,{creative:true,projectId})
      if(!result)throw new Error('AI 修改未完成，原文案已保留。')
      const current=getDesk().state.items.find(row=>row.id === item.id)
      if(current){original.current=fields(current);setDraft(original.current);setBase(current.contentEntry.revision)}
      setInstruction('')
    }catch(error){setError(error.message)}finally{setBusy(false)}
  }
  const change=(key,value)=>setDraft(old=>({...old,[key]:value}))
  const kind=item.contentEntry.kind,src=item.media?.src
  return <section className="md-library-editor">
    <header><button type="button" className="md-btn" disabled={busy} onClick={close}>返回内容库</button><span className="md-grow" /><span className="md-muted">{dirty ? '有未保存的修改' : '已保存到内容库'}</span></header>
    <div className="md-library-editor-grid">
      <div className="md-library-preview">
        {src && kind === 'video' ? <video src={src} controls preload="metadata" /> : src && kind === 'audio' ? <audio src={src} controls preload="metadata" /> : src && kind === 'text' ? <a href={src} download>下载入库的原始文本</a> : src ? <img src={src} alt={item.title} /> : <p>文字内容</p>}
        {hasProject ? <button type="button" className="md-link-btn" disabled={busy || dirty} onClick={()=>{openItem(projectId);setDesk({view:'home',projectCanvasDestination:{itemId:projectId,canvasId:item.contentEntry.canvasId,nodeId:item.contentEntry.nodeId}})}}>查看来源画布 ↗</button> : <p className="md-muted">来源项目已移除，入库成品与文案仍可编辑和发布。</p>}
      </div>
      <div className="md-form">
        <label className="md-field"><span>发布标题</span><input aria-label="发布标题" value={draft.title} maxLength={180} disabled={busy} onChange={event=>change('title',event.target.value)} /></label>
        <label className="md-field"><span>发布正文</span><textarea aria-label="发布正文" value={draft.body} rows={12} maxLength={40000} disabled={busy} onChange={event=>change('body',event.target.value)} /></label>
        <label className="md-field"><span>标签（用空格分隔）</span><input aria-label="发布标签" value={draft.tags} disabled={busy} onChange={event=>change('tags',event.target.value)} /></label>
        {hasProject ? <div className="md-library-ai"><input aria-label="AI 修改要求" placeholder="例如：更口语化，突出制作过程" value={instruction} disabled={busy} onChange={event=>setInstruction(event.target.value)} /><button type="button" className="md-btn" disabled={busy || !instruction.trim()} onClick={rewrite}><Icon name="spark" />AI 改写并保存</button></div> : null}
        {error ? <p className="md-library-error" role="alert">{error}</p> : null}
        <div className="md-form-foot"><button type="button" className="md-btn" disabled={busy || !dirty} onClick={()=>act()}>保存文案</button><button type="button" className="md-btn is-primary" disabled={busy || !publishing} onClick={()=>act(()=>setArrange(true))}>排期 / 发布</button></div>
        {item.publications?.length ? <div className="md-library-publications"><p className="md-muted">平台版本独立保存；修改入库文案后，请在对应平台版本中更新已排期的文案。</p>{item.publications.map(post=><button type="button" className="md-btn" key={`${post.platform}:${post.id}`} disabled={busy || dirty} onClick={()=>onPost(post)}>{publicationLabel(post)} · 编辑平台版本</button>)}</div> : <p className="md-muted">草稿不会自动发布。选择账号和时间后提交发布安排。</p>}
      </div>
    </div>
    {arrange ? <ScheduleDialog item={item} date={new Date()} publishing={publishing} data={data} onClose={()=>setArrange(false)} onCancelled={target=>unschedulePublication(target,publishing,[item])} /> : null}
  </section>
}

function useProject(id) {
  // Keep provenance useful without requiring the creation project to survive.
  return useDesk(state=>state.state.items.some(item=>item.id === id))
}
