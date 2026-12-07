export function studioMediaFiles(code,id) {
  if(id.endsWith('/lib/workspaceFiles.ts')) {
    code=code.replace('  function acquireUrl(path: string, mimeType?: string) {',`  function acquireUrl(path: string, mimeType?: string) {
    if(mimeType?.startsWith('video/') || /\\.(mp4|mov|m4v|webm|mkv|avi|mts|m2ts)$/i.test(path)) {
      const controller=new AbortController(),project=(window as any).__deepOperationCanvasProjectForDirectory(getDirectory());
      const api='/media-desk/v2/projects/'+encodeURIComponent(project)+'/canvas-api/media/proxy?path='+encodeURIComponent(path);let first=true;
      const url=(async()=>{for(;;){
        controller.signal.throwIfAborted();
        const response=await fetch(api+(first?'&retry=true':''),{signal:controller.signal}),body=await response.json(),result=body.data;first=false;
        if(!response.ok || !result)throw new Error(body.error || body.message || '无法读取视频预览');
        if(result.state==='ready')return result.previewSrc as string;
        if(result.state==='error')throw new Error(result.error || '代理预览失败');
        await new Promise<void>((resolve,reject)=>{const timer=setTimeout(done,1000);function done(){controller.signal.removeEventListener('abort',cancel);resolve()}function cancel(){clearTimeout(timer);reject(controller.signal.reason)}controller.signal.addEventListener('abort',cancel,{once:true})});
      }})();
      return {url,release:()=>controller.abort()};
    }`)
    code=code.replace('    await client.put("/write", content, { params: { directory, path, exclusive }, signal, headers: { "Content-Type": "application/octet-stream" } });',`    if(content instanceof Blob && /\\.(mp4|mov|m4v|webm|mkv|avi|mts|m2ts)$/i.test(path) && (window as any).__deepOperationImportVideo) {
      const file=content instanceof File ? content : new File([content],path.split('/').at(-1)!,{type:content.type || 'video/mp4'});
      const destination=await (window as any).__deepOperationCanvasImportDestination?.(directory,path);
      const material=await (window as any).__deepOperationImportVideo(file,{destination});
      signal?.throwIfAborted();
      await client.post('/importMedia',{directory,path,src:material.src,exclusive},{signal});
    } else await client.put("/write", content, { params: { directory, path, exclusive }, signal, headers: { "Content-Type": "application/octet-stream" } });`)
  }
  if(id.endsWith('/canvas/canvasDrop.ts')) {
    code=code.replace('"addNodes" | "screenToFlowCoordinate"','"addNodes" | "findNode" | "screenToFlowCoordinate"')
      .replace('  for (const [index, file] of droppedFiles.entries()) {','  await Promise.all(droppedFiles.map(async (file,index) => {')
      .replace('    if (signal.aborted) break;','    if (signal.aborted) return;')
      .replace('    let copiedPath: string | undefined;','    let copiedPath: string | undefined;let placeholder=false;')
      .replace('        copiedPath = await uploadNodeFile(files, id, file);',`        if(kind==='video'){flow.addNodes({id,type,position:{x:position.x+index*32,y:position.y+index*32},data:{label:file.name,outputs:{}}});placeholder=true;}
        copiedPath = await uploadNodeFile(files, id, file);`)
      .replace('      flow.addNodes({ id, type, position:', `      const pending=placeholder && flow.findNode(id);
      if(placeholder){if(!pending)throw new Error('原节点已删除，视频已保存在本地素材库。');if(pending.data.outputs?.[kind]?.value?.url && pending.data.outputs[kind].value.url!==copiedPath)throw new Error('节点已换用其他素材，已保留该修改；本次原片可在素材库找到。');pending.data.outputs ||= {};pending.data.outputs[kind]=output;}
      else flow.addNodes({ id, type, position:`)
      .replace('  }\n  return importedIds;','  }));\n  return importedIds;')
  }
  if(id.endsWith('/frameAnalysisNode/src/videoAnalysis.ts')) {
    code=code.replace('  const { ffmpeg, workspace, source, directory, signal, onProgress } = options;',`  const { ffmpeg, workspace, source, directory, signal, onProgress } = options;
  const project=(window as any).__deepOperationCanvasProjectForDirectory((await workspace.list('',signal)).directory);
  if(project) {
    const parameters={path:source,method:options.method,threshold:String(options.threshold),minSceneSeconds:String(options.minSceneSeconds)};
    const api='/media-desk/v2/projects/'+encodeURIComponent(project)+'/canvas-api/media/analysis';
    const cancel=()=>{void fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...parameters,cancel:true})}).catch(()=>{})};
    let first=true;signal.addEventListener('abort',cancel,{once:true});
    try{for(;;){
      signal.throwIfAborted();
      const response=await fetch(api+'?'+new URLSearchParams({...parameters,...(first?{retry:'true'}:{})}),{signal}),body=await response.json(),job=body.data;first=false;
      if(!response.ok || !job)throw new Error(body.message || body.error || '无法分析视频');
      if(job.state==='error')throw new Error(job.error || '视频分析失败，可重试已完成的分段');
      onProgress(5+50*(job.progress || 0),'分段检测镜头 · '+Math.round(100*(job.progress || 0))+'%');
      if(job.state==='ready')return job.result;
      await new Promise(resolve=>setTimeout(resolve,1000));
    }}finally{signal.removeEventListener('abort',cancel)}
  }`)
    // Detection reports its actual sampled coverage in the saved manifest.
    code=code.replace('let frameTimes: number[] = [];','let frameTimes: number[] = [];let detection: any;')
      .replace('    duration = detected.duration;','    detection=detected;duration = detected.duration;')
      .replace('  if (frameTimes.length) {','  if(detection?.notice)result.warning=detection.notice;\n  if (frameTimes.length) {')
      .replace('    detection: { algorithm: "rgbHistogramV1",','    detection: { algorithm: detection?.algorithm || "rgbHistogramV1", sampleFps:detection?.sampleFps,segments:detection?.segments,notice:detection?.notice,')
  }
  if(id.endsWith('/canvas/components/groupEditor.vue'))code=code
    .replace('value = new Blob([await files.read(source.path)], { type: source.mimeType });','value = await files.readBlob(source.path,signal);')
    .replace('data.blob.size > 224 * 1024 * 1024','data.blob.size > Number.MAX_SAFE_INTEGER')
    .replace(`if (existing.size !== content.size || await hashDraftKey(await existing.arrayBuffer()) !== (sha256 ?? await hashDraftKey(await content.arrayBuffer()))) {`, `let identical=existing.size===content.size;
        for(let offset=0;identical && offset<content.size;offset+=1024*1024){
          signal.throwIfAborted();
          const [left,right]=await Promise.all([existing.slice(offset,offset+1024*1024).arrayBuffer(),content.slice(offset,offset+1024*1024).arrayBuffer()]);
          const a=new Uint8Array(left),b=new Uint8Array(right);identical=a.length===b.length && a.every((v,i)=>v===b[i]);
        }
        if(!identical) {`)

  if(id.endsWith('/nodeShared/src/useVideoVersions.ts'))code=code.replace(`        const content = await files.getWorkspaceFiles().read(active.url);
        signal?.throwIfAborted();
        lifetime.signal.throwIfAborted();
        if (!content.byteLength || content.byteLength > 100 * 1024 * 1024) throw new Error("视频不能为空且不能超过 100 MB");`, `        const workspace=files.getWorkspaceFiles(),directory=(await workspace.list()).directory;
        const project=(window as any).__deepOperationCanvasProjectForDirectory(directory);
        const response=await fetch('/media-desk/v2/projects/'+encodeURIComponent(project)+'/canvas-api/workspaces/files/read?path='+encodeURIComponent(active.url),{method:'HEAD',signal});
        signal?.throwIfAborted();lifetime.signal.throwIfAborted();
        if(!response.ok || !(Number(response.headers.get('content-length'))>0))throw new Error('视频文件不可用，请检查原片。');`)
  if(id.endsWith('/nodeShared/src/mediaPreview.ts')) {
    code=code.replace('  const original = await fetch(source, { signal });',`  if(kind==='video' && !source.startsWith('blob:')) {
    const originalUrl=new URL(source,window.location.origin);
    if(originalUrl.origin===window.location.origin && originalUrl.pathname.endsWith('/canvas-api/workspaces/files/read')) {
      const api=originalUrl.pathname.replace('/workspaces/files/read','/media/proxy')+originalUrl.search+'&force=true';
      let first=true;for(;;){signal.throwIfAborted();const response=await fetch(api+(first?'&retry=true':''),{signal}),body=await response.json(),result=body.data;first=false;
        if(!response.ok || !result)throw new Error(body.error || body.message || '无法生成兼容预览');
        if(result.state==='ready')return result.previewSrc as string;
        if(result.state==='error')throw new Error(result.error || '兼容预览失败');
        await new Promise(resolve=>setTimeout(resolve,1000));
      }
    }
  }
  const original = await fetch(source, { signal });`)
    code=code.replace('.then(blob => URL.createObjectURL(blob))','.then(blob => typeof blob === "string" ? blob : URL.createObjectURL(blob))')
  }
  if(/\/(videoNode|videoGenerationNode)\/src\/index.vue$/.test(id)) {
    code=code.replace('if (uploading.value) throw new Error("视频处理中，请完成后再切换或刷新节点");','if (uploading.value && reason === "reload") throw new Error("视频处理中，请完成后再刷新节点");')
    code=code.replaceAll('file.size > 100 * 1024 * 1024','!Number.isSafeInteger(file.size)').replaceAll('视频不能为空且不能超过 100 MB','视频文件为空或大小无效')
    code=code.replace(`      const content = await files.getWorkspaceFiles().read(path);
      signal?.throwIfAborted();
      if (!content.byteLength || content.byteLength > 100 * 1024 * 1024) throw new Error("视频文件为空或大小无效");`, `      const directory=(await files.getWorkspaceFiles().list()).directory,project=(window as any).__deepOperationCanvasProjectForDirectory(directory);
      const response=await fetch('/media-desk/v2/projects/'+encodeURIComponent(project)+'/canvas-api/workspaces/files/read?path='+encodeURIComponent(path),{method:'HEAD',signal});
      if(!response.ok || !(Number(response.headers.get('content-length'))>0))throw new Error('视频文件不可用，请检查原片。');`)
  }
  if(/\/(videoNode|videoGenerationNode)\/src\/index.vue$/.test(id))code=code
    .replace(':downloadUrl="previewUrl"',':downloadUrl="previewUrl.includes(\'/media/proxy/file?\') ? previewUrl+\'&original=true\' : previewUrl"')
    .replace(':downloadUrl="exporting ? \'\' : previewUrl"',':downloadUrl="exporting ? \'\' : previewUrl.includes(\'/media/proxy/file?\') ? previewUrl+\'&original=true\' : previewUrl"')
  return code
}
