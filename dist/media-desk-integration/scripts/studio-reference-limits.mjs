import {fileURLToPath} from 'node:url'
const policy=fileURLToPath(new URL('../src/reference-limits.js',import.meta.url))
// Apply the workbench policy at the embedded node's actual connect/mode checks.
export function studioReferenceLimits(code,id) {
  if(!id.endsWith('/videoGenerationNode/src/index.vue'))return code
  const start=code.indexOf('function countError('),end=code.indexOf('\nconst mediaCounts',start)
  if(start<0 || end<0)throw new Error('视频节点参考校验入口已变化，请更新集成。')
  code=code.slice(0,start)+`function countError(counts: ReturnType<typeof countReferences>, requireVisual = true, choice = selectedModel.value) {
  const limits=videoReferenceLimits(choice);
  const rows=Object.entries(counts).flatMap(([kind,count])=>Array.from({length:count},()=>({kind})));
  return referenceLimitError(rows,{limits,requireDuration:false,requireVisual:requireVisual && limits.requireVisual !== false});
}`+code.slice(end)
  return code.replace('<script setup lang="ts">',`<script setup lang="ts">\nimport {videoReferenceLimits,referenceLimitError} from ${JSON.stringify(policy)};`)
    .replace('&& countError(counts))','&& countError(counts,true,choice))')
}
