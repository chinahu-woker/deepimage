// Official AutoDL public workflow catalog. Node internals and upstream file defaults are excluded.
const RULES = [
  {"type":"number","required":false,"default":0,"min":0,"max":1.4},
  {"type":"enum","required":true,"default":"与音色参考音频相同","options":["与音色参考音频相同","使用情感参考音频","使用情感向量控制"]},
  {"type":"boolean","required":false,"default":false},
  {"type":"audio","required":false},
  {"type":"audio","required":true},
  {"type":"string","required":true,"min_length":1,"max_length":2048},
  {"type":"integer","required":false,"default":5,"min":1,"max":15},
  {"type":"enum","required":false,"default":"高质模式","options":["高速模式","高质模式"]},
  {"type":"string","required":true,"min_length":1,"max_length":20000},
  {"type":"image","required":true},
  {"type":"image","required":false},
  {"type":"enum","required":false,"default":"768p竖(768*1376)","options":["480p竖(480*864)","768p竖(768*1376)","1088p竖(1088*1920)","1440p竖(1440*2560)","480p横(864*480)","768p横(1376*768)","1088p横(1920*1088)","1440p横(2560*1440)"]},
  {"type":"integer","required":false,"default":803729153365684,"min":1,"max":999999999999999},
  {"type":"integer","required":false,"default":513879206753813,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖(768*1376)","options":["480p竖(480*864)","480p横(864*480)","768p竖(768*1376)","768p横(1376*768)","1088p竖(1088*1920)","1088p横(1920*1088)","1440p竖(1440*2560)","1440p横(2560*1440)"]},
  {"type":"integer","required":false,"default":1022956482512850,"min":1,"max":100000000000000000},
  {"type":"enum","required":false,"default":"武打模式-真人-武戏+真实质感","options":["文戏模式-真人-文戏","文戏模式-真人-文戏+真实质感","武打模式-真人-武戏","武打模式-真人-武戏+真实质感","漫剧模式-漫剧-文戏","漫剧模式-漫剧-武戏"]},
  {"type":"integer","required":false,"default":309132325113668,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"736p竖","options":["736p竖","736p横","736p(1:1)"]},
  {"type":"integer","required":false,"default":865339729647738,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖","options":["480p竖","768p竖","1080p竖","480p横","768p横","1080p横"]},
  {"type":"integer","required":false,"default":5,"min":1,"max":10},
  {"type":"prompt","required":true,"min_length":1,"max_length":20000},
  {"type":"integer","required":false,"default":731242627237534,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖","options":["480p竖","768p竖","480p横","768p横"]},
  {"type":"enum","required":false,"default":"768p竖","options":["480p竖","768p竖","480p横","768p横","480p(1:1)","768p(1:1)"]},
  {"type":"integer","required":false,"default":479044338007328,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖","options":["480p竖","768p竖","1080p竖","480p横","768p横","1080p横","480p(1:1)","768p(1:1)","1080p(1:1)"]},
  {"type":"integer","required":false,"default":212238359716024,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖(768*1344)","options":["480p竖(480*864)","480p横(864*480)","768p竖(768*1344)","768p横(1344*768)","1088p竖(1088*1920)","1088p横(1920*1088)","1440p竖(1440*2560)","1440p横(2560*1440)"]},
  {"type":"integer","required":false,"default":629515677062289,"min":1,"max":999999999999999},
  {"type":"integer","required":false,"default":757947932117433,"min":1,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖","options":["480p横","480p竖","768p横","768p竖","960p横","960p竖"]},
  {"type":"integer","required":false,"default":10,"min":5,"max":25},
  {"type":"prompt","required":false,"default":" ","min_length":1,"max_length":2048},
  {"type":"video","required":true},
  {"type":"enum","required":false,"default":"768p竖","options":["768p竖","768p横"]},
  {"type":"string","required":false,"default":"person","min_length":1,"max_length":100},
  {"type":"enum","required":false,"default":"768p竖","options":["480p横","480p竖","768p横","768p竖","480p(1:1)","768p(1:1)"]},
  {"type":"integer","required":false,"default":806661161901022,"min":0,"max":999999999999999},
  {"type":"enum","required":false,"default":"768p竖","options":["480p横","480p竖","768p横","768p竖"]},
  {"type":"integer","required":false,"default":836327771708943,"min":0,"max":999999999999999},
  {"type":"integer","required":false,"default":683072603085674,"min":0,"max":999999999999999},
  {"type":"integer","required":false,"default":548628410878779,"min":0,"max":999999999999999},
  {"type":"enum","required":false,"default":"464*832px(竖版)","options":["464*832px(竖版)","832*464px(横版)"]},
  {"type":"integer","required":false,"default":485581468409274,"min":1,"max":999999999999999},
]
const WORKFLOWS = {
  "indextts2-v1": {"name":"indextts2","kind":"audio_sec_cost","rates":{"price":1,"off_peak_price":1,"minimum_price":10},"fields":{"emo_afraid":0,"emo_angry":0,"emo_calm":0,"emo_control_method":1,"emo_disgusted":0,"emo_happy":0,"emo_melancholic":0,"emo_random":2,"emo_ref_audio":3,"emo_sad":0,"emo_surprised":0,"prompt_simple":4,"prompt_text":5}},
  "minimax_h3_801": {"name":"H3九图15s(无字幕版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":50,"off_peak_price":40},{"resolution":"768p","price":60,"off_peak_price":50},{"resolution":"1088p","price":70,"off_peak_price":60},{"resolution":"1440p","price":80,"off_peak_price":70}],"fields":{"duration":6,"mode":7,"prompt":8,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":11,"seed":12}},
  "minimax_h3_802": {"name":"H3九图15s(画质增强版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1088p","price":60,"off_peak_price":50},{"resolution":"1440p","price":70,"off_peak_price":60}],"fields":{"duration":6,"mode":7,"prompt":8,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":11,"seed":13}},
  "minimax_h3_803": {"name":"H3九图三音15s(画质增强版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1088p","price":60,"off_peak_price":50},{"resolution":"1440p","price":70,"off_peak_price":60}],"fields":{"duration":6,"mode":7,"prompt":8,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":11,"seed":12}},
  "minimax_h3_804": {"name":"H3九图15s(多模式版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1088p","price":60,"off_peak_price":50},{"resolution":"1440p","price":70,"off_peak_price":60}],"fields":{"duration":6,"prompt":8,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":14,"seed":15,"style_preset":16}},
  "minimax_h3_805": {"name":"H3九图三音15s(多模式版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1088p","price":60,"off_peak_price":50},{"resolution":"1440p","price":70,"off_peak_price":60}],"fields":{"duration":6,"prompt":8,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":14,"seed":17,"style_preset":16}},
  "minimax_h3_b99_001": {"name":"H3文生视频","kind":"minimax_h3","rates":[{"resolution":"736p","price":60,"off_peak_price":40}],"fields":{"duration":6,"prompt":8,"resolution":18,"seed":19}},
  "minimax_h3_b99_002": {"name":"H3首尾帧生成视频","kind":"minimax_h3","rates":[{"resolution":"736p","price":60,"off_peak_price":40}],"fields":{"duration":6,"first_frame":9,"last_frame":9,"prompt":8,"resolution":18,"seed":19}},
  "minimax_h3_b99_003_12s": {"name":"H3多图生视频12秒","kind":"minimax_h3","rates":[{"resolution":"736p","price":60,"off_peak_price":40}],"fields":{"duration":6,"prompt":8,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":18,"seed":19}},
  "minimax_h3_image_audio_to_video": {"name":"H3图生视频-音频同步(自动对口型)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1080p","price":100,"off_peak_price":60}],"fields":{"audio_duration":6,"ref_audio_0":4,"ref_image_0":9,"resolution":20}},
  "minimax_h3_image_audio_to_video_v2": {"name":"H3多图多音频生视频","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1080p","price":110,"off_peak_price":70}],"fields":{"duration":21,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":20,"seed":23}},
  "minimax_h3_image_audio_to_video_v2_15s": {"name":"H3多图多音频生视频15秒","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":10,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":24,"seed":23}},
  "minimax_h3_lightx2v": {"name":"H3首尾帧生成视频","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"first_frame":9,"last_frame":9,"prompt":22,"resolution":25,"seed":26}},
  "minimax_h3_lightx2v_no_pic": {"name":"H3文生视频","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"resolution":25,"seed":26}},
  "minimax_h3_lightx2v_v5": {"name":"H3多图参考生视频","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"1080p","price":100,"off_peak_price":60}],"fields":{"duration":21,"prompt":22,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":27,"seed":28}},
  "minimax_h3_lightx2v_v5_15s": {"name":"H3多图生视频15秒","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":25,"seed":28}},
  "minimax_h3_z0901": {"name":"H3文生视频（高质量创意直出）","kind":"minimax_h3","rates":[{"resolution":"480p","price":50,"off_peak_price":40},{"resolution":"768p","price":80,"off_peak_price":60},{"resolution":"1088p","price":80,"off_peak_price":60},{"resolution":"1440p","price":90,"off_peak_price":70}],"fields":{"duration":6,"prompt":8,"resolution":29,"seed":19}},
  "minimax_h3_z0902": {"name":"H3六图生视频（多图一致性创作）","kind":"minimax_h3","rates":[{"resolution":"480p","price":50,"off_peak_price":40},{"resolution":"768p","price":80,"off_peak_price":60},{"resolution":"1088p","price":80,"off_peak_price":60},{"resolution":"1440p","price":90,"off_peak_price":70}],"fields":{"duration":6,"prompt":8,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"resolution":14,"seed":30}},
  "minimax_h3_z0903": {"name":"H3六图三音频生视频（高质量音画融合）","kind":"minimax_h3","rates":[{"resolution":"480p","price":50,"off_peak_price":40},{"resolution":"768p","price":80,"off_peak_price":60},{"resolution":"1088p","price":80,"off_peak_price":60},{"resolution":"1440p","price":90,"off_peak_price":70}],"fields":{"duration":6,"prompt":8,"ref_audio_0":4,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"resolution":14,"seed":31}},
  "minimax_h3_zm_nono": {"name":"H3多图多音频生视频(影视画质)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"960p","price":100,"off_peak_price":90}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":32}},
  "minimax_h3_zm_titi": {"name":"H3全自动角色动迁替换","kind":"minimax_h3","rates":[{"resolution":"768p","price":100,"off_peak_price":90}],"fields":{"duration":33,"prompt":34,"ref_image":9,"ref_video":35,"resolution":36}},
  "minimax_h3_zm_titim": {"name":"H3全自动多角色动迁替换","kind":"minimax_h3","rates":[{"resolution":"768p","price":110,"off_peak_price":100}],"fields":{"duration":33,"prompt":34,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"ref_video":35,"resolution":36,"video_subject_to_replace":37}},
  "minimax_h3_zm_u08": {"name":"H3多图多音频生视频(高速版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":38,"seed":39}},
  "minimax_h3_zm_u22": {"name":"H3多图多音频生视频(短剧带货版)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":40,"seed":41}},
  "minimax_h3_zm_u24": {"name":"H3多图多音频生视频(升级画质)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":38,"seed":42}},
  "minimax_h3_zm_u30": {"name":"H3多图多音频生视频(超清画质)","kind":"minimax_h3","rates":[{"resolution":"480p","price":40,"off_peak_price":30},{"resolution":"768p","price":50,"off_peak_price":40},{"resolution":"960p","price":90,"off_peak_price":80}],"fields":{"duration":6,"prompt":22,"ref_audio_0":3,"ref_audio_1":3,"ref_audio_2":3,"ref_image_0":9,"ref_image_1":10,"ref_image_2":10,"ref_image_3":10,"ref_image_4":10,"ref_image_5":10,"ref_image_6":10,"ref_image_7":10,"ref_image_8":10,"resolution":32,"seed":43}},
  "wan2.2animate-v4-motion_retargeting": {"name":"动作迁移","kind":"video_sec_cost","rates":{"price":40,"off_peak_price":30},"fields":{"ref_image":9,"ref_video":35,"resolution":44,"seed":45}},
}

const MODEL = 'autodl-comfyui'
const BASE = 'https://autodl.art/api/v1/comfyui'
const STORAGE = [
  'codewithgpu.ks3-cn-beijing.ksyuncs.com',
  'codewithgpu-test-1310972338.cos.ap-beijing.myqcloud.com',
  'codewithgpu-image-1310972338.cos.ap-beijing.myqcloud.com',
]
export const meta = {
  apiVersion: 1, key: MODEL, version: '1.1.0', name: 'AutoDL ComfyUI',
  author: { name: 'deepOperation' }, icon: 'ComfyUI.Color',
  description: { zh: '调用 AutoDL 在线工作流，支持 H3 视频、IndexTTS2 语音与 Wan 动作迁移，按工作流原价计费。', en: 'Hosted AutoDL ComfyUI workflows for H3 video, speech synthesis and motion transfer.' },
  baseUrl: BASE, allowedHosts: STORAGE, models: [MODEL], fetchMode: 'per_task',
  routes: [
    { method: 'POST', path: '/autodl-comfyui/workflows/:workflow_id', type: 'submit', decode: 'submit', render: 'created' },
    { method: 'POST', path: '/autodl-comfyui/v2/workflows/:workflow_id', type: 'submit', decode: 'catalogSubmit', render: 'created' },
    { method: 'GET', path: '/autodl-comfyui/tasks/:task_id', type: 'query', render: 'result' },
  ],
  usageSchema: {
    milli_cny: { type: 'number', unit: 'credit', description: { zh: 'AutoDL 工作流费用（每单位为人民币 0.001 元）', en: 'Workflow cost in thousandths of a Chinese yuan' } },
  },
  usageExamples: [
    { label: 'H3 480p · 5 秒 · 高峰', facts: { milli_cny: 200 } },
    { label: 'IndexTTS2 · 最低消费', facts: { milli_cny: 10 } },
  ],
}

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
function workflow(id) {
  if (typeof id !== 'string' || !has(WORKFLOWS, id)) throw new Error('未知工作流，请检查 AutoDL 工作流 ID')
  return WORKFLOWS[id]
}
function httpsURL(url) {
  return typeof url === 'string' && /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?][^\s\\#]*)?$/i.test(url)
}
function inputsOf(spec, raw) {
  if (!raw || Array.isArray(raw) || typeof raw !== 'object') throw new Error('请求体必须是 JSON 对象')
  for (const key of Object.keys(raw)) if (!has(spec.fields, key)) throw new Error('未知工作流参数 ' + key)
  const inputs = {}
  for (const key of Object.keys(spec.fields)) {
    const rule = typeof spec.fields[key] === 'object' ? spec.fields[key] : RULES[spec.fields[key]]
    const value = has(raw, key) ? raw[key] : undefined
    if (value === undefined) {
      if (rule.required && !has(rule, 'default')) throw new Error('缺少参数 ' + key)
      continue
    }
    let valid = false
    switch (rule.type) {
      case 'video': case 'image': case 'audio': valid = httpsURL(value); break
      case 'integer': case 'number':
        valid = Number.isFinite(value) && (rule.type !== 'integer' || Number.isSafeInteger(value)) &&
          (rule.min === undefined || value >= rule.min) && (rule.max === undefined || value <= rule.max)
        break
      case 'prompt': case 'string': {
        const len = typeof value === 'string' ? Array.from(value).length : -1
        valid = len >= (rule.min_length || 0) && (!rule.max_length || len <= rule.max_length) &&
          (!rule.required || !!value.trim())
        break
      }
      case 'enum': valid = rule.options.includes(value); break
      case 'boolean': valid = typeof value === 'boolean'; break
    }
    if (!valid) throw new Error('无效工作流参数 ' + key)
    inputs[key] = value
  }
  return inputs
}
function envelope(body) {
  if (!body || body.code !== 'Success' || !body.data) throw new Error(String(body && (body.msg || body.code) || '无效的 AutoDL 响应').slice(0, 300))
  return body.data
}
function rateFor(spec, inputs, rates) {
  if (spec.kind !== 'minimax_h3') return rates
  const resolution = inputs.resolution || RULES[spec.fields.resolution].default
  const match = /^(\d+p)/i.exec(resolution)
  const row = Array.isArray(rates) && rates.find(r => match && r.resolution === match[1].toLowerCase())
  if (!row) throw new Error('工作流缺少对应分辨率的报价')
  return row
}
function tariff(request) {
  if (request.catalogQuote) return request.catalogQuote
  const spec = workflow(request.workflow_id)
  const inputs = inputsOf(spec, request.inputs)
  const rates = rateFor(spec, inputs, spec.rates)
  let seconds = null
  if (spec.kind === 'minimax_h3') {
    const key = has(spec.fields, 'audio_duration') ? 'audio_duration' : 'duration'
    seconds = inputs[key] === undefined ? RULES[spec.fields[key]].default : inputs[key]
  }
  return { kind: spec.kind, peak: rates.price, offPeak: rates.off_peak_price || rates.price, minimum: rates.minimum_price || 0, seconds }
}
function utcSeconds(createdAt) {
  if (typeof createdAt === 'string') {
    const local = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(createdAt)
    const zoned = /(?:Z|[+-]\d{2}:\d{2})$/.test(createdAt)
    const ms = local || zoned ? Date.parse(local ? createdAt.replace(' ', 'T') + '+08:00' : createdAt) : NaN
    if (Number.isFinite(ms)) return ms / 1000
  }
  return utils.unixNow()
}
function priceAt(t, instant) {
  const hour = Math.floor((instant + 8 * 3600) / 3600) % 24
  return hour < 8 ? t.offPeak : t.peak
}
function channelHeaders(ctx) {
  if (!ctx.apiKey) throw new Error('请在渠道密钥栏填写 AutoDL 的 ComfyUI 分组令牌')
  return { Authorization: ctx.apiKey, Accept: 'application/json' }
}
// Native decoding precedes provider selection. Recheck every quoted fact against
// the live official schema and price before returning the paid upstream request.
function quotedInputs(id, raw, quote) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(id) || !quote ||
      !['minimax_h3','audio_sec_cost','video_sec_cost'].includes(quote.kind) ||
      !raw || typeof raw !== 'object' || Array.isArray(raw) || Object.keys(raw).length > 150)
    throw new Error('无效的工作流请求')
  for (const key of Object.keys(raw)) {
    if (!/^[a-zA-Z0-9_]+$/.test(key) || ['constructor','prototype','__proto__'].includes(key) ||
        !['string','number','boolean'].includes(typeof raw[key])) throw new Error('工作流参数无效')
  }
  for (const n of [quote.peak, quote.offPeak, quote.minimum]) if (!Number.isSafeInteger(n) || n < 0 || n > 1000000) throw new Error('工作流报价无效')
  if (quote.kind === 'minimax_h3' ? (!Number.isSafeInteger(quote.seconds) || quote.seconds < 1 || quote.seconds > 86400) : quote.seconds !== null) throw new Error('工作流时长无效')
  return { kind: quote.kind, peak: quote.peak, offPeak: quote.offPeak, minimum: quote.minimum, seconds: quote.seconds }
}
function liveInputs(current, request) {
  const fields = {}
  for (const name of Object.keys(current.input_rules || {})) {
    if (!/^[a-zA-Z0-9_]+$/.test(name) || ['constructor','prototype','__proto__'].includes(name)) throw new Error('工作流字段无效')
    const raw = current.input_rules[name]
    fields[name] = { ...raw }
    if (raw.type === 'enum') fields[name].options = raw.options.map(option => typeof option === 'object' ? option.label : option)
    if (['image','audio','video'].includes(raw.type)) delete fields[name].default
  }
  const inputs = inputsOf({ fields }, request.inputs)
  const kind = current.price_type
  if (current.uuid !== request.workflow_id || kind !== request.catalogQuote.kind) throw new Error('工作流已变更，请重新同步')
  let rates = current.billing_config[kind], seconds = null
  if (kind === 'minimax_h3') {
    for (const name of ['duration','audio_duration','resolution']) if (has(fields,name) && !has(inputs,name)) inputs[name] = fields[name].default
    const resolution = /^(\d+p)/i.exec(inputs.resolution)
    rates = Array.isArray(rates) && rates.find(row => resolution && row.resolution === resolution[1].toLowerCase())
    seconds = has(fields,'audio_duration') ? inputs.audio_duration : inputs.duration
  }
  const quote = request.catalogQuote
  if (!rates || rates.price !== quote.peak || (rates.off_peak_price ?? rates.price) !== quote.offPeak ||
      (rates.minimum_price ?? 0) !== quote.minimum || seconds !== quote.seconds) throw new Error('工作流报价已变更，请刷新后再提交')
  return inputs
}
export function buildSubmitRequest(ctx) {
  const req = ctx.requestBody
  if (req.catalogQuote) {
    const current = envelope(utils.fetch({ url: ctx.baseUrl + '/workflows/' + req.workflow_id }).body)
    return { method: 'POST', url: ctx.baseUrl + '/comfyui_workflow/' + req.workflow_id,
      headers: { ...channelHeaders(ctx), 'Content-Type':'application/json' }, body: liveInputs(current, req) }
  }
  const spec = workflow(req.workflow_id)
  const inputs = inputsOf(spec, req.inputs)
  // Compare the selected price before the paid POST. A changed vendor tariff
  // must never create a task at a different price from the gateway reservation.
  const current = envelope(utils.fetch({ url: ctx.baseUrl + '/workflows/' + req.workflow_id }).body)
  if (current.uuid !== req.workflow_id || current.price_type !== spec.kind) throw new Error('AutoDL 工作流报价已变更，请更新目录')
  const live = rateFor(spec, inputs, current.billing_config[spec.kind])
  const saved = rateFor(spec, inputs, spec.rates)
  if (!live || ['price', 'off_peak_price', 'minimum_price'].some(k => live[k] !== saved[k])) throw new Error('AutoDL 工作流价格已变更，请更新目录')
  // Make pricing-related service defaults explicit, even if AutoDL changes its defaults later.
  for (const key of ['duration', 'audio_duration', 'resolution']) {
    if (has(spec.fields, key) && !has(inputs, key)) inputs[key] = RULES[spec.fields[key]].default
  }
  return { method: 'POST', url: ctx.baseUrl + '/comfyui_workflow/' + req.workflow_id,
    headers: { ...channelHeaders(ctx), 'Content-Type': 'application/json' }, body: inputs }
}
export function parseSubmitResponse(ctx, response) {
  const task = envelope(response.body)
  if (typeof task.task_id !== 'string' || !/^[\w-]{1,128}$/.test(task.task_id)) throw new Error('AutoDL 未返回有效任务编号')
  const t = tariff(ctx.requestBody)
  return { taskId: task.task_id, state: { workflow: ctx.requestBody.workflow_id, kind: t.kind,
    rate: priceAt(t, utcSeconds(task.created_at)), minimum: t.minimum, seconds: t.seconds } }
}
export function buildQueryRequest(ctx) {
  return { method: 'GET', url: ctx.baseUrl + '/comfyui_workflow/result/' + encodeURIComponent(ctx.taskId), headers: channelHeaders(ctx) }
}
export function extractUsage(ctx) {
  if (ctx.usagePurpose === 'billing_ratios') return null
  const t = tariff(ctx.requestBody)
  // Variable-length media has no output until completion. Reserve one second
  // or the published minimum, and settle from the actual generated file.
  return { milli_cny: Math.max(t.minimum, (t.seconds || 1) * priceAt(t, utils.unixNow())) }
}

const MIME = { wav: 'audio/wav', mp4: 'video/mp4', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp3: 'audio/mpeg', webm: 'video/webm', flac: 'audio/flac' }
function outputs(task) {
  if (!Array.isArray(task.results)) return []
  return task.results.filter(r => r && (!r.output_type || r.output_type === 'output') && httpsURL(r.url))
}
function fourCC(view, i) {
  return String.fromCharCode(view.getUint8(i), view.getUint8(i+1), view.getUint8(i+2), view.getUint8(i+3))
}
function uint64(view, offset) {
  const number = view.getUint32(offset) * 4294967296 + view.getUint32(offset + 4)
  if (!Number.isSafeInteger(number)) throw new Error('媒体文件长度超出范围')
  return number
}
// Read only bounded, uncredentialed byte ranges. MP4 may place its movie
// header after the media; skip the mdat box without downloading the video.
function durationOf(file) {
  let reads = 0, start = -1, data
  function read(pos, len) {
    if (data && pos >= start && pos + len <= start + data.byteLength) return new DataView(data, pos - start, len)
    if (++reads > 4 || !Number.isSafeInteger(pos) || pos < 0) throw new Error('无法读取媒体时长')
    const response = utils.fetch({ url: file.url, method: 'GET', headers: { Range: 'bytes=' + pos + '-' + (pos + 65535) }, responseType: 'bytes' })
    const range = (response.headers || {})['Content-Range'] || (response.headers || {})['content-range'] || ''
    if (!(response.status === 206 && range.startsWith('bytes ' + pos + '-')) && !(response.status === 200 && pos === 0)) throw new Error('无法读取媒体文件头')
    start = pos; data = response.body
    return new DataView(data, 0, len)
  }
  if (file.file_type === 'wav') {
    const header = read(0, 12)
    if (fourCC(header, 0) !== 'RIFF' || fourCC(header, 8) !== 'WAVE') throw new Error('无效的 WAV 文件')
    let bytesPerSecond = 0, pos = 12
    for (let n = 0; n < 128; n++) {
      const chunk = read(pos, 8), tag = fourCC(chunk, 0), size = chunk.getUint32(4, true)
      if (tag === 'fmt ' && size >= 16) bytesPerSecond = read(pos + 8, 16).getUint32(8, true)
      if (tag === 'data' && bytesPerSecond && size !== 0xffffffff) return size / bytesPerSecond
      pos += 8 + size + size % 2
    }
  }
  if (file.file_type === 'mp4') {
    let pos = 0, end = Infinity, insideMovie = false
    for (let n = 0; n < 128 && pos < end; n++) {
      const box = read(pos, 8), tag = fourCC(box, 4)
      let size = box.getUint32(0), header = 8
      if (size === 1) { size = uint64(read(pos + 8, 8), 0); header = 16 }
      if (!size) size = end - pos
      if (size < header || pos + size > end) break
      if (insideMovie && tag === 'mvhd') {
        const at = pos + header, version = read(at, 1).getUint8(0)
        if (version > 1 || size < header + (version ? 32 : 20)) break
        const fields = read(at + (version ? 20 : 12), version ? 12 : 8)
        return (version ? uint64(fields, 4) : fields.getUint32(4)) / fields.getUint32(0)
      }
      if (!insideMovie && tag === 'moov') { insideMovie = true; end = pos + size; pos += header }
      else pos += size
    }
  }
  throw new Error('无法读取 AutoDL 输出媒体的时长')
}
export function parseTaskResult(ctx, body) {
  const task = envelope(body)
  if (!ctx.taskId || task.task_id !== ctx.taskId) throw new Error('AutoDL 返回的任务编号不匹配')
  const status = String(task.status).toUpperCase()
  if (['QUEUED','PENDING'].includes(status)) return { status: 'QUEUED' }
  if (['RUNNING','PROCESSING'].includes(status)) return { status: 'IN_PROGRESS' }
  if (['FAILED','FAILURE','CANCELED','CANCELLED'].includes(status)) return { status: 'FAILURE', reason: String(task.error_message || task.msg || 'AutoDL 工作流执行失败').slice(0, 300) }
  if (!['SUCCESS','SUCCEEDED','COMPLETED'].includes(status)) return { status: 'UNKNOWN' }
  const files = outputs(task)
  if (!files.length) throw new Error('工作流已完成，尚未取得结果文件')
  const state = ctx.state
  let seconds = state.seconds
  if (seconds == null) {
    const kind = state.kind === 'audio_sec_cost' ? 'audio' : 'video'
    const media = files.filter(f => f.type === kind)
    if (!media.length) throw new Error('缺少计费用的输出文件')
    seconds = media.reduce((sum, file) => sum + durationOf(file), 0)
  }
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('未取得有效的计费时长')
  return { status: 'SUCCESS', state: { ...state, cost: Math.max(state.minimum, seconds * state.rate) } }
}
export function extractUsageOnComplete(_ctx, result) {
  const state = result.plugin_state
  return result.status === 'SUCCESS' && state && Number.isFinite(state.cost) ? { milli_cny: state.cost } : null
}
export function listArtifacts(task) {
  return task.status === 'SUCCESS' && task.data && task.data.data ? outputs(task.data.data).map((f,i) => ({
    key: 'output-' + (i + 1), type: ['video','image','audio'].includes(f.type) ? f.type : 'file',
    mimeType: has(MIME, f.file_type) ? MIME[f.file_type] : 'application/octet-stream',
  })) : []
}
export function buildContentRequest(ctx) {
  const files = outputs(envelope(ctx.data))
  const match = /^output-([1-9]\d*)$/.exec(ctx.artifactKey)
  const file = match && files[Number(match[1]) - 1]
  if (!file || !['HEAD','GET'].includes(ctx.clientRequest.method)) throw new Error('artifact_not_found')
  return { method: ctx.clientRequest.method, url: file.url, credentialless: true }
}
export const native = {
  catalogSubmit(ctx) {
    if (!ctx.body || ctx.body.kind !== 'json' || !ctx.body.value) throw new Error('请使用 application/json')
    const id = ctx.params.workflow_id
    const data = ctx.body.value
    const quote = quotedInputs(id, data.inputs, data.quote)
    return { kind: 'submit', model: MODEL, action: 'workflow', requestBody: { workflow_id: id, inputs: data.inputs, catalogQuote: quote } }
  },
  submit(ctx) {
    const id = ctx.params.workflow_id
    if (!ctx.body || ctx.body.kind !== 'json') throw new Error('请使用 application/json')
    return { kind: 'submit', model: MODEL, action: 'workflow', requestBody: { workflow_id: id, inputs: inputsOf(workflow(id), ctx.body.value) } }
  },
  created(_ctx, task) { return { task_id: task.task_id } },
  result(ctx, task) {
    const response = { task_id: task.task_id, status: task.status }
    if (task.status === 'FAILURE') response.error = task.fail_reason || '工作流执行失败'
    if (task.status === 'SUCCESS') response.results = listArtifacts(task).map(a => ({ type: a.type, key: a.key, url: ctx.artifacts[a.key].url }))
    return response
  },
}
