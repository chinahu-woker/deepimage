import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {randomUUID} from 'node:crypto'
import {scopedNodeBundle} from '../scripts/studio-node-runtime.mjs'

const bundle='(function(e,t){typeof exports==`object`&&typeof module<`u`?module.exports=t(require("@vue-flow/core")):(e=typeof globalThis<`u`?globalThis:e||self,e.toonflowNodes=e.toonflowNodes||{},e.toonflowNodes.videoGenerationNode=t(e.toonflowNodeHost.vueFlow))})(this,function(flow){return {icon:flow.marker,read:function(){return flow.useNode().node.data.label}}});'
const flow=label=>({marker:label,useNode:()=>({node:{data:{label}}})})

test('node factories capture their own canvas runtime even when the global host and exports belong to another build',()=>{
  const stale={videoGenerationNode:{read:()=>{throw Error('stale component')}}}
  const page={toonflowNodeHost:{vueFlow:flow('wrong runtime')},toonflowNodes:stale}
  const a={toonflowNodeHost:{vueFlow:flow('A')},toonflowNodes:{}}
  const b={toonflowNodeHost:{vueFlow:flow('B')},toonflowNodes:{}}
  const document={currentScript:{__studioNodeScope:a}}
  const context=vm.createContext({globalThis:page,document})
  vm.runInContext(scopedNodeBundle(bundle),context)
  document.currentScript={__studioNodeScope:b}
  vm.runInContext(scopedNodeBundle(bundle),context)
  assert.equal(a.toonflowNodes.videoGenerationNode.read(),'A')
  assert.equal(b.toonflowNodes.videoGenerationNode.read(),'B')
  assert.equal(page.toonflowNodes,stale)
  assert.throws(()=>scopedNodeBundle('unknown UMD format'),/UMD/)
})

test('CommonJS node loading remains independent of the browser script scope',()=>{
  const module={exports:{}}
  vm.runInNewContext(scopedNodeBundle(bundle),{module,exports:module.exports,require:()=>flow('CommonJS')})
  assert.equal(module.exports.read(),'CommonJS')
})

test('parallel canvas loaders isolate component caches and exports; reload and failed-load retry remain usable',async()=>{
  const require=createRequire(import.meta.url)
  const {transform}=require('esbuild')
  const source=await readFile(new URL('../media-desk/canvas/node-components.ts',import.meta.url),'utf8')
  const {code}=await transform(source,{loader:'ts',format:'cjs'})
  let loads=0,failNext=false
  const page={toonflowNodeHost:{vueFlow:flow('stale')},toonflowNodes:{videoGenerationNode:{}}}
  const document={currentScript:null,createElement:()=>({remove(){}}),head:{append(script){
    loads++
    queueMicrotask(()=>{
      if(failNext){failNext=false;script.onerror();return}
      document.currentScript=script
      try {vm.runInNewContext(scopedNodeBundle(bundle),{document,globalThis:page});script.onload()}
      finally {document.currentScript=null}
    })
  }}}
  function loader(label){
    const module={exports:{}}
    vm.runInNewContext(code,{module,exports:module.exports,document,crypto:{randomUUID},__STUDIO_NODE_MODULES__:{videoGenerationNode:{version:'same-version',richText:false}},require(name){
      if(name==='vue')return {shallowReactive:value=>value}
      if(name==='@vue-flow/core')return flow(label)
      if(name==='@studio/transport')return {apiUrl:path=>'/canvas-api'+path}
      return {}
    }})
    return module.exports
  }
  const a=loader('A'),b=loader('B')
  const first=a.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode')
  assert.equal(a.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode'),first)
  const [ca,cb]=await Promise.all([first,b.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode')])
  assert.equal(ca.read(),'A');assert.equal(cb.read(),'B');assert.equal(loads,2)
  assert.equal(a.getNodeIcon('remote-videoGenerationNode'),'A')
  assert.equal(await a.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode'),ca)
  assert.equal(loads,2)
  failNext=true
  await assert.rejects(a.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode',true),/加载失败/)
  const retry=await a.loadNodeComponent('videoGenerationNode','/api/nodes/files?name=videoGenerationNode',true)
  assert.equal(retry.read(),'A');assert.notEqual(retry,ca);assert.equal(cb.read(),'B')
})
