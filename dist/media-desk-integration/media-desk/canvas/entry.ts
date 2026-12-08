import {canvasRevisionMatches} from '../src/studio/canvas-revision.js'
import { createApp, h, nextTick, ref, watch } from 'vue'
import { createPinia } from 'pinia'
import WebPreview from './WebPreview.vue'
import WebViewportPicker from './WebViewportPicker.vue'
import ArtifactToolbar from './ArtifactToolbar.vue'
import {positionNodeTools} from './node-tools'
import { activateProject } from './transport'
import CanvasHost from '@canvas/pages/workspace/panels/canvas/canvasHost.vue'
import { useWorkspaceStore } from '@canvas/stores/workspace'
import { loadSettings } from '@canvas/stores/settings'
import { applyCanvasAppearance } from './appearance'
import { isReadOnlyCanvasTool } from '../src/studio/canvas-tool-policy.js'
import { assertGenerationSource } from '../src/studio/generation-source.js'
import { canvasOperations } from '@toonflow/tool-canvas/runtime'
import { z } from '@toonflow/nodes-scaffold/runtime'
import 'element-plus/theme-chalk/base.css'

type MountOptions={projectId:string;directory:string;connectionId:string;canvasId?:string;onVisible?:()=>void;onState?:(state:unknown)=>void;onAddToContent?:(source:{canvasId:string;nodeId:string})=>Promise<void>;onAddToDraft?:(source:{canvasId:string;nodeId:string})=>Promise<void>}
const importDestinations=new Map<string,(path:string)=>Promise<unknown>>()
;(window as any).__deepOperationCanvasImportDestination=(directory:string,path:string)=>importDestinations.get(directory)?.(path)
let current:MountOptions | undefined

