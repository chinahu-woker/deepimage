import React from 'react'
import { chatKey } from '../src/project-chat.js'
import { dialogueVoices, voiceJobKey } from '../src/creative-dialogue.js'
import { maxShotSoundEffects, soundEffectKinds } from '../src/creative-effect-cues.js'
import { getDesk, request, useDesk } from './desk.js'
import { t } from './i18n.js'
import { CreativeSkillDraft } from './creativeSkillDraft.jsx'
import { CampaignPackage, CreativeCampaign } from './creativeCampaign.jsx'
import { ReferencePicker } from './reference-picker.jsx'
import { ShotTakeHistory, ShotTakePlayers } from './shotTakeHistory.jsx'
import { CreativeSourceDiscovery } from './creativeSourceDiscovery.jsx'
import { CreativeApprovalCosts } from './creativeApprovalCosts.jsx'
import { CreativeAudioCheck } from './creativeAudioCheck.jsx'
import { FreeCutSubtitle } from './freeCutSubtitle.jsx'
import { soundtrackAudioTypes, soundtrackFileType } from '../../src/reference-limits.js'

const statusText = {
  draft:'待确认', queued:'等待提交', submitting:'正在提交', generating:'正在生成', running:'正在生成', completed:'已完成',
  needsReview:'待确认', partial:'部分完成', failed:'待调整', unknown:'待核对', paused:'已暂停', excluded:'未纳入', stopped:'已暂停',
}
const vocalStatus = {queued:'等待演唱',submitting:'正在生成演唱音轨',generating:'正在分析演唱切点'}
const preparationText = {queued:'等待准备素材',waitingForShot:'等待上一镜成片',waitingForCanvas:'等待原画布连接',preparing:'正在准备参考素材',unknown:'参考素材结果待核对'}
const shotFields = [['shot','景别和运镜'],['visual','画面'],['voice','口播'],['prompt','生成提示词']]
const editableStatuses = new Set(['draft','needsReview','partial','failed','stopped'])
const qualityText = {passed:'已通过',warning:'需要复查',blocked:'无法交付',unavailable:'未能完成'}
const visualText = {match:'抽样画面符合分镜',review:'抽样画面有待复查',insufficient:'抽样证据不足'}
const auditText = {queued:'等待审核',checking:'审核中',done:'审核完成',failed:'审核未完成',interrupted:'审核结果待核对'}
const auditPending = step => ['queued','checking'].includes(step.audit?.status)
const visualPending = slot => ['queued','submitting'].includes(slot?.status)
const routeValue = route => route ? route.kind + ':' + route.id : ''
const readRoute = value => value ? {kind:value.split(':',1)[0],id:value.slice(value.indexOf(':') + 1)} : null
const mediaOnly = rows => (rows || []).filter(row=>['image','video','audio'].includes(row.kind))
const oneShotEdits = (edit,number) => ({
  ...(edit?.shotEdits?.[number] && {shotEdits:{[number]:edit.shotEdits[number]}}),
  ...(edit?.shotRoutes && Object.hasOwn(edit.shotRoutes,number) && {shotRoutes:{[number]:edit.shotRoutes[number]}}),
  ...(edit?.referenceRows && Object.hasOwn(edit.referenceRows,number) && {referenceRows:{[number]:edit.referenceRows[number]}}),
})
function withoutShotEdits(edit,number,version) {
  if (!edit) return null
  const next = {...edit,version}
  for (const name of ['shotEdits','shotRoutes','referenceRows']) {
    if (!edit[name]) continue
    const rows = {...edit[name]}
    delete rows[number]
    if (Object.keys(rows).length) next[name] = rows
    else delete next[name]
  }
  return Object.keys(next).some(key => key !== 'version') ? next : null
}

const comparisonReasons = {original:'沿用原成片线路',preferred:'工作台默认模型',compatible:'兼容原素材、时长和画幅'}

function ShotComparison({comparison,busy,submit,step,archived}) {
  const {id,version,number,approved,variants}=comparison
  const attempts = variants.filter(row=>row.take)
  const canStop = approved && variants.some(row=>['queued','submitting','generating'].includes(row.status))
  const runAction = (action,variantId)=>submit(action,{comparisonId:id,comparisonVersion:version,variantId})
  return <details className="md-creative-run-delivery" data-shot-comparison={id} open={!archived}>
    <summary>{t('第 {n} 镜 · 多线路试拍',{n:number})}</summary>
    {!approved && comparison.prompt && <p className="md-muted">{comparison.prompt}</p>}
    {!approved && !!comparison.inputs?.length && <p className="md-muted">{t('参考素材')} · {comparison.inputs.map(row=>row.title).join('、')}</p>}
    <ol className="md-creative-run-shots" aria-busy={busy === 'reviewShotComparisonRoute'}>
      {variants.map((row,index)=>{
        const current = routeValue(row.choice)
        const alternatives = row.choices || []
        const canChange = !approved && alternatives.some(choice=>routeValue(choice) !== current)
        return <li key={row.id}>
          {canChange ? <label className="md-creative-run-model">
            <span>{t('试拍线路 {n}',{n:index + 1})}</span>
            <select value={current} disabled={Boolean(busy)} onChange={event=>submit('reviewShotComparisonRoute',{
              comparisonId:id,comparisonVersion:version,variantId:row.id,comparisonRoute:readRoute(event.target.value),
            })}>
              {!alternatives.some(choice=>routeValue(choice) === current) && <option value={current}>{row.route}</option>}
              {alternatives.map(choice=><option key={routeValue(choice)} value={routeValue(choice)}>{choice.label || choice.id}</option>)}
            </select>
          </label> : <strong>{row.route}</strong>}
          {!canChange && ' · '}<span role="status">{t(statusText[row.status] || row.status)}</span>
          {!approved && row.recommendation && <p className="md-muted">{t(comparisonReasons[row.recommendation])}</p>}
          {row.take && <span> · V{row.take.version}</span>}
          <p className="md-muted">{[row.output?.ratio,row.output?.resolution,row.output?.duration && t('{n} 秒',{n:row.output.duration}),row.price].filter(Boolean).join(' · ')}</p>
          {row.prerequisites?.map((value,index)=><p className="md-muted" key={index}>{value}</p>)}
          {row.error && <p className="md-msg-error" role="status">{row.error}</p>}
          {row.status === 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
            onClick={()=>runAction('recheckShotComparison',row.id)}>{t('复查原试拍任务')}</button>}
        </li>
      })}
    </ol>
    {comparison.error && <p className="md-msg-error" role="status">{comparison.error}</p>}
    {!!attempts.length && <ShotTakePlayers number={number} takes={attempts.map(row=>row.take)}
      disabled={Boolean(busy)} pinned={step?.takeSelection?.pinned}
      onSelect={takeVersionId=>submit('selectTake',{number,takeVersionId})} />}
    {!approved && <CreativeApprovalCosts costs={comparison.costs} />}
    <div className="md-creative-run-actions">
      {!approved && <button className="md-btn is-primary" type="button" disabled={Boolean(busy) || variants.some(row=>row.error)}
        onClick={()=>runAction('confirmShotComparison')}>{t('确认并生成两个版本')}</button>}
      {!approved && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={()=>runAction('cancelShotComparison')}>{t('关闭试拍预览')}</button>}
      {canStop && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={()=>runAction('stopShotComparison')}>{t('停止后续试拍')}</button>}
    </div>
  </details>
}

function CreativeNarrationLine({voice,preview,feedback,busy,canRetry,submit}) {
  const target = {number:voice.number,line:voice.line}
  const label = voice.line ? t('第 {n} 句',{n:voice.line}) + ' · ' + voice.speaker : t('配音')
  return <div className="md-creative-narration">
    <p className={voice.error ? 'md-msg-error' : 'md-muted'} role="status">{label} · {voice.error ||
      [voice.route,t(statusText[voice.status] || voice.status)].filter(Boolean).join(' · ')}</p>
    {voice.previewSrc && <audio controls preload="none" src={voice.previewSrc}
      aria-label={voice.line ? t('试听第 {n} 句配音',{n:voice.line}) : t('试听配音')} />}
    {canRetry && !preview && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
      onClick={()=>submit('prepareNarrationRetry',target)}>{t(voice.line ? '预览重试此句配音' : '预览重试配音')}</button>}
    {preview && <div className="md-creative-run-fields">
      {preview.text && <p><strong>{t('本次配音台词')}</strong> · {preview.text}</p>}
      {Boolean(preview.choices.length) && <label className="md-creative-run-model"><span>{t('配音模型')}</span>
        <select aria-label={t('配音模型')} value={preview.model} disabled={Boolean(busy)}
          onChange={event=>submit('prepareNarrationRetry',{...target,audioModel:event.target.value})}>
          <option value="">{t('自动匹配配音模型')}</option>
          {preview.model && !preview.choices.some(choice=>choice.id === preview.model) &&
            <option value={preview.model} disabled>{t('所选配音模型已不可用')}</option>}
          {preview.choices.map(choice=><option key={choice.id} value={choice.id}>{choice.label}</option>)}
        </select>
      </label>}
      {preview.notice && <p className="md-muted" role="status">{t(preview.notice)}</p>}
      {preview.error ? <p className="md-msg-error" role="alert">{t(preview.error)}</p> : <p className="md-muted">
        {[preview.route,t('暂无配音费用估算，按中转站实际用量结算。')].filter(Boolean).join(' · ')}</p>}
      <div className="md-creative-run-actions">
        {preview.error && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
          onClick={()=>submit('prepareNarrationRetry',target)}>{t('更新配音预览')}</button>}
        <button className="md-btn is-small is-primary" type="button" disabled={Boolean(busy) || !preview.route || Boolean(preview.error)}
          onClick={()=>submit('confirmNarrationRetry',target)}>{t('确认只重试这条配音')}</button>
        <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
          onClick={()=>submit('cancelNarrationRetry',target)}>{t('取消重试')}</button>
      </div>
    </div>}
    {feedback && <p className="md-msg-error" role="alert">{t(feedback)}</p>}
  </div>
}

function CreativeExportReview({file,version,title,check,onCheck,onReceipt,open,downloadPackage}) {
  const {fileCheck,visualReview,audit,deliveryPackage} = file
  const checked = fileCheck?.status || file.checked
  const pending = Boolean(check?.action) || auditPending(file)
  return <details data-creative-export={file.id} open={open}>
    <summary>{t('成片 V{n}',{n:version})}{file.sequenceName && ' · ' + file.sequenceName}{audit && <span>{t(auditText[audit.status])}</span>}</summary>
    <p className="md-muted">{[new Date(file.exportedAt).toLocaleString(),
      file.duration && t('{n} 秒',{n:file.duration}),file.width && `${file.width} × ${file.height}`,
      file.fps && `${file.fps} fps`,typeof file.hasAudio === 'boolean' && t(file.hasAudio ? '含音轨' : '无内嵌音轨'),
    ].filter(Boolean).join(' · ')}</p>
    {checked && <strong>{t('文件检查')} · {t(qualityText[checked] || '未能完成')}</strong>}
    <CreativeAudioCheck audio={fileCheck?.audio} />
    {fileCheck?.issues?.map(issue=><p className={checked === 'blocked' ? 'md-msg-error' : 'md-muted'} key={issue}>{issue}</p>)}
    {file.error && !fileCheck?.issues?.includes(file.error) && <p className="md-msg-error">{file.error}</p>}
    {visualReview && <div className="md-creative-shot-review">
      <strong>{t(visualReview.verdict === 'match' ? '抽样画面未见异常' : visualText[visualReview.verdict])}</strong>
      <p className="md-muted">{[visualReview.model,t('抽样时间 {seconds} 秒',{seconds:visualReview.samples.join('、')})].filter(Boolean).join(' · ')}</p>
      {visualReview.notes.map(note=><p key={note.at}>{note.at} {t('秒')} · {note.observation}{note.suggestion && ' ' + note.suggestion}</p>)}
    </div>}
    <div className="md-creative-run-actions">
      <button className="md-btn is-small" type="button" disabled={pending} onClick={()=>onCheck(file,'inspectExport')}>{t('检查成片文件')}</button>
      {checked !== 'blocked' && !file.visualReviewUncertain && <button className="md-btn is-small" type="button" disabled={pending}
        aria-describedby={`creative-export-cost-${file.id}`} onClick={()=>onCheck(file,'reviewExport')}>{t('用模型复核画面')}</button>}
      {checked !== 'blocked' && !file.error && <a className="md-btn is-small" href={file.src} download={`${file.sequenceName || title} · V${version}.mp4`}>{t('下载成片')}</a>}
      <FreeCutSubtitle file={file} title={`${file.sequenceName || title} · V${version}`} />
      {checked !== 'blocked' && <button className="md-btn is-small" type="button" disabled={pending}
        onClick={()=>onCheck(file,'packageExport')}>{t(deliveryPackage ? '重新打包' : '打包交付')}</button>}
      {deliveryPackage && <a className="md-btn is-small" href={downloadPackage} download>{t('下载交付包')}</a>}
      {onReceipt && <button type="button" className="md-btn is-small"
        onClick={()=>onReceipt('canvas',{nodeId:file.id,canvasId:file.canvasId})}>{t('定位成片节点')}</button>}
    </div>
    {checked !== 'blocked' && !file.visualReviewUncertain && <p className="md-muted" id={`creative-export-cost-${file.id}`}>{t('模型复核发送最多五帧，按模型实际用量结算。')}</p>}
    {pending && <p role="status">{t(check?.action === 'packageExport' ? '正在打包交付文件…' : auditPending(file) ? auditText[audit.status] : '等待审核')}</p>}
    {(check?.error || audit?.error) && <p className="md-msg-error" role="status">{check?.error || audit.error}</p>}
    {file.visualReviewUncertain && audit?.status !== 'interrupted' && <p className="md-muted">{t('审核结果待核对')}</p>}
  </details>
}

