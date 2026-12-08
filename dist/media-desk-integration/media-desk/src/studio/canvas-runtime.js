import { resolve } from 'node:path'
import { statSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { CanvasProjectOperations } from '../canvas-project.js'
import { StudioCanvasFiles } from './canvas-files.js'
import { StudioCanvasChannel } from './canvas-channel.js'
import { studioError } from './repository.js'
import { StudioLegacyTasks } from './legacy-tasks.js'

// Retain the established storyboard/media operations while replacing the app
// launcher and authenticated MCP transport with the host's project channel.
export class StudioCanvasRuntime extends CanvasProjectOperations {
  attachStudio(studio) {
    this.studio=studio
    this.files=new StudioCanvasFiles(studio.workspace,studio.legacy)
    studio.canvasFiles=this.files
    this.channel=new StudioCanvasChannel(studio.repository)
    this.legacyTasks=new StudioLegacyTasks(studio,this)
    this.ready={embedded:true,port:null}
  }

  async start() {
    this.ready={embedded:true,port:null}
    return this.publicInfo()
  }
  publicInfo() {
    let version='unbuilt'
    try {version=String(statSync(fileURLToPath(new URL('../../studio-canvas/canvas.js',import.meta.url))).mtimeMs)} catch {}
    return {embedded:true,moduleUrl:'media-desk/studio-canvas/canvas.js',version}
  }
  async startBroker() {
    if (!this.handleMediaRequest) await this.openBroker()
  }

  async call(name,args = {},target,{signal} = {}) {
    signal?.throwIfAborted()
    const root=resolve(this.store.root,'projects')
    if (name === 'getAppState') return {workspaceRoot:root,connections:[...this.channel.clients.values()].map(client => ({id:client.id,connectionId:client.id,state:{...client.state,directory:this.files.directory(client.projectId),panel:'canvas'}}))}
    const projectId=target?.projectId || (target?.directory && [...this.channel.clients.values()].find(client => this.files.directory(client.projectId) === target.directory)?.projectId) ||
      (args.directory && [...this.channel.clients.values()].find(client => this.files.directory(client.projectId) === args.directory)?.projectId) ||
      (target?.connectionId && this.channel.clients.get(target.connectionId)?.projectId)
    if (!projectId) throw studioError('CANVAS_SCOPE','无法确定当前项目画布。',409)
    if (name === 'openProject') {
      await this.files.migrate(projectId)
      const client=this.channel.client(projectId,target?.connectionId)
      return {details:{directory:this.files.directory(projectId),canvasId:client.state.canvasId}}
    }
    const result=await this.channel.call(projectId,name,args,target,signal)
    return {details:result}
  }

  async canvasTarget(projectId,canvasId,signal,connectionId) {
    signal?.throwIfAborted()
    await this.files.migrate(projectId)
    // Browser reloads briefly remove the old connection before the new SSE
    // listener is ready. Wait only for a pinned canvas during a cancellable run.
    const deadline=Date.now()+(signal && canvasId ? 8000 : 0)
    for (;;) {
      try {
        const client=this.channel.client(projectId,connectionId,canvasId)
        return {projectId,connectionId:client.id,directory:this.files.directory(projectId),canvasId:canvasId || client.state.canvasId}
      } catch(error) {
        const pinned=connectionId && this.channel.clients.get(connectionId)
        if(!['CANVAS_UNAVAILABLE','CANVAS_CHANGED'].includes(error.code) || (pinned && pinned.projectId !== projectId) || Date.now()>=deadline)throw error
        await delay(250,undefined,{signal})
      }
    }
  }

  async flushProject(projectId) { return this.channel.call(projectId,'studio:flush',{}) }
  async restartProject(projectId,canvasId,connectionId,signal) {
    const target=await this.canvasTarget(projectId,canvasId,signal,connectionId)
    return this.channel.call(projectId,'studio:reload',{},target,signal)
  }
  async mediaTaskStatuses(item,generations,{resume=false}={}) {
    if(resume)await this.studio.recoverGenerations(item.id)
    const tasks=await this.studio.canvasApi.status(item.id,generations.map(row => row.requestId),resume)
    return generations.map(generation => ({generation,task:tasks.find(task => task.taskId === generation.requestId && task.nodeId === generation.nodeId && task.canvasPath === generation.canvasId),missing:tasks.some(task => task.taskId === generation.requestId && task.result?.code === 404)}))
  }
  async mediaTaskOutput(item,generation) {
    const [result]=await this.mediaTaskStatuses(item,[generation])
    const file=result?.task?.state === 'succeeded' && result.task.result?.data?.find(row => row.mediaType === generation.kind && typeof row.path === 'string')
    if(!file)return
    const path=this.files.path(file.path)
    await this.files.read(item.id,path)
    return {path:resolve(this.files.directory(item.id),path),mimeType:file.mimeType}
  }
  stop() {
    this.channel?.stop()
    this.canvasVideo?.stop()
    this.ready=null
  }
}