export async function mountCanvas(element:HTMLElement,options:MountOptions) {
  current=options
  activateProject(options.projectId,options.directory)
  const active=ref(true)
  const panel=ref<InstanceType<typeof CanvasHost>>()
  const importDestination=async (path:string)=>{
    const nodeId=/^assets\/([^/]+)\//.exec(path)?.[1],graph=(panel.value as any)?.studioRead?.(),node=graph?.nodes?.find((row:any)=>row.id===nodeId)
    if(!node || !panel.value?.canvasId)return undefined
    await panel.value.flushSave()
    return {kind:'canvas',projectId:options.projectId,canvasId:panel.value.canvasId,nodeId,path,previousUrl:node.data?.outputs?.video?.value?.url || ''}
  }
  importDestinations.set(options.directory,importDestination)
  const app=createApp({render:() => h(CanvasHost,{ref:panel,initialCanvasId:options.canvasId,active:active.value,settingsVisible:false})})
  app.provide('canvasOverlayTarget',element)
  app.provide('studioPositionNodeTools',positionNodeTools.bind(undefined,element))
  app.provide('studioAddToContent',async (nodeId:string)=>{
    const canvasId=panel.value?.canvasId
    if(!canvasId || !options.onAddToContent)throw new Error('画布尚未连接，请稍后再试。')
    await panel.value.flushSave()
    await options.onAddToContent({canvasId,nodeId})
  })
  app.provide('studioAddToDraft',async (nodeId:string)=>{
    const canvasId=panel.value?.canvasId
    if(!canvasId || !options.onAddToDraft)throw new Error('画布尚未连接，请稍后再试。')
    await panel.value.flushSave()
    await options.onAddToDraft({canvasId,nodeId})
  })
  app.provide('studioMeasureWeb',async (html:string,fallback:{width:number;height:number})=>{
    const {webViewport}=await import('../src/studio/web-viewport.js')
    return webViewport({html},fallback)
  })
  app.provide('studioWebPreview',WebPreview)
  app.provide('studioWebViewportPicker',WebViewportPicker)
  app.provide('studioArtworkToolbar',ArtifactToolbar)
  app.provide('studioArtworkContext',{projectId:options.projectId,connectionId:options.connectionId,canvasId:()=>panel.value?.canvasId,focusNode:(canvasId:string,nodeId:string)=>panel.value?.focusDocumentNode(options.directory,canvasId,nodeId,false),flush:()=>panel.value?.flushSave()})
  const pinia=createPinia()
  app.use(pinia)
  const workspace=useWorkspaceStore(pinia)
  workspace.project={directory:options.directory,name:'创作项目',lastOpenedAt:Date.now()}
  await loadSettings()
  // Reveal the stored graph while its node implementations load. Tool calls
  // still wait for canvasReady; an empty/erroring file is never announced ready.
  let visible=false
  const stopVisible=watch(()=>panel.value?.canvasId,id=>{
    if(id && !visible){visible=true;options.onVisible?.()}
  },{flush:'post'})
  app.mount(element)
  try {
    await nextTick()
    if(options.canvasId)await panel.value?.activateCanvas(options.canvasId)
  } catch(error) {
    stopVisible()
    app.unmount()
    if(current === options)current=undefined
    throw error
  }
  const state=() => ({directory:options.directory,canvasId:panel.value?.canvasId || '',ready:Boolean(panel.value?.canvasReady),active:active.value,panel:'canvas'})
  let disposing:Promise<void> | undefined
  const stopState=watch(() => [panel.value?.canvasId,panel.value?.canvasReady,active.value], () => options.onState?.(state()),{flush:'post'})
  const pulse=window.setInterval(() => options.onState?.(state()),90000)
  const onSpotlightMove=(event:PointerEvent) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target=(event.target as HTMLElement | null)?.closest?.('.contentCard, .groupNode') as HTMLElement | null
    if (!target) return
    const rect=target.getBoundingClientRect()
    target.style.setProperty('--spot-x',`${event.clientX - rect.left}px`)
    target.style.setProperty('--spot-y',`${event.clientY - rect.top}px`)
  }
  element.addEventListener('pointermove', onSpotlightMove, { passive: true })
  return {
    state,
    async openTask(canvasId:string,nodeId:string | undefined,signal:AbortSignal) {
      const host=panel.value
      if(!host)throw new Error('画布尚未就绪。')
      if(host.canvasId!==canvasId){await host.flushSave();await host.activateCanvas(canvasId,signal)}
      signal.throwIfAborted()
      if(nodeId)await host.focusDocumentNode(options.directory,canvasId,nodeId,false)
    },
    setActive(value:boolean) {active.value=value;if(value){current=options;activateProject(options.projectId)}},
    appearance(value:any) {
      applyCanvasAppearance(element,value)
    },
    async call(name:string,args:Record<string,unknown> = {},canvasId?:string,signal:AbortSignal = new AbortController().signal) {
      signal.throwIfAborted()
      if (canvasId && panel.value?.canvasId !== canvasId)throw new Error('CANVAS_CHANGED: 本轮绑定的画布已切换。')
      if (name === 'studio:flush') {await panel.value?.flushSave();await panel.value?.flushGroupEditor();return {saved:true}}
      if (name === 'studio:reload') {
        const host=panel.value
        const original=host?.canvasId
        if (!host || !original || canvasId && original !== canvasId) throw new Error('CANVAS_CHANGED: 原画布尚未连接。')
        if(!args.discardPending){await host.flushGroupEditor();await host.flushSave()}
        signal.throwIfAborted()
        if(panel.value?.canvasId !== original)throw new Error('CANVAS_CHANGED: 保存期间画布已切换。')
        return {reload:true,canvasId:original}
      }
      if (!panel.value?.canvasReady) {
        for (let tries=0;tries<200 && !panel.value?.canvasReady;tries++) {signal.throwIfAborted();await new Promise(resolve => setTimeout(resolve,50))}
      }
      if (canvasId && panel.value?.canvasId !== canvasId)throw new Error('CANVAS_CHANGED: 本轮绑定的画布已切换。')
      signal.throwIfAborted()
      const context=panel.value?.getCanvasContext()
      if (!context) throw new Error('画布尚未就绪。')
      const boundCanvasId=panel.value?.canvasId
      const assertCanvas=()=>{
        signal.throwIfAborted()
        if(!panel.value?.canvasReady || panel.value?.canvasId !== boundCanvasId || context.id !== boundCanvasId)throw new Error('CANVAS_CHANGED: 当前画布已切换，原操作未继续，请回到原画布后重试。')
      }
      if(name === 'studio:describe')return {tools:canvasOperations.filter(tool=>!Array.isArray(args.names) || args.names.includes(tool.name)).map(tool=>({name:tool.name,description:tool.description,parameters:z.toJSONSchema(tool.parameters,{io:'input',unrepresentable:'any'})}))}
      if(name === 'studio:recover-generations') {
        const filterIds=Array.isArray(args.nodeIds) ? new Set(args.nodeIds.map(String)) : null
        const graph=(panel.value as any).studioRead(),results=[]
        for(const node of graph.nodes) {
          if(filterIds && !filterIds.has(node.id))continue
          const task=node.data?.mediaTask
          if(!task || task.nodeId!==node.id || task.directory!==options.directory || task.canvasPath!==boundCanvasId || ['failed','cancelled'].includes(task.state) || task.state==='succeeded' && task.applied)continue
          assertCanvas()
          try {const value=await context.call({name:'nodeTools',args:{nodeId:node.id,name:'node:resumeGeneration',args:{taskId:task.taskId}}} as never,signal);results.push(value)}
          catch(error) {results.push({pendingRecovery:true,error:error instanceof Error?error.message:String(error)})}
        }
        assertCanvas();await panel.value?.flushSave()
        return {pending:results.some((row:any)=>row.pendingRecovery || row.details?.pendingRecovery),results}
      }
      if(name === 'studio:read') {await panel.value?.flushSave();assertCanvas();return (panel.value as any).studioRead()}
      if(name === 'studio:prepare-generation') {
        // Flush node editors first. Validate only this shot and its references,
        // then invoke the same node action used by a manual generation.
        await panel.value?.flushSave()
        assertCanvas()
        const graph=(panel.value as any).studioRead()
        const nodeId=String(args.nodeId || '')
        const node=graph.nodes.find((row:any)=>row.id === nodeId)
        const originalTask=node?.data?.mediaTask
        const originalModel=node?.data?.model
        const replacing=Boolean(args.replacementTaskId && originalTask?.taskId === args.replacementTaskId)
        const settled=replacing || Boolean(args.settledTaskId && originalTask?.taskId === args.settledTaskId)
        if(settled)node.data={...node.data,mediaTask:{...node.data.mediaTask,state:'failed'}}
        assertGenerationSource(graph,nodeId,args.source)
        const tool=({'remote-imageGenerationNode':'node:generateImage','remote-videoGenerationNode':'node:generateVideo','remote-audioGenerationNode':'node:generateAudio'} as Record<string,string>)[node.type]
        if(!tool)throw new Error('INVALID_NODE: 请选择媒体生成节点。')
        if(typeof args.model !== 'string')throw new Error('MODEL_UNAVAILABLE: 请重新选择生成模型。')
        if(node.data?.model !== args.model || settled) {
          await (panel.value as any).studioApply([{op:'update_node',nodeId,data:{model:args.model,...(settled ? {mediaTask:node.data.mediaTask} : {})}}],graph.revision)
          await panel.value?.flushSave()
          assertCanvas()
        }
        let prepared=false
        try {
          const result=await context.call({name:'nodeTools',args:{nodeId,name:tool,args:{requestId:args.requestId}}} as never,signal)
          await panel.value?.flushSave()
          prepared=(result as any)?.details?.status!=='failed' && !(result as any)?.isError
          return result
        } finally {
          if(replacing && !prepared) {
            assertCanvas()
            const latest=(panel.value as any).studioRead()
            const current=latest.nodes.find((row:any)=>row.id===nodeId)?.data
            if(current?.model===args.model && [originalTask.taskId,args.requestId].includes(current?.mediaTask?.taskId)) {
              await (panel.value as any).studioApply([{op:'update_node',nodeId,data:{model:originalModel,mediaTask:originalTask}}],latest.revision)
              await panel.value?.flushSave()
            }
          }
        }
      }
      if(name === 'studio:apply') {const result=await (panel.value as any).studioApply(args.ops,args.baseRevision);await panel.value?.flushSave();return {...result,graph:(panel.value as any).studioRead()}}
      if(name === 'studio:checked') {
        if(!canvasRevisionMatches(args.baseRevision,(panel.value as any).studioRead().revision))throw new Error('REVISION_CONFLICT: 画布已被修改，请重新读取后重算本次改动。')
        const result=await (panel.value as any).studioChecked(()=>context.call({name:args.name,args:args.args || {}} as never,signal),args.baseRevision)
        signal.throwIfAborted()
        await panel.value?.flushSave();return {...result,revision:(panel.value as any).studioRead().revision}
      }
      if (name === 'studio:documents') {
        const graph=(panel.value as any).studioRead(),bindings=[],compositionBindings=[],webBindings=[],ops=[]
        for(const [index,doc] of ((args.documents || []) as any[]).entries()) {
          if(doc.canvasId && doc.canvasId !== graph.canvasId)continue
          const existing=graph.nodes.find((node:any) => node.type === 'studio-document' && (doc.nodeId ? node.id === doc.nodeId : node.data?.studioDocumentId === doc.id))
          if(!existing && doc.nodeId)continue
          const nodeId=existing?.id || 'studio-document-'+doc.id
          const data={studioBoundNodeId:nodeId,studioDocumentId:doc.id,studioProjectId:options.projectId,studioPages:doc.pages,studioRevision:doc.revision}
          if(!existing)ops.push({op:'add_node',id:nodeId,type:'studio-document',label:doc.title,data})
          else if(existing.data?.studioBoundNodeId !== nodeId || existing.data?.studioDocumentId !== doc.id || existing.data?.studioRevision !== doc.revision)ops.push({op:'update_node',nodeId,label:doc.title,data})
          bindings.push({documentId:doc.id,nodeId,canvasId:graph.canvasId})
        }
        for(const [index,composition] of ((args.compositions || []) as any[]).entries()) {
          if(composition.canvasId && composition.canvasId !== graph.canvasId)continue
          const existing=graph.nodes.find((node:any)=>node.type === 'studio-composition' && node.data?.studioCompositionId === composition.id)
          if(!existing && composition.nodeId)continue
          const nodeId=existing?.id || 'studio-composition-'+composition.id
          const data={studioCompositionId:composition.id,studioProjectId:options.projectId,studioKind:composition.kind,studioMembers:composition.members,studioRevision:composition.revision}
          if(!existing)ops.push({op:'add_node',id:nodeId,type:'studio-composition',label:composition.title,data})
          else if(existing.data?.studioRevision !== composition.revision || JSON.stringify(existing.data?.studioMembers) !== JSON.stringify(composition.members))ops.push({op:'update_node',nodeId,label:composition.title,data})
          compositionBindings.push({compositionId:composition.id,nodeId,canvasId:graph.canvasId})
        }
        for(const [index,doc] of ((args.webDocuments || []) as any[]).entries()) {
          if(doc.canvasId && doc.canvasId !== graph.canvasId)continue
          const existing=graph.nodes.find((node:any)=>node.type === 'studio-web' && (doc.nodeId ? node.id === doc.nodeId : node.data?.studioWebId === doc.id))
          if(!existing && doc.nodeId)continue
          const nodeId=existing?.id || 'studio-web-'+doc.id
          const data={studioBoundNodeId:nodeId,studioWebId:doc.id,studioWebViewport:doc.viewport,studioProjectId:options.projectId,studioRevision:doc.revision}
          if(!existing)ops.push({op:'add_node',id:nodeId,type:'studio-web',label:doc.title,data})
          else if(existing.data?.studioBoundNodeId !== nodeId || existing.data?.studioWebId !== doc.id || existing.data?.studioWebViewport?.width !== doc.viewport?.width || existing.data?.studioWebViewport?.height !== doc.viewport?.height || existing.data?.studioRevision !== doc.revision)ops.push({op:'update_node',nodeId,label:doc.title,data})
          webBindings.push({documentId:doc.id,nodeId,canvasId:graph.canvasId})
        }
        if(ops.length)await (panel.value as any).studioApply(ops,graph.revision)
        await panel.value?.flushSave()
        return {bindings,compositionBindings,webBindings}
      }
      const result=await context.call({name,args} as never,signal)
      if(isReadOnlyCanvasTool(name,args))return {...result,revision:(panel.value as any).studioRead().revision}
      return result
    },
    dispose(flush=true) {
      disposing ??= (async()=>{
        element.removeEventListener('pointermove',onSpotlightMove)
        window.clearInterval(pulse)
        if(importDestinations.get(options.directory)===importDestination)importDestinations.delete(options.directory)
        stopVisible()
        stopState()
        try {
          if(flush)await panel.value?.flushSave()
          else panel.value?.cancelSave()
          await nextTick()
        } finally {
          try {app.unmount()} finally {if(current === options)current=undefined}
        }
      })()
      return disposing
    },
  }
}
