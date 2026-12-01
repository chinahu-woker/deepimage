import React from 'react'
import { request } from './desk.js'
import { t } from './i18n.js'

const posterState = {
  draft:'待确认', review:'待确认', queued:'等待提交', submitting:'正在生成',
  completed:'已完成', failed:'生成失败', unknown:'提交结果待核对', paused:'已暂停',
}

export function campaignPackageHref({itemId,threadId,runId,packageKey}) {
  if (!/^[a-f\d]{64}$/.test(packageKey || '')) return
  return '/media-desk/chat/runs/campaign-package?' + new URLSearchParams({itemId,threadId:threadId || 'main',runId,packageKey})
}

export function CreativeCampaign({campaign,editable,changes,busy,onEdit,onAction,children}) {
  const {copy,poster,copySaved} = campaign
  const [retryProvider,setRetryProvider] = React.useState(undefined)
  const rows = changes?.campaignCopy ?? copy
  const result = /^media-desk\/files\/visual-[a-f0-9]{32}\.(png|jpe?g|webp|gif)$/.exec(poster.src || '')
  const canPrepare = !editable && ['draft','review','failed','paused'].includes(poster.status)
  const selectedProvider = editable && changes?.campaignPosterProvider !== undefined
    ? changes.campaignPosterProvider || '' : retryProvider ?? poster.provider ?? ''
  const providerChanged = selectedProvider !== (poster.provider || '')
  function editCopy(index,field,value) {
    onEdit({campaignCopy:rows.map((row,i)=>i === index ? {...row,[field]:value} : row)})
  }
  return <details className="md-creative-run-delivery" data-creative-campaign open>
    <summary>{t('品牌交付')} · {t('海报与 {n} 份平台文案',{n:rows.length})}</summary>
    {rows.map((row,index)=><details key={row.platform} className="md-creative-shot-review">
      <summary>{row.platform} · {row.title}</summary>
      {editable ? <div className="md-creative-run-fields">
        <label><span>{t('发布标题')}</span>
          <input maxLength={180} value={row.title} disabled={Boolean(busy)} onChange={event=>editCopy(index,'title',event.target.value)} /></label>
        <label><span>{t('发布文案')}</span>
          <textarea rows={5} maxLength={2600} value={row.body} disabled={Boolean(busy)} onChange={event=>editCopy(index,'body',event.target.value)} /></label>
      </div> : <p style={{whiteSpace:'pre-wrap'}}>{row.body}</p>}
    </details>)}
    {copySaved && !changes?.campaignCopy && <p className="md-muted">{t('已将核对后的发布文案保存到项目文档。')}</p>}
    <div className="md-creative-shot-review">
      <div className="md-creative-run-head"><strong>{t('宣传海报')}</strong>
        <span role="status">{t(posterState[poster.status] || '待确认')}</span></div>
      {(poster.model || poster.ratio) && <p className="md-muted">{[poster.model,poster.ratio,poster.size,
        ['draft','review'].includes(poster.status) && t('暂无生图费用估算')].filter(Boolean).join(' · ')}</p>}
      {poster.route && poster.route !== poster.model && !result && <p className="md-muted">{t('海报线路')} · {poster.route}</p>}
      {poster.references.length > 0 && <p className="md-muted">{t('海报参考图')} · {poster.references.join('、')}</p>}
      {(editable || canPrepare) && poster.choices.length > 0 && <label className="md-creative-run-model">
        <span>{t('海报生图线路')}</span>
        <select value={selectedProvider} disabled={Boolean(busy)} onChange={event=>{
          const value = event.target.value
          if (editable) onEdit({campaignPosterProvider:value || null})
          else setRetryProvider(value)
        }}>
          <option value="">{t('沿用工作台默认')}</option>
          {selectedProvider && !poster.choices.some(row=>row.id === selectedProvider) && <option value={selectedProvider}>{selectedProvider}</option>}
          {poster.choices.map(({id,label,unavailableReason})=><option key={id} value={id} disabled={Boolean(unavailableReason)}>{label}</option>)}
        </select>
      </label>}
      {editable && <label className="md-creative-run-model"><span>{t('海报生成方向')}</span>
        <textarea rows={3} maxLength={2400} disabled={Boolean(busy)} value={changes?.campaignPosterPrompt ?? poster.prompt}
          onChange={event=>onEdit({campaignPosterPrompt:event.target.value})} /></label>}
      {poster.error && <p className="md-msg-error" role="status">{poster.error}</p>}
      {result && <div className="md-creative-visual-asset">
        <img src={poster.src} alt={t('宣传海报')} />
        <a className="md-btn is-small" href={poster.src} download={`${t('宣传海报')}.${result[1]}`} data-delivery-poster>{t('下载宣传海报')}</a>
      </div>}
      {!editable && !result && ['draft','review','failed','paused','unknown'].includes(poster.status) && <div className="md-creative-run-actions">
        {poster.status === 'review' && poster.size && !providerChanged
          ? <button type="button" className="md-btn is-primary is-small" disabled={Boolean(busy)}
              onClick={()=>onAction('confirmCampaignPoster')}>{t('确认生成海报')}</button>
          : <button type="button" className="md-btn is-small" disabled={Boolean(busy)}
              onClick={()=>poster.status === 'unknown' ? onAction('recheckCampaignPoster')
                : onAction('prepareCampaignPoster',providerChanged ? {campaignPosterProvider:selectedProvider || null} : {})}>
              {t(poster.status === 'unknown' ? '复查海报原任务' : '更新海报预览')}</button>}
      </div>}
    </div>
    {children}
  </details>
}

