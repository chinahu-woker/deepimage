import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Readable} from 'node:stream'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {chineseCanvasSource} from '../scripts/studio-canvas-startup.mjs'
import {routeUnifiedV2} from '../media-desk/src/v2-routes.js'

test('Chinese canvas keeps ICU substitutions and never bundles another language catalogue',async()=>{
  const path=new URL('../../toonflow-integration/packages/i18n/src/index.ts',import.meta.url)
  const source=chineseCanvasSource(await readFile(path,'utf8'),fileURLToPath(path))
  assert.ok(!source.includes('./locales/'))
  const require=createRequire(new URL('../package.json',import.meta.url)),{build}=require('esbuild')
  const result=await build({stdin:{contents:source,loader:'ts',resolveDir:fileURLToPath(new URL('.',path))},bundle:true,write:false,platform:'node',format:'esm'})
  const locale=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'))
  assert.deepEqual(locale.supportedLocales,[{code:'zh-CN',name:'简体中文'}])
  locale.setLocale('ja');assert.equal(locale.getLocale(),'zh-CN')
  assert.equal(locale.detectLocale(['fr-FR']),'zh-CN')
  assert.equal(locale.translate('已创建 {count} 个节点',{count:3}),'已创建 3 个节点')
  assert.equal(locale.translate('提示词：{text}',{text:'保留 {原样} 和 <标题>'}),'提示词：保留 {原样} 和 <标题>')
  assert.equal(locale.translate('{count, plural, other {# 项}}',{count:2}),'2 项')
})

test('opening the stored canvas responds before pending recovery and schedules it once off the response path',async()=>{
  let finish,started=false,ended=false
  const pending=new Promise(resolve=>{finish=resolve})
  const studio={runtime:{closed:false},legacy:{},canvasFiles:{migrate:async()=>{},directory:()=>'/test/project'},
    project:async()=>({item:{videoProject:{toonflow:{directory:'/test/project',canvasId:'chosen.json'}}}}),
    deliveries:{recover:async ids=>{assert.equal(ended,true);assert.deepEqual(ids,['P']);started=true;await pending}}}
  let body
  const res={writeHead(status){assert.equal(status,200)},end(value){body=JSON.parse(value);ended=true}}
  const owner={get:()=>({admit:()=>({peer:{principal:{kind:'owner'}}})})}
  try {
    await routeUnifiedV2(owner,{studio,workspaceStore:{},toonflow:{publicInfo:()=>({embedded:true})}},Readable.from([]),res,new URL('http://localhost/'),'v2/projects/P/canvas/open','POST')
    assert.equal(body.canvasId,'chosen.json');assert.equal(started,false)
    await new Promise(resolve=>setImmediate(resolve));assert.equal(started,true)
  }finally{finish()}
})
