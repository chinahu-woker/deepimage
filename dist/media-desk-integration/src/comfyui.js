import { RELAY_ORIGIN } from './endpoints.js'

// The market is public. Only the relay receives a user's credential.
const market = 'https://www.autodl.art/api/v1/comfyui'
export const workflowModel = 'autodl-comfyui'
export const relay = RELAY_ORIGIN
const identifier = /^[a-zA-Z0-9][\w.-]{0,127}$/
const priceTypes = new Set(['minimax_h3', 'audio_sec_cost', 'video_sec_cost'])

async function marketData(path, body, signal) {
  const timeout = AbortSignal.timeout(20000)
  const res = await fetch(market + path, { redirect: 'error', signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    ...(body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) })
  if (!res.ok) throw new Error('工作流目录暂不可用（' + res.status + '）。')
  const json = await res.json()
  if (json.code !== 'Success' || !json.data) throw new Error('工作流目录返回了无效数据。')
  return json.data
}
export async function fetchWorkflowCatalog() {
  const rows = new Map()
  for (let page = 1; page <= 100; page++) {
    const data = await marketData('/workflows', { page_index: page, page_size: 100 })
    if (!Array.isArray(data.list) || !Number.isSafeInteger(data.result_total)) throw new Error('工作流目录不完整。')
    for (const row of data.list) {
      if (!identifier.test(row.uuid) || !row.name) throw new Error('工作流缺少名称或编号。')
      rows.set(row.uuid, { id: row.uuid, name: row.name, description: row.description || '', kind: row.price_type,
        available: priceTypes.has(row.price_type), rates: row.billing_config?.[row.price_type] })
    }
    if (rows.size === data.result_total) return [...rows.values()]
    if (!data.list.length || page >= data.max_page) break
  }
  throw new Error('工作流目录未完整返回，请重新同步。')
}
export async function fetchWorkflowDetail(id, signal) {
  if (!identifier.test(id)) throw new Error('工作流编号无效。')
  const row = await marketData('/workflows/' + id, undefined, signal)
  if (row.uuid !== id || !row.input_rules || !priceTypes.has(row.price_type)) throw new Error('当前渠道尚不支持此工作流。')
  const fields = {}
  for (const [key, raw] of Object.entries(row.input_rules)) {
    if (!/^\w+$/.test(key) || ['constructor','prototype','__proto__'].includes(key)) throw new Error('工作流参数名称无效。')
    const rule = { type: raw.type, required: raw.required === true }
    for (const k of ['min','max','min_length','max_length','options','accept_types']) if (raw[k] != null) rule[k] = raw[k]
    if (raw.type === 'enum') rule.options = raw.options.map(option => typeof option === 'object' ? option.label : option)
    if (raw.default != null && !['image','audio','video'].includes(raw.type)) rule.default = raw.default
    fields[key] = rule
  }
  let example = row.output_example
  if (typeof example === 'string') {
    try { example = JSON.parse(example) } catch { example = undefined }
  }
  const results = example?.data?.results
  const outputKinds = Array.isArray(results) ? [...new Set(results.flatMap(result=>
    ['image','video','audio'].includes(result?.type) ? [result.type] : []))] : []
  return { id, name: row.name, fields, kind: row.price_type, rates: row.billing_config[row.price_type],
    ...(outputKinds.length && {outputKinds}) }
}
export function validateInputs(fields, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('请填写工作流参数。')
  for (const key of Object.keys(raw)) if (!Object.hasOwn(fields, key)) throw new Error('未知工作流参数：' + key)
  const inputs = {}
  for (const [key, rule] of Object.entries(fields)) {
    const v = raw[key]
    if (v === undefined || v === '' && !rule.allow_empty) {
      if (rule.required && rule.default === undefined) throw new Error('请填写 ' + key)
      continue
    }
    let ok = false
    switch (rule.type) {
      case 'prompt': case 'string': ok = typeof v === 'string' && (!rule.required || !!v.trim()) && Array.from(v).length >= (rule.min_length ?? 0) && Array.from(v).length <= (rule.max_length ?? 50000); break
      case 'integer': case 'number': ok = Number.isFinite(v) && (rule.type !== 'integer' || Number.isSafeInteger(v)) && v >= (rule.min ?? -Infinity) && v <= (rule.max ?? Infinity); break
      case 'enum': ok = rule.options?.includes(v); break
      case 'boolean': ok = typeof v === 'boolean'; break
      case 'image': case 'video': case 'audio':
        if (v && typeof v === 'object' && Object.keys(v).length === 1 && typeof v.materialId === 'string' && /^[a-f0-9]{32}$/.test(v.materialId)) { ok = true; break }
        ok = typeof v === 'string' && /^https:\/\/[\w.-]+(?::\d+)?(?:[/?][^\s\\#]*)?$/i.test(v); break
    }
    if (!ok) throw new Error('请检查工作流参数 ' + key)
    inputs[key] = v
  }
  return inputs
}

// Keep the existing chat/media token in its own group. Provision one restricted
// workflow token only when the account is allowed to use the default group.
export async function syncWorkflowAccount(service, token, userId, currentKey) {
  const get = async (path, body = null, bearer = token) => {
    const r = await service.fetchNewApi({ path, body, token: bearer })
    if (r.success === false) throw new Error(r.message || '工作流账户同步失败。')
    return r.data
  }
  const self = await get('/api/user/self')
  if (self?.id !== userId) throw new Error('工作流账户已更换。')
  if (currentKey) {
    const models = await get('/v1/models', null, currentKey)
    if (Array.isArray(models) && models.some(m => m.id === workflowModel)) return { rows: await fetchWorkflowCatalog(), bearer: currentKey }
  }
  const groups = await get('/api/user/self/groups')
  if (!groups || !Object.hasOwn(groups, 'default')) return { rows: [], reason: '当前账户不能使用工作流渠道所在的 default 分组。' }
  const name = 'deepOperation-ComfyUI'
  const search = async () => {
    const res = await get('/api/token/search?keyword=deepOperation-ComfyUI&page_size=100')
    if (!Array.isArray(res?.items) || res.total > res.items.length) throw new Error('无法完整检查工作流令牌。')
    return res.items.filter(t => t.name === name)
  }
  let matches = await search()
  if (!matches.length) {
    await get('/api/token/', { name, expired_time: -1, unlimited_quota: true, group: 'default', model_limits_enabled: true, model_limits: workflowModel, allow_user_quota_query: false })
    matches = await search()
  }
  const record = matches[0]
  if (matches.length !== 1 || record.status !== 1 || record.group !== 'default' || !record.model_limits_enabled || record.model_limits !== workflowModel) throw new Error('请在中转站检查 deepOperation-ComfyUI 令牌状态、分组及模型限制。')
  const { key } = await get('/api/token/' + record.id + '/key', {})
  if (typeof key !== 'string' || !key || key.includes('*')) throw new Error('未能读取工作流令牌。')
  const bearer = key.startsWith('sk-') ? key : 'sk-' + key
  const models = await get('/v1/models', null, bearer)
  if (!Array.isArray(models) || !models.some(m => m.id === workflowModel)) return { rows: [], reason: '当前令牌未获工作流渠道授权。' }
  return { rows: await fetchWorkflowCatalog(), bearer }
}

export function workflowQuote(spec, inputs) {
  if (spec.kind === 'local_comfyui') return {kind:spec.kind,peak:0,offPeak:0,minimum:0,seconds:null}
  let rates = spec.rates, seconds = null
  if (spec.kind === 'minimax_h3') {
    const resolution = /^(\d+p)/i.exec(inputs.resolution || spec.fields.resolution?.default)
    rates = rates?.find(row => resolution && row.resolution === resolution[1].toLowerCase())
    const name = Object.hasOwn(spec.fields, 'audio_duration') ? 'audio_duration' : 'duration'
    seconds = inputs[name] ?? spec.fields[name]?.default
    if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new Error('此工作流缺少有效的计费时长。')
  }
  if (!rates || !Number.isSafeInteger(rates.price)) throw new Error('此工作流没有公布所选规格的单价。')
  return { kind: spec.kind, peak: rates.price, offPeak: rates.off_peak_price ?? rates.price, minimum: rates.minimum_price ?? 0, seconds }
}