function PlanHistory({itemId,threadId,runId,versions,focus,busy,edited,canRestore,onRestore,feedback}) {
  const [version,setVersion] = React.useState(focus?.version ?? '')
  const [loaded,setLoaded] = React.useState(null)
  const canvasId = useDesk(state=>state.activeProjectCanvas?.itemId === itemId ? state.activeProjectCanvas.canvasId : undefined)
  React.useEffect(()=>{ if (focus) setVersion(focus.version ?? '') },[focus])
  React.useEffect(()=>{
    if (!version) return
    let cancelled = false
    const params = new URLSearchParams({itemId,runId,planVersion:version,...(threadId && {threadId}),...(canvasId && {canvasId})})
    request('chat/runs/plan-version?' + params).then(({revision})=>{
      if (!cancelled) setLoaded({version,canvasId,revision})
    },error=>{
      if (!cancelled) setLoaded({version,canvasId,error:error.message})
    })
    return ()=>{ cancelled = true }
  },[version,canvasId,itemId,runId,threadId])
  const result = loaded?.version === version && loaded.canvasId === canvasId ? loaded : null
  const revision = result?.revision
  const history = revision?.plan
  const visualAssets = new Map((history?.visualDesign?.assets || []).map(row=>[row.key,row]))
  return <details data-plan-history="" open={focus ? true : undefined}>
    <summary>{t('分镜历史')} · {versions.length}</summary>
    <label className="md-creative-run-model">
      <span>{t('选择分镜版本')}</span>
      <select value={version} onChange={event=>setVersion(Number(event.target.value) || '')}>
        <option value="">{t('选择版本')}</option>
        {versions.map(row=><option key={row.version} value={row.version}>
          {t('分镜 V{n}',{n:row.version})} · {t('{n} 镜',{n:row.shotCount})} · {t('{n} 秒',{n:row.seconds})}
          {row.recordedAt ? ' · ' + new Date(row.recordedAt).toLocaleString() : ''}
        </option>)}
      </select>
    </label>
    {Boolean(version) && !result && <p className="md-muted" role="status">{t('正在读取分镜…')}</p>}
    {result?.error && <p className="md-msg-error" role="alert">{result.error}</p>}
    {history && <>
      {!!revision.references?.length && <p className="md-muted">{t('整批附加素材')} · {revision.references.map(row=>row.title).join('、')}</p>}
      {history.visualDesign?.direction && <p className="md-muted">{t('视觉设定')} · {history.visualDesign.direction}</p>}
      <ol className="md-creative-run-shots">
        {history.shots.map((shot,index)=><li key={index}>
          <details>
            <summary>{t('第 {n} 镜',{n:index+1})} · {t('{n} 秒',{n:shot.seconds})}{shot.shot && ` · ${shot.shot}`}</summary>
            {shotFields.slice(1).filter(([field])=>shot[field]).map(([field,label])=><p key={field}><strong>{t(label)}</strong><br />{shot[field]}</p>)}
            {revision.shotReferences?.[index+1] && <p className="md-muted">{t('本镜附加素材')} · {revision.shotReferences[index+1].map(row=>row.title).join('、') || t('无')}</p>}
            {(shot.visualRefs || []).map(key=>{
              const asset = visualAssets.get(key)
              const ref = revision.visualReferences?.[key]
              return asset && <p className="md-muted" key={key}>{asset.name} · {asset.description}{ref && ` · ${ref.title || t('参考图已移除')}`}</p>
            })}
            {!!shot.soundEffects?.length && <p className="md-muted">{t('音效')} · {shot.soundEffects.map(cue=>
              `${t(soundEffectKinds[cue.kind] || cue.kind)} ${t('{n} 秒',{n:cue.at})}`).join('、')}</p>}
          </details>
        </li>)}
      </ol>
      {canRestore && <div className="md-creative-run-actions">
        <button type="button" className="md-btn is-small" disabled={Boolean(busy || edited)} onClick={()=>onRestore(version)}>{t('恢复到当前草案')}</button>
        {edited && <span className="md-muted">{t('请先保存当前草案中的修改。')}</span>}
      </div>}
      {feedback?.version === version && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'md-msg-error' : 'md-muted'}>
        {feedback.error || t('已恢复到当前草案，生成预览已更新。')}
      </p>}
    </>}
  </details>
}

function MixedDelivery({itemId,threadId,run,imageSet,busy,onRetry}) {
  const job = run.mixedDelivery
  const video = run.output?.job
  const images = imageSet?.images || []
  const imagesReady = images.length > 0 && images.every(row=>row.status === 'completed')
  const imageIssue = images.some(row=>['failed','paused','unknown'].includes(row.status))
  const ready = imagesReady && (Boolean(job.packageKey) || video?.status === 'completed' ||
    job.status === 'paused' && run.status === 'completed' && video?.status !== 'failed')
  const rebuild = ready && ['paused','failed','completed'].includes(job.status)
  const status = {
    planned:'确认后会自动导出成片，并和组图一起打包。',
    packing:'正在打包本批成片与组图',
    completed:'视频与组图交付包已就绪',
    failed:'视频与组图打包失败',
    paused:'自动打包已暂停',
    waiting:video?.status === 'failed' ? '请处理原成片导出。' : imageIssue ? '等待组图修复后继续打包。' : '等待本批成片与组图完成',
  }
  const download = job.packageKey && '/media-desk/chat/runs/mixed-package?' + new URLSearchParams({
    itemId,threadId:threadId || 'main',runId:run.id,packageKey:job.packageKey,
  })
  return <section className="md-creative-shot-review" aria-label={t('视频与组图交付包')} aria-busy={job.status === 'packing' || busy === 'retryMixedDelivery'}>
    <strong>{t('视频与组图交付包')}</strong>
    <p role="status">{t(status[job.status])}</p>
    {job.error && <p className="md-msg-error">{job.error}</p>}
    {job.missingSubtitles && <p className="md-muted">{t('成片没有可导出的字幕，交付包包含成片和组图。')}</p>}
    <div className="md-creative-run-actions">
      {download && <a className="md-btn is-small" href={download} download data-mixed-package>{t('下载视频与组图交付包')}</a>}
      {rebuild && <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={onRetry}>
        {t(job.status === 'paused' ? '继续自动打包' : '重新打包交付')}
      </button>}
    </div>
  </section>
}

function VariantDelivery({itemId,threadId,run,busy,onRetry}) {
  const {variantPackage:job,job:video} = run.output
  const ready = Boolean(job.packageKey) || video?.status === 'completed' ||
    job.status === 'paused' && run.status === 'completed' && video?.status !== 'failed'
  const status = {
    planned:'确认后会从本批成片生成所列画幅并打包。',packing:'正在转换画幅并打包',completed:'多画幅交付包已就绪',
    failed:'多画幅打包失败',paused:'自动打包已暂停',waiting:video?.status === 'failed' ? '请处理原成片导出。' : '等待本批原成片导出',
  }
  const url = job.packageKey && '/media-desk/chat/runs/variant-package?' + new URLSearchParams({
    itemId,threadId:threadId || 'main',runId:run.id,packageKey:job.packageKey,
  })
  return <section className="md-creative-shot-review" aria-label={t('多画幅交付包')} aria-busy={job.status === 'packing' || busy === 'retryVariantPackage'}>
    <strong>{t('多画幅交付包')}</strong>
    <p role="status">{t(status[job.status])}</p>
    {job.error && <p role="alert" className="md-msg-error">{job.error}</p>}
    <div className="md-creative-run-actions">
      {url && <a className="md-btn is-small" href={url} download data-variant-package>{t('下载多画幅交付包')}</a>}
      {ready && ['paused','failed','completed'].includes(job.status) && <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={onRetry}>
        {t(job.status === 'paused' ? '继续自动打包' : '重新打包交付')}
      </button>}
    </div>
  </section>
}

