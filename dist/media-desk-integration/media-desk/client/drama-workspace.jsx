import React from 'react'
import { getDesk, loadDesk, request, sendChat } from './desk.js'
import { t } from './i18n.js'
import { getActiveVideoVersionId, getShotVideoVersions } from '../src/video-versions.js'

const viewLabels = {
  front: '正面', side: '侧面', back: '背面', close: '近景',
  wide: '全景', reverse: '反向', detail: '细节',
}
const kindLabels = { character: '角色', scene: '场景', prop: '道具' }
const shotStatus = {
  completed: '成片就绪', failed: '生成失败', pending: '待生成', draft: '待生成', queued: '已排队', paused: '已暂停',
  processing: '生成中', generating: '生成中', submitting: '提交中', waiting: '排队中', unknown: '待核对', needsReview: '待确认',
}

export function DramaWorkspace({ item, showShot, showDeliveries, onFocusCanvas }) {
  const id = item.id
  const [data, setData] = React.useState()
  const [notice, setNotice] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [quote, setQuote] = React.useState()
  const [useReferenceMotion, setReferenceMotion] = React.useState(false)
  const [groupIndex, setGroupIndex] = React.useState('')
  const [limit, setLimit] = React.useState({ cny: '0', credits: '0' })
  const [autoLimit, setAutoLimit] = React.useState({ cny: '5', credits: '500' })
  const [autoAnchors, setAutoAnchors] = React.useState(true)
  const [scope, setScope] = React.useState('project')
  const [draft, setDraft] = React.useState({})
  const [assetId, setAsset] = React.useState('')
  const [label, setLabel] = React.useState('')
  const [views, setViews] = React.useState({})

  const read = () => request('drama/workspace?id=' + encodeURIComponent(id))
  React.useEffect(() => {
    let active = true
    const refresh = () => read().then(value => { if (active) setData(value) })
      .catch(error => { if (active) setNotice(error.message) })
    void refresh()
    const timer = setInterval(refresh, 2500)
    return () => { active = false; clearInterval(timer) }
  }, [id])

  function editMemory(next) {
    setScope(next)
    setDraft({ ...data.memory[next] })
  }
  React.useEffect(() => { if (data && !Object.keys(draft).length) setDraft({ ...data.memory[scope] }) }, [Boolean(data)])

  async function act(path, payload, labelText) {
    if (busy) return
    setBusy(true)
    setNotice('')
    try {
      const canvas = getDesk().activeProjectCanvas
      const selected = canvas?.itemId === id ? { canvasId: canvas.canvasId, connectionId: canvas.connectionId } : {}
      const result = await request(path, { id, ...selected, ...payload })
      if (result.quote) setQuote(result.quote)
      else if (path === 'drama/render') setQuote(undefined)
      const blocked = result.blocked?.map(row => t('第 {n} 镜 · {error}', { n: row.number, error: row.error })).join('；')
      setNotice(result.message || blocked || labelText)
      setData(await read())
      await loadDesk()
    } catch (error) { setNotice(error.message) }
    finally { setBusy(false) }
  }

  if (!data) return <p role="status">{notice || t('正在读取画布短剧项目…')}</p>
  const { drama, assets, images, reusable, memory, projectFolder, libraryFolders = [] } = data
  const selected = assets.find(row => row.id === assetId)
  const neededViews = selected?.kind === 'character'
    ? ['front', 'side', 'back', 'close']
    : selected?.kind === 'prop'
      ? ['front', 'detail']
      : ['wide', 'reverse', 'detail']
  const approvals = drama.approvals
  const ready = approvals.script && approvals.bible && drama.storyboardRevision
  const render = (action, extra) => act('drama/render', { action, ...extra }, action === 'stop' ? t('已暂停后续提交。') : t('已更新渲染任务。'))
  const graph = item.videoProject?.toonflow

  return <div className="md-drama-workspace">
    <section className="md-drama-folder-card">
      <div className="md-drama-row">
        <strong>{t('画布项目文件夹')}</strong>
        <button type="button" className="md-btn is-small" disabled={busy}
          onClick={() => act('drama/folders', {}, t('已同步画布项目文件夹树。'))}>{t('同步文件夹')}</button>
      </div>
      <code className="md-drama-folder-path">{projectFolder || t('项目库/{title}', { title: item.title || id })}</code>
      <div className="md-drama-quick-jumps">
        {graph?.scriptNode && <button type="button" className="md-btn is-small" onClick={() => onFocusCanvas?.('script')}>{t('定位画布剧本节点')}</button>}
        {assets.length > 0 && <button type="button" className="md-btn is-small" onClick={() => onFocusCanvas?.('assets')}>{t('定位画布资产区')}</button>}
        {drama.shotCount > 0 && <button type="button" className="md-btn is-small" onClick={() => onFocusCanvas?.('video')}>{t('定位分镜组')}</button>}
      </div>
    </section>

    <details className="md-drama-autopilot">
      <summary>{t('一键全自动画布成片（Auto-Pilot）')}</summary>
      <p className="md-muted">{t('在预算上限内自动串行推进：画布剧本节点 → 角色/场景/道具资产文件夹 → 场景分组分镜 → 分批自愈渲染。随时可在顶部停止条中止。')}</p>
      <form onSubmit={event => {
        event.preventDefault()
        void act('drama/autopilot', {
          idea: item.body || item.title || '',
          limits: { cny: Math.round(Number(autoLimit.cny || 0) * 1000000), credits: Math.round(Number(autoLimit.credits || 0)) },
          options: { generateAnchors: autoAnchors },
        }, t('全自动画布编排已推进完成。'))
      }}>
        <label className="md-field">{t('人民币上限（元）')}<input type="number" min="0" step="0.1" value={autoLimit.cny} onChange={e => setAutoLimit({ ...autoLimit, cny: e.target.value })} /></label>
        <label className="md-field">{t('积分上限')}<input type="number" min="0" step="10" value={autoLimit.credits} onChange={e => setAutoLimit({ ...autoLimit, credits: e.target.value })} /></label>
        <label><input type="checkbox" checked={autoAnchors} onChange={e => setAutoAnchors(e.target.checked)} /> {t('自动生成主角/主场景定妆图存入项目文件夹')}</label>
        <button className="md-btn is-primary" disabled={busy}>{busy ? t('正在自动编排…') : t('按预算上限启动全自动成片')}</button>
      </form>
    </details>

    <section>
      <h3>{t('画布阶段确认')}</h3>
      <p>{drama.nextRecommendation}</p>
      <div className="md-drama-actions">
        {approvals.scriptRevision && !approvals.script && <button type="button" className="md-btn is-primary" disabled={busy}
          onClick={() => act('drama/approve', { stage: 'script', revision: approvals.scriptRevision }, t('已确认剧本。'))}>{t('确认画布剧本')}</button>}
        {approvals.script && approvals.bibleRevision && !approvals.bible && <button type="button" className="md-btn is-primary" disabled={busy}
          onClick={() => act('drama/approve', { stage: 'bible', revision: approvals.bibleRevision }, t('已确认视觉资产。'))}>{t('确认项目资产')}</button>}
        {((approvals.scriptRevision && !approvals.script) || (approvals.bibleRevision && !approvals.bible)) &&
          <button type="button" className="md-btn is-small" onClick={() => {
            setScope('project')
            setDraft({ ...data.memory.project, avoid: data.memory.project.avoid || '' })
            document.getElementById('md-drama-memory')?.setAttribute('open', '')
            document.getElementById('md-drama-avoid')?.focus()
          }}>{t('记下本次否决原因')}</button>}
      </div>
    </section>

    <details>
      <summary>{t('项目资产文件夹（{n}）', { n: assets.length })}</summary>
      {assets.length > 0 && <ul className="md-drama-asset-list">
        {assets.map(row => <li key={row.id}>
          <span>{t(kindLabels[row.kind] || '资产')} · {row.name}</span>
          <span className="md-muted">{row.versions?.length ? t('{n} 版定妆', { n: row.versions.length }) : t('待生图')}</span>
          {graph?.assetNodes?.[row.id] && <button type="button" className="md-btn is-small" onClick={() => onFocusCanvas?.('canvas', { nodeId: graph.assetNodes[row.id], canvasId: graph.canvasId })}>{t('定位节点')}</button>}
          <button type="button" className="md-btn is-small" onClick={() => { setAsset(row.id); setViews({}) }}>{t('归档版本')}</button>
        </li>)}
      </ul>}
      {selected && <form onSubmit={event => { event.preventDefault(); void act('drama/asset', { assetId, views, label }, t('已保存资产版本并同步项目文件夹。')) }}>
        <p>{selected.description}</p>
        <button type="button" className="md-btn is-small" onClick={() => {
          const viewPrompt = selected.kind === 'character'
            ? '定妆组图，共 4 张图片，分别为正面、侧面、背面和近景'
            : selected.kind === 'prop'
              ? '道具设定组图，共 2 张图片，分别为正面全貌和材质细节'
              : '场景组图，共 3 张图片，分别为全景、反向视角和细节'
          void sendChat(`为「${selected.name}」生成一套${viewPrompt}，保持同一设计并存入项目资产文件夹。${selected.description}`,
            { creative: true, delivery: true, projectId: id, source: { canvasId: getDesk().activeProjectCanvas?.canvasId } }).catch(error => setNotice(error.message))
        }}>{t('在画布生成标准参考图')}</button>
        <label className="md-field">{t('版本名')}<input value={label} onChange={event => setLabel(event.target.value)} /></label>
        {neededViews.map(view => <label className="md-field" key={view}>{t(viewLabels[view])}
          <select required={view !== 'detail'} value={views[view] || ''} onChange={event => setViews({ ...views, [view]: event.target.value })}>
            <option value="">{t('选择项目图片')}</option>{images.map(row => <option key={row.id} value={row.id}>{row.title}</option>)}
          </select></label>)}
        <button className="md-btn" disabled={busy}>{t('保存版本并同步文件夹')}</button>
      </form>}
      {(libraryFolders.length > 0 || reusable.length > 0) && <div className="md-drama-library-import">
        <strong>{t('从画布素材库项目文件夹复用资产')}</strong>
        <div className="md-drama-actions">
          {libraryFolders.map(folder => <button key={folder.folderPath} type="button" className="md-btn is-small" disabled={busy}
            onClick={() => act('drama/asset', { action: 'import_folder', folderPath: folder.folderPath }, t('已从项目文件夹导入资产「{name}」。', { name: folder.name }))}>
            {folder.sourceProjectTitle} / {t(kindLabels[folder.kind] || '资产')} · {folder.name}
          </button>)}
          {reusable.flatMap(row => row.versions.map(version => <button key={row.projectId + version.id} type="button" className="md-btn is-small" disabled={busy}
            onClick={() => act('drama/asset', { action: 'import', sourceId: row.projectId, assetId: row.id, versionId: version.id }, t('已复用该资产版本。'))}>
            {row.projectTitle} · {row.name} · {version.label}
          </button>))}
        </div>
      </div>}
    </details>

    {drama.render.total > 0 && <section>
      <h3>{t('画布渲染 {done}/{total} 镜', { done: drama.render.completed, total: drama.render.total })}</h3>
      {drama.groups.length > 1 && <label className="md-field">{t('渲染范围')}<select value={groupIndex} onChange={event => setGroupIndex(event.target.value)}>
        <option value="">{t('全部待生成镜头')}</option>
        {drama.groups.map(group => <option key={group.groupIndex} value={group.groupIndex}>{group.scene} · {group.range}</option>)}
      </select></label>}
      <ul className="md-drama-shots">{drama.render.shots.map(shot => <li key={shot.number}>
        <button type="button" className="md-btn is-small" onClick={() => showShot(shot.number - 1)}>{t('第 {n} 镜', { n: shot.number })}</button>
        <span>{t(shotStatus[shot.status] || shot.status)}{shot.error && ' · ' + shot.error}</span>
        {shot.status === 'unknown' && drama.render.runId && <button type="button" className="md-btn is-small" disabled={busy}
          onClick={() => render('recheck', { number: shot.number })}>{t('查询原任务')}</button>}
        {shot.status === 'failed' && ready && <button type="button" className="md-btn is-small" disabled={busy} onClick={() => render('render', { number: shot.number, resume: true })}>{t('重试本镜')}</button>}
      </li>)}</ul>
      {ready && data.hasReferenceVideo && <label><input type="checkbox" checked={useReferenceMotion}
        onChange={event => { setReferenceMotion(event.target.checked); setQuote(undefined) }} /> {t('参考原片动作并按镜切片')}</label>}
      {ready && <div className="md-drama-actions">
        <button type="button" className="md-btn" disabled={busy} onClick={() => render('prepare_render', { useReferenceMotion, force: true })}>{t('预检与报价')}</button>
        {drama.render.runId && <button type="button" className="md-btn is-primary" disabled={busy || drama.render.status === 'processing'} onClick={() => render('render', { resume: true, ...(groupIndex && { groupIndex: Number(groupIndex) }) })}>{t('按授权生成')}</button>}
        {drama.render.status === 'processing' && <button type="button" className="md-btn" disabled={busy} onClick={() => render('stop')}>{t('暂停后续提交')}</button>}
      </div>}
      {quote && <div>
        {quote.totals.map(({ unit, high }) => <p key={unit}>{t('最高预估 {amount}', { amount: unit === 'cny' ? '¥' + high / 1000000 : high + ' ' + t('积分') })}</p>)}
        {Object.keys(quote.unknown).length > 0 && <p>{t('部分镜头报价待核对。')}</p>}
        <form onSubmit={event => { event.preventDefault(); void act('drama/budget', { scope: quote.scope, limits: { cny: Math.round(Number(limit.cny) * 1000000), credits: Number(limit.credits) } }, t('已保存当前账号的渲染额度。')) }}>
          <label className="md-field">{t('人民币上限（元）')}<input type="number" min="0" step="0.000001" value={limit.cny} onChange={event => setLimit({ ...limit, cny: event.target.value })} /></label>
          <label className="md-field">{t('积分上限')}<input type="number" min="0" step="1" value={limit.credits} onChange={event => setLimit({ ...limit, credits: event.target.value })} /></label>
          <button className="md-btn" disabled={busy || quote.scope?.revision !== drama.storyboardRevision}>{t('授权此版分镜')}</button>
        </form>
      </div>}
      {drama.render.runId && drama.render.completed > 0 && <button className="md-btn is-primary" type="button" disabled={busy}
        onClick={() => render('edit')}>{t('在 FreeCut 剪辑可用镜头')}</button>}
      {drama.render.completed > 0 && <button className="md-btn" type="button" onClick={showDeliveries}>{t('查看剪辑与交付')}</button>}
    </section>}

    <PackagingOptions item={item} options={data.packaging} onDone={showDeliveries} />
    <details id="md-drama-memory"><summary>{t('创作记忆（双向同步画布节点）')}</summary>
      <form onSubmit={event => { event.preventDefault(); void act('drama/memory', { scope, values: draft }, t('已保存创作记忆并同步项目文件夹。')) }}>
        <label className="md-field">{t('适用范围')}<select value={scope} onChange={event => editMemory(event.target.value)}>
          <option value="project">{t('当前项目')}</option><option value="profile">{t('本机档案')}</option>
        </select></label>
        {Object.entries(memory.fields).map(([key, name]) => <label className="md-field" key={key}>{t(name)}
          <input id={key === 'avoid' ? 'md-drama-avoid' : undefined} value={draft[key] || ''} maxLength={600} onChange={event => setDraft({ ...draft, [key]: event.target.value })} /></label>)}
        <button className="md-btn" disabled={busy}>{t('保存记忆')}</button>
      </form>
    </details>
    {notice && <p role="status">{notice}</p>}
  </div>
}

