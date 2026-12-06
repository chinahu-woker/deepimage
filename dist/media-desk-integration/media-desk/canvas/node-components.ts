import {shallowReactive,type Component} from 'vue'
import * as vue from 'vue'
import * as vueFlow from '@vue-flow/core'
import type {NodeTypesObject} from '@vue-flow/core'
import * as elementPlus from 'element-plus'
import * as three from 'three'
import * as modelIcons from '@toonflow/model-icons'
import {runAgentLoop} from '@earendil-works/pi-agent-core'
import {createAssistantMessageEventStream} from '@earendil-works/pi-ai'
import {apiUrl} from '@studio/transport'

declare const __STUDIO_NODE_MODULES__:Record<string,{version:string;richText:boolean}>
type NodeComponent=Exclude<NodeTypesObject[string],string>
const host={vue,vueFlow,elementPlus,three,modelIcons,ai:{runAgentLoop,createAssistantMessageEventStream}}
const components=shallowReactive(new Map<string,{url:string;component:NodeComponent}>())
const requests=new Map<string,Promise<NodeComponent>>()

export function getNodeIcon(type?:string):Component|undefined {
  if(type?.startsWith('remote-'))return (components.get(type.slice(7))?.component as {icon?:Component}|undefined)?.icon
}

export function loadNodeComponent(name:string,url:string,force=false):Promise<NodeComponent> {
  const info=__STUDIO_NODE_MODULES__[name]
  const source=apiUrl(url+(info?(url.includes('?')?'&':'?')+'v='+encodeURIComponent(info.version):''))
  const key=name+'\0'+source
  const pending=requests.get(key)
  if(pending)return pending
  const cached=components.get(name)
  if(!force && cached?.url===source)return Promise.resolve(cached.component)
  const request=(async()=>{
    const scope:{toonflowNodeHost:typeof host;toonflowNodes:NodeTypesObject;toonflowTiptapHost?:unknown}={toonflowNodeHost:host,toonflowNodes:Object.create(null)}
    if(info?.richText)scope.toonflowTiptapHost=(await import('@/lib/tiptapHost')).studioTiptapHost
    return new Promise<NodeComponent>((resolve,reject)=>{
      const script=document.createElement('script') as HTMLScriptElement & {__studioNodeScope?:typeof scope}
      script.__studioNodeScope=scope
      script.src=force?source+'&reload='+crypto.randomUUID():source
      script.onload=()=>{
        script.remove()
        const component=scope.toonflowNodes[name]
        if(!Object.hasOwn(scope.toonflowNodes,name)||!component||!['object','function'].includes(typeof component)){
          reject(new Error('节点脚本未导出 '+name+' 组件'));return
        }
        resolve(component as NodeComponent)
      }
      script.onerror=()=>{script.remove();reject(new Error('节点脚本加载失败'))}
      document.head.append(script)
    })
  })().then(component=>{components.set(name,{url:source,component});return component})
    .finally(()=>requests.delete(key))
  requests.set(key,request)
  return request
}
