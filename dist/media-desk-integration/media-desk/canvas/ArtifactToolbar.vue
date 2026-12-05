<template>
  <div class="artifactToolbar" role="toolbar" aria-label="作品编辑工具" :class="{inline}">
    <button v-if="!inline" type="button" @click.stop="$emit('edit')">编辑</button>
    <button v-if="local" type="button" :disabled="working || disabled" @click.stop="external('open','source')">{{ collection==='documents' ? '图层源文件…' : '本机应用…' }}</button>
    <button v-if="local && collection==='documents'" type="button" :disabled="working || disabled" title="用本机应用编辑首页 PNG，载入后该页成为一个图像图层，可撤销" @click.stop="external('open','png')">编辑图片…</button>
    <button v-if="session && local" type="button" :disabled="working || disabled" @click.stop="external('apply')">载入修改</button>
    <slot/>
    <span v-if="message" role="status">{{ message }}</span>
  </div>
</template>
<script setup lang="ts">
import {computed,inject,onBeforeUnmount,ref,watch} from 'vue'
const props=defineProps<{bound?:boolean; documentId?:string; collection?:string; nodeId:string; inline?:{read:()=>unknown;apply:(value:string|File)=>void|Promise<void>}; disabled?:boolean}>()
defineEmits<{edit:[]}>()
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const context=inject<{projectId:string;connectionId:string;canvasId:()=>string;flush:()=>Promise<void>}>('studioArtworkContext')!
const collection=computed(()=>props.inline ? 'canvas-artworks' : props.collection)
const key=computed(()=> 'deepoperation:external-edit:'+JSON.stringify([context.projectId,context.canvasId(),props.nodeId,collection.value]))
const session=ref(''),working=ref(false),message=ref('')
let disposed=false
onBeforeUnmount(()=>{disposed=true})
watch(key,value=>{session.value=value ? localStorage.getItem(value) || '' : '';message.value=''}, {immediate:true})
async function external(action:'open'|'apply',format?:string) {
  if(working.value)return
  const projectId=context.projectId
  const base='/media-desk/v2/projects/'+encodeURIComponent(projectId)+'/'+collection.value
  const storageKey=key.value
  working.value=true;message.value=action==='open' ? '正在选择应用…' : '正在载入…'
  try {
    const canvasId=context.canvasId()
    const snapshot=props.inline?.read()
    if(props.inline || !props.bound)await context.flush()
    if(disposed || key.value!==storageKey)throw new Error('请在原画布中继续。')
    let id=props.inline ? props.nodeId : props.documentId
    if(!props.inline && (!props.bound || !id)){
      const response=await fetch(base,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({binding:{canvasId,savedCanvas:true,connectionId:context.connectionId,nodeId:props.nodeId}})})
      const data=await response.json()
      if(!response.ok)throw new Error(data.error || '无法创建作品')
      id=data.document.id

    }
    const url=base+'/'+encodeURIComponent(id!)+'/local-editor'
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,format,session:session.value || undefined,...(props.inline && {canvasId,savedCanvas:true,connectionId:context.connectionId})})})
    const result=await res.json()
    if(!res.ok)throw new Error(result.error || '本机编辑失败')
    if(result.session)localStorage.setItem(storageKey,result.session)
    if(result.applied && props.inline) {
      if(disposed || storageKey!==key.value || snapshot!==props.inline.read() || props.disabled)throw new Error('节点内容已经变化，本机修改仍保留。')
      const value=result.mimeType ? new File([Uint8Array.from(atob(result.content),c=>c.charCodeAt(0))],result.fileName,{type:result.mimeType}) : result.content
      await props.inline.apply(value)
    }
    if(key.value && key.value!==storageKey)return
    session.value=localStorage.getItem(storageKey) || ''
    message.value=result.cancelled ? '' : action==='open' ? result.format==='png' ? '载入后该页将作为单个图层，可撤销' : '保存后点「载入修改」' : result.applied ? '已更新画布' : '文件尚无修改'
  }catch(error){if(key.value===storageKey)message.value=(error as Error).message}
  finally{working.value=false}
}
</script>
<style scoped>
.artifactToolbar{display:flex;align-items:center;gap:3px;border:1px solid var(--el-border-color-light);border-radius:8px;background:var(--el-bg-color-overlay);color:var(--el-text-color-primary);padding:4px;max-width:100%;box-sizing:border-box;flex-wrap:wrap}
.inline{border:0;padding:0;box-shadow:none}
button{font:inherit;font-size:13px;color:inherit;border:0;background:transparent;display:inline-flex;align-items:center;gap:5px;border-radius:5px;padding:6px 8px;cursor:pointer;white-space:nowrap}
button:hover{background:var(--el-fill-color-light)} button:disabled{opacity:.55} span{font-size:12px;color:var(--el-text-color-secondary);max-width:22em;overflow-wrap:anywhere;padding:0 5px}
</style>