function ShotVersionCompare({ item, index }) {
  const shot = item.videoProject?.shots?.[index]
  const versions = getShotVideoVersions(shot)
  const activeId = getActiveVideoVersionId(shot)
  const [busy, setBusy] = React.useState(false)
  const [playing, setPlaying] = React.useState(false)
  const refs = React.useRef([])
  if (versions.length < 2) return null
  const shown = versions.slice(-4)
  function toggleSyncPlay() {
    const next = !playing
    setPlaying(next)
    for (const video of refs.current) {
      if (!video) continue
      if (next) { video.currentTime = 0; void video.play().catch(() => {}) }
      else video.pause()
    }
  }
  async function pickVersion(versionId) {
    if (busy || versionId === activeId) return
    setBusy(true)
    try {
      await request('video/version/select', { itemId: item.id, index, versionId })
      await loadDesk()
    } finally { setBusy(false) }
  }
  return <details className="md-drama-compare">
    <summary>{t('多版本并排对比（{n} 版）', { n: versions.length })}</summary>
    <button type="button" className="md-btn is-small" onClick={toggleSyncPlay}>{t(playing ? '全部暂停' : '同步播放对比')}</button>
    <div className="md-drama-compare-grid">
      {shown.map((ver, i) => <div key={ver.id} className={`md-drama-compare-tile${ver.id === activeId ? ' is-active' : ''}`}>
        <video ref={el => { refs.current[i] = el }} src={ver.src} controls muted playsInline />
        <div className="md-drama-row">
          <span>{ver.instruction || t('版本 {n}', { n: i + 1 })}{ver.duration ? ` · ${ver.duration}s` : ''}</span>
          <button type="button" className="md-btn is-small" disabled={busy || ver.id === activeId} onClick={() => pickVersion(ver.id)}>
            {t(ver.id === activeId ? '当前采用' : '采用此版')}
          </button>
        </div>
      </div>)}
    </div>
  </details>
}

