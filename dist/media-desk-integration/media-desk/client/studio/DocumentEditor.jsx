import {bindElementEditor,selectElement} from './element-selection.js'
import React from 'react'
import { PageSurface } from './PageSurface.jsx'
import { request,toast } from '../desk.js'
import { Dialog } from '../ui.jsx'
import { BackToCanvas } from './BackToCanvas.jsx'

const base=id => `v2/projects/${encodeURIComponent(id)}/documents`
const fresh=type => ({id:crypto.randomUUID(),type,x:100,y:280,width:500,height:160,
  ...(type === 'text' ? {text:'输入文字',fontSize:64,fontFamily:'Arial',fill:'#18181b',lineHeight:1.2} : {shape:'rect',fill:'#dbeafe'})})

export function DocumentEditor({projectId,documentId,onClose}) {
  const [saved,setSaved]=React.useState(null),[draft,setDraft]=React.useState(null),[pageIndex,setPageIndex]=React.useState(0),[selected,setSelected]=React.useState(null)
  const [busy,setBusy]=React.useState(false),[error,setError]=React.useState(''),[conflict,setConflict]=React.useState(false)
  const [leaving,setLeaving]=React.useState(false)
  const lockEditor=React.useCallback(body => {if(body)body.inert=busy},[busy])
  const dirty=Boolean(draft && saved && JSON.stringify(draft) !== JSON.stringify(saved))
  const latest=React.useRef({dirty});latest.current={dirty,draft,saved,busy,conflict}
  React.useEffect(()=>bindElementEditor(projectId,async()=>{const state=latest.current;if(state.busy || state.conflict)throw new Error('请先完成当前保存或解决版本冲突。');if(!state.dirty)return;setBusy(true);try{const {document}=await request(base(projectId)+'/'+documentId,{title:state.draft.title,content:state.draft.content,baseRevision:state.saved.revision});setSaved(document);setDraft(current=>current===state.draft?document:current)}catch(error){setError(error.message);throw error}finally{setBusy(false)}}),[projectId,documentId])
  React.useEffect(()=>{const page=draft?.content.pages[Math.min(pageIndex,draft.content.pages.length-1)];selectElement(projectId,page&&selected?{documentId,pageId:page.id,elementIds:[selected]}:null)},[projectId,documentId,draft?.revision,pageIndex,selected])
  const load=React.useCallback(async () => {const {document}=await request(base(projectId)+'/'+documentId);if(!document)throw new Error('作品已不存在。');setSaved(document);setDraft(document);setConflict(false);setSelected(null)},[projectId,documentId])
  React.useEffect(() => {void load().catch(error => setError(error.message))},[load])
  React.useEffect(() => {
    const prevent=event => {if(latest.current.dirty){event.preventDefault();event.returnValue=''}}
    window.addEventListener('beforeunload',prevent);return () => window.removeEventListener('beforeunload',prevent)
  },[])
  if(!draft)return <section className="md-document-editor"><header className="md-document-toolbar"><BackToCanvas onClick={onClose}/><span role={error ? 'alert' : 'status'}>{error || '正在打开作品…'}</span></header></section>
  const index=Math.min(pageIndex,draft.content.pages.length-1),page=draft.content.pages[index],element=page.elements.find(row => row.id === selected)
  const updatePage=value => setDraft({...draft,content:{...draft.content,pages:draft.content.pages.map((row,i) => i === index ? value : row)}})
  const patch=values => updatePage({...page,elements:page.elements.map(row => row.id === selected ? {...row,...values} : row)})
  async function save() {
    const {document}=await request(base(projectId)+'/'+documentId,{title:draft.title,content:draft.content,baseRevision:saved.revision})
    setSaved(document);setDraft(document);setConflict(false);return document
  }
  async function perform(action) {
    if(busy)return;setBusy(true);setError('')
    try {await action()} catch(error) {setError(error.message);if(error.status === 409)setConflict(true)} finally{setBusy(false)}
  }
  const close=() => {if(dirty)setLeaving(true);else onClose()}
  return <section className="md-document-editor" aria-label={draft.kind === 'presentation' ? 'PPT 编辑器' : '海报编辑器'}>
    <header className="md-document-toolbar">
      <BackToCanvas onClick={close} disabled={busy}/>
      <input aria-label="作品标题" disabled={busy} value={draft.title} onChange={event => setDraft({...draft,title:event.target.value})}/>
      <span role="status">{dirty ? '有未保存修改' : `已保存 · 版本 ${saved.revision}`}</span>
      <button className="md-btn is-small" disabled={busy} onClick={() => perform(async () => {const current=dirty ? await save() : saved;const {document}=await request(base(projectId)+'/'+documentId+'/undo',{baseRevision:current.revision});setSaved(document);setDraft(document)})}>撤销</button>
      <button className="md-btn is-small" disabled={busy || dirty} onClick={() => perform(async () => {const {document}=await request(base(projectId)+'/'+documentId+'/redo',{baseRevision:saved.revision});setSaved(document);setDraft(document)})}>重做</button>
      <button className="md-btn is-small is-primary" disabled={busy || !dirty || conflict} onClick={() => perform(save)}>保存</button>
      <select aria-label="导出作品" value="" disabled={busy} onChange={event => {const format=event.target.value;if(format)void perform(async () => {
        const current=dirty ? await save() : saved
        if(format === 'motion') {await request(`v2/projects/${encodeURIComponent(projectId)}/motion`,{documentId,baseRevision:current.revision,pageSeconds:3});toast('已开始本地动效渲染，可在执行记录查看进度。');return}
        const {asset}=await request(base(projectId)+'/'+documentId+'/export',{format,pageId:page.id});const link=document.createElement('a');link.href=asset.filePath;link.download=asset.title;link.click()
      })}}><option value="">导出</option>{draft.kind === 'presentation' && <option value="pptx">可编辑 PPTX</option>}<option value="pdf">PDF</option><option value="png">当前页 PNG</option><option value="svg">当前页 SVG</option><option value="motion">本地动效视频</option></select>
    </header>
    {leaving && <Dialog title="返回画布前保存修改？" onClose={()=>{if(!busy)setLeaving(false)}}>
      <p>「{draft.title}」有未保存的修改。</p>
      <div className="md-form-foot">
        <button className="md-btn" disabled={busy} onClick={()=>setLeaving(false)}>继续编辑</button>
        <button className="md-btn" disabled={busy} onClick={onClose}>放弃修改并返回</button>
        <button className="md-btn is-primary" disabled={busy || conflict} onClick={()=>perform(async()=>{
          try {await save();onClose()} finally {setLeaving(false)}
        })}>保存并返回画布</button>
      </div>
    </Dialog>}
    {error && <div className="md-document-notice" role="alert">{error}{conflict && <><button className="md-btn" onClick={() => perform(load)}>读取最新作品</button><button className="md-btn" onClick={() => {
      const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(draft)],{type:'application/json'}));link.download=draft.title+'-未提交草稿.json';link.click();setTimeout(() => URL.revokeObjectURL(link.href),1000)
    }}>保留我的草稿</button></>}</div>}
    <div className="md-document-body" ref={lockEditor} aria-busy={busy}>
      <aside className="md-page-list" aria-label="页面列表">{draft.content.pages.map((row,i) => <button key={row.id} className={i === index ? 'is-active' : ''} onClick={() => {setPageIndex(i);setSelected(null)}}>第 {i+1} 页</button>)}
        <button onClick={() => {const next={...page,id:crypto.randomUUID(),elements:[]};setDraft({...draft,content:{...draft.content,pages:[...draft.content.pages,next]}});setPageIndex(draft.content.pages.length)}}>＋ 新增页面</button>
      </aside>
      <PageSurface key={page.id} page={page} selected={selected} onSelect={setSelected} onChange={updatePage}/>
      <aside className="md-page-inspector" aria-label="元素与图层">
        <div className="md-page-add"><button className="md-btn" onClick={() => {const row=fresh('text');updatePage({...page,elements:[...page.elements,row]});setSelected(row.id)}}>文字</button>
          <button className="md-btn" onClick={() => {const row=fresh('shape');updatePage({...page,elements:[...page.elements,row]});setSelected(row.id)}}>形状</button>
          <label className="md-btn">图片<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => {const file=event.target.files?.[0];if(file)void perform(async () => {
            const response=await fetch('media-desk/upload',{method:'POST',headers:{'content-type':file.type},body:file});const data=await response.json();if(!response.ok)throw new Error(data.error);const row={...fresh('image'),src:data.material?.src || data.src,width:400,height:300};if(!row.src)throw new Error('图片未保存。');updatePage({...page,elements:[...page.elements,row]});setSelected(row.id)
          })}}/></label>
        </div>
        <label>页面背景<input type="color" value={page.background} onChange={event => updatePage({...page,background:event.target.value})}/></label>
        {element && <>
          <h3>{element.type === 'text' ? '文字' : element.type === 'image' ? '图片' : '形状'}</h3>
          {element.type === 'text' && <><textarea aria-label="文字内容" rows="5" value={element.text} onChange={event => patch({text:event.target.value})}/><label>字号<input type="number" min="4" max="500" value={element.fontSize} onChange={event => patch({fontSize:Number(event.target.value)})}/></label></>}
          {['x','y','width','height','rotation'].map((key,i) => <label key={key}>{['横坐标','纵坐标','宽度','高度','旋转'][i]}<input type="number" value={Math.round(element[key] || 0)} onChange={event => patch({[key]:Number(event.target.value)})}/></label>)}
          {element.type !== 'image' && <label>颜色<input type="color" value={element.fill || '#18181b'} onChange={event => patch({fill:event.target.value})}/></label>}
          <button className="md-btn" onClick={() => updatePage({...page,elements:page.elements.filter(row => row.id !== element.id)})}>删除元素</button>
        </>}
        <h3>图层</h3>{[...page.elements].reverse().map(row => <button key={row.id} aria-pressed={row.id === selected} onClick={() => setSelected(row.id)}>{row.text?.slice(0,24) || row.type}</button>)}
        <label>备注<textarea rows="3" value={page.notes} onChange={event => updatePage({...page,notes:event.target.value})}/></label>
      </aside>
    </div>
  </section>
}
