const jobs=new Map(),listeners=new Set();let snapshot=[],running=0
export const importSnapshot=()=>snapshot
export const subscribeImports=listener=>{listeners.add(listener);return()=>listeners.delete(listener)}
const destinationKey=value=>JSON.stringify(value || null,value ? Object.keys(value).sort() : undefined)
function publish(){snapshot=[...jobs.values()].map(({id,key,name,size,offset,state,error,proxy,file,checkedBytes,destination,result})=>({id,key,name,size,offset,state,error,proxy,checkedBytes,destination,needsFile:!file && !result}));for(const f of listeners)f()}
async function api(path,options={}) {
  const response=await fetch('/media-desk/'+path,options),body=await response.json().catch(()=>({}))
  if(!response.ok)throw Object.assign(new Error(body.error || '素材导入失败。'),{status:response.status})
  return body
}
async function fingerprint(file,signal,progress) {
  // Hash every byte in bounded chunks; metadata or matching ends cannot alias different footage.
  const parts=[]
  for(let offset=0;offset<file.size;offset+=8*1024*1024){
    signal.throwIfAborted();parts.push(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.slice(offset,offset+8*1024*1024).arrayBuffer())));progress(Math.min(file.size,offset+8*1024*1024))
  }
  const meta=new TextEncoder().encode(JSON.stringify([2,file.name,file.size,file.lastModified])),bytes=new Uint8Array(meta.length+parts.length*32)
  bytes.set(meta);parts.forEach((part,i)=>bytes.set(part,meta.length+i*32))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
}

function pump(){for(const job of jobs.values()){if(running>=2)break;if(job.state!=='queued' || job.active)continue;running++;job.active=true;job.state='checking';publish();void run(job).finally(()=>{job.active=false;running--;pump()})}}
async function run(job) {
  const controller=new AbortController();job.controller=controller
  try {
    job.fingerprint=await fingerprint(job.file,controller.signal,bytes=>{job.checkedBytes=bytes;publish()})
    for(const [key,old] of jobs)if(old!==job && !old.file && old.fingerprint===job.fingerprint && destinationKey(old.destination)===destinationKey(job.destination) && (!job.id || old.id===job.id)){job.id=old.id;job.destination=old.destination;job.recovered=true;jobs.delete(key)}
    job.state='uploading';publish()
    const storageKey='deepoperation:media-import:'+job.fingerprint+':'+destinationKey(job.destination)
    let id=job.id
    try{id ||= localStorage.getItem(storageKey)}catch{}
    let state
    if(id){try{state=await api('media/imports/'+id,{signal:controller.signal})}catch(e){if(e.status!==404)throw e}}
    if(!state || state.state==='cancelled') {
      state=await api('media/imports',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:job.file.name,size:job.file.size,type:job.file.type,fingerprint:job.fingerprint,destination:job.destination}),signal:controller.signal})
      id=state.id;try{localStorage.setItem(storageKey,id)}catch{}
    }
    if(state.fingerprint && state.fingerprint!==job.fingerprint){job.id=undefined;throw new Error('所选文件与原导入任务不一致，请选择原文件。')}
    job.id=id;job.offset=state.offset;publish()
    while(state.offset<job.size) {
      controller.signal.throwIfAborted()
      const end=Math.min(job.size,state.offset+state.chunkBytes)
      try {
        state=await api('media/imports/'+id+'/chunk',{method:'PUT',headers:{'content-type':'application/octet-stream','content-range':`bytes ${state.offset}-${end-1}/${job.size}`},body:job.file.slice(state.offset,end),signal:controller.signal})
        job.offset=state.offset;publish()
      }catch(error){
        if(error.status===409){state=await api('media/imports/'+id,{signal:controller.signal});continue}
        throw error
      }
    }
    job.state='verifying';publish()
    const result=await api('media/imports/'+id+'/finish',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({recover:job.recovered===true}),signal:controller.signal})
    job.state='ready';job.error='';job.offset=job.size;job.result=result;publish();job.resolve(result)
    if(result.kind==='video')void pollProxy(job,result.src)
  }catch(error){if(controller.signal.aborted && ['queued','paused','cancelled'].includes(job.state))return;if(job.state!=='paused' && job.state!=='cancelled'){job.state='error';job.error=error.message;publish()}}
}
async function pollProxy(job,src,retry=false) {
  try {
    for(;;) {
      if(!jobs.has(job.key))return
      const proxy=await api('media/proxy?src='+encodeURIComponent(src)+(retry?'&retry=true':''));retry=false;job.proxy=proxy;publish()
      if(proxy.state==='ready'||proxy.state==='error')return
      await new Promise(resolve=>setTimeout(resolve,1500))
    }
  }catch(error){job.proxy={state:'error',error:error.message};publish()}
}
export function uploadLargeMedia(file,options={}) {
  const job={key:crypto.randomUUID(),file,name:file.name,size:file.size,offset:0,state:'queued',error:'',...options}
  job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject});jobs.set(job.key,job);publish();pump();return job.promise
}

export function controlImport(key,action) {
  const job=jobs.get(key);if(!job)return
  if(action==='resume' && job.result && job.recovered){void recoverReady(job);return}
  if(action==='resume' && job.file){job.state='queued';job.error='';publish();pump()}
  if(action==='pause'){job.state='paused';job.controller?.abort();publish()}
  if(action==='cancel') {
    job.state='cancelled';job.controller?.abort();publish()
    void (job.id ? api('media/imports/'+job.id,{method:'DELETE'}) : Promise.resolve()).catch(error=>{job.error=error.message;publish()})
    job.reject?.(new Error('已取消导入，原文件保持不变。'))
  }
  if(action==='retryProxy' && job.result)void pollProxy(job,job.result.src,true)
  if(action==='dismiss' && ['ready','cancelled'].includes(job.state)){if(job.id)void api('media/imports/'+job.id+'/ack',{method:'POST'}).catch(()=>{});jobs.delete(key);publish()}
}
async function recoverReady(job){
  job.state='verifying';job.error='';publish()
  try{job.result=await api('media/imports/'+job.id+'/finish',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({recover:true})});job.state='ready';job.resolve?.(job.result);if(job.result.kind==='video')void pollProxy(job,job.result.src)}catch(error){job.state='error';job.error=error.message}publish()
}
let restored=false
export async function restoreImports(){
  if(restored)return;restored=true
  try{for(const row of await api('media/imports')){
    if(!row.fingerprint || [...jobs.values()].some(job=>job.id===row.id))continue
    if(row.state==='ready'){const job={key:row.id,id:row.id,fingerprint:row.fingerprint,name:row.name,size:row.size,offset:row.size,state:'verifying',destination:row.destination,recovered:true,result:row.result};jobs.set(job.key,job);publish();await recoverReady(job);continue}
    const job={key:row.id,fingerprint:row.fingerprint,destination:row.destination,id:row.id,recovered:true,name:row.name,size:row.size,offset:row.offset,state:'paused',error:''};
    job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject});void job.promise.catch(()=>{});jobs.set(job.key,job)
  }publish()}catch{restored=false}
}
if(typeof window!=='undefined')window.__deepOperationImportVideo=uploadLargeMedia
