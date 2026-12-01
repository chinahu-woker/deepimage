import { canvasMaterials, importCanvasMaterial, workflowFileLimit } from './workflow-materials.js'
import { creativeShotAsset, inspectCreativeShot } from './creative-quality.js'
import { numberedCreativeExports } from './creativeRuns.js'
import { importExportSubtitle } from './freecut-subtitles.js'
import { inConversation } from './project-chat.js'

const canvasOf = (item,run) => run.canvasId || item.videoProject?.toonflow?.canvasId
const pinnedExport = (run,row) => {
  const job = run.output?.job
  const {editorId,sourceCanvas,revision} = row.freeCutExport
  return Boolean(job && job.requestId === row.nodeId && job.groupId === editorId && job.canvasId === row.canvasId &&
    sourceCanvas === job.canvasId && job.revision === revision)
}

export async function readEditorExport(store,item,binding) {
  if (!item) return
  const [row] = await canvasMaterials(store,item,{exportsOnly:true,exactExport:binding})
  if (!row || row.bytes <= 0 || row.bytes > workflowFileLimit) return
  const file = await importCanvasMaterial(store,row)
  const subtitle = await importExportSubtitle(store,row,file.src)
  return {id:row.nodeId,src:file.src,title:row.title,registeredAsset:await creativeShotAsset(store,file),...(subtitle !== undefined && {subtitle})}
}

export class FreeCutExports {
  constructor(store, inspect = inspectCreativeShot) {
    this.store = store
    this.inspect = inspect
    this.pending = new Map()
    this.lastScan = new Map()
  }

  async refresh(item,force = false) {
    if (!item?.creativeRuns?.some(run=>run.editGroupId && canvasOf(item,run) || run.output?.job?.revision)) return
    const key = item.id
    if (this.pending.has(key)) {
      if (!force) return this.pending.get(key)
      await this.pending.get(key).catch(() => {})
      return this.refresh((await this.store.read()).items.find(row=>row.id===key),true)
    }
    if (!force && (this.lastScan.get(key) || 0) + 3500 > Date.now()) return
    const promise = this.scan(item).finally(() => {
      this.pending.delete(key)
      this.lastScan.delete(key)
      if (this.lastScan.size >= 64) this.lastScan.delete(this.lastScan.keys().next().value)
      this.lastScan.set(key,Date.now())
    })
    this.pending.set(key,promise)
    return promise
  }

  async scan(item) {
    const groups = new Map(item.creativeRuns.filter(run=>run.editGroupId).map(run=>[run.editGroupId,run]))
    const sources = await canvasMaterials(this.store,item,{exportsOnly:true})
    for (const row of sources) {
      const {editorId,sourceCanvas,revision,exportedAt,sequenceName,exportRange} = row.freeCutExport
      const pinned = item.creativeRuns.find(run=>pinnedExport(run,row))
      const run = pinned || groups.get(editorId)
      if (!run || row.bytes > workflowFileLimit) continue
      const originalCanvas = pinned ? pinned.output.job.canvasId : canvasOf(item,run)
      if (row.canvasId !== originalCanvas && (sourceCanvas !== originalCanvas ||
          sources.filter(candidate=>candidate.nodeId === row.nodeId && candidate.freeCutExport.editorId === editorId).length !== 1)) continue
      const saved = run.exports?.find(entry=>entry.id===row.nodeId)
      if (saved && (saved.checked !== 'unavailable' || saved.checkedAt + 60_000 > Date.now()) && saved.canvasId === row.canvasId) continue
      if (saved && saved.canvasId !== row.canvasId && sources.some(candidate=>candidate.canvasId===saved.canvasId && candidate.nodeId===row.nodeId)) continue
      const file = saved || await importCanvasMaterial(this.store,row)
      let subtitle
      try { subtitle = await importExportSubtitle(this.store,row,file.src) }
      catch (error) {
        if (error.code !== 'FREECUT_SUBTITLE_INVALID') throw error
        continue
      }
      const report = await this.inspect(this.store,{src:file.src},{})
      const record = {
        id:row.nodeId, canvasId:row.canvasId, src:saved?.src || file.src, bytes:saved?.bytes || row.bytes,
        exportedAt:Number.isSafeInteger(exportedAt) && exportedAt > 0 && exportedAt <= Date.now() + 60_000 ? exportedAt : row.mtimeMs,
        ...(typeof revision === 'string' && revision.length <= 256 && {revision}),
        ...(sequenceName && {sequenceName}),
        ...(exportRange && {exportRange}),
        ...(subtitle !== undefined && {subtitle}),
        checked:report.status,checkedAt:Date.now(),fileCheck:report,
        registeredAsset:saved?.registeredAsset || saved?.fileCheck?.asset || report.asset,
        ...(report.duration && {duration:report.duration,width:report.width,height:report.height,fps:report.fps,hasAudio:report.hasAudio}),
        ...(report.status === 'blocked' && {error:report.issues?.[0] || '导出文件无法播放。'}),
      }
      await this.store.mutate('登记 FreeCut 导出版本',state=>{
        const current = state.items.find(other=>other.id===item.id)
        const target = current?.creativeRuns?.find(other=>other.id === run.id)
        if (!target || (pinned ? !pinnedExport(target,row) : target.editGroupId !== editorId || canvasOf(current,target) !== originalCanvas)) return
        const history = target.exports ||= []
        const position = history.findIndex(entry=>entry.id===record.id)
        if (position < 0) {
          const versions = numberedCreativeExports(target)
          const numbers = new Map(versions.map(file=>[file.id,file.versionNumber]))
          for (const entry of history) entry.versionNumber ??= numbers.get(entry.id)
          history.push({...record,versionNumber:Math.max(0,...numbers.values()) + 1})
        } else if (saved && history[position].src === saved.src) {
          const entry = history[position]
          entry.registeredAsset ||= record.registeredAsset
          if (entry.checkedAt === saved.checkedAt) {
            Object.assign(entry,record,{error:record.error})
            if (!report.asset || entry.visualReview?.asset !== report.asset) delete entry.visualReview
          } else entry.canvasId = record.canvasId
        } else return
        const anchor = state.chat.find(row=>row.role === 'assistant' && row.creativeRunId === target.id &&
          inConversation(row,current.id,target.threadId || 'main'))
        if (anchor) anchor.creativeDeliverable = true
        target.version++
        target.updatedAt = Date.now()
      },{undoable:false})
    }
  }
}