export function DramaShotActions({ item, index, onDirector }) {
  const [busy, setBusy] = React.useState(false)
  const [notice, setNotice] = React.useState('')
  const shot = item.videoProject?.shots?.[index]
  const assets = item.videoProject?.visualDesign?.assets || []
  const [refs, setRefs] = React.useState(() => Object.fromEntries((shot?.visualAssetRefs || []).map(row => [row.assetId, row.versionId || ''])))
  if (!shot) return null
  async function act(path, payload) {
    const canvas = getDesk().activeProjectCanvas
    if (!canvas || canvas.itemId !== item.id) return setNotice(t('请先打开此项目的画布。'))
    setBusy(true)
    setNotice('')
    try {
      const result = await request(path, { id: item.id, number: index + 1, canvasId: canvas.canvasId, connectionId: canvas.connectionId, ...payload })
      await loadDesk()
      if (result.nodeId) onDirector(result)
      else setNotice(t('已保存并同步项目文件夹。'))
    } catch (error) { setNotice(error.message) }
    finally { setBusy(false) }
  }
  return <div className="md-drama-workspace">
    <div className="md-drama-actions">
      <button type="button" className="md-btn" disabled={busy} onClick={() => act('drama/director', { open: true })}>{t('在画布打开 3D 导演台')}</button>
      {shot.director && <button type="button" className="md-btn" disabled={busy} onClick={() => {
        const canvas = getDesk().activeProjectCanvas
        const nodes = canvas?.selectedMediaOutputs
        const output = nodes?.length === 1 && nodes[0].outputs.find(row => row.id === 'image')
        if (!output) { setNotice(t('请在画布选中一张本镜导演台导出的图片。')); return }
        void act('drama/director-reference', { nodeId: nodes[0].nodeId, path: output.path })
      }}>{t('绑定所选构图或深度图')}</button>}
    </div>
    {Object.keys(shot.directorReferences || {}).length > 0 && <p>{Object.keys(shot.directorReferences).map(key => t(key === 'depth' ? '深度图' : '构图')).join('、')}{t('已绑定')}</p>}
    <ShotVersionCompare item={item} index={index} />
    {assets.length > 0 && <details>
      <summary>{t('本镜参考资产')}</summary>
      {shot.unresolvedVisualRefs?.length > 0 && <p>{t('待修复：')}{shot.unresolvedVisualRefs.join('、')}</p>}
      {assets.map(row => <div key={row.id}>
        <label><input type="checkbox" checked={Object.hasOwn(refs, row.id)} onChange={event => {
          const next = { ...refs }
          if (event.target.checked) next[row.id] = row.activeVersionId || ''
          else delete next[row.id]
          setRefs(next)
        }} /> {t(kindLabels[row.kind] || '资产')} · {row.name}</label>
        {Object.hasOwn(refs, row.id) && row.versions?.length > 0 && <select aria-label={t('{name} 的版本', { name: row.name })} value={refs[row.id]} onChange={event => setRefs({ ...refs, [row.id]: event.target.value })}>
          <option value="">{t('当前资产版本')}</option>{row.versions.map(version => <option key={version.id} value={version.id}>{version.label}</option>)}
        </select>}
      </div>)}
      <button type="button" className="md-btn" disabled={busy} onClick={() => act('drama/asset', {
        action: 'bind',
        bindings: Object.entries(refs).map(([assetId, versionId]) => ({ assetId, versionId })),
      })}>{t('保存本镜资产')}</button>
    </details>}
    <LipSyncOptions item={item} number={index + 1} />
    {notice && <p role="status">{notice}</p>}
  </div>
}

