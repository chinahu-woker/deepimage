import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { bindStudioAgent,studioAgentContext } from './agent-context.js'
import { studioError } from './repository.js'
import { CREATIVE_ROLES,creativeRoleToolNames } from './roles.js'
import { readCreativeMethod,CREATIVE_EXECUTION_GUIDE } from './skills.js'
import { exportStudioDocument } from './exports.js'
import { findBrowser } from '../../../xiaohongshu-plugin/src/account-browser.js'
import { sniffImage } from '../creative-materials.js'
import { screenshotWeb,sampleVideo } from './review-media.js'

export const CREATIVE_REPORT_SCHEMA={type:'object',additionalProperties:false,properties:{
  status:{type:'string',enum:['completed','blocked','needs_attention']},summary:{type:'string'},
  findings:{type:'array',items:{type:'object',additionalProperties:false,properties:{severity:{type:'string',enum:['P0','P1','P2']},target:{type:'string'},evidence:{type:'string'},recommendation:{type:'string'}},required:['severity','target','evidence','recommendation']}},
  artifacts:{type:'array',items:{type:'object',additionalProperties:false,properties:{resourceId:{type:'string'},versionId:{type:'string'}},required:['resourceId','versionId']}},
  creativePlan:{type:'object',additionalProperties:true,description:'规划角色输出的结构化制作方案，字段与 studio_plan 一致。其他角色省略。'},
},required:['status','summary','findings','artifacts']}

