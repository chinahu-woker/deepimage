import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { cp, mkdir, readFile, readdir, rename, rm } from 'node:fs/promises'
import {studioCanvasStartupPlugin} from './studio-canvas-startup.mjs'

const root=fileURLToPath(new URL('..',import.meta.url))
const canvas=process.env.DEEP_OPERATION_TOONFLOW_ROOT || resolve(root,'../toonflow-integration')
const require=createRequire(resolve(canvas,'apps/web/package.json'))
const {build,loadConfigFromFile}=await import(require.resolve('vite'))
const vue=(await import(require.resolve('@vitejs/plugin-vue'))).default
const components=(await import(require.resolve('unplugin-vue-components/vite'))).default
const {ElementPlusResolver}=await import(require.resolve('unplugin-vue-components/resolvers'))
const {i18nPlugin}=await import(resolve(canvas,'packages/i18n/src/vite.ts')).catch(() => ({i18nPlugin:() => ({name:'studio-i18n'})}))
const target=resolve(process.env.DEEP_OPERATION_CANVAS_OUTPUT || resolve(root,'media-desk/studio-canvas'))
const outDir=target+'.pending'
const nodeDir=target+'.nodes.pending'
await rm(nodeDir,{recursive:true,force:true})
await cp(resolve(canvas,'build/nodes'),nodeDir,{recursive:true})
// History belongs to the embedded canvas. Rebuild its consumers with the same
// host injection without changing the provisioned Toonflow source tree.
for(const name of (await readdir(resolve(canvas,'packages/nodes'),{withFileTypes:true})).filter(row=>row.isDirectory()).map(row=>row.name)) {
  const loaded=await loadConfigFromFile({command:'build',mode:'production'},resolve(canvas,'packages/nodes',name,'vite.config.ts'))
  if(!loaded)throw new Error('无法读取节点构建配置：'+name)
  const config=loaded.config
  await build({...config,configFile:false,plugins:[studioCanvasStartupPlugin(),{
    name:'studio-canvas-history',enforce:'pre',
    transform(code,id) {
      if(id.endsWith('/nodeScaffold/src/nodeSkeleton.vue')){
        const start=code.indexOf('    <div\n      v-if="!readOnly && (documentTarget'),end=code.indexOf('    <div v-show="!documentTarget" class="titleBar">',start)
        if(start<0||end<0)throw new Error('节点浮层模板已变化，请更新画布覆盖层适配。')
        code=code.slice(0,start)+'    <teleport :to="toolsTarget || \'body\'" :disabled="!toolsTarget || !!documentTarget">\n    <div ref="toolsElement" class="nodeToolsContainer" :class="{nodeSkeleton:!!toolsTarget && !documentTarget,nodeToolsOverlay:!!toolsTarget && !documentTarget}" :style="toolsTarget && !documentTarget ? toolsStyle : undefined">\n'+code.slice(start,end)+'    </div>\n    </teleport>\n'+code.slice(end)
        return code.replace('onSelectionStart(() => {',`const studioPositionTools=inject<any>("studioPositionNodeTools",undefined);
const studioTools=studioPositionTools?.(skeletonElement,computed(()=>!documentTarget.value && slotsVisible.value && (topVisible.value || bottomVisible.value)),viewport,computed(()=>[node.computedPosition,node.dimensions]));
const toolsTarget=studioTools?.target,toolsElement=studioTools?.element,toolsStyle=studioTools?.style;
onSelectionStart(() => {`)
      }
      if(id.endsWith('/textNode/src/index.vue'))return code.replace(
        'if (projectedText.value !== undefined) throw new Error("请通过项目文档编辑器修改正文。");\n    if (!textReady.value) throw new Error("文本尚未加载");',
        'if (projectedText.value !== undefined) throw new Error("请通过项目文档编辑器修改正文。");\n    await textLoading;\n    if (!textReady.value) throw new Error("文本尚未加载");'
      )
      if(id.endsWith('/useNodeGeneration.ts'))return code.replace('  function needsRecovery() {',`  nodeTools.register({
    name: "resumeGeneration",
    description: "只恢复指定的已有任务并回填结果，不创建或重新提交生成请求",
    parameters: z.strictObject({ taskId: z.string().min(1) }),
    async execute({ taskId }) {
      if (savedData.value.mediaTask?.taskId !== taskId) return { ...getStatus(), pendingRecovery: false, changed: true };
      if (!generating.value && needsRecovery()) await resume();
      return { ...getStatus(), pendingRecovery: needsRecovery() };
    },
  });

  function needsRecovery() {`)
      if(!id.endsWith('/components/videoVersionHistory.vue'))return
      return code.replace('<teleport to="body">','<teleport :to="overlayTarget">')
        .replace('class="videoVersionHistory"','class="videoVersionHistory" :class="{ embedded: overlayTarget !== \'body\' }"')
        .replace('const canvasActive =','const overlayTarget = inject<HTMLElement | string>("canvasOverlayTarget", "body");\nconst canvasActive =')
        .replace('  .versionHeader {','  &.embedded { position: absolute; width: min(350px, calc(100% - 20px)); box-sizing: border-box; }\n\n  .versionHeader {')
    },
  },...(config.plugins || [])],build:{...config.build,outDir:nodeDir,emptyOutDir:false}})
}
const nodeModules=Object.fromEntries(await Promise.all((await readdir(nodeDir)).filter(file=>file.endsWith('.umd.js')).map(async file=>{
  const bytes=await readFile(resolve(nodeDir,file))
  return [file.slice(0,-7),{version:createHash('sha256').update(bytes).digest('hex').slice(0,16),richText:bytes.includes('toonflowTiptapHost')}]
})))
await mkdir(outDir,{recursive:true})
await build({configFile:false,root:resolve(canvas,'apps/web'),base:'./',
  define:{'import.meta.env.appVersion':JSON.stringify('deepOperation'),'process.env.NODE_ENV':JSON.stringify('production'),__VUE_OPTIONS_API__:'true',__VUE_PROD_DEVTOOLS__:'false'},
  resolve:{alias:[
    {find:/^vue$/,replacement:require.resolve('vue/dist/vue.runtime.esm-bundler.js')},
    {find:/^pinia$/,replacement:resolve(dirname(require.resolve('pinia/package.json')),'dist/pinia.esm-browser.js')},
    {find:/^axios$/,replacement:resolve(root,'media-desk/canvas/transport.ts')},
    {find:/^axios-base$/,replacement:resolve(dirname(require.resolve('axios/package.json')),'dist/esm/axios.js')},
    {find:'element-plus/theme-chalk/base.css',replacement:require.resolve('element-plus/theme-chalk/base.css')},
    {find:'@canvas',replacement:resolve(canvas,'apps/web/src')},
    {find:'@studio',replacement:resolve(root,'media-desk/canvas')},
    {find:/^@toonflow\/nodes-scaffold\/runtime$/,replacement:require.resolve('@toonflow/nodes-scaffold/runtime')},
    {find:/^@toonflow\/tool-canvas\/runtime$/,replacement:resolve(canvas,'packages/tools/canvas/src/runtime.ts')},
    {find:'@/lib/appearance',replacement:resolve(root,'media-desk/canvas/appearance.ts')},
    {find:'@/lib/mcpControl',replacement:resolve(root,'media-desk/canvas/control.ts')},
    {find:'@/stores/multiTenant',replacement:resolve(root,'media-desk/canvas/session.ts')},
    {find:/^@earendil-works\/pi-agent-core$/,replacement:resolve(root,'media-desk/canvas/agent.ts')},
    {find:'@',replacement:resolve(canvas,'apps/web/src')},
    {find:/^shiki$/,replacement:resolve(canvas,'apps/web/src/lib/shiki.ts')},
  ]},
  plugins:[studioCanvasStartupPlugin(),i18nPlugin(),vue(),components({dts:false,resolvers:[ElementPlusResolver(),name => name.startsWith('Icon') ? {name,from:'@tabler/icons-vue'} : undefined]}),{
    name:'studio-full-node-catalog',enforce:'pre',
    transform(code,id) {
      // Native img/video/audio src attributes bypass the Axios/fetch adapter.
      if(id.endsWith('/canvas/components/assetLibrary.vue') || id.endsWith('/components/agent/mentionThumbnail.vue'))return code.replaceAll('`/api/assets/read?path=${encodeURIComponent(path)}`','(window as any).__deepOperationCanvasApi(`/api/assets/read?path=${encodeURIComponent(path)}`)')
      if(id.endsWith('/canvas/components/nodeMenu.vue'))return code.replace('const mediaEntries = [','const mediaEntries = [{type:"studio-web",label:"网页 / UI"},')
      if(id.endsWith('/canvas/arrangeCanvas.ts'))return code
        .replace('Math.max(96, Math.min(160, heights[Math.floor(heights.length / 2)]! / 4))','40')
        .replace('Math.max(160, Math.min(320, widths[Math.floor(widths.length / 2)]! / 2))','64')
        .replace('Math.max(nodeGap, rankGap) * 1.5','72')
        .replace('const widths = nodes.map(node => node.dimensions.width).sort((left, right) => left - right);','')
        .replace('const heights = nodes.map(node => node.dimensions.height).sort((left, right) => left - right);','')
        .replace('const { width, height } = flow.dimensions.value;','groups.sort((a,b) => b.height-a.height || b.width-a.width);\n  const { width, height } = flow.dimensions.value;')
      if(id.endsWith('/canvas/components/groupEditor.vue'))return code.replace('<script setup lang="ts">','<script setup lang="ts">\nimport {projectForDirectory,editorHost} from "@studio/transport";').replace('<teleport to="body">','<teleport :to="editorHost(directory)">').replace('  position: fixed;\n  inset: 0;\n  z-index: 2000;','  position: absolute;\n  inset: 0;\n  z-index: 40;').replace('src="/freeCut/"',':src="\'/media-desk/freeCut/?projectId=\'+encodeURIComponent(projectForDirectory(directory) || \'\')+\'&groupId=\'+encodeURIComponent(editorId)+\'&v=\'+encodeURIComponent(props.sessionId)"').replace('args.action === "captureProjectHandoff" ? 95000','args.action === "previewTimeline" ? 110000 : args.action === "captureProjectHandoff" ? 95000')
      if(id.endsWith('/canvas/components/canvasControls.vue'))return code
        .replace('    nodeColor="var(--el-fill-color-dark)"','    bgColor="var(--el-bg-color-overlay)"\n    nodeColor="var(--el-fill-color-dark)"')
        .replace('import { computed,','import { inject, computed,')
        .replace('import { arrangeCanvas } from "../arrangeCanvas";','import { arrangeCanvas } from "../arrangeCanvas";\nimport {workflowNodeGroups} from "@studio/flow-workflows";')
        .replace('const arranging = ref(false);',`const arranging = ref(false);
const groupWorkflows=inject<() => Promise<string[]>>("studioGroupWorkflows");
const canGroupWorkflows=computed(() => canArrange.value && workflowNodeGroups(flow.getNodes.value,flow.getEdges.value).length>0);
async function groupFlowNodes() {
  if(!canGroupWorkflows.value || !groupWorkflows)return;
  arranging.value=true;
  try {await groupWorkflows();}
  catch(error){ElMessage.error(error instanceof Error ? error.message : "按流程打组失败");}
  finally{arranging.value=false;}
}`)
        .replace('        <!-- trigger 用 contextmenu',`        <el-tooltip :showArrow="false" content="按流程打组" placement="top" :hideAfter="0" :enterable="false" :triggerKeys="[]">
          <el-button class="toolButton" text :disabled="!canGroupWorkflows" aria-label="按流程打组" @click="groupFlowNodes"><icon-box-multiple :size="18" /></el-button>
        </el-tooltip>
        <!-- trigger 用 contextmenu`)
      if(id.endsWith('/canvas/canvasHost.vue'))return code.replace('defineExpose({ canvasId,','defineExpose({ studioRead:() => activeInstance.value?.studioRead(),studioChecked:(action:any,revision:string) => activeInstance.value?.studioChecked(action,revision),studioApply:(ops:any[],revision:string) => activeInstance.value?.studioApply(ops,revision),canvasId,')
      if(id.endsWith('/canvas/useCanvasTools.ts'))return ('import {emptyPosition,focusCreatedNodes} from "@studio/project-operations";\n'+code)
        .replace(/const right = flow.getNodes.value.filter\(node => !node.parentNode\)[\s\S]*?const position = args.position \?\? \{ x: Math.max\(100, ...right\), y: 100 \};/,'const position = args.position ?? emptyPosition(flow,flow.getNodes.value);')
        .replace('await nextTick();\n        signal.throwIfAborted();\n        return nodeInfo(id);','await nextTick();\n        signal.throwIfAborted();\n        focusCreatedNodes(flow,[id]);\n        return nodeInfo(id);')
      if(id.endsWith('/canvas/useCanvasHistory.ts'))return code
        .replace('type CanvasSnapshot =','import {persistentNodeData,restoreNodeData} from "@studio/../src/studio/canvas-revision.js";\ntype CanvasSnapshot =')
        .replace('data: { label: node.data?.label }','data: persistentNodeData(node.data)')
        .replace('if (Object.hasOwn(saved.data ?? {}, "label")) node.data.label = saved.data!.label;\n          else delete node.data.label;','restoreNodeData(node.data,saved.data || {});')
        .replace('const data = JSON.parse(JSON.stringify(nodeReferences.get(saved.id)?.data ?? saved.data ?? {}));','const data = JSON.parse(JSON.stringify(saved.data ?? {}));')
      if (id.includes('loadNodeComponent')) return code
        .replace(/    const response = await fetch\(scriptUrl\);[\s\S]*?if \(code.includes\("toonflowTiptapHost"\)\)/,'    const moduleInfo='+JSON.stringify(nodeModules)+'[name];\n    if (moduleInfo?.richText)')
        .replace(/script\.src = scriptUrl/g,'script.src = window.__deepOperationCanvasApi(scriptUrl+(moduleInfo ? (scriptUrl.includes("?") ? "&" : "?")+"v="+moduleInfo.version : ""))')
      if (id.endsWith('/canvas/projectBoard.ts')) return code
        .replace('!workbenchResourceTypes.has(node.type || "")','!(["studio-document","studio-composition","studio-web"].includes(node.type || "") || node.type?.startsWith("remote-"))')
        .replace('!workbenchEmbedded && node.data?.deskHidden','node.data?.deskHidden')
      if (id.endsWith('/canvas/index.vue')) return code
        .replace('nodeId: node.id,','nodeId: node.id,label: node.data?.label || node.id,type: node.type,')
        .replace('<script setup lang="ts">','<script setup lang="ts">\nimport StudioDocumentNode from "@studio/DocumentNode.vue";\nimport StudioCompositionNode from "@studio/CompositionNode.vue";\nimport StudioWebNode from "@studio/WebNode.vue";\nimport {applyProjectOperations} from "@studio/project-operations";\nimport {canvasRevision,canvasRevisionMatches} from "@studio/../src/studio/canvas-revision.js";')
        .replace('provide("canvas", getCanvasContext);','provide("canvas", getCanvasContext);provide("studioFindNode",flow.findNode);')
        .replace('provide("batchCanvasHistory", canvasHistory.batch);',`provide("batchCanvasHistory", canvasHistory.batch);
provide("studioGroupWorkflows",async () => {
  const toolbar=selectionToolbarRef.value;
  if(!toolbar)throw new Error("画布选区尚未就绪");
  const groups=workflowNodeGroups(flow.getNodes.value,flow.getEdges.value),ids:string[]=[];
  if(!groups.length)return ids;
  const signal=canvasController.signal;
  await canvasHistory.batch(async()=>{
    await arrangeCanvas(flow,signal);
    for(const members of groups) {
      signal.throwIfAborted();
      const first=members.find(node=>!flow.getEdges.value.some(edge=>edge.target===node.id && members.some(source=>source.id===edge.source))) || members[0]!;
      const result=await toolbar.applySelection("group",members,"流程 · "+(first.data?.label || "创作流程"));
      ids.push(...result.nodeIds);
    }
    await nextTick();
    await arrangeCanvas(flow,signal);
  });
  return ids;
});`)
        .replace('import {applyProjectOperations}', 'import {workflowNodeGroups} from "@studio/flow-workflows";\nimport {arrangeCanvas} from "./arrangeCanvas";\nimport {applyProjectOperations}')
        .replace('defineExpose({ canvasId,','function studioRead() {const graph=flow.toObject();return {canvasId:canvasId.value,revision:canvasRevision(graph),...graph}}\nasync function studioChecked(action:any,revision:string) {if(!canvasRevisionMatches(revision,studioRead().revision))throw new Error("REVISION_CONFLICT: 画布已被修改，请重新读取后计算局部修改。");let result;await canvasHistory.batch(async () => {result=await action()});return result}\nasync function studioApply(ops:any[],revision:string) {return studioChecked(async()=>applyProjectOperations(flow,ops,availableNodes.value.map(node => node.type)),revision)}\ndefineExpose({ studioRead,studioApply,studioChecked,canvasId,')
        .replace('{ canvasGroup: markRaw(groupNode) }','{ canvasGroup: markRaw(groupNode), "studio-document":markRaw(StudioDocumentNode), "studio-composition":markRaw(StudioCompositionNode), "studio-web":markRaw(StudioWebNode) }')
        .replace('!!type?.startsWith("remote-")','(["studio-document","studio-composition","studio-web"].includes(type || "") || !!type?.startsWith("remote-"))')
        .replace('nodeOptions.value.filter(node =>','[{type:"studio-document",label:"海报 / PPT"},{type:"studio-composition",label:"创作作品"},{type:"studio-web",label:"网页 / UI"},...nodeOptions.value].filter(node =>')
        .replace('provide("workbenchMediaOnly", workbenchEmbedded);','provide("workbenchMediaOnly", workbenchEmbedded);\nprovide("workbenchFrameAnalysis", true);')
        .replace('nodeTypes.value[node.type] && !nodeErrors.value[node.type]', '!nodeErrors.value[node.type]')
        .replace('if (!nodeTypes.value[type]) throw', 'if (!availableNodes.value.some(entry => entry.type === type)) throw')
        .replace('async function loadRemoteNodes(', `// Register the full catalogue; mount scripts only for nodes in the graph.
watch([remoteNodeTypes,nodeOptions,assetSelection], ([types,options,selection]) => {
  const needed = new Set(types);
  if (selection) for (const kind of ["image","audio","video","text"]) needed.add("remote-"+kind+"Node");
  for (const {type} of options) {
    if (!needed.has(type) || nodeTypes.value[type] || nodeLoads.has(type) || nodeErrors.value[type]) continue;
    const name=type.slice(7);
    void loadNode(name,"/api/nodes/files?name="+name).catch(() => {});
  }
},{flush:"pre"});
async function loadRemoteNodes(`)
        .replace('enabledNodes.map(async (node) =>', 'enabledNodes.filter(node => reloadNames.has(node.name)).map(async (node) =>')
        .replace('(!workbenchEmbedded || workbenchResourceTypes.has("remote-" + node.name))','true')
    },
  }],
  build:{outDir,emptyOutDir:true,lib:{entry:resolve(root,'media-desk/canvas/entry.ts'),formats:['es'],fileName:() => 'canvas.js'},sourcemap:false,minify:true,cssCodeSplit:false},
})
await cp(nodeDir,resolve(outDir,'nodes'),{recursive:true})
await rm(nodeDir,{recursive:true,force:true})
await cp(resolve(canvas,'LICENSE'),resolve(outDir,'LICENSE.toonflow'))
await rm(target+'.previous',{recursive:true,force:true})
await rename(target,target+'.previous').catch(error => {if(error.code !== 'ENOENT')throw error})
await rename(outDir,target)
