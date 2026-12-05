import { randomUUID } from 'node:crypto'
import { validateInputs, workflowQuote } from '../../src/comfyui.js'
import { creativeShotAsset, inspectCreativeShot } from './creative-quality.js'
import { dialogueLines } from './creative-dialogue.js'
import { itemMaterials, projectMaterialFile } from './creative-materials.js'
import { getActiveVideoVersionId, getShotVideoVersions } from './video-versions.js'

const bad = (message,status = 409) => Object.assign(new Error(message),{status})
const versions = (item,index) => getShotVideoVersions(item?.videoProject?.shots?.[index])
const selected = (item,index) => {
  const id = getActiveVideoVersionId(item?.videoProject?.shots?.[index])
  return versions(item,index).find(row => row.id === id)
}

export async function dramaLipSync(store,runner,body,signal) {
  const {id,number,action} = body
  const index = number - 1
  const item = (await store.read()).items.find(row => row.id === id)
  const shot = item?.videoProject?.shots?.[index]
  if (!Number.isSafeInteger(number) || !shot) throw bad('找不到分镜。',404)
  if (action === 'options') {
    const saved = item.workflowRuns?.find(row => row.requestId === shot.lipSync?.requestId)
    const pending = shot.lipSync && {...shot.lipSync,...(saved && shot.lipSync.status !== 'completed' &&
      {status:saved.status === 'completed' ? 'ready' : saved.status,error:saved.error})}
    return {workflows:runner.list().rows.filter(row => row.available !== false).map(({id,name,title}) => ({id,name:name || title || id})),
      audio:itemMaterials(item).filter(row => row.kind === 'audio' && projectMaterialFile(store,row.src)).map(({id,title}) => ({id,title})),
      pending}
  }
  if (action === 'attach_dialogue') {
    const audio = itemMaterials(item).find(row => row.id === body.audioId && row.kind === 'audio')
    if (!audio || !projectMaterialFile(store,audio.src) || !shot.voice) throw bad('请选择项目内现有的对白音频。',400)
    const offset = Number(body.offset ?? 0)
    if (!Number.isFinite(offset) || offset < 0 || offset >= shot.seconds) throw bad('对白起点须在本镜时长内。',400)
    return store.mutate('对齐本镜对白',state => {
      const current = state.items.find(row => row.id === id)
      const currentShot = current?.videoProject?.shots?.[index]
      const run = current?.creativeRuns?.find(row => row.id === current.dramaPipeline?.renderRunId &&
        row.dramaRevision === current.dramaPipeline?.storyboardRevision)
      if (currentShot?.voice !== shot.voice || currentShot.seconds !== shot.seconds || !run) throw bad('分镜已变化，请先预检当前版本。')
      const existing = (run.narration || []).find(row => row.number === number && row.attachedDialogue)
      if (existing?.src !== audio.src || existing.offset !== offset) {
        run.narration = [...(run.narration || []).filter(row => row.number !== number || !row.attachedDialogue),
          {number,line:1,offset,limit:shot.seconds-offset,requestId:randomUUID(),status:'completed',src:audio.src,attachedDialogue:true}]
        run.version++
      }
      return {status:'dialogue_attached'}
    })
  }
  if (action === 'preview') {
    const lines = dialogueLines(shot.voice)
    if (!lines[0]?.speaker || lines[0].speaker === '旁白' || new Set(lines.map(row => row.speaker)).size !== 1 || body.visibleSpeaker !== true) {
      throw bad('请选择口部可见、仅含一位说话者的对白镜头。',400)
    }
    const source = selected(item,index)
    const asset = source && await creativeShotAsset(store,source)
    if (item.workflowRuns?.some(row => row.requestId === shot.lipSync?.requestId &&
      ['submitting','queued','running','unknown'].includes(row.status))) throw bad('请先核对原口型任务。')
    if (!asset) throw bad('请先选择当前镜头的本地成片。',400)
    const rows = itemMaterials(item)
    const video = rows.find(row => row.shotIndex === index && row.versionId === source.id && row.kind === 'video')
    const audio = rows.find(row => row.id === body.audioId && row.kind === 'audio')
    if (!video || !audio || !projectMaterialFile(store,audio.src)) throw bad('请选择已保存到项目的对白音频。',400)
    const spec = await runner.describe(body.workflowId,signal)
    const fields = (kind) => Object.entries(spec.fields).filter(([,rule]) => rule.type === kind).map(([name]) => name)
    const videoInput = fields('video')
    const audioInput = fields('audio')
    if (videoInput.length !== 1 || audioInput.length !== 1) throw bad('兼容口型工作流须各有一个视频和对白音频输入。',400)
    const inputs = validateInputs(spec.fields,{[videoInput[0]]:{materialId:video.id},[audioInput[0]]:{materialId:audio.id}})
    const quote = workflowQuote(spec,inputs)
    const request = {requestId:randomUUID(),workflowId:body.workflowId,accountId:spec.accountId,versionId:source.id,asset,inputs,quote,status:'preview'}
    await store.mutate('预览口型对齐',draft => {
      const current = draft.items.find(row => row.id === id)
      if (selected(current,index)?.id !== source.id) throw bad('已切换镜头版本，请重新预览。')
      current.videoProject.shots[index].lipSync = request
    },{undoable:false})
    return request
  }
  const pending = shot.lipSync
  if (!pending || pending.requestId !== body.requestId) throw bad('口型任务已变化，请刷新后操作。')
  if (action === 'start') {
    const source = selected(item,index)
    if (source?.id !== pending.versionId || await creativeShotAsset(store,source) !== pending.asset) throw bad('原成片已变化。')
    const job = await runner.start({id,workflowId:pending.workflowId,inputs:pending.inputs,requestId:pending.requestId,
      expectedAccountId:pending.accountId,expectedQuote:pending.quote},[],undefined,signal)
    return {requestId:pending.requestId,status:job.status,error:job.error}
  }
  if (action !== 'status') throw bad('未知口型任务操作。',400)
  const job = await runner.status(id,pending.requestId)
  if (job.status !== 'completed') return {requestId:pending.requestId,status:job.status,error:job.error}
  const outputs = job.outputs?.filter(row => row.kind === 'video')
  if (outputs?.length !== 1) throw bad('口型工作流须返回一条可用视频。',422)
  const output = outputs[0]
  const check = await inspectCreativeShot(store,output,{duration:shot.seconds,ratio:item.videoProject.ratio,hasAudio:true},signal)
  if (!['passed','warning'].includes(check.status) || !check.hasAudio) throw bad(check.issues.join('、') || '成片口型版本缺少音轨。',422)
  return store.mutate('登记口型对齐版本',state => {
    const current = state.items.find(row => row.id === id)
    const row = current?.videoProject?.shots?.[index]
    if (!row || row.lipSync?.requestId !== pending.requestId || !versions(current,index).some(version => version.id === pending.versionId)) {
      throw bad('镜头已变化，请在工作流结果中查看产物。')
    }
    const list = versions(current,index)
    const prior = list.find(version => version.id === pending.requestId)
    if (!prior) {
      row.activeVideoVersionId ||= getActiveVideoVersionId(row)
      row.videoVersions = [...list,{id:pending.requestId,src:output.src,requestId:pending.requestId,provider:pending.workflowId,
        duration:check.duration,updatedAt:new Date().toISOString(),referenceVersionId:pending.versionId,instruction:'对白口型对齐'}]
      row.lipSync.status = 'completed'
      const run = current.creativeRuns?.find(entry => entry.id === current.dramaPipeline?.renderRunId &&
        entry.dramaRevision === current.dramaPipeline?.storyboardRevision)
      if (run?.steps?.some(step => step.number === number)) {
        const history = run.shotTakeHistory ||= {}
        ;(history[number] ||= []).push({number,versionId:pending.requestId,requestId:pending.requestId,status:'completed',
          src:output.src,quality:check,comparisonOnly:true,lipSync:true})
        run.version++
      }
    }
    return {requestId:pending.requestId,status:'completed',versionId:pending.requestId,fileCheck:check}
  },{undoable:false})
}
