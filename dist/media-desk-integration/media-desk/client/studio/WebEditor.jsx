import {bindElementEditor,selectElement} from './element-selection.js'
import React from 'react'
import { request,toast } from '../desk.js'
import { BackToCanvas } from './BackToCanvas.jsx'
import { validWebViewport } from '../../src/studio/viewport-size.js'
import { renderWebDocument } from '../../src/studio/web-preview.js'

const fields=['title','html','css','js']
const names={title:'标题',html:'HTML',css:'CSS',js:'JavaScript'}
const editable=doc=>Object.fromEntries(fields.map(key=>[key,doc[key] || '']))

function WebEditorPreview({source,size,width,selecting,onSelect}) {
  const frame=React.useRef(null),token=React.useRef(crypto.randomUUID())
  React.useEffect(()=>{const receive=event=>{if(event.source===frame.current?.contentWindow && event.data?.token===token.current && typeof event.data.domPath==='string')onSelect(event.data.domPath,event.data.domSignature)};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[onSelect])
  const bridge=selecting ? `<script>document.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();let node=event.target;const target=node;const path=[];while(node&&node!==document.body){const tag=node.tagName.toLowerCase();let index=1;for(let sibling=node.previousElementSibling;sibling;sibling=sibling.previousElementSibling)if(sibling.tagName===node.tagName)index++;path.unshift(tag+':nth-of-type('+index+')');node=node.parentElement;}parent.postMessage({token:${JSON.stringify(token.current)},domPath:'body'+(path.length?' > '+path.join(' > '):''),domSignature:target.tagName.toLowerCase()+'|'+[...target.attributes].map(row=>row.name+'='+row.value).sort().join('|')+'|'+(target.textContent || '').replace(/\\s+/g,' ').slice(0,500)},'*')},true)<\/script>` : ''
  const container=React.useRef(null)
  const [scale,setScale]=React.useState(0)
  React.useLayoutEffect(()=>{
    if(!size)return
    const element=container.current
    const observer=new ResizeObserver(([{contentRect}])=>{
      setScale(Math.min(1,contentRect.width/size.width,contentRect.height/size.height))
    })
    observer.observe(element)
    return ()=>observer.disconnect()
  },[size?.width,size?.height])
  return <div ref={container} className={'md-web-preview-scroll'+(size?' is-sized':'')}>
    <iframe ref={frame} title="网页作品隔离预览" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={source+bridge}
      style={size ? {width:size.width,height:size.height,transform:'translate(-50%, -50%) scale('+scale+')'} : {width}}/>
  </div>
}

export function WebEditor({projectId,documentId,initialViewport,onClose}) {
  const base=`v2/projects/${encodeURIComponent(projectId)}/web-documents/${encodeURIComponent(documentId)}`
  const storageKey=`studio-web-draft:${projectId}:${documentId}`
  const [saved,setSaved]=React.useState(null),[draft,setDraft]=React.useState(null),[assets,setAssets]=React.useState({})
  const [tab,setTab]=React.useState('html'),[view,setView]=React.useState('split'),[viewport,setViewport]=React.useState(validWebViewport(initialViewport) ? 'canvas' : '100%')
  const [preview,setPreview]=React.useState(''),[busy,setBusy]=React.useState(''),[error,setError]=React.useState(''),[restored,setRestored]=React.useState(false)
  const [conflict,setConflict]=React.useState(null),[leaving,setLeaving]=React.useState(false)
  const [attempt,setAttempt]=React.useState(0),[selecting,setSelecting]=React.useState(false)
  const latest=React.useRef(null);latest.current={draft,saved,busy,conflict}
  React.useEffect(()=>bindElementEditor(projectId,async()=>{const state=latest.current;if(state.busy || state.conflict)throw new Error('请先完成当前保存或解决版本冲突。');if(!state.draft || JSON.stringify(editable(state.saved))===JSON.stringify(state.draft))return;setBusy('save');try{const {document}=await request(base,{...state.draft,baseRevision:state.saved.revision});setSaved(document);setDraft(current=>current===state.draft?editable(document):current)}catch(error){setError(error.message);throw error}finally{setBusy('')}}),[projectId,base])
  const dirty=Boolean(saved && draft && JSON.stringify(editable(saved)) !== JSON.stringify(draft))
  React.useEffect(()=>{
    let active=true
    void Promise.all([request(base),request(base+'/preview')]).then(([result,preview])=>{
      if(!active)return
      setSaved(result.document);setAssets(preview.assets || {})
      let local
      try {local=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
      if(local?.draft && local.base && fields.every(key=>typeof local.draft[key] === 'string' && typeof local.base[key] === 'string')) {
        setDraft(editable(local.draft));setRestored(true)
        if(local.base.revision !== result.document.revision){setSaved(local.base);setConflict({latest:result.document,choices:{}})}
      }
      else setDraft(editable(result.document))
    }).catch(error=>{if(active)setError(error.message)})
    return()=>{active=false}
  },[base,storageKey,attempt])
  React.useEffect(()=>{
    if(!draft)return
    const timer=setTimeout(()=>setPreview(renderWebDocument(draft,assets)),350)
    try {if(dirty)sessionStorage.setItem(storageKey,JSON.stringify({draft,base:saved}));else sessionStorage.removeItem(storageKey)}catch{}
    return()=>clearTimeout(timer)
  },[draft,assets,dirty,saved,storageKey])
  React.useEffect(()=>{
    if(!dirty)return
    const warn=event=>{event.preventDefault();event.returnValue=''}
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  async function save(returnToCanvas=false) {
    if(busy || !dirty || conflict)return
    setBusy('save');setError('')
    try {
      const {document:doc}=await request(base,{...draft,baseRevision:saved.revision})
      setSaved(doc);setDraft(editable(doc));setRestored(false)
      try {sessionStorage.removeItem(storageKey)}catch{}
      if(returnToCanvas){onClose();return}
      const preview=await request(base+'/preview');setAssets(preview.assets || {})
    }catch(error){
      setLeaving(false);setError(error.message)
      if(error.status === 409 || /已被修改|REVISION_CONFLICT/.test(error.message)) {
        try{const {document:latest}=await request(base);setConflict({latest,choices:{}})}catch{}
      }
    }finally{setBusy('')}
  }
  async function exportHtml() {
    if(busy || dirty)return
    setBusy('export');setError('')
    try {
      const html=renderWebDocument(saved,assets)
      const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),link=document.createElement('a')
      link.href=url;link.download=saved.title+'.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
    }catch(error){setError(error.message)}finally{setBusy('')}
  }
  function merge() {
    const latest=conflict.latest,merged={}
    for(const key of fields) {
      const localChanged=draft[key] !== saved[key],remoteChanged=latest[key] !== saved[key]
      merged[key]=localChanged && remoteChanged && draft[key] !== latest[key] ? (conflict.choices[key] === 'server' ? latest[key] : draft[key]) : localChanged ? draft[key] : latest[key]
    }
    setSaved(latest);setDraft(merged);setConflict(null);setError('');setRestored(false)
    void request(base+'/preview').then(value=>setAssets(value.assets || {})).catch(error=>toast(error.message,{error:true}))
  }
  const conflicts=conflict ? fields.filter(key=>draft[key] !== saved[key] && conflict.latest[key] !== saved[key] && draft[key] !== conflict.latest[key]) : []
  function close(){if(dirty)setLeaving(!leaving);else onClose()}
  return <section className="md-web-editor" aria-label="网页与 UI 编辑器">
    <header className="md-document-toolbar">
      <BackToCanvas onClick={close} disabled={Boolean(busy)}/>
      <input aria-label="网页作品标题" value={draft?.title || ''} disabled={!draft || Boolean(busy)} onChange={event=>setDraft({...draft,title:event.target.value})}/>
      <span role="status">{saved ? `v${saved.revision} · ${dirty ? '未保存' : '已保存'}` : error ? '读取失败' : '正在读取…'}</span>
      {!saved && error && <button className="md-btn" onClick={()=>{setError('');setAttempt(value=>value+1)}}>重新读取</button>}
      <button className="md-btn" onClick={exportHtml} disabled={!saved || dirty || Boolean(busy)}>导出 HTML</button>
      <button className="md-btn is-primary" onClick={()=>save()} disabled={!dirty || Boolean(busy) || Boolean(conflict)}>{busy === 'save' ? '保存中…' : '保存'}</button>
    </header>
    {error && <p role="alert" className="md-web-notice is-error">{error}</p>}
    {restored && <p className="md-web-notice">已恢复本地未保存草稿。保存前会核对服务器版本。</p>}
    {leaving && <div className="md-web-notice" role="region" aria-label="返回画布前保存修改">网页还有未保存的修改。
      <button className="md-btn" disabled={Boolean(busy)} onClick={()=>setLeaving(false)}>继续编辑</button>
      <button className="md-btn" disabled={Boolean(busy)} onClick={()=>{
        try{sessionStorage.setItem(storageKey,JSON.stringify({draft,base:saved}))}
        catch{setError('此窗口无法保留草稿，请保存网页后再返回。');return}
        onClose()
      }}>保留草稿并返回画布</button>
      <button className="md-btn is-primary" disabled={Boolean(busy) || Boolean(conflict)} onClick={()=>save(true)}>保存并返回画布</button>
    </div>}
    {conflict && <div className="md-web-conflict" role="region" aria-label="合并网页版本">
      <strong>服务器已有 v{conflict.latest.revision}，请逐项选择冲突内容</strong>
      {conflicts.map(key=><div key={key}><h4>{names[key]}</h4><div className="md-web-comparison">
        {['local','server'].map(choice=><label key={choice}><span><input type="radio" name={'merge-'+key} checked={conflict.choices[key] === choice} onChange={()=>setConflict({...conflict,choices:{...conflict.choices,[key]:choice}})}/>{choice === 'local' ? '使用我的草稿' : '使用服务器版本'}</span><pre>{choice === 'local' ? draft[key] : conflict.latest[key]}</pre></label>)}
      </div></div>)}
      {!conflicts.length && <p>修改分布在不同字段，可以直接合并。</p>}
      <button className="md-btn is-primary" disabled={conflicts.some(key=>!conflict.choices[key])} onClick={merge}>采用以上合并，继续编辑</button>
    </div>}
    <nav className="md-web-controls" aria-label="编辑与预览设置">
      <div role="tablist" aria-label="代码语言">{['html','css','js'].map(key=><button key={key} role="tab" aria-selected={tab === key} onClick={()=>setTab(key)}>{names[key]}</button>)}</div>
<button className="md-btn" aria-pressed={selecting} onClick={()=>{setSelecting(!selecting);if(selecting)selectElement(projectId,null)}}>选择网页元素</button>
      <label>视图 <select value={view} onChange={event=>setView(event.target.value)}><option value="split">代码与预览</option><option value="code">代码</option><option value="preview">预览</option></select></label>
      <label>预览宽度 <select value={viewport} onChange={event=>setViewport(event.target.value)}>{validWebViewport(initialViewport) && <option value="canvas">画布 · {initialViewport.width} × {initialViewport.height}</option>}<option value="100%">自适应</option><option value="375px">手机 · 375</option><option value="768px">平板 · 768</option><option value="1280px">桌面 · 1280</option></select></label>
    </nav>
    {draft && <div className={'md-web-body is-'+view}>
      {view !== 'preview' && <textarea className="md-web-code" aria-label={names[tab]+' 代码'} value={draft[tab]} spellCheck={false} readOnly={Boolean(busy) || Boolean(conflict)} onChange={event=>setDraft({...draft,[tab]:event.target.value})}/>}
      {view !== 'code' && <WebEditorPreview selecting={selecting} onSelect={(domPath,domSignature)=>selectElement(projectId,{webDocumentId:documentId,domPath,domSignature})} source={preview} size={viewport==='canvas' ? initialViewport : null} width={viewport}/>}
    </div>}
  </section>
}
