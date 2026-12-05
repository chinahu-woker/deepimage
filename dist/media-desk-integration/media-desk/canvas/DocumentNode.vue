<template>
  <nodeSkeleton v-bind="nodeProps" class="studioArtifactShell studioPosterShell" :style="{'--poster-node-width':previewWidth+'px'}" :topVisible="node.selected" topWidth="max-content">
    <template #top><ArtifactToolbar :nodeId="node.id" collection="documents" :documentId="node.data.studioDocumentId" :bound="isBound" @edit="open"/></template>
    <div class="studioDocumentNode">
      <img v-if="url" :src="url" :alt="node.data.label || '作品预览'" draggable="false" @load="measurePage"/>
      <span v-else>空白海报</span>
    </div>
  </nodeSkeleton>
</template>
<script setup lang="ts">
import { nodeSkeleton,nodeTools,useNode,z } from '@toonflow/nodes-scaffold/runtime'
import {inject,computed,ref} from 'vue'
import ArtifactToolbar from './ArtifactToolbar.vue'
defineOptions({inheritAttrs:false,handles:[]})
const {node,nodeProps}=useNode({label:'海报 / PPT'})
const context=inject<{projectId:string;connectionId:string;canvasId:()=>string;flush:()=>Promise<void>}>('studioArtworkContext')!
const project=context.projectId
const url=computed(()=>node.data.studioProjectId===project && node.data.studioDocumentId
  ? '/media-desk/v2/projects/'+encodeURIComponent(node.data.studioProjectId)+'/documents/'+encodeURIComponent(node.data.studioDocumentId)+'/frame?v='+encodeURIComponent(node.data.studioRevision || 1)
  : node.data.studioPreview ? 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(node.data.studioPreview) : '')
const previewWidth=ref(300)
function measurePage(event:Event){
  const page=event.currentTarget as HTMLImageElement
  if(page.naturalWidth && page.naturalHeight)previewWidth.value=Math.min(300,460*page.naturalWidth/page.naturalHeight)
}
const isBound=computed(()=>node.data.studioProjectId===project && node.data.studioBoundNodeId===node.id)
function open() {
  window.dispatchEvent(new CustomEvent('studio:open-document',{detail:{projectId:project,nodeId:node.id,flush:context.flush,canvasId:context.canvasId(),connectionId:context.connectionId,documentId:isBound.value ? node.data.studioDocumentId : undefined}}))
}
nodeTools.register({name:'bindDocument',description:'关联项目中的海报或 PPT 文档及其预览。',parameters:z.strictObject({documentId:z.string(),projectId:z.string(),preview:z.string(),pages:z.number(),revision:z.number()}),
  async execute(args) {node.data.studioDocumentId=args.documentId;node.data.studioProjectId=args.projectId;node.data.studioPreview=args.preview;node.data.studioPages=args.pages;node.data.studioRevision=args.revision;return {saved:true,documentId:args.documentId}}})
</script>
<style scoped>
.studioDocumentNode{width:100%;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;background:var(--el-fill-color-light);color:var(--el-text-color-secondary)}
.studioDocumentNode:has(span){min-height:100px}
img{display:block;width:100%;height:auto;object-fit:contain;pointer-events:none}
</style>
