<template>
  <nodeSkeleton v-bind="nodeProps" :topVisible="node.selected" class="studioArtifactShell" topWidth="max-content">
    <template v-if="current" #top>
      <div class="memberTools nodrag nopan">
        <select v-if="members.length>1" :value="key(current)" aria-label="作品成员" @change="chosen=($event.target as HTMLSelectElement).value">
          <option v-for="member in members" :key="key(member)" :value="key(member)">{{ member.role }} · {{ member.title }}</option>
        </select>
        <button type="button" @click.stop="open(current)">查看采用版本</button>
        <button type="button" @click.stop="open(current,true)">打开原件</button>
      </div>
    </template>
    <div class="compositionPreview" :class="{visual:current && ['image','poster','presentation','video'].includes(current.kind)}">
      <template v-if="current">
        <div class="caption">{{ current.role }} · {{ current.versionId!==current.currentVersionId && current.currentVersionId ? '作品采用版本' : current.title }}</div>
        <button v-if="original" type="button" class="sourceLink nodrag nopan" @click.stop="locate(original)">
          <img v-if="['image','poster','presentation'].includes(current.kind) && failure!==preview" :src="preview" alt="" loading="lazy" @error="failure=preview"/>
          <video v-else-if="current.kind==='video' && failure!==preview" :src="preview+'#t=0.15'" muted playsinline preload="metadata" aria-hidden="true" @error="failure=preview"/>
          <span>定位画布预览 ↗</span>
        </button>
        <div v-else class="media">
          <span v-if="failure===preview" class="empty">此版本的预览暂不可用</span>
          <WebPreview v-else-if="current.kind==='web'" :preview="preview" :title="current.title" :viewport="current.viewport"/>
          <img v-else-if="['poster','presentation','image'].includes(current.kind)" :src="preview" :alt="current.title" draggable="false" @error="failure=preview"/>
          <video v-else-if="current.kind==='video'" class="nodrag nopan" :src="preview" :aria-label="current.title" playsinline controls preload="metadata" @error="failure=preview"/>
          <audio v-else-if="current.kind==='audio'" class="nodrag nopan" :src="preview" :aria-label="current.title" controls preload="none" @error="failure=preview"/>
          <button v-else type="button" class="nodrag nopan" @click.stop="open(current)">查看{{ current.role || '内容' }} ↗</button>
        </div>
        <span v-if="navigationError" role="alert" class="empty">{{ navigationError }}</span>
      </template>
      <div v-else class="empty">等待添加作品内容</div>
    </div>
  </nodeSkeleton>
</template>
<script setup lang="ts">
import {computed,inject,ref,watch} from 'vue'
import WebPreview from './WebPreview.vue'
import {nodeSkeleton,useNode} from '@toonflow/nodes-scaffold/runtime'
defineOptions({inheritAttrs:false,handles:[]})
type Source={canvasId:string;nodeId:string;path?:string;documentId?:string;webDocumentId?:string;revision?:number}
type Member={resourceId:string;versionId:string;currentVersionId?:string;kind:string;title:string;role:string;sources?:Source[];viewport?:{width:number;height:number}}
const {node,nodeProps}=useNode({label:'创作作品'})
const context=inject<{projectId:string;canvasId:()=>string;focusNode:(canvas:string,id:string)=>Promise<void>}>('studioArtworkContext')!
const findNode=inject<(id:string)=>any>('studioFindNode')!
const chosen=ref(''),failure=ref(''),navigationError=ref('')
const members=computed<Member[]>(()=>node.data.studioMembers || [])
const key=(member:Member)=>JSON.stringify([member.resourceId,member.versionId,member.role])
function displayedSource(member:Member){
  return member.sources?.find(source=>{
    if(source.canvasId!==context.canvasId())return false
    const target=findNode(source.nodeId)
    if(!target || target.hidden || target.id===node.id)return false
    if(source.path)return Object.values(target.data.outputs || {}).some((output:any)=>output?.value?.url===source.path)
    if(target.data.studioRevision!==source.revision)return false
    if(source.documentId)return target.data.studioDocumentId===source.documentId
    if(source.webDocumentId)return target.data.studioWebId===source.webDocumentId
    return false
  })
}
const current=computed(()=>members.value.find(m=>key(m)===chosen.value)
  || members.value.find(m=>!displayedSource(m) && ['video','poster','presentation','web','image','audio'].includes(m.kind))
  || members.value.find(m=>m.kind==='video') || members.value[0])
const original=computed(()=>current.value && displayedSource(current.value))
const preview=computed(()=>{
  const m=current.value
  if(!m)return ''
  const frame=['poster','presentation','web'].includes(m.kind)
  return '/media-desk/v2/projects/'+encodeURIComponent(context.projectId)+'/resources/'+encodeURIComponent(m.resourceId)+'/versions/'+encodeURIComponent(m.versionId)+(frame?'/frame':'/media')
})
watch(preview,()=>{failure.value='';navigationError.value=''})
async function locate(source:Source){
  navigationError.value=''
  try{await context.focusNode(source.canvasId,source.nodeId)}catch(error){navigationError.value=error instanceof Error ? error.message : '暂时无法定位原件'}
}
function open(member:Member,edit=false){
  window.dispatchEvent(new CustomEvent(edit?'studio:edit-resource':'studio:open-resource',{detail:{...member,projectId:context.projectId}}))
}
</script>
<style scoped>
.compositionPreview{width:100%;max-width:100%;overflow:hidden;color:var(--el-text-color-primary);background:var(--el-bg-color-overlay)}
.caption,.empty{padding:8px 12px;font-size:12px;overflow-wrap:anywhere;color:var(--el-text-color-secondary)}
.media img,.media video,.media audio{display:block;width:100%;height:auto}
.media img{pointer-events:none}
.resized .compositionPreview.visual{display:flex;flex-direction:column;height:100%;min-height:0}
.resized .visual :is(.sourceLink,.media){flex:1;min-height:0}
.resized .visual .media :is(img,video){height:100%;object-fit:contain}
.sourceLink{width:100%;text-align:left;white-space:normal;max-width:100%;border:0;border-radius:0}
.sourceLink img,.sourceLink video{width:auto;height:auto;max-width:min(86px,45%);max-height:54px;object-fit:contain;background:var(--el-fill-color-light);pointer-events:none}
.sourceLink,.memberTools{display:flex;align-items:center;gap:6px;padding:6px;background:var(--el-bg-color-overlay)}
.memberTools{border:1px solid var(--el-border-color);border-radius:8px}
button,select{min-width:0;max-width:18em;padding:5px 8px;border:1px solid var(--el-border-color);border-radius:6px;background:var(--el-fill-color-blank);color:inherit;cursor:pointer;white-space:nowrap}
</style>
