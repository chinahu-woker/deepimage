import { Loading } from './loading.jsx'
import { WorkflowTemplates } from './workflowTemplates.jsx'
import React from 'react'
import { workflowQuote } from '../../src/comfyui.js'
import { getDesk, request, setDesk, uploadFileType } from './desk.js'

const labels = { prompt: '提示词', negative_prompt:'负面提示词', prompt_text: '台词', duration: '时长（秒）', audio_duration: '音频时长（秒）', resolution: '分辨率', seed: '随机种子', width:'宽度',height:'高度',fps:'帧率',frame_count:'帧数',prompt_simple: '音色参考音频', emo_ref_audio: '情绪参考音频', first_frame: '首帧', last_frame: '尾帧', ref_image: '参考图片', ref_audio:'参考音频',ref_video: '参考视频' }
const states = { submitting: '正在提交', queued: '已排队', running: '生成中', completed: '已保存到项目', unknown: '提交结果待核对', failed: '失败' }
const media = ['image','video','audio']
const mediaName = {image:'图片',video:'视频',audio:'音频'}
const fileTypes = {png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',wav:'audio/wav',flac:'audio/flac',mp3:'audio/mpeg'}

function MediaField({id,title,rule,value,change,lock,busy,local}) {
  const [mode, setMode] = React.useState('')
  const [rows, setRows] = React.useState(null)
  const [query, setQuery] = React.useState('')
  const [error, setError] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [version, reload] = React.useReducer(v => v+1,0)
  const picker = React.useRef(null)
  const accept = rule.accept_types?.length ? rule.accept_types : Object.values(fileTypes).filter(t => t.startsWith(rule.type + '/'))
  React.useEffect(() => {
    if (mode !== 'canvas') return
    let active = true
    setRows(null); setError('')
    request('workflows/materials?id=' + encodeURIComponent(id)).then(r => { if (active) setRows(r.materials) }).catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  },[mode,id,version])
  function choose(row) {
    change({materialId:row.id,title:row.title}); setMode(''); setError('')
  }
  async function pickSelected() {
    if (!lock(true)) return
    setError('')
    try {
      const active = getDesk().activeProjectCanvas
      if (active?.itemId !== id || !active.connectionId) throw new Error('请先打开当前项目的画布。')
      const {materials} = await request('workflows/selection?' + new URLSearchParams({ id, canvasId:active.canvasId, connectionId:active.connectionId }))
      const matches = materials.filter(row => row.kind === rule.type && accept.includes(row.mime))
      if (matches.length !== 1) throw new Error('请在画布上选中一个已有输出的' + mediaName[rule.type] + '节点。')
      choose(matches[0])
    } catch (e) { setError(e.message) }
    finally { lock(false) }
  }
  async function upload(file) {
    if (!file || !lock(true)) return
    setLoading(true); setError('')
    try {
      const mime = fileTypes[file.name.split('.').pop().toLowerCase()] || uploadFileType(file)
      if (!accept.includes(mime)) throw new Error('请选择 ' + accept.map(t => t.split('/')[1]).join('、') + ' 文件。')
      if (!file.size || file.size > 100 * 1024 * 1024) throw new Error('请选择 100 MB 以内的非空文件。')
      const params = new URLSearchParams({id,name:file.name})
      const res = await fetch('media-desk/workflows/upload?' + params,{method:'POST',headers:{'content-type':mime},body:file})
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '上传失败，请重试。')
      choose(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false); lock(false) }
  }
  const choices = rows?.filter(r => r.kind === rule.type && (!local || r.nodeId || /^\/?media-desk\/(files|assets)\//.test(r.src || '')) &&
    (!r.mime || accept.includes(r.mime)) && (r.title + (r.canvas || '')).toLowerCase().includes(query.toLowerCase()))
  return <fieldset className="md-workflow-media" disabled={busy && !loading}><legend>{title}{rule.required && ' *'}</legend>
    {value && <div className="md-workflow-picked"><span>{value.title || value}</span><button type="button" disabled={busy} aria-label={'移除' + title} onClick={() => {change(''); setMode('')}}>×</button></div>}
    <div className="md-workflow-actions">
      <button type="button" disabled={busy} onClick={() => picker.current.click()}>{loading ? '正在上传…' : '上传文件'}</button>
      <button type="button" disabled={busy} aria-expanded={mode === 'canvas'} onClick={() => {setQuery(''); setMode(mode === 'canvas' ? '' : 'canvas')}}>从画布选</button>
      {!local && <button type="button" disabled={busy} aria-expanded={mode === 'link'} onClick={() => setMode(mode === 'link' ? '' : 'link')}>链接</button>}
      <input hidden ref={picker} type="file" aria-label={'上传' + title} accept={accept.join(',')} onChange={e => {const file=e.target.files[0]; e.target.value=''; void upload(file)}} />
    </div>
    {mode === 'link' && <input aria-label={title + '链接'} type="url" placeholder="https://" pattern="https://.*" value={typeof value === 'string' ? value : ''} onChange={e => change(e.target.value)} />}
    {mode === 'canvas' && <div className="md-workflow-choices"><button type="button" disabled={busy} onClick={pickSelected}>使用当前选中节点</button><input type="search" aria-label={'搜索' + title} placeholder={'搜索' + mediaName[rule.type]} value={query} onChange={e=>setQuery(e.target.value)} />
      {choices?.map(r => <button type="button" key={r.id} onClick={() => choose(r)}>{r.title}<small>{r.canvas || '项目素材'}</small></button>)}
      {!error && !choices?.length && <small role="status">{rows ? '没有匹配的素材' : '正在读取画布…'}</small>}</div>}
    {error && <small role="alert">{error} {mode === 'canvas' && <button type="button" onClick={reload}>重试</button>}</small>}
  </fieldset>
}

function Field({ name, rule, value, change, ...props }) {
  const common = { value: value ?? '', required: rule.required && rule.default === undefined,
    onChange: event => change(event.target.value), maxLength: rule.max_length }
  let input
  if (rule.type === 'enum') input = <select {...common}><option value="">请选择</option>{rule.options.map(v => <option key={v} value={v}>{v}</option>)}</select>
  else if (rule.type === 'boolean') input = <input type="checkbox" checked={value === true} onChange={e => change(e.target.checked)} />
  else if (rule.type === 'prompt' || rule.type === 'string') input = <textarea {...common} rows={3} />
  else input = <input {...common} type="number" step={rule.type === 'integer' ? 1 : 'any'} min={rule.min} max={rule.max} />
  const ref = /^(?:ref_)?(image|audio|video)_(\d+)$/.exec(name)
  const title = ref ? ({ image:'参考图', audio:'参考音频', video:'参考视频' })[ref[1]] + ' ' + (Number(ref[2]) + 1) : labels[name] || name
  if (media.includes(rule.type)) return <MediaField {...props} title={title} rule={rule} value={value} change={change} />
  return <label>{title}{common.required && ' *'}{input}</label>
}

function Price({ spec, values }) {
  if (spec.kind === 'local_comfyui') return <small>由本机 ComfyUI 执行，工作台中转站不计费。</small>
  try {
    const numeric = Object.fromEntries(Object.entries(values).filter(([,v]) => v !== '').map(([k,v]) => [k, ['integer','number'].includes(spec.fields[k]?.type) ? Number(v) : v]))
    const q = workflowQuote(spec, numeric)
    const costs = [...new Set([q.offPeak, q.peak])].sort((a,b) => a-b).map(v => '¥' + (Math.max(q.minimum, v * (q.seconds || 1)) / 1000).toFixed(3))
    if (q.seconds) return <small>本次预计 {costs.join(' – ')}{costs.length > 1 && '（随峰谷时段变化）'}</small>
    return <small>按成品时长计费，每秒 ¥{(q.offPeak / 1000).toFixed(3)}{q.peak !== q.offPeak && ' – ¥' + (q.peak / 1000).toFixed(3)}{q.minimum > 0 && '，最低 ¥' + (q.minimum / 1000).toFixed(3)}</small>
  } catch { return <small>请检查计费规格和时长。</small> }
}

function ImportLocalWorkflow({onImported,close}) {
  const [file,setFile] = React.useState(null)
  const [name,setName] = React.useState('')
  const [port,setPort] = React.useState(8188)
  const [pending,setPending] = React.useState(false)
  const [error,setError] = React.useState('')
  const importing = React.useRef(false)
  async function submit(event) {
    event.preventDefault()
    if (importing.current || !file) return
    importing.current = true
    setPending(true)
    setError('')
    try {
      if (!file.size || file.size > 3_500_000) throw new Error('请选择 3.5 MB 以内的工作流 JSON。')
      let graph
      try { graph = JSON.parse(await file.text()) }
      catch { throw new Error('无法读取工作流 JSON。') }
      const {workflow} = await request('workflows/local/import',{name,port:Number(port),graph})
      onImported(workflow)
    } catch (cause) { setError(cause.message) }
    finally { importing.current = false; setPending(false) }
  }
  return <form onSubmit={submit}>
    <p>在 ComfyUI 导出 API 格式的 JSON，然后选择文件。导入时检查本机连接。</p>
    <label>API 工作流文件<input type="file" accept=".json,application/json" required disabled={pending} onChange={event=>{
      const selected = event.target.files[0]
      setFile(selected || null)
      setName(selected?.name.replace(/\.json$/i,'').slice(0,160) || '')
      setError('')
    }} /></label>
    <label>工作流名称<input required maxLength={160} disabled={pending} value={name} onChange={event=>setName(event.target.value)} /></label>
    <label>本机端口<input required type="number" min={1} max={65535} disabled={pending} value={port} onChange={event=>setPort(event.target.value)} /></label>
    {error && <p role="alert">{error}</p>}
    <div className="md-workflow-actions">
      <button type="button" className="md-btn is-small" disabled={pending} onClick={close}>取消</button>
      <button type="submit" className="md-btn is-primary is-small" disabled={pending || !file}>{pending ? '正在导入…' : '导入工作流'}</button>
    </div>
  </form>
}

export function WorkflowPanel({ id, onResult, onTemplateApplied }) {
  const [catalog, setCatalog] = React.useState(null)
  const [query, search] = React.useState('')
  const [choice, choose] = React.useState('')
  const [spec, setSpec] = React.useState(null)
  const [values, edit] = React.useState({})
  const [runs, setRuns] = React.useState([])
  const [error, fail] = React.useState('')
  const [importingLocal,setImportingLocal] = React.useState(false)
  const [attempt, retry] = React.useReducer(n => n + 1, 0)
  const [pending, setPending] = React.useState(false)
  const [uploading,setUploading] = React.useState(false)
  const uploadLock = React.useRef(false)
  function lock(value) {
    if (value && (sending.current || uploadLock.current)) return false
    uploadLock.current = value; setUploading(value)
    return true
  }
  const sending = React.useRef(false)
  const requestId = React.useRef(null)
  const completed = React.useRef(null)
  React.useEffect(() => {
    let active = true
    fail('')
    request('workflows/catalog').then(data => { if (active) setCatalog(data) }).catch(e => { if (active) fail(e.message) })
    return () => { active = false }
  }, [id, attempt])
  React.useEffect(() => {
    let active = true
    setSpec(null)
    if (choice) request('workflows/detail?workflowId=' + encodeURIComponent(choice)).then(data => {
      if (!active) return
      const defaults = Object.fromEntries(Object.entries(data.fields).flatMap(([name, rule]) => rule.default != null ? [[name, rule.default]] : []))
      setSpec(data); edit(existing => Object.keys(existing).length ? existing : defaults)
    }).catch(e => { if (active) fail(e.message) })
    return () => { active = false }
  }, [choice, attempt, id])
  React.useEffect(() => {
    let active = true, timer
    async function refresh() {
      try {
        const { runs } = await request('workflows/runs?id=' + encodeURIComponent(id))
        if (!active) return
        setRuns(runs.slice().reverse())
        const snapshot = JSON.stringify(runs.map(run => [run.requestId, run.status]))
        if (completed.current !== snapshot) {
          const { state } = await request('state')
          if (active) setDesk({ state })
        }
        completed.current = snapshot
      } catch (e) { if (active) fail(e.message) }
      if (active) timer = setTimeout(refresh, 5000)
    }
    refresh()
    return () => { active = false; clearTimeout(timer) }
  }, [id, attempt])
  function selectWorkflow(id) {
    requestId.current = null; edit({}); fail(''); choose(id)
  }
  async function submit(e) {
    e.preventDefault()
    if (sending.current || uploadLock.current || !spec) return
    sending.current = true; setPending(true); fail('')
    const pendingKey = 'deepOperation-workflow:' + spec.accountId + ':' + id
    try {
      const inputs = {}
      for (const [key,raw] of Object.entries(values)) {
        if (raw === '' && !spec.fields[key].allow_empty) continue
        const type = spec.fields[key].type
        inputs[key] = ['integer','number'].includes(type) ? Number(raw) : type === 'enum' ? spec.fields[key].options.find(v => String(v) === String(raw)) : raw
      }
      for (const [name,rule] of Object.entries(spec.fields)) {
        if (!media.includes(rule.type)) continue
        if (rule.required && !inputs[name]) throw new Error('请选择必填素材 ' + name)
        if (inputs[name]?.materialId) inputs[name] = {materialId:inputs[name].materialId}
      }
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([choice, Object.entries(inputs).sort(([a],[b]) => a.localeCompare(b))])))
      const signature = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
      let pending
      try { pending = JSON.parse(sessionStorage.getItem(pendingKey)) } catch {}
      requestId.current = pending?.signature === signature ? pending.requestId : requestId.current || crypto.randomUUID()
      try { sessionStorage.setItem(pendingKey, JSON.stringify({ signature, requestId: requestId.current })) } catch {}
      const { run } = await request('workflows/start', { id, expectedAccountId: spec.accountId, requestId: requestId.current, workflowId: choice, inputs })
      try { sessionStorage.removeItem(pendingKey) } catch {}
      setRuns(prev => [run, ...prev.filter(row => row.requestId !== run.requestId)])
      if (run.status === 'failed') { fail(run.error); requestId.current = null }
      else selectWorkflow('')
    } catch (e) { fail(e.message) }
    finally { sending.current = false; setPending(false) }
  }
  const rows = (catalog?.rows || []).filter(row => (row.name + row.id).toLowerCase().includes(query.toLowerCase()))
  return <div className="md-workflow">
    {error && <p role="alert">{error} <button type="button" className="md-btn is-small" onClick={retry}>刷新</button></p>}
    {catalog?.reason && <p role="status">{catalog.reason}</p>}
    {!choice ? importingLocal ? <ImportLocalWorkflow close={()=>setImportingLocal(false)} onImported={workflow=>{
      setImportingLocal(false); selectWorkflow(workflow.id); retry()
    }} /> : <>
      <WorkflowTemplates key={id} itemId={id} onApplied={onTemplateApplied} />
      <button type="button" className="md-btn is-small" onClick={()=>setImportingLocal(true)}>导入本机 ComfyUI 工作流</button>
      <p className="md-muted">在项目对话说明想要的步骤，例如「搭建工作流，先用选中的图片制作首帧，再把首帧生成视频」。助手会从已配置的工作流中选工具，生成前显示方案和费用。</p>
      <input type="search" aria-label="搜索工作流" placeholder="搜索工作流" value={query} onChange={e => search(e.target.value)} />
      <div className="md-workflow-list">{rows.map(row => <button type="button" key={row.id} disabled={!row.available || !!catalog.reason} title={row.description} onClick={() => selectWorkflow(row.id)}>{row.name}{row.kind === 'local_comfyui' && <small> · 本机</small>}{catalog.rows.some(other => other.id !== row.id && other.name === row.name) && <small> · {row.id}</small>}</button>)}
      {!rows.length && !catalog?.reason && <p role="status">{catalog ? '没有匹配的工作流' : '正在读取工作流…'}</p>}</div>
    </> : <form onSubmit={submit}>
      <button type="button" className="md-btn is-small" disabled={pending || uploading} onClick={() => selectWorkflow('')}>返回工作流列表</button>
      {spec ? <><strong>{spec.name}</strong>{Object.entries(spec.fields).map(([name, rule]) => <Field key={name} id={id} local={spec.kind === 'local_comfyui'} lock={lock} busy={pending || uploading} name={name} rule={rule} value={values[name]} change={v => { edit(old => ({ ...old, [name]: v })); requestId.current = null }} />)}
      <Price spec={spec} values={values} />
      <button type="submit" className="md-btn is-primary" disabled={pending || uploading}>{pending ? '正在提交…' : '运行工作流'}</button></> : !error && <Loading label="正在读取参数…" />}
    </form>}
    {runs.length > 0 && <section><h3>项目任务</h3>{runs.map(run => <div key={run.requestId} className="md-workflow-result"><strong>{run.name}</strong><span>{states[run.status] || run.status}</span>
      {run.error && <small>{run.error}</small>}
      {run.nodeId && run.outputs?.[0] && <button className="md-btn is-small" type="button" onClick={() => onResult(run.outputs[0].src, run.canvasId)}>定位工作流节点</button>}
      {run.outputs?.map((row, index) => <div key={row.id} className="md-workflow-actions">
        {!run.nodeId && <button className="md-btn is-small" type="button" onClick={() => onResult(row.src, run.canvasId)}>定位{mediaName[row.kind]}</button>}
        <a className="md-btn is-small" href={row.src} download aria-label={'下载' + mediaName[row.kind] + (run.outputs.length > 1 ? ' ' + (index+1) : '')}>下载{mediaName[row.kind]}{run.outputs.length > 1 ? ' ' + (index+1) : ''}</a>
      </div>)}</div>)}</section>}
  </div>
}
