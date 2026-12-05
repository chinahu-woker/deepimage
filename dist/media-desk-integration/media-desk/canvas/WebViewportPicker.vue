<template>
  <select class="nodrag nopan" aria-label="预览比例" title="预览比例" :value="editing ? 'custom' : selected" @change="choose">
    <option value="auto">自动 · {{ natural.width }} × {{ natural.height }}</option>
    <option v-for="preset in presets" :key="preset.label" :value="preset.label">{{ preset.label }}</option>
    <option value="custom">{{ selected === 'custom' && !editing ? modelValue!.width+' × '+modelValue!.height : '自定义尺寸…' }}</option>
  </select>
  <form v-if="editing" class="sizeFields nodrag nopan" @submit.prevent="apply" @keydown.stop @pointerdown.stop>
    <input ref="first" v-model.number="draftWidth" type="number" aria-label="视口宽度" min="64" max="8192" required/>
    <span>×</span>
    <input v-model.number="draftHeight" type="number" aria-label="视口高度" min="64" max="8192" required/>
    <button type="submit">应用</button>
    <button type="button" @click="editing=false">取消</button>
  </form>
  <button v-else-if="selected==='custom'" type="button" class="nodrag nopan" @click="edit">调整尺寸</button>
</template>
<script setup lang="ts">
import {computed,nextTick,ref} from 'vue'
import {validWebViewport} from '../src/studio/viewport-size.js'
type Size={width:number;height:number}
const props=defineProps<{modelValue?:Size;natural:Size}>()
const emit=defineEmits<{'update:modelValue':[Size | undefined]}>()
const presets=[
  {label:'手机 · 390 × 844',width:390,height:844},
  {label:'竖屏 9:16',width:360,height:640},
  {label:'竖屏 3:4',width:768,height:1024},
  {label:'方形 1:1',width:720,height:720},
  {label:'横屏 4:3',width:1024,height:768},
  {label:'横屏 16:9',width:1280,height:720},
  {label:'超宽 21:9',width:1680,height:720}
]
const selected=computed(()=>props.modelValue ? presets.find(p=>p.width===props.modelValue?.width && p.height===props.modelValue?.height)?.label || 'custom' : 'auto')
const editing=ref(false),draftWidth=ref(0),draftHeight=ref(0),first=ref<HTMLInputElement>()
function edit(){
  const size=props.modelValue || props.natural
  draftWidth.value=size.width;draftHeight.value=size.height;editing.value=true
  nextTick(()=>first.value?.select())
}
function choose(event:Event){
  const value=(event.target as HTMLSelectElement).value
  if(value==='custom'){edit();return}
  editing.value=false
  const preset=presets.find(p=>p.label===value)
  emit('update:modelValue',preset && {width:preset.width,height:preset.height})
}
function apply(){
  const size={width:draftWidth.value,height:draftHeight.value}
  if(!validWebViewport(size))return
  emit('update:modelValue',size);editing.value=false
}
</script>
<style scoped>
select,input,button{color:var(--el-text-color-primary);font:inherit;font-size:13px;background:var(--el-fill-color-blank);border:1px solid var(--el-border-color);border-radius:5px;padding:4px}
select,button{cursor:pointer}
.sizeFields{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
input{width:5em}
</style>