function PackagingOptions({ item, options, onDone }) {
  const [src, setSrc] = React.useState('')
  const [backend, setBackend] = React.useState('local')
  const [template, setTemplate] = React.useState()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  if (!options?.sources.length) return null
  const current = template || options.template || { version: 1, kind: 'title', title: item.title || '', color: '#7199fb', font: '', titleSeconds: 3, captions: true }
  const update = (key, value) => setTemplate({ ...current, [key]: value })
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await request('drama/package', { id: item.id, src, backend, template: current })
      await loadDesk()
      onDone()
    } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }
  return <details><summary>{t('成片包装')}</summary><form onSubmit={submit}>
    <label className="md-field">{t('FreeCut 导出版本')}<select required value={src} onChange={event => setSrc(event.target.value)}>
      <option value="">{t('选择版本')}</option>{options.sources.map(file => <option key={file.src} value={file.src}>{file.title}</option>)}
    </select></label>
    <label className="md-field">{t('模板')}<select value={current.kind} onChange={event => update('kind', event.target.value)}>
      <option value="title">{t('片头标题')}</option><option value="lowerThird">{t('口播花字')}</option><option value="ui">{t('UI 动效')}</option>
    </select></label>
    <label className="md-field">{t('文字')}<input value={current.title} maxLength={200} onChange={event => update('title', event.target.value)} /></label>
    <label className="md-field">{t('品牌色')}<input type="color" value={current.color} onChange={event => update('color', event.target.value)} /></label>
    <label className="md-field">{t('品牌字体')}<input value={current.font} maxLength={60} onChange={event => update('font', event.target.value)} /></label>
    <label className="md-field">{t('片头秒数')}<input value={current.titleSeconds} type="number" min={1} max={8} step=".1" onChange={event => update('titleSeconds', Number(event.target.value))} /></label>
    <label><input type="checkbox" checked={current.captions} onChange={event => update('captions', event.target.checked)} /> {t('使用导出字幕制作动效')}</label>
    {options.remotion && <label className="md-field">{t('渲染器')}<select value={backend} onChange={event => setBackend(event.target.value)}>
      <option value="local">{t('本地 FFmpeg')}</option><option value="remotion">Remotion</option>
    </select></label>}
    <button className="md-btn is-primary" disabled={busy}>{t(busy ? '正在渲染包装…' : '渲染包装成片')}</button>
    {error && <p role="alert">{error}</p>}
  </form></details>
}