export function CreativeRunCard({ itemId, threadId, runId, onReceipt, openExportId, historyFocus, editingImages }) {
  const key = chatKey(itemId, threadId)
  const run = useDesk(state => state.projectChats[key]?.runs?.find(row => row.id === runId))
  const imageSet = useDesk(state=>state.projectChats[key]?.creativeImageSets?.[run?.imageSetId])
  const [local, setLocal] = React.useState(null)
  const [storedEdit, setStoredEdit] = React.useState(null)
  const [busy, setBusy] = React.useState('')
  const [error, setError] = React.useState('')
  const [narrationActions,setNarrationActions] = React.useState({})
  const [retryCaptionLanguage,setRetryCaptionLanguage] = React.useState(null)
  const activeNarrationActions = React.useRef(new Set())
  const [checks,setChecks] = React.useState({})
  const [savedPicker,setSavedPicker] = React.useState(null)
  const [historyFeedback,setHistoryFeedback] = React.useState(null)
  const [shotFilter, setShotFilter] = React.useState('all')
  const [activeGroup, setActiveGroup] = React.useState(0)
  const busyRef = React.useRef(false)
  const shotDetails = React.useRef(new Map())
  const current = run && (!local || run.version >= local.version) ? run : local
  if (!current?.plan) return null
  const { plan, steps, choices, status } = current
  const shotKeys = current.shotKeys || plan.shots.map((_,index)=>'original:' + (index + 1))
  const shotLayout = JSON.stringify(shotKeys)
  const referencePicker = savedPicker?.shotLayout === shotLayout ? savedPicker : null
  const setReferencePicker = value=>setSavedPicker(value && {...value,shotLayout})
  const staleLayout = Boolean(storedEdit && storedEdit.shotLayout !== shotLayout)
  const edit = staleLayout ? null : storedEdit
  function setEdit(update) {
    setStoredEdit(previous=>{
      const changed = typeof update === 'function' ? update(previous) : update
      return changed && {...changed,shotLayout:changed.shotLayout ?? shotLayout}
    })
  }
  const combined = current.stage === 'plan' && current.imageSetId
  const imageDraftCount = combined && imageSet?.images.filter(row=>row.status === 'draft').length
  const combinedCosts = imageDraftCount && current.approvalCosts
    ? {...current.approvalCosts,unknown:{...current.approvalCosts.unknown,image:imageDraftCount}}
    : current.approvalCosts
  const exports = current.exports || []
  const output = current.output
  const pendingPackage = current.mixedDelivery || output?.variantPackage
  const croppedAt = {center:'居中裁切',left:'靠左裁切',right:'靠右裁切',top:'靠上裁切',bottom:'靠下裁切'}
  const exportJob = output?.job
  const exportedFile = exports.find(file=>file.id === exportJob?.fileId)
  const revision = current.revisionNumber
  const repair = current.revisionRepair
  const historicalSource = current.revisionSource
  const editable = editableStatuses.has(status) && !staleLayout
  const total = steps.filter(step => step.status !== 'excluded').length
  const unavailable = steps.filter(step => step.quality?.status === 'blocked' && !step.previousDelivery?.playable).length
  const done = steps.filter(step => step.status === 'completed' && step.quality?.status !== 'blocked' || step.previousDelivery?.playable).length
  const music = current.music
  const vocal = music?.kind === 'vocal'
  const vocalPending = vocal && music.status !== 'completed'
  const waitingToStart = status === 'running' && !steps.some(step=>['submitting','generating','completed'].includes(step.status))
  const runLabel = status === 'completed' && unavailable ? '成片文件需处理'
    : vocalPending && vocalStatus[music.status] ? vocalStatus[music.status]
    : waitingToStart && steps.some(step=>step.status === 'queued' && step.preparation === 'preparing') ? '正在准备参考素材'
    : waitingToStart && steps.some(step=>step.status === 'queued' && step.preparation === 'queued') ? '等待准备素材'
    : waitingToStart && steps.some(step=>step.status === 'queued' && !step.nodeId) ? '等待画布连接' : statusText[status] || status
  const deliveries = steps.filter(step=>step.status === 'completed' && step.versionId)
  const inspected = deliveries.filter(step=>step.quality && step.quality.status !== 'unavailable').length
  const sampled = deliveries.filter(step=>step.visualReview).length
  const pendingAudit = deliveries.filter(auditPending)
  const pendingCutAudit = (current.cutReviews || []).filter(auditPending)
  const notes = deliveries.filter(step=>step.quality && step.quality.status !== 'passed' ||
    ['review','insufficient'].includes(step.visualReview?.verdict) || step.audit?.error)
  const auditRows = deliveries.filter(step=>step.audit || notes.includes(step))
  const narration = current.narration || []
  const voiceTrack = current.voiceTrack
  const voiceCaptions = current.voiceCaptions
  const voiced = narration.filter(step => step.status === 'completed').length
  const delivery = edit?.delivery || current.delivery || { narration:false, subtitles:false }
  const lyricAlignment = plan.musicVideo?.lyricAlignment
  const hasLyricCaptions = plan.musicVideo?.captions?.length || lyricAlignment || plan.musicVideo?.authoredLyrics || vocal
  const autoLyricCaptions = vocal && !plan.musicVideo?.authoredLyrics && !plan.musicVideo?.captions?.length && delivery.subtitles
  const soundtrackChanged = Object.hasOwn(edit || {},'soundtrack')
  const musicChanged = Object.hasOwn(edit || {},'musicDirection')
  const musicDirection = musicChanged ? edit.musicDirection : soundtrackChanged ? undefined : music?.direction
  const makingMusic = !vocal && typeof musicDirection === 'string'
  const soundtrack = makingMusic && current.stage === 'plan' ? undefined : soundtrackChanged ? edit.soundtrack : current.soundtrack
  const soundtrackRequired = !vocalPending && !makingMusic && !soundtrackChanged && current.soundtrackRequested && (!current.soundtrack?.duration || current.soundtrackError)
  const musicBlocked = current.stage === 'plan' && (vocal || makingMusic && !musicChanged) && !music?.model
  const musicNeedsAction = ['failed','unknown','paused'].includes(music?.status)
  const musicPreview = current.soundtrack?.previewSrc || music?.previewSrc
  const autoAudit = edit?.autoAudit ?? Boolean(current.auditAfterDelivery)
  const autoCutAudit = edit?.autoCutAudit ?? Boolean(current.cutAuditAfterDelivery)
  const cutOptions = current.cutAuditOptions || []
  const audioModel = edit?.audioModel ?? current.audioModel ?? ''
  const design = plan.visualDesign
  const visualImages = edit?.visualImages ?? current.visualImages ?? false
  const editDesign = current.stage === 'plan' && editable
  const visualSlots = new Map((current.visualSlots || []).map(slot=>[slot.key,slot]))
  const preparingVisuals = (current.visualSlots || []).some(visualPending)
  const unfinishedVisuals = current.stage === 'plan' && (current.visualSlots || []).some(slot=>slot.blocksVideo)
  const scope = current.nextNumbers?.length ? current.nextNumbers : undefined
  const videoOnly = Boolean(current.nextVideoOnly && scope)
  const campaignConfirm = current.stage === 'plan' && current.campaign && !current.nextVideoOnly
  const campaignScope = campaignConfirm && (scope || current.scopeNumbers)
  const showCutAuditOption = editable && !revision && !videoOnly && (Boolean(cutOptions.length) || autoCutAudit)
  const inScope = number => !scope || scope.includes(number)
  const settled = ['completed','partial','failed','stopped'].includes(status) && ![...steps,...narration].some(step => ['queued','submitting','generating','unknown'].includes(step.status))
  const runnable = [...steps,...(revision || videoOnly ? [] : narration)].some(step => inScope(step.number) && !step.error &&
    (['draft','paused','failed'].includes(step.status) || current.stage === 'plan' && step.status === 'completed' &&
      plan.shots[step.number - 1]?.soundEffects?.length)) || !scope && done === total && !musicNeedsAction
  const batchEdit = edit && (Object.hasOwn(edit.referenceRows || {},'batch') || Object.keys(edit).some(key=>
    !['version','shotLayout','shotEdits','shotRoutes','referenceRows'].includes(key)))
  const unsavedEffects = Object.values(edit?.shotEdits || {}).some(row=>Object.hasOwn(row,'soundEffects'))
  const pendingConfirmationEdit = unsavedEffects || (revision ? Object.keys(oneShotEdits(edit,revision)).length > 0
    : scope?.length === 1 ? batchEdit || Object.keys(oneShotEdits(edit,scope[0])).length > 0 : Boolean(edit))
  const staleEdit = Boolean(edit && edit.version < current.version && (!revision || pendingConfirmationEdit))
  const editableShot = number => editable && (!revision || number === revision) && ['draft','paused','failed','needsReview'].includes(steps.find(step => step.number === number)?.status)
  const routeKey = edit?.route ?? (current.workflowId ? 'workflow:' + current.workflowId : current.model ? 'video:' + current.model : '')
  const shots = plan.shots.map(shot => ({...shot,...edit?.shotEdits?.[shot.no]}))
  const speakerDirections = dialogueVoices(shots,edit?.voiceDirections || plan.voiceDirections)
  const batchReferences = edit?.referenceRows?.batch ?? mediaOnly(current.references)
  const shotReferenceChoice = number => Object.hasOwn(edit?.referenceRows || {},number) ? edit.referenceRows[number] : current.shotReferences?.[number]

  function updateShot(index, field, value) {
    const number = shots[index].no
    setEdit(previous => ({...previous,version:previous?.version ?? current.version,
      shotEdits:{...previous?.shotEdits,[number]:{...previous?.shotEdits?.[number],[field]:value}}}))
  }

  function updatePlan(fields) {
    setEdit(previous => ({ ...previous, version:previous?.version ?? current.version, ...fields }))
  }

  function updateReferences(target,rows,version = current.version) {
    setEdit(previous=>({...previous,version:previous?.version ?? version,referenceRows:{...previous?.referenceRows,[target]:rows}}))
  }

  function showShot(number) {
    if (shots.length > 6) {
      setShotFilter('all')
      setActiveGroup(Math.floor((number - 1) / 6))
    }
    const openDetails = () => {
      const details = shotDetails.current.get(number)
      if (details) {
        details.open = true
        details.scrollIntoView({block:'nearest'})
        details.querySelector('summary')?.focus({preventScroll:true})
      }
    }
    requestAnimationFrame(openDetails)
  }

  function chooseReferences(event,target) {
    const anchor = event.currentTarget
    const active = getDesk().activeProjectCanvas
    const canvasScope = active?.itemId === itemId && (!current.canvasId || current.canvasId === active.canvasId) && active.canvasId
      ? {canvasId:active.canvasId,...(active.connectionId && {connectionId:active.connectionId})} : undefined
    const replacingHistory = target === revision && historicalSource?.usingOriginalReferences
    const selection = replacingHistory ? edit?.referenceRows?.[target] || []
      : target === 'batch' ? batchReferences : shotReferenceChoice(target) ?? batchReferences
    setReferencePicker({anchor,focus:anchor,mediaOnly:true,canvasScope,selection,
      ...(replacingHistory && {label:t('替换历史参考素材')}),
      onSelectionChange:rows=>updateReferences(target,rows,current.version)})
  }

  function chooseSoundtrack(event) {
    const anchor = event.currentTarget
    const active = getDesk().activeProjectCanvas
    const canvasScope = active?.itemId === itemId && active.canvasId === current.canvasId
      ? {canvasId:active.canvasId,...(active.connectionId && {connectionId:active.connectionId})} : undefined
    setReferencePicker({anchor,focus:anchor,canvasScope,label:'选择配乐',selection:soundtrack ? [soundtrack] : [],
      accepts:(row,source)=>row.kind === 'audio' && (soundtrackFileType(row.src) ||
        source === 'canvas' && !row.src && row.canvasId && row.itemId === itemId && soundtrackAudioTypes.has(row.mime)),
      onChoose:row=>setSoundtrack(row)})
  }

  function chooseFootage(event,index) {
    const anchor = event.currentTarget
    const active = getDesk().activeProjectCanvas
    const canvasScope = active?.itemId === itemId && active.canvasId === current.canvasId
      ? {canvasId:active.canvasId,connectionId:active.connectionId} : undefined
    setReferencePicker({anchor,focus:anchor,canvasScope,label:t('选择实拍视频'),
      emptyLabel:t('工作台还没有可用的本地视频。'),canvasEmptyLabel:t('请在画布选中已有输出的视频节点。'),
      accepts:(row,source)=>row.kind === 'video' && (source === 'library' ||
        row.itemId === itemId && (/^\/?media-desk\/files\//.test(row.src || '') || source === 'canvas' && row.canvasId)),
      onChoose:row=>{
        const number = shots[index].no
        setEdit(previous=>({...previous,version:previous?.version ?? current.version,
          shotEdits:{...previous?.shotEdits,[number]:{...previous?.shotEdits?.[number],sourceClip:{id:row.id,from:0,title:row.title}}},
          shotRoutes:{...previous?.shotRoutes,[number]:null}}))
      }})
  }

  function chooseVisualImage(event,asset) {
    const anchor = event.currentTarget
    const slot = visualSlots.get(asset.key)
    const selected = edit?.visualReferenceRows?.[asset.key] ?? (slot?.pinned && slot.materialId
      ? {id:slot.materialId,kind:'image',title:slot.title || asset.name,src:slot.previewSrc} : undefined)
    setReferencePicker({anchor,focus:anchor,mediaOnly:true,label:t('选择参考图 · {name}',{name:asset.name}),selection:selected ? [selected] : [],
      accepts:(row,source)=>source !== 'canvas' && row.itemId === itemId && row.kind === 'image' &&
        /^\/?media-desk\/(?:files|assets)\/[\w.-]+$/.test(row.src || ''),
      onChoose:row=>setVisualImage(asset.key,row)})
  }

  function setVisualImage(key,row) {
    setEdit(previous=>({...previous,version:previous?.version ?? current.version,
      visualReferenceRows:{...previous?.visualReferenceRows,[key]:row}}))
  }

  function setSoundtrack(row) {
    setEdit(previous=>{
      const {musicDirection:discarded,...rest} = previous || {}
      return {...rest,version:previous?.version ?? current.version,soundtrack:row}
    })
  }

  function setMusicDirection(direction) {
    setEdit(previous=>{
      const {soundtrack:discarded,...rest} = previous || {}
      return {...rest,version:previous?.version ?? current.version,musicDirection:direction}
    })
  }

  async function submit(action, overrides = {}) {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(action)
    setError('')
    if (action === 'restorePlanVersion') setHistoryFeedback(null)
    try {
      const canvas = getDesk().activeProjectCanvas
      const canvasScope = canvas?.itemId === itemId ? { canvasId:canvas.canvasId,connectionId:canvas.connectionId || undefined } : {}
      const draft = action === 'save' || action === 'review'
      const selected = draft && overrides.number
      const changes = draft && (selected ? oneShotEdits(edit,selected) : edit)
      const routeChange = changes && Object.hasOwn(changes,'route')
      const input = routeChange ? (routeKey.startsWith('workflow:')
        ? {workflowId:routeKey.slice(9)} : {model:routeKey.slice(6)}) : {}
      const payload = {
        itemId,threadId,runId,version:draft ? edit?.version ?? current.version : current.version,action,
        ...(action === 'confirm' && combined && {imageSetVersion:imageSet?.version}),
        ...(changes?.shotEdits && { shots:plan.shots.map(shot => changes.shotEdits[shot.no] || {}) }),
        ...(changes?.shotRoutes && { shotRoutes:changes.shotRoutes }),
        ...(changes?.referenceRows && { referenceIds:Object.fromEntries(Object.entries(changes.referenceRows)
          .map(([target,rows])=>[target,rows === null ? null : rows.map(row=>row.id)])) }),
        ...(changes?.delivery && { delivery:changes.delivery }),
        ...(changes?.audioModel !== undefined && { audioModel:changes.audioModel }),
        ...(changes?.voiceCaptionLanguage && {voiceCaptionLanguage:changes.voiceCaptionLanguage}),
        ...(changes && Object.hasOwn(changes,'soundtrack') && {soundtrackId:changes.soundtrack?.id ?? null}),
        ...(changes && Object.hasOwn(changes,'musicDirection') && {musicDirection:changes.musicDirection}),
        ...(changes?.autoAudit !== undefined && {autoAudit:changes.autoAudit}),
        ...(changes?.autoCutAudit !== undefined && {autoCutAudit:changes.autoCutAudit}),
        ...(changes?.voiceDirections && { voiceDirections:changes.voiceDirections }),
        ...(changes?.visualImages !== undefined && { visualImages:changes.visualImages }),
        ...(changes?.visualDirection !== undefined && { visualDirection:changes.visualDirection }),
        ...(changes?.assetDescriptions && { assetDescriptions:changes.assetDescriptions }),
        ...(changes?.visualReferenceRows && { visualReferenceIds:Object.fromEntries(Object.entries(changes.visualReferenceRows)
          .map(([key,row])=>[key,row?.id ?? null])) }),
        ...(changes?.campaignCopy && {campaignCopy:changes.campaignCopy}),
        ...(changes?.campaignPosterPrompt !== undefined && {campaignPosterPrompt:changes.campaignPosterPrompt}),
        ...(changes?.campaignPosterProvider !== undefined && {campaignPosterProvider:changes.campaignPosterProvider}),
        ...input,...canvasScope,...overrides,
      }
      let result
      try { result = await request('chat/runs/action', payload) }
      catch (failure) {
        if (failure.status !== 409 || action !== 'group' && (action !== 'review' || changes)) throw failure
        const params = new URLSearchParams({ id:itemId, ...(threadId && { threadId }) })
        const { activity } = await request('chat/activity?' + params)
        const latest = activity?.runs?.find(row => row.id === runId)
        if (!latest || latest.version <= payload.version || latest.canvasId !== current.canvasId) throw failure
        result = await request('chat/runs/action',{...payload,version:latest.version})
      }
      const { run:changed } = result
      setLocal(previous => !previous || changed.version >= previous.version ? changed : previous)
      if (action === 'previewShotComparison' && changed.shotComparison) requestAnimationFrame(()=>{
        const card = document.getElementById('creative-run-' + runId)
        const summary = [...(card?.querySelectorAll('details[data-shot-comparison]') || [])]
          .find(row=>row.dataset.shotComparison === changed.shotComparison.id)?.querySelector('summary')
        summary?.scrollIntoView({block:'nearest'})
        summary?.focus({preventScroll:true})
      })
      if (action === 'restorePlanVersion') setHistoryFeedback({version:overrides.planVersion})
      setEdit(previous => action === 'cancelShotRevision' ? withoutShotEdits(previous,overrides.number,changed.version)
        : draft ? (selected ? withoutShotEdits(previous,selected,changed.version) : null)
        : previous && {...previous,version:Math.max(previous.version,changed.version)})
    } catch (failure) {
      if (action === 'restorePlanVersion') setHistoryFeedback({version:overrides.planVersion,error:failure.message})
      else setError(failure.message)
    }
    finally { setBusy(''); busyRef.current = false }
  }

  async function retryNarration(action,target) {
    const voice = voiceJobKey(target)
    if (activeNarrationActions.current.has(voice)) return
    activeNarrationActions.current.add(voice)
    setNarrationActions(previous=>({...previous,[voice]:{pending:true}}))
    const version = current.version
    try {
      const canvas = getDesk().activeProjectCanvas
      const canvasId = canvas?.itemId === itemId ? canvas.canvasId : undefined
      const {run:changed} = await request('chat/runs/action',{itemId,threadId,runId,version,action,canvasId,...target})
      setLocal(previous=>!previous || changed.version >= previous.version ? changed : previous)
      setEdit(previous=>previous?.version === version ? {...previous,version:changed.version} : previous)
      setNarrationActions(previous=>({...previous,[voice]:undefined}))
    } catch (error) {
      setNarrationActions(previous=>({...previous,[voice]:{error:error.message}}))
    } finally {
      activeNarrationActions.current.delete(voice)
    }
  }

  async function checkOutput(id, action, target) {
    const base = current.version
    setChecks(previous => ({...previous,[id]:{action}}))
    try {
      const {run:changed} = await request('chat/runs/action',{itemId,threadId,runId,version:base,action,...target})
      setLocal(previous => !previous || changed.version >= previous.version ? changed : previous)
      if (changed.version === base + 1) {
        setEdit(previous => previous?.version === base ? {...previous,version:changed.version} : previous)
      }
      setChecks(previous => ({...previous,[id]:{}}))
    } catch (failure) {
      setChecks(previous => ({...previous,[id]:{error:failure.message}}))
    }
  }

  function checkExport(file,action) {
    const active = getDesk().activeProjectCanvas
    const canvasId = active?.itemId === itemId ? active.canvasId : undefined
    return checkOutput('export:' + file.id,action,{exportId:file.id,canvasId})
  }

  function checkCut(key,number) {
    const active = getDesk().activeProjectCanvas
    return checkOutput(key,'reviewCut',{number,canvasId:active?.itemId === itemId ? active.canvasId : undefined})
  }

  return <section id={'creative-run-' + runId} tabIndex={-1} className="md-creative-run" aria-label={t('视频创作任务')} aria-busy={Boolean(busy)}>
    <div className="md-creative-run-head">
      <strong>{plan.title}</strong>
      <span role="status">{t(runLabel)} · {done}/{total}</span>
    </div>
    <p className="md-muted">{plan.ratio} · {plan.musicVideo
      ? t('成片 {n} 秒',{n:plan.musicVideo.duration})
      : t('{n} 秒',{n:shots.reduce((sum,shot) => sum + (Number(shot.seconds) || 0),0)})}</p>
    {(!plan.musicVideo || current.stage === 'execute' && !vocalPending) && (done > 0 || current.editGroupId) &&
      <div className="md-creative-run-actions">
        <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => submit('group')}>
          {t(unavailable && done > 0 ? '剪辑可用镜头' : done === total || current.editGroupId ? '在 FreeCut 打开剪辑组' : '剪辑已完成镜头')}
        </button>
        {current.editGroupCount > 0 && <span className="md-muted">{t('剪辑组已同步 {n} 镜',{n:current.editGroupCount})}</span>}
      </div>}
    {current.campaign && <CreativeCampaign campaign={current.campaign} editable={current.stage === 'plan'}
      changes={edit} busy={busy} onEdit={updatePlan} onAction={(action,fields)=>submit(action,{...fields,posterVersion:current.campaign.poster.version})}>
      {(current.stage === 'execute' || current.campaign.autoPackage) && <CampaignPackage itemId={itemId} threadId={threadId} run={current}
        limitedScope={Boolean(campaignScope?.length && campaignScope.length < steps.length)}
        onSnapshot={next=>setLocal(previous=>!previous || next.version >= previous.version ? next : previous)} />}
    </CreativeCampaign>}
    {current.mixedDelivery && <MixedDelivery itemId={itemId} threadId={threadId} run={current} imageSet={imageSet} busy={busy}
      onRetry={()=>submit('retryMixedDelivery')} />}
    {campaignScope?.length > 0 && <p className="md-muted">{t('视频生成第 {n} 镜，同时制作海报和发布文案。',{n:campaignScope.join('、')})}</p>}
    {!!current.planVersions?.length && <PlanHistory itemId={itemId} threadId={threadId} runId={runId} versions={current.planVersions}
      focus={historyFocus} busy={busy} edited={Boolean(storedEdit)} canRestore={current.canRestorePlan} feedback={historyFeedback}
      onRestore={planVersion=>submit('restorePlanVersion',{planVersion})} />}
    {revision && <p role="status">{t('仅重做第 {n} 镜',{n:revision})}</p>}
    {[...(current.shotComparisons || []),current.shotComparison].filter(Boolean).map(comparison=><ShotComparison key={comparison.id}
      comparison={comparison} busy={busy} submit={submit} archived={comparison.id !== current.shotComparison?.id}
      step={steps.find(step=>step.number === comparison.number)} />)}
    {!!deliveries.length && <details className="md-creative-run-delivery" data-delivery-audit="">
      <summary>
        {t('成片审核')} · {t('文件检查 {count}/{total}',{count:inspected,total:deliveries.length})}
        {!!sampled && ' · ' + t('{n} 镜已复核画面',{n:sampled})}
        {!!pendingAudit.length && ' · ' + t('{n} 镜审核中',{n:pendingAudit.length})}
        {!!notes.length && ' · ' + t('{n} 镜需复查',{n:notes.length})}
      </summary>
      <div className="md-creative-run-actions">
        <button className="md-btn is-small" type="button" disabled={Boolean(busy) || !!pendingAudit.length}
          onClick={()=>submit('inspectBatch')}>{t('检查本批文件')}</button>
        <button className="md-btn is-small" type="button" disabled={Boolean(busy) || !!pendingAudit.length}
          onClick={()=>submit('reviewBatch')}>{t('用模型复核本批画面')}</button>
      </div>
      <p className="md-muted">{t('模型复核会发送每镜最多三张截图，费用按模型实际用量结算。')}</p>
      {!!auditRows.length && <ol className="md-creative-run-shots">
        {auditRows.map(step=><li key={step.number}>
          <strong>{t('第 {n} 镜',{n:step.number})}</strong>
          {step.audit && <p role="status">{t(auditText[step.audit.status] || step.audit.status)}{step.audit.model && ' · ' + step.audit.model}</p>}
          {step.audit?.error && <p className="md-msg-error">{step.audit.error}</p>}
          {step.quality?.issues?.[0] && step.quality.issues[0] !== step.audit?.error && <p className="md-muted">{step.quality.issues[0]}</p>}
          {step.visualReview?.verdict === 'review' && step.visualReview.notes[0] && <p className="md-muted">{step.visualReview.notes[0].observation}</p>}
          {step.visualReview?.verdict === 'insufficient' && <p className="md-muted">{t('抽样证据不足')}</p>}
          {step.visualReview?.verdict === 'match' && <p className="md-muted">{t('抽样画面符合分镜')}</p>}
          <button className="md-btn is-small" type="button" onClick={()=>showShot(step.number)}>{t('查看第 {n} 镜审核详情',{n:step.number})}</button>
        </li>)}
      </ol>}
    </details>}
    {!!current.cutReviews?.length && <details className="md-creative-run-delivery" data-cut-review="">
      <summary>{t('镜头衔接复核')}{Boolean(pendingCutAudit.length) && ' · ' + t('审核中')}</summary>
      <p className="md-muted">{t('每处复核会发送前镜尾帧和后镜首帧，费用按模型实际用量结算。')}</p>
      <ol className="md-creative-run-shots">
        {current.cutReviews.map(({left,right,versions,versionIds,audit,report,canRevise,reusedSource})=>{
          const key = JSON.stringify([right,...versionIds])
          const active = ['queued','checking'].includes(audit?.status)
          const label = reusedSource && !versions[0] ? t('沿用第 {left} 镜 → 第 {right} 镜 V{to}',{left,right,to:versions[1]})
            : [reusedSource && t('沿用前镜'),t('第 {left} 镜 V{from} → 第 {right} 镜 V{to}',{left,right,from:versions[0],to:versions[1]})].filter(Boolean).join(' · ')
          return <li key={key} aria-label={label} data-cut-audit={audit?.id} tabIndex={-1}>
            <strong>{label}</strong>
            {audit && <p role="status">{t(auditText[audit.status] || audit.status)}</p>}
            {(checks[key]?.error || audit?.error) && <p className="md-msg-error">{checks[key]?.error || audit.error}</p>}
            {report && <>
              <p>{report.observation || t(report.verdict === 'match' ? '抽样画面未发现明显衔接问题' : '抽样证据不足')}</p>
              {report.suggestion && <p>{report.suggestion}</p>}
            </>}
            <div className="md-creative-run-actions">
              {audit?.retryable !== false && <button className="md-btn is-small" type="button"
                disabled={Boolean(revision || active || checks[key]?.action)}
                onClick={()=>checkCut(key,right)}>{t('用模型复核此处衔接')}</button>}
              {canRevise && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
                onClick={()=>submit('reviseShot',{number:right,repair:{kind:'cut',auditId:audit.id}})}>{t('按建议重做后一镜')}</button>}
            </div>
          </li>})}
      </ol>
    </details>}
    {current.cutAuditWaiting && <p className="md-muted" role="status">{t('等待对应镜头完成后复核衔接。')}</p>}
    {plan.notice && <p className="md-muted">{plan.notice}</p>}
    {plan.musicVideo && <p className="md-muted">{plan.musicVideo.title}{plan.musicVideo.pending && ' · ' + t('预计切点')}{plan.musicVideo.sourceStart > 0 &&
      ' · ' + t('{from}–{to} 秒',{from:plan.musicVideo.sourceStart,to:Number((plan.musicVideo.sourceStart + plan.musicVideo.duration).toFixed(3))})}</p>}
    {delivery.subtitles && lyricAlignment && <p className="md-muted" role="status">{lyricAlignment.unavailable
      ? t('本机歌词对齐暂不可用，可在 FreeCut 添加歌词字幕。')
      : lyricAlignment.matched === 0 ? t('音轨里没有匹配到可对齐的歌词，可在 FreeCut 补充字幕。')
      : t('已对齐 {matched}/{total} 句歌词，可在 FreeCut 核对。',lyricAlignment)}</p>}
    {delivery.subtitles && plan.musicVideo?.authoredLyrics && !plan.musicVideo.captions?.length &&
      <p className="md-muted">{t('所选音轨范围内没有 LRC 歌词时间戳。')}</p>}
    {delivery.subtitles && plan.musicVideo?.captions?.length > 0 && <details>
      <summary>{t('歌词字幕')}</summary>
      <ol>{plan.musicVideo.captions.map(({from,to,text},index)=><li key={index}>
        <span className="md-muted">{t('{from}–{to} 秒',{from,to})} · </span>{text}
      </li>)}</ol>
    </details>}
    <CreativeSourceDiscovery discovery={plan.sourceDiscovery} />
    {!!batchReferences.length && <p className="md-muted">{t('整批附加素材')} · {batchReferences.map(row=>row.title).join('、')}</p>}
    {editable && !revision && steps.some(step=>editableShot(step.number)) && <div className="md-creative-run-actions">
      <button type="button" className="md-btn is-small" disabled={Boolean(busy)} aria-haspopup="dialog"
        onClick={event=>chooseReferences(event,'batch')}>{t('更改整批素材')}</button>
      {edit?.referenceRows?.batch && <span className="md-muted">{t('更新生成预览后生效')}</span>}
    </div>}
    {editable && !revision && <label className="md-creative-run-model">
      <span>{t('整批生成工具')}</span>
      <select value={routeKey} disabled={Boolean(busy)} onChange={event => setEdit({ ...edit, version:edit?.version ?? current.version, route:event.target.value })}>
        <option value="">{t('按镜头自动匹配')}</option>
        {routeKey && ![...(choices?.models || []).map(row => 'video:' + row.id),...(choices?.workflows || []).map(row => 'workflow:' + row.id)].includes(routeKey) &&
          <option value={routeKey} disabled>{t('整批指定工具不可用')}</option>}
        {(choices?.models || []).map(row => <option key={'video:' + row.id} value={'video:' + row.id} disabled={Boolean(row.reason)}>{row.label}{row.reason && ' · ' + row.reason}</option>)}
        {(choices?.workflows || []).map(row => <option key={'workflow:' + row.id} value={'workflow:' + row.id} disabled={Boolean(row.reason)}>{row.label}{row.reason && ' · ' + row.reason}</option>)}
      </select>
    </label>}
    {current.stage === 'plan' && editable && <details className="md-creative-run-delivery"
      ref={element=>{if (element && (current.voiceTrackError || soundtrackRequired || musicBlocked || plan.narrationNotice)) element.open = true}}>
      <summary>{t('交付内容')}{(voiceTrack || delivery.narration || delivery.subtitles || autoAudit || autoCutAudit || soundtrack || soundtrackRequired || makingMusic) && ' · ' + [
        voiceTrack ? t('整片旁白') : delivery.narration && t('配音'), delivery.subtitles && t('字幕'), (soundtrack || soundtrackRequired || makingMusic) && t('配乐'), autoAudit && t('模型复核'),
        autoCutAudit && t('镜头衔接复核'),
      ].filter(Boolean).join('、')}</summary>
      {(voiceTrack ? [['subtitles','从录音生成字幕']] : plan.musicVideo ? hasLyricCaptions ? [['subtitles','歌词字幕']] : [] : [['narration','配音'],['subtitles','字幕']]).map(([key,label]) => <label key={key}>
        <input type="checkbox" checked={delivery[key]} disabled={Boolean(busy) || Boolean(voiceTrack && current.output?.options?.subtitleMode === 'sidecar')}
          onChange={event => setEdit({ ...edit,version:edit?.version ?? current.version,delivery:{...delivery,[key]:event.target.checked} })} />
        {t(label)}
      </label>)}
      {voiceTrack && <div className="md-creative-run-fields">
        <div className="md-creative-run-actions">
          <span>{voiceTrack.title}{voiceTrack.duration > 0 && ` · ${t('{n} 秒',{n:Math.round(voiceTrack.duration * 10) / 10})}`}</span>
          <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
            onClick={()=>submit('review',{voiceTrackId:null})}>{t('移除整片旁白')}</button>
        </div>
        {voiceTrack.previewSrc && <audio controls preload="none" src={voiceTrack.previewSrc} aria-label={t('试听整片旁白')} />}
        <p className="md-muted">{t('录音从片头开始，镜头原声默认静音。')}</p>
        {delivery.subtitles && <>
          <label>{t('转写语言')}
            <select value={edit?.voiceCaptionLanguage || current.voiceCaptionLanguage} disabled={Boolean(busy)}
              onChange={event=>updatePlan({voiceCaptionLanguage:event.target.value})}>
              <option value="zh-CN">{t('中文')}</option>
              <option value="en-US">{t('英语')}</option>
            </select>
          </label>
          <p className="md-muted">{t('确认后在本机转写录音，字幕可在 FreeCut 编辑。')}</p>
        </>}
        {current.voiceTrackError && <p className="md-msg-error" role="alert">{current.voiceTrackError}</p>}
      </div>}
      {autoLyricCaptions && <p className="md-muted">{t('演唱完成后，将根据本机识别结果对齐歌词。')}</p>}
      {(plan.narrationNotice || delivery.narration && plan.narrationReason) && <p className="md-muted">
        {plan.narrationNotice || plan.narrationReason}
      </p>}
      <div className="md-creative-run-actions">
        {soundtrack && <span>{soundtrack.title}{soundtrack.duration ? ` · ${t('{n} 秒',{n:Math.round(soundtrack.duration * 10) / 10})}` : ''}</span>}
        {!plan.musicVideo && <button type="button" className="md-btn is-small" disabled={Boolean(busy)} aria-haspopup="dialog"
          onClick={chooseSoundtrack}>{t(soundtrack ? '更换配乐' : '选择配乐')}</button>}
        {!plan.musicVideo && !makingMusic && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
          onClick={()=>setMusicDirection('')}>{t('AI 创作配乐')}</button>}
        {!plan.musicVideo && (soundtrack || soundtrackRequired || makingMusic) && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
          onClick={()=>setSoundtrack(null)}>{t('移除配乐')}</button>}
      </div>
      {makingMusic && <div className="md-creative-run-fields">
        <label><span>{t('配乐方向')}</span>
          <textarea rows={2} maxLength={600} disabled={Boolean(busy)} value={musicDirection}
            placeholder={t('按分镜节奏作曲，给对白留出空间。')}
            onChange={event=>setMusicDirection(event.target.value)} />
        </label>
        <p className="md-muted">{[music?.model,music?.seconds && t('{n} 秒',{n:music.seconds}),
          t('按文字模型实际用量结算，音频在本机渲染。')].filter(Boolean).join(' · ')}</p>
        {musicBlocked && <p className="md-msg-error" role="status">{t('请选择可用的文字模型，更新配乐预览后再确认。')}</p>}
        {music && !musicChanged && <div className="md-creative-run-actions"><button className="md-btn is-small" type="button"
          disabled={Boolean(busy)} onClick={()=>submit('refreshMusicModel')}>{t('使用当前文字模型')}</button></div>}
      </div>}
      {soundtrack && !soundtrackRequired && (soundtrack.previewSrc || soundtrack.src) &&
        <audio controls preload="none" aria-label={t('试听配乐')} src={soundtrack.previewSrc || soundtrack.src} />}
      {soundtrackRequired && <p className="md-msg-error" role="status">{current.soundtrackError || t('请选择已保存的配乐，或取消本批配乐。')}</p>}
      {(soundtrackChanged || musicChanged) && <p className="md-muted">{t('更新生成预览后生效')}</p>}
      <label><input type="checkbox" checked={autoAudit} disabled={Boolean(busy)} onChange={event=>updatePlan({autoAudit:event.target.checked})} />
        {t('生成后用模型复核画面')}</label>
      {autoAudit && <p className="md-muted">{current.auditAfterDelivery?.label && `${current.auditAfterDelivery.label} · `}
        {t('模型复核会发送每镜最多三张截图，费用按模型实际用量结算。')}</p>}
      {showCutAuditOption && <label>
        <input type="checkbox" checked={autoCutAudit} disabled={Boolean(busy)} onChange={event=>updatePlan({autoCutAudit:event.target.checked})} />
        {t('生成后复核「接续上一镜」的切点')}
      </label>}
      {delivery.narration && !!choices?.audio?.length && <label className="md-creative-run-model">
        <span>{t('配音模型')}</span>
        <select value={audioModel} disabled={Boolean(busy)}
          onChange={event => setEdit({ ...edit,version:edit?.version ?? current.version,audioModel:event.target.value })}>
          <option value="">{t(speakerDirections.length > 1 ? '自动匹配多角色配音模型' : '沿用工作台默认')}</option>
          {choices.audio.map(row => <option key={row.id} value={row.id} disabled={speakerDirections.length > 1 && !row.voiceInstructions}>
            {row.label}{row.voiceInstructions ? ' · ' + t('支持音色描述') : ''}
          </option>)}
        </select>
      </label>}
      {delivery.narration && speakerDirections.length > 0 && <div className="md-creative-run-fields">
        {speakerDirections.map(role => <label key={role.name}>
          <span>{t('音色与语气')} · {role.name}</span>
          <textarea rows={2} maxLength={240} disabled={Boolean(busy)}
            value={edit?.voiceDirections?.find(row => row.name === role.name)?.description ?? role.description}
            onChange={event => updatePlan({voiceDirections:speakerDirections.map(row => row.name === role.name
              ? {...row,description:event.target.value} : row)})} />
        </label>)}
      </div>}
    </details>}
    {!!narration.length && <p className="md-muted">{t('配音')} · {voiced}/{narration.length}
      {current.stage === 'plan' && narration.some(step => step.price) && ' · ' + t('暂无配音费用估算')}</p>}
    {current.stage === 'execute' && voiceTrack && <p className="md-muted">
      {t('整片旁白')} · {voiceTrack.title}{done < total && ' · ' + t('镜头齐后导入剪辑组')}
    </p>}
    {voiceCaptions && <div className="md-creative-run-delivery">
      <p role="status">{t('旁白字幕')} · {voiceCaptions.status === 'completed' ? t('{n} 条',{n:voiceCaptions.count})
        : t(({queued:'等待转写',generating:'正在转写录音…',failed:'转写失败',paused:'已暂停'})[voiceCaptions.status] || voiceCaptions.status)}</p>
      {voiceCaptions.error && <p className="md-msg-error" role="alert">{voiceCaptions.error}</p>}
      {['failed','paused'].includes(voiceCaptions.status) && <div className="md-creative-run-actions">
        <label>{t('转写语言')}
          <select value={retryCaptionLanguage || current.voiceCaptionLanguage} disabled={Boolean(busy)}
            onChange={event=>setRetryCaptionLanguage(event.target.value)}>
            <option value="zh-CN">{t('中文')}</option>
            <option value="en-US">{t('英语')}</option>
          </select>
        </label>
        <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
          onClick={()=>submit('retryVoiceCaptions',{voiceCaptionLanguage:retryCaptionLanguage || current.voiceCaptionLanguage})}>{t('重试旁白字幕')}</button>
      </div>}
    </div>}
    {current.stage === 'execute' && current.soundtrack && !music && <p className="md-muted">{t('配乐')} · {current.soundtrack.title}</p>}
    {current.stage === 'execute' && music && <div className="md-creative-run-delivery">
      <p role="status">{t(vocal ? 'AI 演唱音轨' : 'AI 创作配乐')} · {t((vocal ? vocalStatus[music.status] : {generating:'正在渲染配乐',submitting:'正在作曲'}[music.status]) || statusText[music.status] || music.status)}{music.status !== 'completed' && music.model && ` · ${music.model}`}</p>
      {musicPreview && <audio controls preload="none" aria-label={t(vocal ? '试听演唱音轨' : '试听配乐')} src={musicPreview} />}
      {music.error && <p className="md-msg-error" role="status">{music.error}</p>}
      {musicNeedsAction && <div className="md-creative-run-actions">
        <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>submit('retryMusic')}>{t(vocal
          ? music.status === 'unknown' ? '复查演唱结果' : musicPreview ? '重新分析演唱音轨' : '重试演唱'
          : music.status === 'unknown' ? '重新提交作曲' : '重试配乐')}</button>
        {!vocal && !music.hasScore && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
          onClick={()=>submit('refreshMusicModel')}>{t('使用当前文字模型')}</button>}
        {!vocal && <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>submit('dropMusic')}>{t('跳过原创配乐')}</button>}
      </div>}
    </div>}
    {design && <details className="md-creative-run-delivery" data-visual-settings>
      <summary>{t('跨镜视觉设定')}</summary>
      <div className="md-creative-run-fields">
        {editDesign ? <label>
          <span>{t('全片视觉方向')}</span>
          <textarea rows={2} maxLength={500} disabled={Boolean(busy) || preparingVisuals}
            value={edit?.visualDirection ?? design.direction} onChange={event => updatePlan({visualDirection:event.target.value})} />
        </label> : design.direction && <p>{design.direction}</p>}
        {design.assets.map(asset => {
          const slot = visualSlots.get(asset.key)
          const pending = visualPending(slot)
          const changed = Object.hasOwn(edit?.visualReferenceRows || {},asset.key)
          const picked = edit?.visualReferenceRows?.[asset.key]
          const src = changed ? picked?.src : slot?.previewSrc
          const title = changed ? picked?.title : slot?.title
          const canGenerate = !pending && !pendingConfirmationEdit && !staleEdit && !busy
          return <section className="md-creative-visual-asset" key={asset.key}>
            {editDesign ? <label>
              <span>{asset.kind === 'character' ? t('人物') : t('场景')} · {asset.name}</span>
              <textarea rows={2} maxLength={500} disabled={Boolean(busy) || pending}
                value={edit?.assetDescriptions?.[asset.key] ?? asset.description}
                onChange={event => updatePlan({assetDescriptions:{...edit?.assetDescriptions,[asset.key]:event.target.value}})} />
            </label> : <p>{asset.name} · {asset.description}</p>}
            {src && <img src={src} alt={t('{name}参考图',{name:asset.name})} loading="lazy" />}
            {title && <p className="md-muted">{title}</p>}
            {pending && <p role="status">{t(slot.status === 'queued' ? '等待生成参考图' : '正在生成参考图')}</p>}
            {slot?.error && !changed && <p className="md-msg-error" role="status">{slot.error}</p>}
            {editDesign && <div className="md-creative-run-actions">
              <button className="md-btn is-small" type="button" disabled={Boolean(busy) || pending}
                aria-label={t('选择参考图 · {name}',{name:asset.name})} onClick={event=>chooseVisualImage(event,asset)}>
                {t(src ? '替换参考图' : '选择参考图')}
              </button>
              {src && !changed && !slot.pinned && (!visualImages || slot.blocksVideo) && slot.materialId &&
                <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>setVisualImage(asset.key,{
                  id:slot.materialId,kind:'image',title:slot.title,src,
                })}>{t('使用此图')}</button>}
              {(slot?.pinned || changed && picked || !src && ['unknown','failed','paused'].includes(slot?.status)) &&
                <button className="md-btn is-small" type="button" disabled={Boolean(busy) || pending}
                onClick={()=>setVisualImage(asset.key,null)}>{t('取消指定图片')}</button>}
              {!src && slot?.canGenerate && <button className="md-btn is-small" type="button" disabled={!canGenerate}
                onClick={()=>submit('prepareVisual',{assetKey:asset.key})}>{t('生成参考图')}</button>}
              {slot?.canRecheck && <button className="md-btn is-small" type="button" disabled={!canGenerate}
                onClick={()=>submit('recheckVisual',{assetKey:asset.key})}>{t('复查参考图结果')}</button>}
            </div>}
            {editDesign && !src && !pending && slot?.canGenerate && <p className="md-muted">
              {[slot.model,slot.size,t('暂无费用估算')].filter(Boolean).join(' · ')}
            </p>}
            {editDesign && changed && <p className="md-muted">{t('更新生成预览后生效')}</p>}
          </section>
        })}
      </div>
      {editDesign && design.assets.length > 0 && !current.visualSlots?.length &&
        <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>submit('review')}>
          {t('载入参考图设置')}
        </button>}
      {editDesign && design.assets.length > 0 && <label>
        <input type="checkbox" checked={visualImages} disabled={Boolean(busy)}
          onChange={event => updatePlan({visualImages:event.target.checked})} />
        {t('复用项目参考图并补生成缺少的图')}
      </label>}
    </details>}
    {!design && (plan.characters?.length > 0 || plan.style) && <details><summary>{t('人物与风格')}</summary>
      {plan.style && <p>{plan.style}</p>}
      {Array.isArray(plan.characters) && plan.characters.map((character,index) => <p key={index}>{typeof character === 'string'
        ? character : [character.name || character.title, character.description || character.appearance || character.prompt].filter(Boolean).join(' · ')}</p>)}
    </details>}
    {shots.length > 6 && (() => {
      const issueCount = steps.filter(s => s && (s.error || ['failed','unknown'].includes(s.status) || s.quality?.status === 'blocked')).length
      const doneCount = steps.filter(s => s?.status === 'completed').length
      const effectiveFilter = (shotFilter === 'issues' && issueCount === 0) || (shotFilter === 'done' && doneCount === 0) ? 'all' : shotFilter
      const groupCount = Math.ceil(shots.length / 6)
      const currentGroup = activeGroup === 'all' ? 0 : Math.min(activeGroup, groupCount - 1)
      const start = currentGroup * 6 + 1
      const end = Math.min(shots.length, (currentGroup + 1) * 6)
      return <div className="md-shot-filter-bar">
        <div className="md-shot-filter-pills" role="group" aria-label={t('按状态筛选镜头')}>
          <button type="button" className={effectiveFilter === 'all' ? 'is-active' : ''} onClick={() => setShotFilter('all')}>{t('全部')} {shots.length}</button>
          {issueCount > 0 && <button type="button" className={`is-warn${effectiveFilter === 'issues' ? ' is-active' : ''}`} onClick={() => setShotFilter('issues')}>{t('待调整')} {issueCount}</button>}
          {doneCount > 0 && <button type="button" className={effectiveFilter === 'done' ? 'is-active' : ''} onClick={() => setShotFilter('done')}>{t('已完成')} {doneCount}</button>}
        </div>
        {effectiveFilter === 'all' && <div className="md-shot-stepper" role="group" aria-label={t('分镜分页')}>
          {activeGroup !== 'all' && <>
            <button type="button" disabled={currentGroup <= 0} aria-label={t('上一组')} onClick={() => setActiveGroup(Math.max(0, currentGroup - 1))}>‹</button>
            <span className="md-shot-range">{start}–{end} / {shots.length}</span>
            <button type="button" disabled={currentGroup >= groupCount - 1} aria-label={t('下一组')} onClick={() => setActiveGroup(Math.min(groupCount - 1, currentGroup + 1))}>›</button>
          </>}
          <button type="button" className={activeGroup === 'all' ? 'is-active' : ''} onClick={() => setActiveGroup(activeGroup === 'all' ? 0 : 'all')}>
            {t(activeGroup === 'all' ? '分页' : '全部')}
          </button>
        </div>}
      </div>
    })()}
    {(() => {
      const notes = steps.map(s => s?.continuityNote).filter(Boolean)
      const sharedNote = notes.length >= 2 && notes.every(n => n === notes[0]) ? notes[0] : ''
      return sharedNote ? <p className="md-muted md-creative-shared-note">{sharedNote}</p> : null
    })()}
    <ol className="md-creative-run-shots">
      {(() => {
        const notes = steps.map(s => s?.continuityNote).filter(Boolean)
        const sharedNote = notes.length >= 2 && notes.every(n => n === notes[0]) ? notes[0] : ''
        const issueCount = steps.filter(s => s && (s.error || ['failed','unknown'].includes(s.status) || s.quality?.status === 'blocked')).length
        const doneCount = steps.filter(s => s?.status === 'completed').length
        const effectiveFilter = (shotFilter === 'issues' && issueCount === 0) || (shotFilter === 'done' && doneCount === 0) ? 'all' : shotFilter
        const groupCount = Math.max(1, Math.ceil(shots.length / 6))
        const currentGroup = activeGroup === 'all' ? 0 : Math.min(activeGroup, groupCount - 1)
        return shots.map((shot,index) => {
        const step = steps[index]
        if (!step) return null
        if (shots.length > 6 && step.number !== revision) {
          const hasIssue = Boolean(step.error || ['failed','unknown'].includes(step.status) || step.quality?.status === 'blocked')
          if (effectiveFilter === 'issues' && !hasIssue) return null
          if (effectiveFilter === 'done' && step.status !== 'completed') return null
          if (effectiveFilter === 'all' && activeGroup !== 'all' && Math.floor(index / 6) !== currentGroup) return null
        }
        const canEdit = editableShot(step.number)
        const canEditSoundEffects = editDesign && (canEdit || step.status === 'completed')
        const voices = narration.filter(row => row.number === step.number)
        const frozenVoice = voices.some(row => ['completed','unknown','submitting'].includes(row.status))
        const inputLabel = ['queued','unknown'].includes(step.status) && preparationText[step.preparation]
        const executionError = current.stage === 'execute' && ['failed','unknown'].includes(step.status) && step.error
        const isWarn = Boolean(step.quality?.status === 'blocked' || step.error || ['failed','unknown'].includes(step.status))
        const isDone = step.status === 'completed'
        const isActive = ['queued','submitting','generating'].includes(step.status)
        const label = t(!inScope(step.number) && step.status === 'draft' ? '未纳入'
          : step.quality?.status === 'blocked' ? '文件异常' : step.error && step.status === 'draft' ? '待调整' : inputLabel || statusText[step.status] || step.status)
        const chosen = edit?.shotRoutes && Object.hasOwn(edit.shotRoutes,step.number) ? edit.shotRoutes[step.number] : current.shotRoutes?.[step.number]
        const options = (step.routeChoices || []).filter(row => !row.reason || row.id === chosen?.id && row.kind === chosen.kind)
        const selected = routeValue(chosen)
        const check = checks[step.number]
        const canRedo = settled && !revision && !step.localFootage && step.status === 'completed' && step.versionId
        const showTakes = step.takes?.length >= 2 || Boolean(step.takeSelection?.pinned)
        const canUseAudit = canRedo && !auditPending(step) && !check?.action
        const repairSpecs = revision === step.number && repair?.kind === 'technical' ? repair.expected : undefined
        const ownReferences = shotReferenceChoice(step.number)
        const tailEdited = Object.hasOwn(edit?.shotEdits?.[step.number] || {},'continueFromPrevious')
        const useTail = Boolean(shot.continueFromPrevious && (!step.continuityNote || tailEdited))
        const musicCut = plan.musicVideo?.cuts[index]
        const shotPreview = (shot.visual || shot.voice || '').trim()
        const primaryFields = shotFields.filter(([field]) => field !== 'prompt')
        const promptField = shotFields.find(([field]) => field === 'prompt')
        const uniqueContinuityNote = step.continuityNote && step.continuityNote !== sharedNote ? step.continuityNote : ''
        return <li key={shotKeys[index] || step.number}>
          <details data-creative-shot={step.number} ref={el=>{if (el) shotDetails.current.set(step.number,el); else shotDetails.current.delete(step.number)}}
            open={revision === step.number ? true : undefined}>
            <summary className="md-shot-summary">
              <span className="md-shot-num">{t('第 {n} 镜', { n:step.number })}</span>
              <span className="md-shot-dur">{musicCut ? `${musicCut.from}–${musicCut.to}s` : `${shot.seconds}s`}</span>
              {shotPreview && <span className="md-shot-preview">{shotPreview}</span>}
              <span className={`md-shot-badge${isDone ? ' is-done' : isWarn ? ' is-warn' : isActive ? ' is-active' : ''}`}>{label}</span>
            </summary>
            {step.route && <p>{step.route} · {step.price || t('暂无费用估算')}</p>}
            {musicCut?.onBeat && <p className="md-muted">{t('结束切点与歌曲重音对齐')}</p>}
            {shot.sourceClip && <p className="md-muted">
              {[shot.sourceClip.title || step.localFootage?.title,
                t('原片 {from}–{to} 秒',{from:shot.sourceClip.from,to:Number((shot.sourceClip.from + shot.seconds).toFixed(3))}),
                step.localFootage?.hasAudio && !musicCut && t('保留原声')].filter(Boolean).join(' · ')}
            </p>}
            {step.routeReason && <p className="md-muted">{t(step.routeReason)}</p>}
            {step.output && <p className="md-muted">{[
              step.output.duration ? step.output.duration + ' ' + t('秒') : t('时长由工作流决定'),
              step.output.ratio || t('画幅由生成工具决定'),step.output.resolution,
            ].filter(Boolean).join(' · ')}</p>}
            {revision === step.number && historicalSource && (historicalSource.previewSrc ?
              <details className="md-creative-shot-review">
                <summary>{t('播放本次重做的来源版本')}</summary>
                <video src={historicalSource.previewSrc} controls preload="none" playsInline aria-label={t('播放本次重做的来源版本')} />
              </details> : <p className="md-muted">{t('本次重做取自所选历史版本')}</p>)}
            {revision === step.number && repair && <div className="md-creative-shot-review">
              <strong>{t('本次修正依据')}</strong>
              {repairSpecs && <p className="md-muted">{[
                repairSpecs.duration && t('{n} 秒',{n:repairSpecs.duration}),repairSpecs.ratio,repairSpecs.resolution,repairSpecs.hasAudio && t('含音轨'),
              ].filter(Boolean).join(' · ')}</p>}
              {repair.issues?.map(issue=><p key={issue}>{issue}</p>)}
              {repair.notes?.map((note,index)=><p key={index}>{note.at} {t('秒')} · {note.observation}</p>)}
              {repair.kind === 'cut' && <p>{t('与第 {n} 镜的衔接',{n:repair.from})} · {repair.observation}</p>}
            </div>}
            {!!step.inputs?.length && <p className="md-muted">{step.inputs.map(row => row.title).filter(Boolean).join('、')}</p>}
            {canEdit && !shot.sourceClip && <div className="md-creative-run-actions">
              <button type="button" className="md-btn is-small" disabled={Boolean(busy)} aria-haspopup="dialog"
                onClick={event=>chooseReferences(event,step.number)}>{t(revision === step.number && historicalSource?.usingOriginalReferences
                  ? '替换历史参考素材' : '更改第 {n} 镜素材',{n:step.number})}</button>
              {ownReferences && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
                onClick={()=>updateReferences(step.number,null)}>{t('跟随整批素材')}</button>}
              {Object.hasOwn(edit?.referenceRows || {},step.number) && <span className="md-muted">{t('更新生成预览后生效')}</span>}
            </div>}
            {canEdit && !revision && <div className="md-creative-run-actions">
              <button type="button" className="md-btn is-small" disabled={Boolean(busy)} aria-haspopup="dialog"
                onClick={event=>chooseFootage(event,index)}>{t(shot.sourceClip ? '更换实拍视频' : '使用实拍视频')}</button>
              {shot.sourceClip && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
                onClick={()=>updateShot(index,'sourceClip',null)}>{t('改用视频生成')}</button>}
            </div>}
            {canEdit && !shot.sourceClip && ownReferences && !(revision === step.number && historicalSource?.usingOriginalReferences &&
              !Object.hasOwn(edit?.referenceRows || {},step.number)) &&
              <p className="md-muted">{t('本镜附加素材')} · {ownReferences.map(row=>row.title).join('、') || t('无')}</p>}
            {!!step.prerequisites?.length && <p className="md-muted">{step.prerequisites.join('、')}</p>}
            {uniqueContinuityNote && <p className="md-muted">{uniqueContinuityNote}</p>}
            {step.continuityVersion && <p className="md-muted">{t('沿用上一镜 V{n} 的尾帧',{n:step.continuityVersion})}</p>}
            {step.error && !executionError && <p className="md-msg-error" role="status">{step.error}</p>}
            {step.previousFailure && step.previousFailure !== step.error &&
              <p className="md-muted">{t('上次失败：{reason}',{reason:step.previousFailure})}</p>}
            {showTakes && <ShotTakeHistory step={step} disabled={Boolean(busy)}
              onSelect={settled && !revision ? takeVersionId=>submit('selectTake',{number:step.number,takeVersionId}) : undefined} />}
            {!showTakes && step.previousDelivery?.previewSrc && (revision !== step.number || historicalSource?.versionId !== step.previousDelivery.versionId) && <details className="md-creative-shot-review">
              <summary>{t(revision === step.number && historicalSource ? '播放当前交付版本' : '播放上一版')}</summary>
              <video src={step.previousDelivery.previewSrc} controls preload="none" playsInline aria-label={t('第 {n} 镜上一版',{n:step.number})} />
            </details>}
            {step.status === 'completed' && step.versionId && <div className="md-creative-shot-review">
              {!showTakes && step.previewSrc && step.quality?.status !== 'blocked' && <details>
                <summary>{t('播放本批版本')}</summary>
                <video src={step.previewSrc} controls preload="none" playsInline aria-label={t('第 {n} 镜交付版本',{n:step.number})} />
              </details>}
              {step.quality && <>
                <strong>{t('文件检查')} · {t(qualityText[step.quality.status] || '未能完成')}</strong>
                {step.quality.duration && <p className="md-muted">{[
                  step.quality.duration + ' ' + t('秒'),step.quality.width + ' × ' + step.quality.height,
                  step.quality.fps && step.quality.fps + ' fps',t(step.quality.hasAudio ? '含音轨' : '无内嵌音轨'),
                ].filter(Boolean).join(' · ')}</p>}
                <CreativeAudioCheck audio={step.quality.audio} />
                {step.quality.issues?.map(issue => <p className="md-muted" key={issue}>{issue}</p>)}
                {canUseAudit && step.quality.hasSource && ['warning','blocked'].includes(step.quality.status) &&
                  <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>
                    submit('reviseShot',{number:step.number,repair:{kind:'technical',versionId:step.versionId}})}>{t('按审核规格重做')}</button>}
              </>}
              {step.visualReview && <>
                <strong>{t(visualText[step.visualReview.verdict])}</strong>
                <p className="md-muted">{[step.visualReview.model,t('抽样时间 {seconds} 秒',{seconds:step.visualReview.samples.join('、')})].filter(Boolean).join(' · ')}</p>
                {step.visualReview.notes.map((note,index) => <div key={index}>
                  <p>{note.at} {t('秒')} · {note.observation}{note.suggestion && ' ' + note.suggestion}</p>
                  {canUseAudit && step.quality?.status !== 'blocked' && step.visualReview.hasSource && step.visualReview.verdict === 'review' && note.suggestion &&
                    <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={()=>
                      submit('reviseShot',{number:step.number,repair:{kind:'visual',versionId:step.versionId,noteIndex:index}})}>{t('按这条建议重做')}</button>}
                </div>)}
              </>}
              <div className="md-creative-run-actions">
                <button className="md-btn is-small" type="button" disabled={Boolean(check?.action) || auditPending(step)}
                  onClick={() => checkOutput(step.number,'inspectVideo',{number:step.number})}>{t(step.quality ? '重新检查文件' : '检查本镜文件')}</button>
                {step.quality?.status !== 'blocked' && <button className="md-btn is-small" type="button" disabled={Boolean(check?.action) || auditPending(step)}
                  title={t('将本镜的最多三张截图交给当前模型复核')}
                  onClick={() => checkOutput(step.number,'reviewVideo',{number:step.number})}>{t('用模型复核画面')}</button>}
              </div>
              {check?.action && <p role="status">{t(check.action === 'reviewVideo' ? '正在复核抽样画面…' : '正在检查文件…')}</p>}
              {check?.error && <p className="md-msg-error" role="alert">{check.error}</p>}
            </div>}
            {canEdit && !shot.sourceClip && Boolean(options.length || chosen) && <label className="md-creative-run-model">
              <span>{t('第 {n} 镜生成工具',{n:step.number})}</span>
              <select value={selected} disabled={Boolean(busy)} onChange={event =>
                updatePlan({shotRoutes:{...edit?.shotRoutes,[step.number]:readRoute(event.target.value)}})}>
                <option value="">{t(repairSpecs ? '按镜头自动匹配' : '跟随整批设置')}</option>
                {chosen && !options.some(row => routeValue(row) === selected) &&
                  <option value={selected} disabled>{t('此镜指定工具不可用')}</option>}
                {options.map(row => <option key={routeValue(row)} value={routeValue(row)} disabled={Boolean(row.reason)}>{row.label || row.id}</option>)}
              </select>
            </label>}
            {canEdit && !shot.sourceClip && index > 0 && !(revision === step.number && historicalSource?.usingOriginalReferences) &&
              <label className="md-check">
                <input type="checkbox" checked={useTail} disabled={Boolean(busy)}
                  onChange={event=>updateShot(index,'continueFromPrevious',event.target.checked)} />
                {t('以上一镜的尾帧作为首帧')}
              </label>}
            {useTail && shot.continuityReason && !tailEdited && <p className="md-muted">{shot.continuityReason}</p>}
            {voices.map(voice => {
              const key = voiceJobKey(voice)
              const retry = current.narrationRetry
              const feedback = narrationActions[key]
              const canRetry = current.stage === 'execute' && ['failed','paused'].includes(voice.status)
              return <CreativeNarrationLine key={key} voice={voice}
                preview={canRetry && retry && voiceJobKey(retry) === key ? retry : undefined}
                feedback={feedback?.error} canRetry={canRetry} busy={busy || feedback?.pending} submit={retryNarration} />
            })}
            <div className="md-creative-run-fields">
              {canEdit && shot.sourceClip && <label><span>{t('原片起点（秒）')}</span>
                <input type="number" min="0" step="0.001" value={shot.sourceClip.from} disabled={Boolean(busy)}
                  onChange={event=>updateShot(index,'sourceClip',{...shot.sourceClip,from:Number(event.target.value)})} />
              </label>}
              {primaryFields.map(([field,name]) => <label key={field}>
                <span>{t(name)}</span>
                {canEdit && (field !== 'voice' || !frozenVoice && !revision) ? <textarea rows={field === 'shot' ? 1 : 2} value={shot[field]} disabled={Boolean(busy)}
                  onChange={event => updateShot(index,field,event.target.value)} /> : <p>{shot[field] || '—'}</p>}
              </label>)}
              {canEdit && !frozenVoice && !repairSpecs && <label><span>{t('时长（秒）')}</span><input type="number" min="1" max="60" value={shot.seconds} disabled={Boolean(busy)}
                onChange={event => updateShot(index,'seconds',Number(event.target.value))} /></label>}
            </div>
            {promptField && <details className="md-creative-run-delivery md-shot-advanced">
              <summary>{t('英文生成提示词')}</summary>
              <div className="md-creative-run-fields">
                {canEdit ? <textarea rows={3} value={shot[promptField[0]]} disabled={Boolean(busy)}
                  onChange={event => updateShot(index,promptField[0],event.target.value)} /> : <p className="md-muted">{shot[promptField[0]] || '—'}</p>}
              </div>
            </details>}
            {(Boolean(shot.soundEffects?.length) || canEditSoundEffects) && <details className="md-creative-run-delivery">
              <summary>{t('音效')}{shot.soundEffects?.length ? ` · ${shot.soundEffects.length}` : ''}</summary>
              {current.stage === 'execute' && !current.effectNumbers?.includes(shot.no) && <p className="md-muted">{t('音效未纳入本次提交')}</p>}
              {(shot.soundEffects || []).map((cue,cueIndex) => canEditSoundEffects ? <div key={cueIndex} className="md-creative-run-fields">
                <label><span>{t('音效类型')}</span><select value={cue.kind} disabled={Boolean(busy)} onChange={event=>
                  updateShot(index,'soundEffects',shot.soundEffects.map((row,i)=>i === cueIndex ? {...row,kind:event.target.value} : row))}>
                  {Object.entries(soundEffectKinds).map(([id,label])=><option key={id} value={id}>{t(label)}</option>)}
                </select></label>
                {[[ 'at','镜内开始（秒）',0,Math.max(0,shot.seconds - 0.1),0.01 ],[ 'duration','时长（秒）',0.1,Math.min(6,shot.seconds - cue.at),0.01 ],
                  [ 'gain','音量（dB）',-36,0,1 ]].map(([field,label,min,max,step])=><label key={field}>
                  <span>{t(label)}</span><input type="number" min={min} max={max} step={step} value={cue[field]} disabled={Boolean(busy)}
                    onChange={event=>updateShot(index,'soundEffects',shot.soundEffects.map((row,i)=>i === cueIndex ? {...row,[field]:Number(event.target.value)} : row))} />
                </label>)}
                <button type="button" className="md-btn is-small" disabled={Boolean(busy)} onClick={()=>
                  updateShot(index,'soundEffects',shot.soundEffects.filter((_,i)=>i !== cueIndex))}>{t('移除此音效')}</button>
              </div> : <p className="md-muted" key={cueIndex}>{t(soundEffectKinds[cue.kind])} · {cue.at}–{Number((cue.at + cue.duration).toFixed(2))} {t('秒')} · {cue.gain} dB</p>)}
              {canEditSoundEffects && <div className="md-creative-run-actions">
                {(shot.soundEffects?.length || 0) < maxShotSoundEffects && <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
                  onClick={()=>updateShot(index,'soundEffects',[...(shot.soundEffects || []),{kind:'ceramic',at:0,duration:0.5,gain:-12}])}>{t('添加音效')}</button>}
                <span className="md-muted">{t('音效由本机生成，随分镜导入 FreeCut。')}</span>
              </div>}
            </details>}
            {design?.assets.length > 0 && (editDesign && canEdit ? <details className="md-creative-run-delivery">
              <summary>{t('本镜人物和场景')}</summary>
              {design.assets.map(asset => <label key={asset.key}>
                <input type="checkbox" checked={shot.visualRefs?.includes(asset.key) || false} disabled={Boolean(busy)}
                  onChange={event => updateShot(index,'visualRefs',event.target.checked
                    ? [...(shot.visualRefs || []),asset.key] : shot.visualRefs.filter(key => key !== asset.key))} />
                {asset.name}
              </label>)}
            </details> : Boolean(shot.visualRefs?.length) &&
              <p className="md-muted">{t('本镜人物和场景')} · {design.assets.filter(asset => shot.visualRefs.includes(asset.key)).map(asset => asset.name).join('、')}</p>)}
            <div className="md-creative-run-actions">
              {step.nodeId && onReceipt && <button className="md-btn is-small" type="button"
                onClick={() => onReceipt('canvas',{nodeId:step.nodeId,canvasId:current.canvasId})}>{t('在画布查看')}</button>}
              {step.status === 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
                onClick={() => submit('recheck',{number:step.number})}>{t('刷新状态')}</button>}
              {voices.filter(row => row.status === 'unknown').map(voice => <button key={voice.line || 0} className="md-btn is-small" type="button" disabled={Boolean(busy)}
                onClick={() => submit('recheckNarration',{number:step.number,line:voice.line})}>
                {voice.line ? t('刷新第 {n} 句配音',{n:voice.line}) : t('刷新配音')}
              </button>)}
              {canRedo && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
                onClick={() => submit('reviseShot',{number:step.number})}>{t('重做此镜')}</button>}
              {canRedo && step.canTrial && (!current.shotComparison || current.shotComparison.approved &&
                  !current.shotComparison.variants.some(row=>['queued','submitting','generating','unknown'].includes(row.status))) &&
                <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
                  onClick={()=>submit('previewShotComparison',{number:step.number,takeVersionId:step.versionId})}>
                  {t(busy === 'previewShotComparison' ? '正在匹配线路' : '多版对比')}
                </button>}
              {editable && (!revision || revision === step.number) && (canEditSoundEffects && step.status === 'completed' && shot.soundEffects?.length ||
                [step.status,...voices.map(row => row.status)].some(status => ['failed','draft','paused'].includes(status))) &&
                <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => submit('review',{number:step.number})}>{t(revision ? '更新本镜估算' : '单镜试拍')}</button>}
            </div>
          </details>
          {executionError && <p className="md-msg-error" role="status">{executionError}</p>}
        </li>
      })})()}
    </ol>
    {output && <div className="md-creative-run-delivery">
      <p><strong>{t('自动导出成片')}</strong> · {output.options.shortEdge ? output.options.shortEdge + 'p MP4' : 'MP4'}
        {output.options.subtitleMode === 'sidecar' && ' + SRT'}</p>
      {output.formats && <p className="md-muted">{output.formats.variants.map(row=>row.name).join(' / ')} · {t(output.formats.mode === 'fit' ? '完整保留画面' : croppedAt[output.formats.anchor] || '居中裁切')}</p>}
      <p role="status">{t(current.stage === 'plan' ? '确认后，整条视频生成成功时自动导出。'
        : !exportJob ? steps.some(step=>step.status === 'excluded') ? '自动导出全片需要完成全部镜头'
          : current.groupWarnings?.length ? '剪辑组需要处理' : '等待完整镜头和 FreeCut 剪辑组'
        : exportJob.status === 'completed' ? '成片已保存到原项目'
        : exportJob.status === 'failed' ? '成片导出失败'
        : exportJob.status === 'reading' ? '正在读取原剪辑组'
        : exportJob.status === 'saving' ? '正在保存并检查成片'
        : Number.isFinite(exportJob.progress) ? '正在导出成片 · {percent}%' : '等待导出成片',{percent:exportJob?.progress})}</p>
      {(exportJob?.error || output.error) && <p className="md-msg-error">{exportJob?.error || output.error}</p>}
      {exportJob?.status === 'completed' && exportJob.hasSubtitles === false && output.options.subtitleMode === 'sidecar' &&
        <p className="md-muted">{t('剪辑组没有可导出的字幕。')}</p>}
      {exportJob?.status === 'failed' && (!exportJob.requiresEditor || pendingPackage && !pendingPackage.packageKey) && <button type="button" className="md-btn is-small"
        disabled={Boolean(busy)} onClick={()=>submit('retryAutomaticExport')}>{t('重试导出成片')}</button>}
      {exportedFile && exportedFile.checked !== 'blocked' && !exportedFile.error && <div className="md-creative-run-actions">
        <a className="md-btn is-small" href={exportedFile.src} download={plan.title + '.mp4'}>{t('下载成片')}</a>
        <FreeCutSubtitle file={exportedFile} title={plan.title} />
      </div>}
      {output.variantPackage && <VariantDelivery itemId={itemId} threadId={threadId} run={current} busy={busy} onRetry={()=>submit('retryVariantPackage')} />}
    </div>}
    {!!exports.length && <details data-creative-exports="" open={exports.some(file=>file.id === openExportId) || undefined}>
      <summary>{t('已导出 {n} 版成片',{n:exports.length})}</summary>
      <ol className="md-creative-run-shots">
        {exports.map((file,index) => <li key={file.id}>
          <CreativeExportReview file={file} version={file.versionNumber ?? exports.length - index} title={plan.title}
            check={checks['export:' + file.id]} onCheck={checkExport} onReceipt={onReceipt} open={openExportId === file.id || undefined}
            downloadPackage={'media-desk/chat/runs/delivery-package?' + new URLSearchParams({itemId,runId,exportId:file.id,...(threadId && {threadId})})} />
        </li>)}
      </ol>
    </details>}
    {current.error && <p className="md-msg-error" role="status">{current.error}</p>}
    {videoOnly && <p className="md-msg-note">{t('本次重试只提交所选镜头的视频。')}</p>}
    {!!current.groupWarnings?.length && <p className="md-msg-error" role="status">{current.groupWarnings.join(' ')}</p>}
    {error && <p className="md-msg-error" role="alert">{error}</p>}
    {staleLayout && <p className="md-msg-note" role="status">{t('分镜结构已更新，请放弃旧表单后按新镜号编辑。')}</p>}
    {staleEdit && <p className="md-msg-note" role="status">{t('草案已更新，表单仍保留你未保存的修改。')}</p>}
    {current.stage === 'plan' && editable && makingMusic && music?.model && !musicChanged &&
      <p className="md-muted">{t('AI 创作配乐')} · {music.model} · {t('按文字模型实际用量结算，音频在本机渲染。')}</p>}
    {current.stage === 'plan' && vocal && (musicBlocked
      ? <p className="md-msg-error" role="status">{t('当前中转账号未同步到 MiniMax Music 3 演唱线路。同步后更新生成预览。')}</p>
      : <p className="md-muted">{music.model} · {t('演唱费用暂无估算，按中转站实际结算。确认后先生成演唱音轨，分析切点后再提交镜头。')}</p>)}
    {current.stage === 'execute' && showCutAuditOption && <label>
      <input type="checkbox" checked={autoCutAudit} disabled={Boolean(busy)} onChange={event=>updatePlan({autoCutAudit:event.target.checked})} />
      {t('生成后复核「接续上一镜」的切点')}
    </label>}
    {showCutAuditOption && autoCutAudit && <p className="md-muted" role="status">{pendingConfirmationEdit
      ? t('更新生成预览后可确认复核范围。') : cutOptions.length
      ? [t('生成后复核镜头衔接 {n}',{n:cutOptions.map(number=>`${number - 1} → ${number}`).join('、')}),current.cutAuditAfterDelivery?.label,
        t('每处发送首尾两帧，按模型实际用量结算。')].filter(Boolean).join(' · ')
      : t('当前预览范围内没有可自动复核的接续切点。')}</p>}
    {editable && runnable && !pendingConfirmationEdit && !staleEdit &&
      <CreativeApprovalCosts costs={combinedCosts} />}
    {combined && editingImages && <p className="md-muted" role="status">{t('请先保存或取消组图修改。')}</p>}
    <div className="md-creative-run-actions">
      {(staleEdit || staleLayout) && <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => setEdit(null)}>
        {t('放弃未保存的修改')}</button>}
      {staleEdit && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
        onClick={() => setEdit(previous=>previous && {...previous,version:current.version})}>{t('保留到最新预览草稿')}</button>}
      {editable && <>
        {runnable && <button className="md-btn is-primary is-small" type="button" disabled={Boolean(busy) || unfinishedVisuals || pendingConfirmationEdit || staleEdit || musicBlocked || vocalPending && current.stage === 'execute' ||
            Boolean(current.stage === 'plan' && pendingPackage && steps.some(step=>step.status === 'excluded')) ||
            Boolean(combined && (!imageDraftCount || editingImages || imageSet.route?.error)) ||
            current.stage === 'plan' && (Boolean(current.voiceTrackError) || Boolean(soundtrackRequired) || Boolean(campaignConfirm && current.campaign.poster.error))}
          onClick={() => submit(current.stage === 'plan' ? 'confirm' : 'continue')}>
          {revision ? t('确认重做此镜') : combined ? t('开始生成') : campaignConfirm ? t('开始制作') : scope ? t('生成第 {n} 镜',{n:scope.join('、')})
            : t(current.stage === 'plan' ? '开始生成' : '继续生成')}
        </button>}
        {!revision && (pendingConfirmationEdit || staleEdit || Boolean(edit) || !runnable || musicBlocked || Boolean(soundtrackRequired) || Boolean(current.voiceTrackError) || steps.some(s => s?.error)) &&
          <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => submit('review')}>{t('重新估算')}</button>}
        {!revision && scope && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
          onClick={() => submit('review',{clearScope:true})}>{t('切回整批')}</button>}
        {revision && steps.find(step => step.number === revision)?.status !== 'unknown' && <button className="md-btn is-small" type="button" disabled={Boolean(busy)}
          onClick={() => submit('cancelShotRevision',{number:revision})}>{t('取消重做')}</button>}
        {current.stage === 'plan' && <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => submit('save')}>{t(current.campaign ? '暂存策划' : '暂存分镜')}</button>}
      </>}
      {(status === 'running' && [...steps,...narration].some(step => ['queued','submitting'].includes(step.status)) ||
        (current.visualSlots || []).some(slot=>slot.status === 'queued') ||
        voiceCaptions?.status === 'queued' || music?.stoppable || current.campaign?.poster.stoppable || current.cutAuditWaiting || [...pendingAudit,...pendingCutAudit].some(row=>row.audit.stoppable) ||
        output?.variantPackage?.status === 'waiting' && exportJob?.status !== 'failed') &&
        <button className="md-btn is-small" type="button" disabled={Boolean(busy)} onClick={() => submit('stop')}>{t('暂停生成')}</button>}
      {!revision && (settled || current.stage === 'plan' && status === 'draft') && <CreativeSkillDraft itemId={itemId} threadId={threadId}
        runId={runId} version={current.version} disabled={Boolean(busy)} />}
    </div>
    {unfinishedVisuals && !preparingVisuals && <p className="md-msg-note" role="status">{t('请先复查、替换或取消指定尚未完成的参考图。')}</p>}
    {referencePicker && <ReferencePicker itemId={itemId} opener={referencePicker} onClose={setReferencePicker} />}
  </section>
}