export function CampaignPackage({itemId,threadId,run,onSnapshot,limitedScope}) {
  const {campaign} = run
  const auto = campaign.autoPackage
  const formats = auto?.videoFormats
  const files = (run.exports || []).filter(row=>row.checked !== 'blocked' && !row.error)
  const [selection,setSelection] = React.useState()
  const [adapt,setAdapt] = React.useState(false)
  const [busy,setBusy] = React.useState(false)
  const [error,setError] = React.useState('')
  const pending = React.useRef(false)
  const chosen = selection ?? (files.length === 1 ? [{id:files[0].id,versionNumber:files[0].versionNumber}] : [])
  const stale = chosen.filter(pick=>!files.some(file=>file.id === pick.id))
  const adaptCampaignFormats = Boolean(formats && chosen.length === 1 && adapt)
  const limit = campaign.maxPackageVersions
  const available = campaign.copySaved && campaign.poster.status === 'completed' && files.length > 0
  const packages = [...campaign.packages].reverse()
  const exportFailed = run.output?.job?.status === 'failed'
  const canResumeExport = auto?.status === 'paused' && run.status === 'completed' && run.output && !exportFailed &&
    run.steps.every(step=>step.status === 'completed')
  const resumable = ['failed','paused'].includes(auto?.status) && campaign.poster.status === 'completed' &&
    (run.output?.job?.status === 'completed' || canResumeExport)
  const rebuildable = auto?.status === 'completed' && campaign.poster.status === 'completed' && run.output?.job?.status === 'completed'

  async function build(automatic = false) {
    if (pending.current || (automatic ? !resumable && !rebuildable : !available || !chosen.length || stale.length)) return
    pending.current = true
    setError('')
    setBusy(true)
    try {
      const {run:updated} = await request('chat/runs/action',{itemId,threadId,runId:run.id,version:run.version,
        ...(automatic ? {action:'retryCampaignPackage'} : {action:'packageCampaign',exportIds:chosen.map(file=>file.id),adaptCampaignFormats})})
      onSnapshot(updated)
    } catch (failure) { setError(failure.message) }
    finally { pending.current = false; setBusy(false) }
  }

  const manualOptions = <>
      <fieldset className="md-creative-run-fields md-campaign-package-files" disabled={busy}>
        <legend>{t('选择要打包的成片版本')}</legend>
        {files.map(file=>{
          const checked = chosen.some(pick=>pick.id === file.id)
          return <label key={file.id}>
            <input type="checkbox" checked={checked} disabled={!checked && chosen.length >= limit}
              onChange={event=>setSelection(event.target.checked ? [...chosen,{id:file.id,versionNumber:file.versionNumber}]
                : chosen.filter(pick=>pick.id !== file.id))} />
            <span>{['V' + file.versionNumber,file.sequenceName,file.width && `${file.width} × ${file.height}`].filter(Boolean).join(' · ')}</span>
          </label>
        })}
        {formats && chosen.length === 1 && <label>
          <input type="checkbox" checked={adapt} onChange={event=>setAdapt(event.target.checked)} />
          <span>{t('按上述画幅适配所选成片')}</span>
        </label>}
      </fieldset>
      {adaptCampaignFormats && formats.mode === 'cover' && <p className="md-muted">{t('裁切可能遮掉内嵌字幕。有字幕时请在 FreeCut 导出独立 SRT。')}</p>}
      <p className="md-muted">{t('交付包同时包含宣传海报及 {n} 份平台文案。',{n:campaign.copy.length})}</p>
      {files.length > limit && <p className="md-muted">{t('每个交付包最多选 {n} 个成片版本。',{n:limit})}</p>}
      <div className="md-creative-run-actions">
        <button type="button" className="md-btn is-small" disabled={!chosen.length || Boolean(stale.length) || busy} onClick={()=>build()}>
          {t(busy ? '正在打包品牌物料…' : '打包品牌物料')}
        </button>
      </div>
  </>
  return <div className="md-creative-shot-review" data-campaign-package="" aria-busy={busy || auto?.status === 'packing'}>
    <strong>{t('品牌交付包')}</strong>
    {formats?.variants.length > 0 && <p className="md-muted">
      {formats.variants.map(row=>row.name).join('、')} · {t(formats.mode === 'fit' ? '完整保留画面' :
        ({left:'靠左裁切',right:'靠右裁切',top:'靠上裁切',bottom:'靠下裁切'})[formats.anchor] || '居中裁切')}
    </p>}
    {auto && <p role="status">{t(auto.status === 'planned' ? limitedScope
      ? '此次确认只会生成所选镜头。可在 FreeCut 导出已完成的片段后手动打包。'
      : '确认后会自动打包短片、海报和平台文案。'
      : auto.status === 'packing' ? formats ? '正在适配画幅并打包品牌物料' : '正在打包本批品牌物料'
      : auto.status === 'completed' ? '本批品牌交付包已就绪'
      : auto.status === 'failed' ? '品牌物料打包失败'
      : auto.status === 'paused' ? '自动打包已暂停'
      : run.steps.some(step=>step.status === 'excluded') ? '本批只生成部分镜头，可手动选择导出的版本打包。'
      : exportFailed ? '请处理成片导出，或手动选择已核对的成片版本打包。'
      : campaign.poster.status === 'unknown' ? '请复查海报原任务后继续交付。'
      : campaign.poster.status === 'failed' || campaign.poster.status === 'paused' ? '等待海报恢复生成'
      : '等待本批成片与海报完成')}</p>}
    {auto?.status === 'failed' && <p className="md-msg-error">{auto.error}</p>}
    {resumable && <button type="button" className="md-btn is-small" disabled={busy} onClick={()=>build(true)}>
      {t(auto.status === 'paused' ? '继续自动打包' : '重试自动打包')}</button>}
    {available ? auto ? <details>
      <summary>{t('手动选择成片版本')}</summary>
      {manualOptions}
    </details> : manualOptions : !auto && <p className="md-muted">{t(!campaign.copySaved ? '保存发布文案后可打包品牌物料。'
      : campaign.poster.status !== 'completed' ? '宣传海报完成后可打包品牌物料。' : '从 FreeCut 导出成片后可打包品牌物料。')}</p>}
    {stale.length > 0 && <fieldset className="md-creative-run-fields md-campaign-package-files" disabled={busy}>
      <legend>{t('已选版本有变化，请取消不可用的版本。')}</legend>
      {stale.map(file=><label key={file.id}>
        <input type="checkbox" checked onChange={()=>setSelection(chosen.filter(pick=>pick.id !== file.id))} />
        <span>{'V' + file.versionNumber} · {t('不可用')}</span>
      </label>)}
    </fieldset>}
    {error && <p role="alert" className="md-msg-error">{error}</p>}
    {packages.length > 0 && <ul className="md-creative-run-shots">
      {packages.map(entry=>{
        const versions = entry.versions.map(row=>row.variant || 'V' + row.version).join('、')
        const href = campaignPackageHref({itemId,threadId,runId:run.id,packageKey:entry.key})
        return href && <li key={entry.key}>
          <p className="md-muted">{entry.key === auto?.key && t('本批交付') + ' · '}{versions} · {new Date(entry.createdAt).toLocaleString()}</p>
          <div className="md-creative-run-actions">
            <a href={href} download className="md-btn is-small" data-campaign-package-key={entry.key}
              aria-label={t('下载品牌交付包 {versions}',{versions})}>{t('下载品牌交付包')}</a>
            {rebuildable && entry.key === auto.key && <button type="button" className="md-btn is-small" disabled={busy} onClick={()=>build(true)}>
              {t('重建本批交付包')}
            </button>}
          </div>
        </li>
      })}
    </ul>}
  </div>
}