function LipSyncOptions({ item, number }) {
  const [options, setOptions] = React.useState()
  const [workflowId, setWorkflow] = React.useState('')
  const [audioId, setAudio] = React.useState('')
  const [offset, setOffset] = React.useState(0)
  const [visibleSpeaker, setVisibleSpeaker] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [notice, setNotice] = React.useState('')
  const refresh = () => request('drama/lip-sync', { id: item.id, number, action: 'options' }).then(setOptions).catch(error => setNotice(error.message))
  React.useEffect(() => { void refresh() }, [item.id, number])
  async function run(action, extra) {
    setBusy(true)
    setNotice('')
    try {
      const result = await request('drama/lip-sync', { id: item.id, number, action, ...extra })
      setNotice(result.error || (result.status === 'completed' ? t('已生成口型对齐版本。') : result.status === 'dialogue_attached' ? t('已挂载对白音频到剪辑时间线。') : t('已更新口型任务状态。')))
      await refresh()
      await loadDesk()
    } catch (error) { setNotice(error.message) }
    finally { setBusy(false) }
  }
  if (!options) return null
  return <details>
    <summary>{t('对白与口型对齐')}</summary>
    <label className="md-field">{t('对白音频')}<select value={audioId} onChange={event => setAudio(event.target.value)}>
      <option value="">{t('选择项目音频')}</option>{options.audio.map(row => <option key={row.id} value={row.id}>{row.title}</option>)}
    </select></label>
    <label className="md-field">{t('对白起点（秒）')}<input type="number" min="0" step="0.1" value={offset} onChange={event => setOffset(Number(event.target.value))} /></label>
    <button type="button" className="md-btn is-small" disabled={busy || !audioId} onClick={() => run('attach_dialogue', { audioId, offset })}>{t('挂载对白时间线')}</button>
    {options.workflows.length > 0 && <>
      <label className="md-field">{t('口型工作流')}<select value={workflowId} onChange={event => setWorkflow(event.target.value)}>
        <option value="">{t('选择 ComfyUI 工作流')}</option>{options.workflows.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select></label>
      <label><input type="checkbox" checked={visibleSpeaker} onChange={event => setVisibleSpeaker(event.target.checked)} /> {t('确认本镜为单一可见说话者')}</label>
      <div className="md-drama-actions">
        <button type="button" className="md-btn is-small" disabled={busy || !workflowId || !audioId || !visibleSpeaker} onClick={() => run('preview', { workflowId, audioId, visibleSpeaker })}>{t('预览口型报价')}</button>
        {options.pending?.status === 'preview' && <button type="button" className="md-btn is-primary is-small" disabled={busy} onClick={() => run('start', { requestId: options.pending.requestId })}>{t('开始口型对齐')}</button>}
        {options.pending && options.pending.status !== 'preview' && options.pending.status !== 'completed' && <button type="button" className="md-btn is-small" disabled={busy} onClick={() => run('status', { requestId: options.pending.requestId })}>{t('刷新口型状态')}</button>}
      </div>
    </>}
    {notice && <p role="status">{notice}</p>}
  </details>
}
