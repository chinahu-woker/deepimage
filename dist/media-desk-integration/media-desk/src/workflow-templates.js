import { createHash, randomUUID } from 'node:crypto'
import { link, lstat, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { findTurnAnswer, trimConversation } from './project-chat.js'
import { newId } from './ops.js'

const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i
const maxTemplateBytes=256 * 1024
const hash=value=>createHash('sha256').update(value).digest('hex')
const error=(message,status=400)=>Object.assign(new Error(message),{status})
const nameKey=name=>name.normalize('NFKC').trim().toLocaleLowerCase('en')
const safeName=name=>typeof name === 'string' && name.length > 0 && name.length <= 80 && !/[\u0000-\u001f\u007f]/.test(name)

async function directory(store,create=false) {
  const path=join(await realpath(store.root),'workflow-templates')
  if (create) await mkdir(path,{recursive:true,mode:0o700})
  const canonical=await realpath(path).catch(failure=>{
    if (failure.code !== 'ENOENT') throw failure
  })
  if (canonical && canonical !== path) throw error('工作流模板目录无效。',409)
  return canonical
}

async function readTemplate(path) {
  const info=await lstat(path).catch(failure=>{if (failure.code !== 'ENOENT') throw failure})
  if (!info?.isFile() || info.size > maxTemplateBytes || await realpath(path).catch(()=>null) !== path) return
  const template=JSON.parse(await readFile(path,'utf8'))
  if (template.version === 1 && uuid.test(template.id || '') && safeName(template.name) &&
      template.graph?.nodes?.length && template.signature === hash(JSON.stringify(template.graph))) return template
}

async function storedTemplates(store) {
  const root=await directory(store)
  if (!root) return []
  const files=(await readdir(root,{withFileTypes:true})).filter(row=>row.isFile() && /^[\da-f]{64}\.json$/.test(row.name))
  return (await Promise.all(files.map(row=>readTemplate(join(root,row.name))))).filter(Boolean).sort((a,b)=>b.createdAt-a.createdAt)
}

function summary(template) {
  const {id,name,createdAt,graph}=template
  const workflowCount=graph.nodes.filter(node=>node.kind === 'workflow').length
  return {id,name,createdAt,workflowCount,inputCount:graph.nodes.filter(node=>node.kind !== 'workflow' && node.kind !== 'group').length}
}

export async function listWorkflowTemplates(store) {
  return (await storedTemplates(store)).map(summary)
}

async function findTemplate(store,{id,name}) {
  if (name != null) {
    if (!safeName(name)) throw error('模板名称须为 1 到 80 个字符。')
    const root=await directory(store)
    return root && readTemplate(join(root,hash(nameKey(name)) + '.json'))
  }
  if (!uuid.test(id || '')) throw error('工作流模板编号无效。')
  return (await storedTemplates(store)).find(row=>row.id === id)
}

export async function saveWorkflowTemplate(store,name,graph,signal) {
  if (!safeName(name) || !nameKey(name).length) throw error('模板名称须为 1 到 80 个字符。')
  if (!graph?.nodes?.some(node=>node.kind === 'workflow') || !Array.isArray(graph.edges)) throw error('画布没有返回可保存的工作流配置。')
  const root=await directory(store,true)
  const path=join(root,hash(nameKey(name)) + '.json')
  const template={version:1,id:randomUUID(),name,graph,signature:hash(JSON.stringify(graph)),createdAt:Date.now()}
  const content=JSON.stringify(template)
  if (Buffer.byteLength(content) > maxTemplateBytes) throw error('工作流模板过大，请缩小选区。')
  const temp=join(root,'.' + template.id + '.part')
  try {
    await writeFile(temp,content,{flag:'wx',mode:0o600,signal})
    signal?.throwIfAborted()
    await link(temp,path)
    return summary(template)
  } catch (failure) {
    if (failure.code !== 'EEXIST') throw failure
    const previous=await readTemplate(path)
    if (previous?.signature !== template.signature) throw error('已存在同名工作流模板，请换个名称保存。',409)
    return summary(previous)
  } finally {
    await rm(temp,{force:true})
  }
}

export function originalCanvas({canvasId,connectionId}) {
  if (typeof canvasId !== 'string' || !canvasId || canvasId.length > 256 ||
      typeof connectionId !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(connectionId)) {
    throw error('请在要操作的项目画布打开后重试。',409)
  }
  return {canvasId,connectionId}
}

export async function captureTemplateTurn(store,canvas,body,request) {
  const captured={request,nodes:[]}
  try {
    if (request.action === 'list') return captured
    if (!safeName(request.name)) throw error('模板名称须为 1 到 80 个字符。')
    const {canvasId,connectionId}=originalCanvas(body)
    captured.canvasId=canvasId
    captured.connectionId=connectionId
    if (request.action === 'apply') {
      captured.template=await findTemplate(store,{name:request.name})
      if (!captured.template) throw error('找不到这个工作流模板，请在工作流列表核对名称。',404)
    } else {
      const nodeIds=[...new Set(body.selectedNodeIds || [])]
      if (!nodeIds.length || nodeIds.length > 20) throw error('请在原画布选中已配置的 ComfyUI 节点或工作流分组。')
      const target=await canvas.canvasTarget(body.focusId,canvasId,undefined,connectionId)
      const result=await canvas.call('workflowTemplateSnapshot',{nodeIds},target)
      captured.graph=result?.details
      if (!captured.graph?.nodes?.length) throw error('画布没有返回可保存的工作流配置。')
    }
  } catch (failure) { captured.error=failure.message }
  return captured
}

const applicationKey=(canvasId,templateId)=>JSON.stringify([canvasId,templateId])

export function finishWorkflowTemplateApplication(state,itemId,{template,canvasId,applicationId}) {
  const item=state.items.find(row=>row.id === itemId)
  const key=applicationKey(canvasId,template.id)
  if (item?.workflowTemplateApplications?.[key] === applicationId) delete item.workflowTemplateApplications[key]
}

export async function applyWorkflowTemplate(store,canvas,{itemId,requestId,canvasId,connectionId,templateId},signal,resolved) {
  if (!uuid.test(requestId || '')) throw error('模板载入请求编号无效。')
  originalCanvas({canvasId,connectionId})
  if (!(await store.read()).items.some(row=>row.id === itemId)) throw error('找不到这个创作项目。',404)
  const template=resolved || await findTemplate(store,{id:templateId})
  if (!template) throw error('找不到这个工作流模板。',404)
  const target=await canvas.canvasTarget(itemId,canvasId,signal,connectionId)
  const key=applicationKey(canvasId,template.id)
  const applicationId=await store.mutate('',state=>{
    signal?.throwIfAborted()
    const item=state.items.find(row=>row.id === itemId)
    if (!item) throw error('找不到这个创作项目。',404)
    const pending=item.workflowTemplateApplications ||= {}
    return pending[key] ||= requestId
  },{undoable:false})
  const receipt={template:summary(template),canvasId,applicationId}
  let result
  try {
    result=await canvas.call('insertWorkflowTemplate',{requestId:applicationId,templateId:template.id,graph:template.graph},target,{signal})
  } catch (failure) {
    signal?.throwIfAborted()
    if (/^(?:画布缺少此模板所需的节点|这次模板载入涉及的节点已变化|模板连线标识已被占用)/.test(failure.message)) {
      await store.mutate('',state=>finishWorkflowTemplateApplication(state,itemId,receipt),{undoable:false})
      throw error(failure.message,409)
    }
    throw Object.assign(error('模板载入结果待核对。请在原画布载入同名模板以复查。',409),{uncertain:true})
  }
  const {nodeId,nodeIds}=result?.details || {}
  if (!Array.isArray(nodeIds) || nodeIds.length !== template.graph.nodes.length || !nodeIds.includes(nodeId)) {
    throw Object.assign(error('画布未确认模板载入。请在原画布载入同名模板以复查。',409),{uncertain:true})
  }
  return {...receipt,nodeId}
}

function templateCounts(row) {
  return `${row.workflowCount} 个工作流` + (row.inputCount ? `、${row.inputCount} 个待填素材节点` : '')
}

export async function replyToWorkflowTemplate(store,canvas,body,request,captured,signal) {
  if (!captured || captured.request.action !== request.action || captured.request.name !== request.name) {
    throw error('工作流模板或画布范围已变化，请重新发送。',409)
  }
  if (captured.error) throw error(captured.error,409)
  if (request.action !== 'list' && (body.canvasId !== captured.canvasId || body.connectionId !== captured.connectionId)) {
    throw error('工作流模板的画布范围已变化，请重新发送。',409)
  }
  const {focusId,threadId,turnId,message}=body
  let text,receipts,application
  if (request.action === 'save') {
    const row=await saveWorkflowTemplate(store,request.name,captured.graph,signal)
    text=`已保存工作流模板「${row.name}」（${templateCounts(row)}）。在新项目可发送「载入工作流模板『${row.name}』」。`
  } else if (request.action === 'apply') {
    try {
      application=await applyWorkflowTemplate(store,canvas,{
        itemId:focusId,requestId:turnId,canvasId:captured.canvasId,connectionId:captured.connectionId,
      },signal,captured.template)
      const {template,nodeId,canvasId}=application
      text=`已载入「${template.name}」（${templateCounts(template)}）。` +
        (template.inputCount ? '请在待填节点添加素材，再运行所需工作流。' : '可以检查参数后运行所需工作流。')
      receipts=[{kind:'workspace',target:'canvas',nodeId,canvasId,text:'定位载入的工作流'}]
    } catch (failure) {
      if (!failure.uncertain) throw failure
      text=failure.message
    }
  } else {
    const rows=await listWorkflowTemplates(store)
    text=rows.length ? '我的工作流模板\n' + rows.slice(0,20).map(row=>`「${row.name}」 · ${templateCounts(row)}`).join('\n')
      + (rows.length > 20 ? '\n完整列表可在项目的「工作流」中查看。' : '')
      : '还没有保存的工作流模板。可选中已配置的 ComfyUI 节点后保存。'
  }
  return store.mutate('工作流模板对话',state=>{
    if (application) finishWorkflowTemplateApplication(state,focusId,application)
    const existing=findTurnAnswer(state.chat,focusId,turnId,threadId)
    if (existing) return {state,answer:existing}
    const scope={itemId:focusId,threadId,turnId,at:new Date().toISOString()}
    const answer={...scope,id:newId('c'),role:'assistant',text,...(receipts && {receipts})}
    state.chat.push({...scope,id:newId('c'),role:'user',text:message},answer)
    state.chat=trimConversation(state.chat,answer)
    return {state,answer}
  },{undoable:false})
}
