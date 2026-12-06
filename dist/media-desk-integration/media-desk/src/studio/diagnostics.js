import { stat } from 'node:fs/promises'
import { fingerprint } from './repository.js'
import { elementBounds } from './documents.js'

export function classifyStudioError(error, target) {
  if (typeof error?.message === 'string' && error.message.startsWith('{')) {
    try { error={...error,...JSON.parse(error.message)} } catch {}
  }
  const message = String(error?.message || error?.reason || error || '操作未完成。').slice(0,1200)
  const status = Number(error?.status || error?.statusCode) || 0
  const code = error?.code || (status === 409 ? 'REVISION_CONFLICT' : status === 429 ? 'RATE_LIMIT' :
    /ECONNRESET|ETIMEDOUT|fetch failed|暂时|网络|连接|timeout/i.test(message) ? 'CONNECTION_ERROR' :
      /ENOENT|不存在|找不到.*(?:文件|素材)/.test(message) ? 'MISSING_ASSET' :
        /参数|schema|invalid|未知工具|UNKNOWN_TOOL/i.test(message) ? 'INVALID_ARGUMENT' : 'TOOL_FAILED')
  const transient = ['CONNECTION_ERROR','RATE_LIMIT','ECONNRESET','ETIMEDOUT','TIMEOUT','TRANSPORT','SERVER','STREAM_CLOSED','EMPTY_RESPONSE','MODEL_STREAM_ENDED','CANVAS_TIMEOUT','CANVAS_UNAVAILABLE','CANVAS_DISCONNECTED'].includes(code)
  const hint = code === 'REVISION_REQUIRED' ? '调用对应读取工具取得 revision，将它作为本次修改的 baseRevision。' : code === 'REVISION_CONFLICT' ? '重新读取目标对象和版本，只重算本次局部修改。' :
    ['NODE_NOT_FOUND','EDGE_NOT_FOUND','DOCUMENT_NOT_FOUND','INVALID_REFERENCE'].includes(code) ? '读取当前项目、画布和对象编号，修正失效引用；保留仍存在的对象与人工编辑。' :
    code === 'MISSING_ASSET' ? '检查项目原素材和索引，保留缺失引用，不换成其他素材。' :
      code === 'INVALID_ARGUMENT' ? '读取工具参数与项目当前状态，修正后再执行。' :
        transient ? '先核对原任务是否已提交；只对读取或确定未提交的操作重试。' : '读取检查结果，定位失败步骤，保留成功产物。'
  const recovery=target==='studio_timeline'&&!['AUTH_REQUIRED','ACCOUNT_CHANGED','RUN_STOPPED','ASSEMBLY_ONLY','CONTINUATION_SUPERSEDED'].includes(code)?{
    action:['INVALID_TIMING','SOURCE_RANGE','INVALID_ARGUMENT'].includes(code)?'correct_edit_plan':'alternate_local_delivery',
    tool:'studio_timeline',method:'deliver',
    instruction:'先核对实际素材 ID、数字时间和时长；原生路径不可用时用 deliver 后台本地组接。复用已完成镜头，不重新生成、不扩大费用授权；保留用户现有工程和特效，不声称未执行的效果已完成。'
  }:undefined
  return { code, message, target, transient, ...(recovery&&{recovery}), ...(error?.definiteRejection === true && {definiteRejection:true}), recoverable: !['AUTH_REQUIRED','APPROVAL_REQUIRED','APPROVAL_STALE'].includes(code),
    retryAfterMs: Number(error?.providerRetryAfterMs || error?.retryAfterMs) || 0, hint, fingerprint: fingerprint({ code, target, message }) }
}

