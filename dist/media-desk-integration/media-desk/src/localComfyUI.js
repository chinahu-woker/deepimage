import { createHash, randomUUID } from 'node:crypto'
import { openAsBlob } from 'node:fs'
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { canvasMimes, redactWorkflowRequestText } from './workflow-materials.js'

export const localComfyAccount = 'local-comfyui'
export const localComfyKind = 'local_comfyui'
const idPattern = /^local-comfyui-[a-f0-9]{32}$/
const defaultPort = 8188
const loaders = { LoadImage:['image','image'], LoadAudio:['audio','audio'], LoadVideo:['video','file'], VHS_LoadVideo:['video','video'] }
const numbers = { seed:'seed',noise_seed:'seed',width:'width',height:'height',fps:'fps',frame_rate:'fps',duration:'duration',length:'frame_count' }
const failure = (status,message) => Object.assign(new Error(message),{status})
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const safePort = port => Number.isInteger(port) && port > 0 && port <= 65535
const safeComponent = value => typeof value === 'string' && value.length <= 230 && value !== '.' && value !== '..' &&
  !/[\\/:\u0000-\u001f]/.test(value)
const safeFolder = value => typeof value === 'string' && (value === '' || value.split('/').every(part=>part && safeComponent(part)))
const safeMessage = value => redactWorkflowRequestText(value).replace(/https?:\/\/[^\s"<>]+/gi,'[地址]').slice(0,400)

function compileWorkflow({name,port = defaultPort,graph}) {
  if (typeof name !== 'string' || !name.trim() || name.length > 160 || !safePort(port)) {
    throw failure(400,'请填写工作流名称和有效的本机端口。')
  }
  const entries = object(graph) ? Object.entries(graph) : []
  if (!entries.length || entries.length > 500 || entries.some(([id,node])=>!/^[\d][\w:.-]{0,95}$/.test(id) ||
      !object(node) || typeof node.class_type !== 'string' || !node.class_type.trim() || !object(node.inputs))) {
    throw failure(400,'请在 ComfyUI 导出 API 格式的工作流 JSON。普通画布 JSON 无法运行。')
  }
  const fields = {}, bindings = {}
  const add = (base,node,key,rule) => {
    let field = base
    for (let n = 1; Object.hasOwn(fields,field); n++) field = base + '_' + n
    fields[field] = rule
    bindings[field] = {node,key}
  }
  const negative = new Set(entries.flatMap(([,node])=>Array.isArray(node.inputs.negative) ? [String(node.inputs.negative[0])] : []))
  for (const [id,node] of entries) {
    const key = typeof node.inputs.prompt === 'string' ? 'prompt'
      : node.class_type === 'CLIPTextEncode' && typeof node.inputs.text === 'string' ? 'text' : undefined
    if (!key) continue
    const base = negative.has(id) || /negative|负面|反向/.test(String(node._meta?.title || '').toLowerCase()) ? 'negative_prompt' : 'prompt'
    add(base,id,key,{type:base === 'prompt' && !fields.prompt ? 'prompt' : 'string',required:false,allow_empty:true,
      default:node.inputs[key]})
  }
  for (const [id,node] of entries) {
    const loader = Object.hasOwn(loaders,node.class_type) && loaders[node.class_type]
    if (loader && typeof node.inputs[loader[1]] === 'string') {
      const [kind,key] = loader
      add('ref_' + kind,id,key,{type:kind,required:false,local:true})
    }
    for (const [key,base] of Object.entries(numbers)) {
      const value = node.inputs[key]
      if (Number.isFinite(value) && Object.keys(fields).length < 30) {
        add(base,id,key,{type:Number.isSafeInteger(value) ? 'integer' : 'number',required:false,default:value,min:0})
      }
    }
  }
  const prompt = Object.fromEntries(entries.map(([id,{class_type,inputs}])=>[id,{class_type,inputs}]))
  const id = localComfyAccount + '-' + createHash('sha256').update(JSON.stringify([name.trim(),port,prompt,fields,bindings])).digest('hex').slice(0,32)
  const videoOutput = entries.some(([,node])=>['SaveVideo','VHS_VideoCombine','SaveWEBM'].includes(node.class_type) &&
    !/image\//.test(node.inputs.format || ''))
  const outputKinds = [
    videoOutput && 'video',
    entries.some(([,node])=>['SaveImage','PreviewImage','SaveAnimatedWEBP','SaveAnimatedPNG'].includes(node.class_type)) && 'image',
    entries.some(([,node])=>['SaveAudio','SaveAudioMP3','SaveAudioOpus','PreviewAudio'].includes(node.class_type)) && 'audio',
  ].filter(Boolean)
  return {id,name:name.trim(),port,graph,fields,bindings,prompt,videoOutput,outputKinds}
}

function nodeError(data) {
  const errors = Object.entries(data?.node_errors || {}).flatMap(([id,row])=>
    (Array.isArray(row?.errors) ? row.errors : []).map(error=>[id,error?.details || error?.message]))
  const specific = errors.find(([,value])=>typeof value === 'string' && value)
  if (specific) return '节点 ' + specific[0] + '：' + specific[1]
  return data?.error?.details || data?.error?.message || data?.message
}

export class LocalComfyUI {
  constructor(root,fetcher) {
    this.directory = join(root,'localComfyWorkflows')
    this.fetcher = fetcher
    this.configs = new Map()
    this.ready = this.load().catch(error=>{ this.readError = error })
  }

  async load() {
    const names = await readdir(this.directory).catch(error=>{if (error.code === 'ENOENT') return []; throw error})
    await Promise.all(names.filter(name=>idPattern.test(name.slice(0,-5)) && name.endsWith('.json')).map(async name=>{
      try {
        const config = compileWorkflow(JSON.parse(await readFile(join(this.directory,name),'utf8')))
        if (config.id + '.json' === name) this.configs.set(config.id,config)
      } catch (error) {
        if (!(error instanceof SyntaxError) && ![400,'ENOENT'].includes(error.code || error.status)) throw error
      }
    }))
  }

  rows() {
    return [...this.configs.values()].map(({id,name,videoOutput,outputKinds})=>({id,name,videoOutput,outputKinds,kind:localComfyKind,accountId:localComfyAccount,available:true,
      description:'本机 ComfyUI'})).sort((left,right)=>left.name.localeCompare(right.name))
  }

  async add(input,signal) {
    await this.ready
    if (this.readError) throw failure(500,'无法读取本机工作流目录。')
    const config = compileWorkflow(input)
    const stats = await (await this.request(config.port,'/system_stats',{signal})).json()
    if (!object(stats?.system)) throw failure(400,'这个端口没有返回 ComfyUI 系统信息。')
    await mkdir(this.directory,{recursive:true,mode:0o700})
    const path = join(this.directory,config.id + '.json')
    const temporary = path + '.' + randomUUID() + '.part'
    try {
      await writeFile(temporary,JSON.stringify({name:config.name,port:config.port,graph:config.graph}),{flag:'wx',mode:0o600})
      await rename(temporary,path)
    } finally { await rm(temporary,{force:true}) }
    this.configs.set(config.id,config)
    return this.rows().find(row=>row.id === config.id)
  }

  async describe(id) {
    await this.ready
    if (this.readError) throw failure(500,'无法读取本机工作流目录。')
    const config = this.configs.get(id)
    if (!config) throw failure(404,'找不到导入的本机工作流。')
    return {id,name:config.name,fields:config.fields,kind:localComfyKind,accountId:localComfyAccount}
  }

  port(id) {
    return this.configs.get(id)?.port
  }

  async request(port,path,{json,form,signal} = {}) {
    if (!safePort(port)) throw failure(400,'本机 ComfyUI 端口无效。')
    const timeout = AbortSignal.timeout(path.startsWith('/view') || form ? 180000 : 12000)
    let response
    try {
      response = await this.fetcher('http://127.0.0.1:' + port + path,{redirect:'error',
        signal:signal ? AbortSignal.any([signal,timeout]) : timeout,
        ...(form && {method:'POST',body:form}),
        ...(json && {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(json)})})
    } catch (error) {
      signal?.throwIfAborted()
      throw failure(503,error.name === 'TimeoutError' ? '本机 ComfyUI 响应超时。' : '无法连接本机 ComfyUI，请检查服务和端口。')
    }
    if (response.ok) return response
    const data = await response.json().catch(()=>null)
    const detail = nodeError(data)
    throw failure(response.status,'本机 ComfyUI（' + response.status + '）' + (typeof detail === 'string' ? safeMessage(detail) : '请求失败。'))
  }

  async upload(port,{file,mime,bytes},signal) {
    const extension = extname(file).toLowerCase()
    const blob = await openAsBlob(file,{type:mime})
    if (blob.size !== bytes) throw failure(409,'工作流引用的文件已变化，请重新选择。')
    const form = new FormData()
    const fileName = randomUUID() + extension
    form.set('image',blob,fileName)
    form.set('type','input')
    form.set('subfolder','deepoperation')
    const result = await (await this.request(port,'/upload/image',{form,signal})).json()
    if (result?.type !== 'input' || result.subfolder !== 'deepoperation' || !result.name || !safeComponent(result.name)) {
      throw failure(502,'本机 ComfyUI 没有确认收到参考素材。')
    }
    return result.subfolder + '/' + result.name
  }

  async submit(id,inputs,promptId) {
    const config = this.configs.get(id)
    if (!config) throw failure(404,'找不到导入的本机工作流。')
    const prompt = structuredClone(config.prompt)
    for (const [field,value] of Object.entries(inputs)) {
      const {node,key} = config.bindings[field]
      prompt[node].inputs[key] = value
    }
    const data = await (await this.request(config.port,'/prompt',{json:{prompt,prompt_id:promptId,client_id:promptId}})).json()
    const warning = Object.keys(data.node_errors || {}).length && nodeError(data)
    return {taskId:data.prompt_id,...(typeof warning === 'string' && {warning:'部分输出分支未执行。' + safeMessage(warning)})}
  }

  async result(run) {
    let taskId = run.taskId
    const history = await (await this.request(run.localPort,'/history/' + encodeURIComponent(taskId))).json()
    let record = history?.[taskId]
    if (!record) {
      const queue = await (await this.request(run.localPort,'/queue')).json()
      const match = rows=>Array.isArray(rows) && rows.find(row=>row?.[1] === taskId ||
        run.localReceiptPending && row?.[3]?.client_id === run.localPromptId)
      const running = match(queue?.queue_running)
      const queued = running || match(queue?.queue_pending)
      if (queued) return {task_id:queued[1],status:running ? 'RUNNING' : 'QUEUED'}
      if (run.localReceiptPending) {
        const recent = await (await this.request(run.localPort,'/history?max_items=100')).json()
        const found = Object.entries(recent || {}).find(([,row])=>row?.prompt?.[3]?.client_id === run.localPromptId)
        if (found) [taskId,record] = found
      }
      if (!record) return {task_id:taskId,status:'MISSING'}
    }
    if (record.status?.status_str === 'error' || record.status?.status_str === 'interrupted') {
      const event = (record.status.messages || []).find(entry=>['execution_error','execution_interrupted'].includes(entry?.[0]))?.[1]
      const reason = typeof event?.exception_message === 'string' && event.exception_message.trim()
      return {task_id:taskId,status:'FAILED',error:reason ? safeMessage(reason) : '本机工作流执行失败，请查看 ComfyUI 任务。'}
    }
    if (!record.status?.completed && record.status?.status_str !== 'success') return {task_id:taskId,status:'RUNNING'}
    const assets = Object.values(record.outputs || {}).flatMap(output=>Object.values(output || {}).flatMap(rows=>Array.isArray(rows) ? rows : []))
    const files = new Map()
    const count = {video:0,audio:0,image:0}
    for (const entry of assets) {
      const {filename,subfolder = '',type} = entry || {}
      if (!filename || !safeComponent(filename) || !safeFolder(subfolder) || !['output','temp'].includes(type)) continue
      const extension = extname(filename).toLowerCase()
      const mime = canvasMimes[extension]
      if (!mime) continue
      const query = new URLSearchParams({filename,subfolder,type}).toString()
      const kind = mime.split('/')[0]
      if (files.has(query) || count[kind] >= 32) continue
      files.set(query,{type:kind,query,mime,extension:extension.slice(1)})
      count[kind]++
    }
    return {task_id:taskId,status:'SUCCESS',results:[...files.values()].map((entry,index)=>({...entry,key:'output-' + (index+1)}))}
  }

  async file(run,entry) {
    return this.request(run.localPort,'/view?' + entry.query)
  }
}
