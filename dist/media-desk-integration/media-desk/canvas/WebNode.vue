<template>
  <nodeSkeleton v-bind="nodeProps" class="studioArtifactShell studioWebShell" :style="{'--web-node-width':Math.min(360,460*viewport.width/viewport.height)+'px'}" :topVisible="node.selected" topWidth="max-content">
    <template #top><ArtifactToolbar :nodeId="node.id" collection="web-documents" :documentId="node.data.studioWebId" :bound="isBound" @edit="open">
      <WebViewportPicker :model-value="override" :natural="natural" @update:model-value="setViewport"/>
    </ArtifactToolbar></template>
    <WebPreview :preview="preview" :title="node.data.label" :viewport="viewport"/>
  </nodeSkeleton>
</template>
<script setup lang="ts">
import {nodeSkeleton,useNode} from '@toonflow/nodes-scaffold/runtime'
import {inject,computed} from 'vue'
import {defaultWebViewport,validWebViewport} from '../src/studio/viewport-size.js'
import WebViewportPicker from './WebViewportPicker.vue'
import WebPreview from './WebPreview.vue'
import ArtifactToolbar from './ArtifactToolbar.vue'
defineOptions({inheritAttrs:false,handles:[]})
const {node,nodeProps}=useNode({label:'网页 / UI'})
const context=inject<{projectId:string;connectionId:string;canvasId:()=>string;flush:()=>Promise<void>}>('studioArtworkContext')!
const project=context.projectId
const natural=computed(()=>validWebViewport(node.data.studioWebViewport) ? node.data.studioWebViewport : defaultWebViewport)
const override=computed(()=>validWebViewport(node.data.studioPreviewViewport) ? node.data.studioPreviewViewport : undefined)
const viewport=computed(()=>override.value || natural.value)
function setViewport(size?:{width:number;height:number}){
  if(size)node.data.studioPreviewViewport=size
  else delete node.data.studioPreviewViewport
}
const preview=computed(()=>{
  const d=node.data
  if(d.studioWebId && d.studioProjectId===project)return '/media-desk/v2/projects/'+encodeURIComponent(d.studioProjectId)+'/web-documents/'+encodeURIComponent(d.studioWebId)+'/frame?v='+encodeURIComponent(d.studioRevision || 1)
})
const isBound=computed(()=>node.data.studioProjectId===project && node.data.studioBoundNodeId===node.id)
function open() {
  window.dispatchEvent(new CustomEvent('studio:open-web',{detail:{projectId:project,nodeId:node.id,viewport:viewport.value,flush:context.flush,canvasId:context.canvasId(),connectionId:context.connectionId,documentId:isBound.value ? node.data.studioWebId : undefined}}))
}
</script>
