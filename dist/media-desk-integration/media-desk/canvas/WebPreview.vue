<template>
  <div ref="root" class="studioWebNode" :style="{aspectRatio:size.width+'/'+size.height}">
    <div v-if="(preview || html) && visible && scale>0" class="viewport" :class="{interactive}" :style="frameStyle">
      <iframe :key="preview" :src="preview" :srcdoc="html" sandbox="allow-scripts" :tabindex="interactive ? 0 : -1" :inert="!interactive" :title="title || '网页预览'"/>
    </div>
    <span v-else-if="!preview && !html">空白网页</span>
  </div>
</template>
<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {defaultWebViewport,validWebViewport} from '../src/studio/viewport-size.js'

const props=defineProps<{preview?:string;html?:string;interactive?:boolean;title?:string;viewport?:{width:number;height:number}}>()
const size=computed(()=>props.viewport && validWebViewport(props.viewport) ? props.viewport : defaultWebViewport)
const root=ref<HTMLElement>(),visible=ref(false),box=ref({width:0,height:0})
const scale=computed(()=>Math.min(box.value.width/size.value.width,box.value.height/size.value.height))
const frameStyle=computed(()=>({
  width:size.value.width+'px',height:size.value.height+'px',
  left:(box.value.width-size.value.width*scale.value)/2+'px',
  top:(box.value.height-size.value.height*scale.value)/2+'px',
  transform:'scale('+scale.value+')'
}))
watch(root,(element,_,cleanup)=>{
  visible.value=false
  if(!element)return
  const observer=new IntersectionObserver(([entry])=>{visible.value=entry.isIntersecting},{root:element.closest('.vue-flow'),rootMargin:'150px'})
  const resize=new ResizeObserver(([entry])=>{box.value={width:entry.contentRect.width,height:entry.contentRect.height}})
  observer.observe(element)
  resize.observe(element)
  cleanup(()=>{observer.disconnect();resize.disconnect()})
},{flush:'post'})
</script>
<style scoped>
.studioWebNode{position:relative;width:100%;overflow:hidden;background:var(--el-fill-color-light);display:grid;place-items:center;color:var(--el-text-color-secondary)}
.viewport{position:absolute;transform-origin:0 0;pointer-events:none}
iframe{display:block;width:100%;height:100%;border:0;pointer-events:none;background:white}
.viewport.interactive,.interactive iframe{pointer-events:auto}
</style>
