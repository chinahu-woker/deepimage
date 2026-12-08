import React from 'react'
import { request,toast,sendChat,setDesk } from '../desk.js'

const libraries=new Map()
function loadLibrary(version) {
  let link=document.querySelector('link[data-studio-canvas]')
  if (!link) {link=document.createElement('link');link.rel='stylesheet';link.dataset.studioCanvas='';document.head.append(link)}
  const href=new URL('media-desk/studio-canvas/web.css?v='+encodeURIComponent(version),document.baseURI).href
  if(link.href !== href) link.href=href
  if(!libraries.has(version))libraries.set(version,import(/* @vite-ignore */ new URL('media-desk/studio-canvas/canvas.js?v='+encodeURIComponent(version),document.baseURI).href).catch(error => {libraries.delete(version);throw error}))
  return libraries.get(version)
}

// This is a Vue canvas module mounted in the React workbench. The temporary
// contentWindow property keeps established card/selection events compatible;
// project tools use the authenticated host event stream, without an iframe.
export const NativeCanvasFrame=React.forwardRef(function NativeCanvasFrame({projectId,foreground,onLoad,title},forwarded) {
  const element=React.useRef(null),mounted=React.useRef(null),loaded=React.useRef(onLoad)
  loaded.current=onLoad
  const [error,setError]=React.useState('')
  const [attempt,retry]=React.useState(0)
  const recoverOnActivate=React.useRef(null)
  const cleanupWork=React.useRef(Promise.resolve())
  React.useImperativeHandle(forwarded,() => element.current)
  const active=React.useRef(foreground)
  React.useEffect(() => {active.current=foreground;mounted.current?.setActive(foreground);if(foreground)void recoverOnActivate.current?.()},[foreground])
  React.useEffect(() => {
    let stopped=false,events,instance,publishedState='',announcedState='',documentsKey='',syncing=false,resync=false,lastDocumentsCanvas='',lastSentAt=0,streamReady=false,revealed=false
    let mounting,remounting,publishing=Promise.resolve(),sequence=0,streamEpoch=0
    const host=element.current
    const rendererWork=new Set()
    const useRenderer=async action=>{
      const pending=action()
      rendererWork.add(pending)
      try{return await pending}finally{rendererWork.delete(pending)}
    }
    const reveal=()=>{if(!stopped && !revealed){revealed=true;loaded.current?.()}}
    const calls=new Map()
    const connectionId=crypto.randomUUID(),base=`v2/projects/${encodeURIComponent(projectId)}/`
    host.getStudioBinding=()=>({canvasId:instance?.state().canvasId,connectionId})
    const onAddToContent=async ({canvasId,nodeId})=>{
      const source=await request(base+'content/source',{canvasId,nodeId})
      setDesk({studioDock:true})
      const ok=await sendChat(`请为这份成品撰写发布标题、正文和标签，并直接加入内容库草稿。固定作品：${JSON.stringify(source)}。先 studio_content.inspect 核实该 resourceId/versionId，再 studio_content.save 保存同一固定版本。保留已有同一成品的入库记录，不实际发布，不重新生成素材。`,{creative:true,projectId,delivery:true,source:{canvasId,selectedNodeIds:[nodeId]}})
      if(!ok)throw new Error('入库请求未能发送，请重试。')
      toast('AI 正在整理发布文案，完成后会保存到内容库。')
    }
    const onAddToDraft=async ({canvasId,nodeId})=>{
      const saved=await request(base+'content/draft',{canvasId,nodeId})
      toast(saved?.replayed ? '该素材已在发布草稿中。' : '已直接添加到发布草稿。')
    }
    const disconnect=()=>navigator.sendBeacon(new URL('media-desk/'+base+'canvas/disconnect',document.baseURI),JSON.stringify({connectionId}))
    window.addEventListener('pagehide',disconnect)
    const announce=state => {
      const post=data => window.postMessage({...data,projectId},window.location.origin)
      post({type:'deepoperation:canvas-connected',connectionId})
      post({type:'deepoperation:canvas-workspace',directory:element.current?.dataset.directory})
      if(state?.canvasId)post({type:'deepoperation:active-canvas',...state})
    }
    const publish=(state,announceAgain=false) => {
      const serialized=JSON.stringify(state)
      const next=++sequence
      publishing=publishing.then(async()=>{
        if(stopped || !streamReady || next !== sequence)return false
        if(serialized !== publishedState || Date.now()-lastSentAt >= 60000) {
          const epoch=streamEpoch
          publishedState=''
          await request(base+'canvas/connect',{connectionId,state:{...state,sequence:next}})
          if(stopped || !streamReady || epoch !== streamEpoch)return false
          publishedState=serialized
          lastSentAt=Date.now()
        }
        if(next !== sequence)return false
        if(announceAgain || serialized !== announcedState) {announce(state);announcedState=serialized}
        if(state.ready && state.canvasId !== lastDocumentsCanvas)void syncDocuments()
        return true
      }).catch(error=>{if(!stopped)setError(error.message);return false})
      return publishing
    }
    host.syncStudioBinding=async canvasId=>{
      const renderer=instance
      const state=renderer?.state()
      if(!state?.ready || !state.active || state.canvasId !== canvasId || !streamReady) return false
      await publish(state)
      await publishing
      const current=renderer.state()
      return !stopped && streamReady && renderer===instance && current.ready && current.active &&
        current.canvasId===canvasId && publishedState===JSON.stringify(current)
    }
    async function syncDocuments(force=false) {
      if(stopped || remounting || !instance?.state().ready)return
      if(syncing){if(force)resync=true;return}
      const canvasId=instance.state().canvasId
      syncing=true
      try {
        const {documents,compositions=[],webDocuments=[]}=await request(base+'canvas/documents?preview=frame')
        if(stopped)return
        if(remounting || instance?.state().canvasId !== canvasId){resync=true;return}
        const key=JSON.stringify([canvasId,documents.map(doc => [doc.id,doc.revision,doc.canvasId,doc.nodeId]),compositions.map(row=>[row.id,row.revision,row.canvasId,row.nodeId,row.members]),webDocuments.map(row=>[row.id,row.revision,row.canvasId,row.nodeId,row.viewport])])
        if(key === documentsKey){lastDocumentsCanvas=canvasId;return}
        if(documents.length || compositions.length || webDocuments.length) {
          const result=await useRenderer(()=>instance.call('studio:documents',{documents,compositions,webDocuments},canvasId))
          if(!stopped)await request(base+'canvas/documents',result)
        }
        lastDocumentsCanvas=canvasId
        documentsKey=key;setError('')
      } catch(error) {if(!stopped)setError(error.message)} finally{syncing=false;if(resync){resync=false;void syncDocuments(true)}}
    }
    let navigation,recovery,recoveryAgain=false
    const recoveryController=new AbortController()
    async function recoverTasks() {
      if(stopped || remounting || !active.current || !instance?.state().ready)return
      if(recovery){recoveryAgain=true;return recovery}
      const canvasId=instance.state().canvasId
      recovery=(async()=>{
        for(let round=0;round<3;round++) {
          if(stopped || remounting || !active.current || instance?.state().canvasId!==canvasId)return
          const result=await useRenderer(()=>instance.call('studio:recover-generations',{},canvasId,recoveryController.signal))
          if(!result.pending)return
          if(recoveryController.signal.aborted)return
          await new Promise(resolve=>{const finish=()=>{clearTimeout(timer);recoveryController.signal.removeEventListener('abort',finish);resolve()};const timer=setTimeout(finish,1000);recoveryController.signal.addEventListener('abort',finish,{once:true})})
        }
      })().catch(error=>{if(!stopped)console.error('恢复画布生成结果失败：',error.message)})
        .finally(()=>{recovery=null;if(recoveryAgain){recoveryAgain=false;void recoverTasks()}})
      return recovery
    }
    const recoverFromQueue=event=>{if(event.detail?.projectId===projectId)void recoverTasks()}
    recoverOnActivate.current=recoverTasks
    window.addEventListener('studio:recover-generations',recoverFromQueue)
    const receive=event => {
      if(event.source !== window || event.origin !== window.location.origin || !instance || remounting)return
      if(event.data?.projectId && event.data.projectId !== projectId)return
      if(event.data?.type==='deepoperation:cancel-task-canvas' && navigation?.id===event.data.requestId)navigation.controller.abort()
      if(event.data?.type==='deepoperation:open-task-canvas' && active.current && event.data.directory===instance.state().directory) {
        const {requestId,canvasId,nodeId,directory}=event.data
        navigation?.controller.abort()
        const controller=new AbortController()
        navigation={id:requestId,controller}
        const finish=error=>{if(!stopped && !controller.signal.aborted)window.postMessage({type:'deepoperation:task-canvas-opened',requestId,canvasId,directory,projectId,error},location.origin)}
        void useRenderer(()=>instance.openTask(canvasId,nodeId,controller.signal)).then(()=>finish(),error=>finish(error.message))
      }
      if(event.data?.type === 'deepoperation:request-connection')void publish(instance.state(),true)
      if(event.data?.type === 'deepoperation:appearance')instance.appearance(event.data)
      if(event.data?.type === 'deepoperation:flush-canvas') {
        void useRenderer(()=>instance.call('studio:flush')).then(() => window.postMessage({type:'deepoperation:canvas-flushed',id:event.data.id,projectId},window.location.origin))
          .catch(error => window.postMessage({type:'deepoperation:canvas-flushed',id:event.data.id,projectId,error:error.message},window.location.origin))
      }
    }
    window.addEventListener('message',receive)
    const run=async () => {
      await cleanupWork.current
      if(stopped)return
      const opened=await request(base+'canvas/open',{})
      if(stopped)return
      const module=await loadLibrary(opened.version)
      if(stopped)return
      element.current.dataset.directory=opened.directory
      Object.defineProperty(element.current,'contentWindow',{value:window,configurable:true})
      events=new EventSource(new URL('media-desk/'+base+'events?after=now',document.baseURI))
      events.addEventListener('error',() => {
        streamReady=false;streamEpoch++;publishedState='';announcedState=''
        window.postMessage({type:'deepoperation:canvas-disconnected',projectId,connectionId},location.origin)
      })
      events.addEventListener('ready',() => {
        streamReady=true;lastSentAt=0
        if(instance){void publish(instance.state());void syncDocuments(true);void recoverTasks()}
      })
      events.addEventListener('generation.completed',()=>{void recoverTasks()})
      for(const name of ['generation.completed','generation.failed','generation.delivered','job.updated'])events.addEventListener(name,()=>window.dispatchEvent(new CustomEvent('studio:background-task-update',{detail:{projectId}})))
      events.addEventListener('generation.delivered',()=>{void recoverTasks()})
      events.addEventListener('canvas.task-abandoned',event=>{
        const detail=JSON.parse(event.data)
        window.dispatchEvent(new CustomEvent('studio:task-abandoned',{detail:{...detail,projectId}}))
      })
      events.addEventListener('document.changed',() => {void syncDocuments(true)})
      events.addEventListener('web.changed',() => {void syncDocuments(true)})
      events.addEventListener('composition.changed',() => {void syncDocuments(true)})
      const seen=new Set()
      events.addEventListener('canvas.cancel',event=>{
        const call=JSON.parse(event.data)
        if(call.connectionId === connectionId)calls.get(call.requestId)?.abort()
      })
      events.addEventListener('canvas.call',event => {
        const call=JSON.parse(event.data)
        if(call.connectionId !== connectionId || seen.has(call.requestId))return
        seen.add(call.requestId)
        const controller=new AbortController()
        calls.set(call.requestId,controller)
        void (async () => {
          let result,error
          try {
            if(remounting)await remounting
            while(!instance && !stopped && !controller.signal.aborted && !remounting)await new Promise(resolve => setTimeout(resolve,30))
            if(stopped || controller.signal.aborted)return
            if(remounting)await remounting
            const renderer=instance
            if(!renderer)throw Object.assign(new Error('画布正在重新连接。'),{code:'CANVAS_UNAVAILABLE',status:503})
            if(call.name !== 'studio:reload') result=await useRenderer(()=>renderer.call(call.name,call.args,call.canvasId,controller.signal))
            else {
              remounting=(async()=>{
                await Promise.allSettled([...rendererWork])
                controller.signal.throwIfAborted()
                result=await renderer.call(call.name,call.args,call.canvasId,controller.signal)
                instance=null;mounted.current=null
                await publish({...renderer.state(),ready:false})
                await renderer.dispose(false)
                if(stopped)return
                const replacement=await module.mountCanvas(host,{projectId,connectionId,directory:opened.directory,canvasId:result.canvasId,onState:publish,onAddToContent,onAddToDraft})
                if(stopped){await replacement.dispose();return}
                instance=replacement;mounted.current=replacement;replacement.setActive(active.current)
                documentsKey='';lastDocumentsCanvas=''
                await publish(replacement.state())
              })().finally(()=>{remounting=null})
              await remounting
              void syncDocuments(true)
            }
          } catch(cause) {
            const code=cause.code || /^([A-Z_]+):/.exec(cause.message)?.[1]
            error={message:call.name === 'studio:reload' && !code ? '画布渲染器暂时无法重新挂载。' : cause.message,
              code:code || (call.name === 'studio:reload' ? 'CANVAS_RENDERER_RESTART_FAILED' : undefined),status:cause.status || (code === 'REVISION_CONFLICT' ? 409 : 422)}
            if(call.name === 'studio:reload' && !instance && !stopped)setError(error.message)
          }
          if(stopped || controller.signal.aborted)return
          await request(base+'canvas/reply',{connectionId,requestId:call.requestId,result,error})
        })().catch(error => {if(!stopped && !controller.signal.aborted)setError(error.message)}).finally(()=>calls.delete(call.requestId))
      })
      mounting=module.mountCanvas(host,{projectId,connectionId,directory:opened.directory,canvasId:opened.canvasId,onVisible:reveal,onState:publish,onAddToContent,onAddToDraft})
      instance=await mounting
      if(stopped){await instance.dispose();return}
      mounted.current=instance
      instance.setActive(active.current)
      reveal()
      await publish(instance.state())
      void recoverTasks()
      if(!lastDocumentsCanvas && !syncing)void syncDocuments()
    }
    void run().catch(error => {events?.close();console.error('Studio canvas startup',error);if(!stopped)setError(error.message)})
    return () => {
      delete host.syncStudioBinding
      delete host.getStudioBinding
      stopped=true;navigation?.controller.abort();recoveryController.abort();if(recoverOnActivate.current===recoverTasks)recoverOnActivate.current=null;window.removeEventListener('studio:recover-generations',recoverFromQueue);for(const controller of calls.values())controller.abort();events?.close();window.removeEventListener('message',receive);window.removeEventListener('pagehide',disconnect);mounted.current=null
      cleanupWork.current=Promise.allSettled([mounting,remounting,...rendererWork]).then(()=>instance?.dispose())
        .catch(error => toast(error.message,{error:true,title:'保存画布失败'}))
      void request(base+'canvas/disconnect',{connectionId}).catch(() => {})
    }
  },[projectId,attempt])
  return <div className="md-native-canvas-shell">
    <div ref={element} className="md-native-canvas" data-native-canvas="true" aria-label={title}/>
    {error && <div className="md-native-error" role="alert"><p>{error}</p><button className="md-btn" onClick={() => {setError('');retry(value => value+1)}}>重新连接画布</button></div>}
  </div>
})