export async function inspectStudioProject(workspace, repository, engine, projectId, { documentId, nodeIds, timelineId, targets } = {}, signal) {
  signal?.throwIfAborted()
  const graph = engine.getGraph(projectId)
  const issues = [], checked = []
  const documents = documentId ? [repository.document(projectId,documentId)].filter(Boolean) : repository.documents(projectId)
  if (documentId && !documents.length) issues.push({ code: 'DOCUMENT_NOT_FOUND', target: documentId, message: '作品已不存在。' })
  for (const doc of documents.filter(doc=>!targets || targets.some(ref=>ref.documentId === doc.id))) {
    for (const page of doc.content?.pages || []) {
      for (const element of page.elements || []) {
        if (![element.x,element.y,element.width,element.height].every(Number.isFinite)) issues.push({ code:'INVALID_GEOMETRY',target:element.id,documentId:doc.id,message:'元素位置或尺寸无效。' })
        else if ((({x,y,width,height})=>x < -.5 || y < -.5 || x+width > page.width+.5 || y+height > page.height+.5)(elementBounds(element)))
          issues.push({code:'ELEMENT_OVERFLOW',target:element.id,documentId:doc.id,pageId:page.id,message:'元素超出页面范围。',recoverable:true})
      }
    }
    checked.push({ kind:'document',id:doc.id,revision:doc.revision })
  }
  const chosen = new Set(nodeIds || [])
  const assets = graph.assets.filter(asset => targets
    ? targets.some(ref=>ref.assetId === asset.id || graph.nodes.some(node=>node.id === ref.nodeId && node.data?.assetId === asset.id))
    : !chosen.size || graph.nodes.some(node => chosen.has(node.id) && node.data?.assetId === asset.id))
  for (const asset of assets) {
    signal?.throwIfAborted()
    const file = workspace.localFilePath(asset.filePath)
    if (!file) { issues.push({code:'UNVERIFIED_ASSET',target:asset.id,message:'素材尚未保存为项目本地文件。'}); continue }
    const info = await stat(file).catch(() => null)
    if (!info?.isFile() || !info.size) { issues.push({code:'MISSING_ASSET',target:asset.id,message:'素材缺失或为空。',recoverable:true}); continue }
    if (asset.kind === 'video' || asset.kind === 'audio') {
      try {
        const media = await engine.inspectMedia(projectId,asset.id,signal)
        if (!(media.duration > 0)) issues.push({code:'INVALID_MEDIA',target:asset.id,message:'媒体没有有效时长。'})
        checked.push({kind:'media',id:asset.id,...media})
      } catch (error) { issues.push(classifyStudioError(error,asset.id)) }
    } else checked.push({kind:'asset',id:asset.id,bytes:info.size})
  }
  for (const session of graph.freecutSessions.filter(session => targets ? targets.some(ref=>ref.timelineId === session.id) : !timelineId || session.id === timelineId)) {
    const items = session.timeline?.items || []
    for (const item of items) if (!Number.isFinite(item.from) || item.from < 0 || !(item.durationInFrames > 0))
      issues.push({code:'TIMELINE_RANGE',target:item.id,timelineId:session.id,message:'片段起点或时长无效。',recoverable:true})
    checked.push({kind:'timeline',id:session.id,revision:session.revision})
  }
  return { ok: issues.length === 0, issues, checked, checkedAt: new Date().toISOString() }
}

export function inspectStudioTimeline(timeline) {
  const document=timeline.document,fps=document.metadata?.fps || 30,issues=[]
  const root=document.timeline
  if(!root)return issues
  for(const sequence of [root,...(root.compositions || [])]) {
    const tracks=new Set((sequence.tracks || []).map(track=>track.id)),items=sequence.items || []
    for(const item of items) {
      const issue=(code,message)=>issues.push({code,message,target:item.id,timelineId:timeline.id,sequenceId:sequence.id,recoverable:true})
      if(!Number.isFinite(item.from) || item.from<0 || !Number.isFinite(item.durationInFrames) || item.durationInFrames<=0)issue('TIMELINE_RANGE','片段起点或时长无效。')
      if(!tracks.has(item.trackId))issue('INVALID_TRACK','片段引用的轨道已不存在。')
      if(['video','audio'].includes(item.type)) {
        const start=item.sourceStart ?? item.trimStart ?? item.offset ?? 0,rate=item.speed ?? 1,sourceFps=item.sourceFps || fps
        if(!Number.isFinite(rate) || rate<=0 || start<0 || !Number.isFinite(start))issue('INVALID_SOURCE_RANGE','素材裁剪或速度无效。')
        if(item.sourceDuration>0 && start+item.durationInFrames*rate*sourceFps/fps>item.sourceDuration+1)issue('SOURCE_RANGE_OVERFLOW','裁剪与变速超出原素材时长。')
      }
      if(item.linkedGroupId && (item.type === 'subtitle' || item.type === 'text' && item.textRole === 'caption')) {
        const clips=items.filter(clip=>clip.type === 'video' && clip.linkedGroupId === item.linkedGroupId)
        if(clips.length && !clips.some(clip=>item.from>=clip.from && item.from+item.durationInFrames<=clip.from+clip.durationInFrames+1))issue('SUBTITLE_RANGE','关联字幕超出对应镜头的时间范围。')
      }
      for(const cue of item.cues || [])if(!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start<0 || cue.end<=cue.start)issue('SUBTITLE_RANGE','字幕时间范围无效。')
    }
  }
  return issues
}