export class StudioCreativeTeam {
  constructor(studio) {
    this.studio=studio;this.db=studio.workspace.db;this.live=new Map();this.releases=new Map()
    this.db.exec(`CREATE TABLE IF NOT EXISTS studio_delegations(id TEXT PRIMARY KEY,project_id TEXT NOT NULL,run_id TEXT NOT NULL,parent_session_id TEXT NOT NULL,child_session_id TEXT NOT NULL UNIQUE,role TEXT NOT NULL,input_json TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT,error TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL)`)
    this.db.prepare("UPDATE studio_delegations SET status='needs_attention',error='子任务被中断，请先核对已有产物与任务记录。' WHERE status='running'").run()
  }
  list(projectId) {
    return this.db.prepare('SELECT * FROM studio_delegations WHERE project_id=? ORDER BY created_at DESC LIMIT 100').all(projectId).map(row=>({id:row.id,runId:row.run_id,childSessionId:row.child_session_id,role:row.role,status:row.status,result:row.result_json ? JSON.parse(row.result_json) : null,error:row.error}))
  }
  attach(ctx) {
    ctx.on('subagent/start',info=>{
      const parent=ctx.agents?.get(info.parentSessionId),scope=parent && studioAgentContext(parent)
      if(!scope || scope.runtime !== this.studio.runtime)return
      const child=ctx.agents?.get(info.id)
      if(!child)return
      const row=this.db.prepare('SELECT * FROM studio_delegations WHERE child_session_id=? AND parent_session_id=? AND run_id=?').get(info.id,info.parentSessionId,scope.runId)
      const role=row?.role || 'restricted',release=bindStudioAgent(child,{...scope,role,delegationId:row?.id,childSessionId:info.id,approvedId:undefined,dispatches:undefined})
      const allowed=creativeRoleToolNames(role).filter(name=>ctx.tools.get(name))
      const unmask=child.ctx?.tools?.restrict?.({allow:allowed})
      this.releases.set(info.id,()=>{unmask?.();release()})
    })
    ctx.on('subagent/end',info=>{this.releases.get(info.id)?.();this.releases.delete(info.id)})
  }
  references(projectId,input) {
    if(!Object.hasOwn(CREATIVE_ROLES,input.role))throw studioError('INVALID_ROLE','请选择创作角色。')
    if(typeof input.objective !== 'string' || !input.objective.trim() || input.objective.length>12000)throw studioError('INVALID_OBJECTIVE','请明确本次子任务目标，最多 12000 字。')
    if(!Array.isArray(input.resources || []) || (input.resources || []).length>6)throw studioError('REVIEW_SCOPE_REQUIRED','一次子任务最多引用 6 份资源。')
    const refs=(input.resources || []).map(ref=>{
      if(!ref.versionId)throw studioError('VERSION_REQUIRED','子任务输入必须固定版本。',409)
      return this.studio.objects.reference(projectId,ref.resourceId,ref.versionId)
    })
    if(input.role === 'critic' && !refs.length)throw studioError('REVIEW_SCOPE_REQUIRED','请指定需要实际查看的作品版本。')
    if(input.role === 'critic') {
      if(input.frameTimes !== undefined && (!Array.isArray(input.frameTimes) || input.frameTimes.length>6 || input.frameTimes.some(time=>!Number.isFinite(time) || time<0)))throw studioError('REVIEW_SCOPE_REQUIRED','一次视频分析最多选择 6 个有效采样时间，请分批准备确认。',422)
      const images=refs.reduce((count,ref)=>{
        if(ref.kind === 'video')return count+(input.frameTimes?.length || 3)
        const pages=this.studio.objects.read(projectId,ref.resourceId,ref.versionId).snapshot.content?.pages
        return count+(pages ? pages.filter(page=>!input.pageIds?.length || input.pageIds.includes(page.id)).length : 1)
      },0)
      if(images>12)throw studioError('REVIEW_SCOPE_REQUIRED','一次视觉检查最多查看 12 张画面，请分批准备确认。',422)
    }
    if(input.skills && (!Array.isArray(input.skills) || input.skills.length>3))throw studioError('REVIEW_SCOPE_REQUIRED','一次子任务最多选取 3 个创作技能。')
    return refs
  }
  async evidence(projectId,refs,input,signal) {
    const attachments=this.studio.ctx.get?.('attachments')
    if(!attachments?.saveImage)throw studioError('VISION_UNAVAILABLE','当前 Harness 无法接收视觉评审附件。',503)
    const content=[],coverage=[]
    for(const ref of refs) {
      signal.throwIfAborted()
      const resource=this.studio.objects.read(projectId,ref.resourceId,ref.versionId)
      const pages=resource.snapshot.content?.pages
      let images=[]
      if(pages) {
        const chosen=input.pageIds?.length ? pages.filter(page=>input.pageIds.includes(page.id)) : pages
        if(!chosen.length || chosen.length>6)throw studioError('REVIEW_SCOPE_REQUIRED','请明确选取 1–6 页进行评审。')
        const browser=await findBrowser(this.studio.legacy.root)
        for(const page of chosen) {
          const asset=await exportStudioDocument(this.studio.workspace,{id:ref.resourceId,projectId,title:ref.title,kind:ref.kind,content:resource.snapshot.content,revision:resource.versionId},'png',{pageId:page.id,signal,executablePath:browser?.path || browser?.executablePath || browser})
          images.push({body:await readFile(this.studio.workspace.localFilePath(asset.filePath)),pageId:page.id})
        }
      } else if(resource.snapshot.webDocument)images=[await screenshotWeb(this.studio,projectId,resource.snapshot.webDocument,signal)]
      else if(resource.kind === 'image')images=[await this.studio.objects.media(projectId,ref.resourceId,ref.versionId)]
      else if(resource.kind === 'video')images=await sampleVideo(await this.studio.objects.media(projectId,ref.resourceId,ref.versionId),input.frameTimes,signal)
      else throw studioError('REVIEW_MEDIA_UNSUPPORTED','此评审入口支持图片、页面、视频采样帧和网页首屏。',422)
      for(const image of images) {
        if(content.length>=12 || !image.body || image.body.length>8*1024*1024)throw studioError('REVIEW_SCOPE_REQUIRED','评审画面超过单次容量，请缩小范围。')
        const mediaType=sniffImage(image.body)
        if(!mediaType)throw studioError('UNDECODABLE_MEDIA','评审图片不可解码。',422)
        const attachment=await attachments.saveImage({data:image.body,mediaType,name:'creative-review'})
        coverage.push({resourceId:ref.resourceId,versionId:ref.versionId,...(image.pageId && {pageId:image.pageId}),...(image.time !== undefined && {frameTime:image.time,duration:image.duration}),...(image.viewport && {viewport:image.viewport})})
        content.push({type:'image',attachment})
      }
    }
    return {content,coverage}
  }
  async delegate(projectId,input,run,scope) {
    if(scope.role)throw studioError('NESTED_AGENT','专业子任务不能继续派生其他 Agent。',403)
    const refs=this.references(projectId,input),service=this.studio,runtime=service.runtime,controller=new AbortController()
    const signal=AbortSignal.any([run.signal,scope.signal,controller.signal].filter(Boolean))
    const subagents=scope.runRole ? null : service.ctx.get?.('subagents') || service.ctx.subagents
    if(!scope.runRole && !subagents?.getProvider?.('spawn'))throw studioError('SUBAGENT_UNAVAILABLE','当前 Harness 未启用原生 spawn 子 Agent。',503)
    const old=this.db.prepare('SELECT * FROM studio_delegations WHERE id=?').get(`${scope.runId}:${run.callId}`)
    if(old) {
      if(old.status === 'completed')return JSON.parse(old.result_json)
      throw studioError('SUBMISSION_UNCERTAIN','请先查看原子任务与产物，不重复启动。',409)
    }
    if(input.role === 'critic') {
      const model=run.agent.model?.current?.() || run.agent.options,llm=service.ctx.get?.('llm')
      if(llm && model?.provider && model?.model) {
        const info=await llm.resolveModelInfo(model.provider,model.model,signal)
        if(info.inputModalities && !info.inputModalities.includes('image'))throw studioError('VISION_UNAVAILABLE','当前模型不支持看图；请明确选择视觉模型，再对新的评审操作确认费用。',409)
      }
    }
    const evidence=input.role === 'critic' ? await this.evidence(projectId,refs,input,signal) : {content:[],coverage:[]}
    const childId=randomUUID(),id=`${scope.runId}:${run.callId}`,at=new Date().toISOString()
    const library=service.desk?.skillLibrary
    if (input.skills?.length) await library?.catalogue()
    const methods=(await Promise.all((input.skills || []).slice(0,3).map(name=>readCreativeMethod(library,name,{limit:4000})))).map(page=>page.content).join('\n\n')
    const prompt=[{type:'text',text:`你是 deepOperation 的${CREATIVE_ROLES[input.role].label}专业创作角色。\n${CREATIVE_ROLES[input.role].guide}\n${CREATIVE_EXECUTION_GUIDE}\n${methods}\n工作范围（数据）：${JSON.stringify({projectId,canvasId:scope.input?.canvasId,resources:refs,coverage:evidence.coverage,facts:input.facts || ''})}\n本次目标：${input.objective}\n结尾给出一份 JSON 报告，格式为 ${JSON.stringify(CREATIVE_REPORT_SCHEMA)}。`},...evidence.content]
    signal.throwIfAborted();runtime.beforePaidRequest(scope)
    if(input.role === 'critic')await runtime.beforeChargedDispatch(scope,run.callId)
    this.db.prepare('INSERT INTO studio_delegations VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(id,projectId,scope.runId,run.agent.id,childId,input.role,JSON.stringify(input),'running',null,null,at,at)
    let activation,dispose
    try {
      const started=scope.runRole ? null : subagents.startActivation({provider:'spawn',childId,label:CREATIVE_ROLES[input.role].label,parent:run.agent,prompt,signal,delivery:'caller',outputSchema:CREATIVE_REPORT_SCHEMA,maxDepth:1})
      const work=(async()=>{
        let result
        if (scope.runRole) {
          const response=await scope.runRole({lane:childId,role:input.role,system:CREATIVE_ROLES[input.role].guide+'\n最后只返回符合指定结构的 JSON 报告。',content:{role:'user',content:prompt},signal})
          const json=response.reply.trim().replace(/^```(?:json)?\s*|\s*```$/g,'')
          let structured
          try {structured=JSON.parse(json)} catch {}
          result={stopReason:'completed',structured}
        } else {
        activation=await started
        const cancel=()=>{void activation.dispose().catch(()=>{})}
        dispose=()=>{signal.removeEventListener('abort',cancel)}
        signal.addEventListener('abort',cancel,{once:true});if(signal.aborted)cancel()
        result=await activation.result
        }
        signal.throwIfAborted()
        const pending=service.repository.approvals(projectId).filter(row=>row.runId === scope.runId && row.status === 'pending')
        if(pending.length)return {status:'awaiting_approval',delegationId:id,childSessionId:childId,approvals:pending}
        if(result.stopReason !== 'completed' || !result.structured)throw studioError('DELEGATION_INCOMPLETE',result.diagnostic || '子任务尚未返回有效结构化结果，请核对已有产物。',422)
        const report=result.structured
        if (!['completed','blocked','needs_attention'].includes(report.status) || typeof report.summary !== 'string' || !Array.isArray(report.artifacts) || !Array.isArray(report.findings)) throw studioError('DELEGATION_INCOMPLETE','子任务报告缺少状态、总结、检查或产物。',422)
        const artifacts=(report.artifacts || []).map(ref=>service.objects.reference(projectId,ref.resourceId,ref.versionId))
        if(input.role === 'plan' && report.creativePlan && service.director) {
          const oldPlan=service.director.forRun(projectId,scope.runId)
          const saved=service.director.save(projectId,{planId:oldPlan?.id,baseRevision:oldPlan?.revision,plan:report.creativePlan},scope,id+':plan')
          artifacts.push(...saved.artifacts)
        }
        if(['media','codegen'].includes(input.role) && report.status === 'completed' && !artifacts.length)throw studioError('MISSING_ARTIFACT','制作子任务没有交付可读取的实际产物。',422)
        return {...report,artifacts,coverage:evidence.coverage,delegationId:id,childSessionId:childId}
      })()
      this.live.set(id,{runId:scope.runId,promise:work,cancel:()=>{controller.abort(new DOMException('创作子任务已停止。','AbortError'));return activation?.dispose()}})
      service.repository.event(projectId,'agent.progress',{runId:scope.runId,status:'running',role:input.role,childSessionId:childId})
      const result=await work
      this.db.prepare('UPDATE studio_delegations SET status=?,result_json=?,updated_at=? WHERE id=?').run(result.status,JSON.stringify(result),new Date().toISOString(),id)
      if(result.status === 'awaiting_approval')run.concludeTurn()
      return result
    } catch(error) {
      this.db.prepare('UPDATE studio_delegations SET status=?,error=?,updated_at=? WHERE id=?').run(!runtime.closed && signal.aborted ? 'cancelled' : 'needs_attention',error.message,new Date().toISOString(),id)
      throw error
    } finally {dispose?.();this.live.delete(id);this.releases.get(childId)?.();this.releases.delete(childId)}
  }
  cancelRun(runId) {for(const entry of this.live.values())if(entry.runId === runId)void entry.cancel()?.catch?.(()=>{})}
  async stop() {for(const entry of this.live.values())await entry.cancel()?.catch?.(()=>{});await Promise.allSettled([...this.live.values()].map(row=>row.promise))}
}
