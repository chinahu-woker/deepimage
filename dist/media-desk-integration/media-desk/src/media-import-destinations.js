import {join} from 'node:path'
import {storageError} from './media-storage.js'

// A resumed upload retains its original project and target. It never uses
// whichever project happens to be open when the transfer finishes.
export function connectMediaImportDestinations(imports,studio,store) {
  imports.validateDestination=async destination=>{
    const state=await store.read(),project=state.items.find(item=>item.id===destination.projectId)
    if(!project)throw storageError('原项目已不存在，原片仍保存在本地素材库。',404)
    if(destination.kind==='canvas') {
      studio.canvasFiles.path(destination.path)
      if(!destination.canvasId || !destination.nodeId)throw storageError('原画布目标无效。',400)
    }
  }
  imports.onComplete=async(result,destination,{recover})=>{
    if(!destination)return
    await imports.validateDestination(destination)
    const projectId=destination.projectId
    if(destination.kind==='material') {
      await store.mutate('添加本地视频素材',state=>{
        const item=state.items.find(item=>item.id===projectId)
        if(!item)throw storageError('原项目已不存在，原片仍保存在本地素材库。',404)
        const materials=item.materials ||= []
        if(!materials.some(row=>row.src===result.src))materials.push({...result,title:destination.title || '导入视频'})
      })
      return
    }
    if(!recover)return // The live node completes its own normal upload operation.
    const files=studio.canvasFiles,path=files.path(destination.path)
    const saved=await files.descriptor(projectId,path).catch(error=>{if(error.code!=='ENOENT')throw error})
    if(saved && saved.revision!==result.sha256)throw storageError('原目标文件已被修改，已保留原片，请从素材库重新选择。',409)
    if(!saved)await files.writeStream(projectId,path,null,{sourceFile:join(store.filesDir,result.src.split('/').at(-1)),exclusive:true})
    const signal=AbortSignal.timeout(3000)
    const target=await studio.desk?.toonflow.canvasTarget(projectId,destination.canvasId,signal).catch(()=>null)
    if(target)await studio.desk.toonflow.call('studio:flush',{},target,{signal})
    const canvas=await files.read(projectId,destination.canvasId),graph=JSON.parse(canvas.body)
    const node=graph.nodes?.find(node=>node.id===destination.nodeId)
    if(!node)throw storageError('原节点已被删除，视频已保存在本地素材库。',409)
    const data=node.data ||= {},outputs=data.outputs ||= {},previous=outputs.video?.value?.url || ''
    if(previous===path)return
    if(previous!==(destination.previousUrl || ''))throw storageError('原节点已经换用了其他视频，未覆盖该修改；原片可在素材库中找到。',409)
    outputs.video={dataType:'VIDEO',value:{url:path,mimeType:result.mimeType}}
    await files.write(projectId,destination.canvasId,Buffer.from(JSON.stringify(graph)),{expectedRevision:canvas.revision})
    if(target)await studio.desk.toonflow.call('studio:reload',{discardPending:true},target,{signal:AbortSignal.timeout(5000)}).catch(()=>{})
    studio.workspace.emitProjectEvent(projectId,'media.imported',{canvasId:destination.canvasId,nodeId:destination.nodeId,path})
  }
}
