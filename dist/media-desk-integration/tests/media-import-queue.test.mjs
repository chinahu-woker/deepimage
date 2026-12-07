import test from 'node:test'
import {createHash,webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
test('full-byte file identity, bounded bulk transfer and scoped recovery',async t=>{
const rows=new Map(),storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}
let peak=0,active=0,seq=0
const response=(body,status=200)=>({ok:status===200,status,json:async()=>body})
globalThis.fetch=async(url,options={})=>{
 const id=url.split('/')[4]
 if(url.endsWith('/imports')&&options.method==='POST'){const row={...JSON.parse(options.body),id:String(++seq),state:'uploading',offset:0,chunkBytes:8*1024*1024,parts:[]};rows.set(row.id,row);return response(row)}
 if(url.includes('/chunk')){active++;peak=Math.max(peak,active);const row=rows.get(id),data=Buffer.from(await options.body.arrayBuffer());await new Promise(resolve=>setTimeout(resolve,1));row.parts.push(data);row.offset+=data.length;active--;return response(row)}
 if(url.includes('/finish')){const row=rows.get(id),sha256=createHash('sha256').update(Buffer.concat(row.parts)).digest('hex');row.result={src:'test/'+sha256,sha256,kind:'audio',bytes:row.size};row.state='ready';return response(row.result)}
 return rows.has(id)?response(rows.get(id)):response({},404)
}
const moduleURL=new URL('../media-desk/client/media-import-queue.js',import.meta.url).href
const {uploadLargeMedia}=await import(moduleURL+'?test='+Date.now())
const a=new Uint8Array(512*1024),b=a.slice();b[200000]=1
const first=await uploadLargeMedia(new File([a],'same.mp4',{lastModified:1})),second=await uploadLargeMedia(new File([b],'same.mp4',{lastModified:1}))
assert.notEqual(first.sha256,second.sha256);assert.equal(second.sha256,createHash('sha256').update(b).digest('hex'))
const batch=await Promise.all(Array.from({length:40},(_,i)=>uploadLargeMedia(new File([new Uint8Array(256*1024).fill(i)],'clip'+i+'.mp4',{lastModified:i}))))
assert.equal(batch.length,40);assert.ok(peak<=2);assert.equal(peak,2)

const originFile=new File([b],'recover.mp4',{lastModified:1})
const old=await uploadLargeMedia(originFile,{destination:{kind:'material',projectId:'A'}})
const aRow=[...rows.values()].find(row=>row.result?.sha256===old.sha256 && row.name==='recover.mp4')
aRow.state='uploading';aRow.offset=0;aRow.parts=[];aRow.result=null
const cRow={...aRow,id:String(++seq),destination:{kind:'material',projectId:'C'}};rows.set(cRow.id,cRow)
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,options)=>url.endsWith('/imports')&&!options?.method?response([aRow,cRow]):originalFetch(url,options)
const restored=await import(moduleURL+'?recovery='+Date.now());await restored.restoreImports()
assert.equal(restored.importSnapshot().length,2,'same file in two targets must retain both recovery tasks')
await restored.uploadLargeMedia(originFile,{destination:{kind:'material',projectId:'B'}})
assert.equal([...rows.values()].at(-1).destination.projectId,'B','selection in B must not resume a task in A or C')
assert.equal(aRow.offset,0);assert.equal(cRow.offset,0)
// A lost finish response is recovered without reselecting or reuploading the original.
aRow.state='ready';aRow.result=old;let attempts=0
const finishCalls=[]
globalThis.fetch=async(url,options={})=>{
 if(url.endsWith('/imports')&&!options.method)return response([aRow])
 if(url.endsWith('/finish')){finishCalls.push(JSON.parse(options.body));if(++attempts===1)return response({error:'temporary connection failure'},503);return response(old)}
 return originalFetch(url,options)
}
const finalized=await import(moduleURL+'?finalized='+Date.now());await finalized.restoreImports()
const failed=finalized.importSnapshot()[0];assert.equal(failed.state,'error');assert.equal(failed.needsFile,false)
finalized.controlImport(failed.key,'resume')
for(let i=0;i<100 && finalized.importSnapshot()[0].state!=='ready';i++)await new Promise(resolve=>setTimeout(resolve,1))
assert.equal(finalized.importSnapshot()[0].state,'ready');assert.deepEqual(finishCalls,[{recover:true},{recover:true}])
})
