import React from 'react'
import { request,useDesk } from '../desk.js'
import { Icon,Dialog } from '../ui.jsx'
import { renderDocumentSvg } from '../../src/studio/page-renderer.js'

const labels={text:'文档',image:'图片',video:'视频',audio:'音频',poster:'海报',presentation:'PPT',timeline:'剪辑工程',document:'文件',web:'网页 / UI'}

function OutputCard({receipt,projectId,onReceipt,expanded=false}) {
  const [resource,setResource]=React.useState(null),[error,setError]=React.useState('')
  const [pageIndex,setPageIndex]=React.useState(0),[textOffset,setTextOffset]=React.useState(0)
  const [webPreview,setWebPreview]=React.useState('')
  React.useEffect(()=>{
    if(resource?.kind !== 'web')return
    let active=true
    void request(`v2/projects/${encodeURIComponent(projectId)}/resources/${encodeURIComponent(receipt.resourceId)}/versions/${encodeURIComponent(receipt.versionId)}/web`)
      .then(value=>{if(active)setWebPreview(value.html)}).catch(error=>{if(active)setError(error.message)})
    return()=>{active=false}
  },[resource?.versionId,projectId,receipt.resourceId,receipt.versionId])
  React.useEffect(()=>{
    let active=true
    setResource(null);setError('')
    void request(`v2/projects/${encodeURIComponent(projectId)}/resources/${encodeURIComponent(receipt.resourceId)}?versionId=${encodeURIComponent(receipt.versionId)}&offset=${textOffset}`)
      .then(({resource})=>{if(active)setResource(resource)}).catch(error=>{if(active)setError(error.message)})
    return()=>{active=false}
  },[projectId,receipt.resourceId,receipt.versionId,textOffset])
  const snapshot=resource?.snapshot
  const pages=snapshot?.content?.pages || []
  const page=pages[Math.min(pageIndex,pages.length-1)]
  const kind=resource?.kind || receipt.kind
  const media=snapshot?.media?.[0] || snapshot?.asset
  const mediaUrl=new URL(`media-desk/v2/projects/${encodeURIComponent(projectId)}/resources/${encodeURIComponent(receipt.resourceId)}/versions/${encodeURIComponent(receipt.versionId)}/media`,document.baseURI).href
  const text=snapshot?.text || snapshot?.data?.text || snapshot?.data?.prompt || (snapshot?.document ? snapshot.document.name || '剪辑工程版本快照' : '')
  const version=resource && resource.versions.length-resource.versions.findIndex(row=>row.versionId === resource.versionId)
  const editable=resource?.nodeId && resource?.canvasId || resource?.documentId || resource?.webDocumentId
  return <article className={`md-resource-output${expanded ? ' is-expanded' : ''}`}>
    <header><Icon name={kind === 'video' || kind === 'timeline' ? 'film' : kind === 'image' || page ? 'image' : 'list'} size={15}/>
      <strong>{receipt.title || resource?.title || '创作产物'}</strong><small>{labels[kind] || '作品'}{version ? ` · v${version}` : ''}</small></header>
    {webPreview ? <iframe className="md-resource-web" title="网页作品版本预览" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={webPreview}/>
      : page ? <div className="md-resource-page" dangerouslySetInnerHTML={{__html:renderDocumentSvg(page)}}/>
      : media && kind === 'image' ? <img src={mediaUrl} alt={receipt.title || '创作图片'} loading="lazy"/>
        : media && kind === 'video' ? <video src={mediaUrl} controls preload="none"/>
          : media && kind === 'audio' ? <audio src={mediaUrl} controls preload="none"/>
            : text ? <p>{expanded ? String(text) : String(text).slice(0,260)}</p> : null}
    {expanded && pages.length>1 && <nav className="md-resource-pagination" aria-label="作品版本页面">
      <button type="button" disabled={pageIndex === 0} onClick={()=>setPageIndex(index=>index-1)}>上一页</button><span>{pageIndex+1} / {pages.length} 页</span>
      <button type="button" disabled={pageIndex>=pages.length-1} onClick={()=>setPageIndex(index=>index+1)}>下一页</button></nav>}
    {expanded && snapshot?.textFile && snapshot.textLength>8000 && <nav className="md-resource-pagination" aria-label="版本正文分页">
      <button type="button" disabled={!textOffset} onClick={()=>setTextOffset(offset=>Math.max(0,offset-8000))}>上一段</button><span>{textOffset+1}–{textOffset+(snapshot.text?.length || 0)} / {snapshot.textLength} 字</span>
      <button type="button" disabled={snapshot.nextOffset == null} onClick={()=>setTextOffset(snapshot.nextOffset)}>下一段</button></nav>}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
    <footer>{resource ? <span>{resource.currentVersionId === resource.versionId ? '当前采用版本' : '本轮产物快照 · 已有后续版本'}</span> : <span>{error ? '原回执已保留' : '正在读取产物…'}</span>}
      {editable && onReceipt && <button type="button" onClick={()=>onReceipt('resource-edit',{...receipt,...resource})}>{resource.currentVersionId === resource.versionId ? '在画布继续编辑' : '编辑当前版本'}<Icon name="upRight" size={12}/></button>}
      {media && !editable && <a href={mediaUrl} download>下载</a>}
      {snapshot?.textFile && <a href={mediaUrl} download={`${resource.title}.md`}>下载原文</a>}
      {snapshot?.document && <a href={mediaUrl} download={`${resource.title}.json`}>下载此版本工程</a>}
    </footer>
  </article>
}

export function ResourceViewer({reference,projectId,onClose,onReceipt}) {
  return <Dialog title="作品版本快照" onClose={onClose} width={760} sectioned>
    <div className="md-dialog-body md-resource-viewer"><OutputCard key={reference.resourceId+reference.versionId} receipt={reference} projectId={projectId} expanded onReceipt={(target,receipt)=>{onClose();void onReceipt(target,receipt)}}/></div>
  </Dialog>
}

export function ResourceOutputs({receipts,projectId,turnId,onReceipt,collapsed=false}) {
  const generated=useDesk(state=>state.projectArtifacts?.[projectId]?.[turnId])
  const outputs=[...new Map([...receipts,...(generated || [])].filter(row=>row.resourceId && row.versionId).map(row=>[row.resourceId+':'+row.versionId,row])).values()]
  if(!outputs.length || !projectId)return null
  return <details className="md-resource-outputs" open={collapsed ? undefined : true}><summary>本轮产物 <span>{outputs.length}</span></summary>
    <div>{outputs.map(receipt=><OutputCard key={receipt.resourceId+':'+receipt.versionId} receipt={receipt} projectId={projectId} onReceipt={onReceipt}/>)}</div>
  </details>
}

export function ResourceReferences({references,onReceipt}) {
  if(!references?.length)return null
  return <div className="md-resource-references" aria-label="本条指令引用的对象版本">{references.map(ref=><button type="button" key={ref.resourceId+ref.versionId}
    disabled={!onReceipt} title={`${ref.title} · 已固定发送时的版本`} onClick={()=>onReceipt?.('resource',ref)}><Icon name="link" size={12}/><span>{ref.title}</span><small>版本快照</small></button>)}</div>
}
