import React from 'react'
import { request,toast } from '../desk.js'
import { DocumentEditor } from './DocumentEditor.jsx'
import { WebEditor } from './WebEditor.jsx'
import css from './studio.css'

export function ProjectOverlays({projectId,foreground,refresh}) {
  const [documentId,setDocumentId]=React.useState('')
  const [webId,setWebId]=React.useState(''),[webViewport,setWebViewport]=React.useState(null)
  const creatingWorks=React.useRef(new Set())
  const base=`v2/projects/${encodeURIComponent(projectId)}/`
  React.useEffect(() => {
    if(!foreground)return
    let listening=true
    const openWork=(event,collection,select)=>{
      const detail=event.detail
      if(detail.projectId !== projectId)return
      if(detail.documentId){select(detail.documentId);return}
      const key=JSON.stringify([projectId,detail.canvasId,detail.nodeId])
      if(!detail.nodeId || creatingWorks.current.has(key))return
      creatingWorks.current.add(key)
      void Promise.resolve(detail.flush?.()).then(()=>request(base+collection,{binding:{canvasId:detail.canvasId,nodeId:detail.nodeId,connectionId:detail.connectionId,savedCanvas:Boolean(detail.flush)}})).then(({document})=>{if(listening)select(document.id)})
        .catch(error=>toast(error.message,{error:true})).finally(()=>creatingWorks.current.delete(key))
    }
    const open=event=>openWork(event,'documents',setDocumentId)
    const openWeb=event=>openWork(event,'web-documents',id=>{setWebViewport(event.detail.viewport);setWebId(id)})
    window.addEventListener('studio:open-document',open)
    window.addEventListener('studio:open-web',openWeb)
    return () => {listening=false;window.removeEventListener('studio:open-document',open);window.removeEventListener('studio:open-web',openWeb)}
  },[foreground,projectId,base,refresh])
  return <>
    <style>{css}</style>
    {documentId && <div className="md-document-overlay"><DocumentEditor key={documentId} projectId={projectId} documentId={documentId} onClose={() => {setDocumentId('');void refresh()}}/></div>}
    {webId && <div className="md-document-overlay"><WebEditor key={webId} projectId={projectId} documentId={webId} initialViewport={webViewport} onClose={()=>{setWebId('');void refresh()}}/></div>}
  </>
}
