window.__ModuleLoader__.load({
  id: 'dsh-media-generation',
  factory(require) {
    /* @do-handwriting-factory */
    const React = require('react')
    const { createPortal } = require('react-dom')
    const { Menu, MenuItemButton, Tooltip } = require('@deepseek-ai/dsh-client-ui-primitives')
    const h = React.createElement
    const fields = [
      ['id', '服务商 ID', true], ['endpoint', '创建任务 API 地址', true],
      ['model', '模型 ID', true], ['apiKeyEnv', '凭据引用名称', true],
      ['authHeader', '认证请求头'], ['authPrefix', '认证前缀'],
    ]
    const imageFields = [['imageUrlPath', '图片 URL 字段路径'], ['imageBase64Path', '图片 Base64 字段路径'], ['imageMimeType', '图片 MIME 类型']]
    const videoFields = [['statusEndpointTemplate', '查询任务地址（包含 {taskId}）', true], ['taskIdPath', '任务 ID 字段路径'], ['statusPath', '任务状态字段路径'], ['videoUrlPath', '视频 URL 字段路径'], ['errorPath', '错误信息字段路径']]
    const defaults = (kind) => kind === 'audio'
      ? { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', voice: 'alloy', format: 'mp3' }
      : kind === 'image'
      ? { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', imageUrlPath: 'data.0.url', imageBase64Path: 'data.0.b64_json', imageMimeType: 'image/png' }
      : { id: '', endpoint: '', model: '', apiKeyEnv: '', authHeader: 'Authorization', authPrefix: 'Bearer ', statusEndpointTemplate: '', taskIdPath: 'id', statusPath: 'status', videoUrlPath: 'content.video_url', errorPath: 'error.message' }

    const newApiBase = 'https://token.aikna.cn'
    let mobileRemote
    const mobileRemoteListeners = new Set()
    const subscribeMobileRemote = listener => { mobileRemoteListeners.add(listener); return () => mobileRemoteListeners.delete(listener) }
    const mobileCodec = { mode: 'strict', typeSymbol: 'deepoperation#mobile-request', create: () => ({ parse: value => value }) }
    const mobileDescriptor = { id: 'deepoperation/mobile', service: 'deepOperationMobile', namespace: 'deepOperationMobile', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: mobileCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#mobile-response', create: () => ({ parse: value => value }) } }
    let newApiRemote
    const newApiRemoteListeners = new Set()
    function subscribeNewApiRemote(listener) {
      newApiRemoteListeners.add(listener)
      return () => newApiRemoteListeners.delete(listener)
    }
    let newApiSession
    let newApiNotice = ''
    const newApiCodec = { mode: 'strict', typeSymbol: 'deepimage#newapi-request', create: () => ({ parse: value => value }) }
    const newApiDescriptor = { id: 'deepimage/newapi-request', service: 'deepImageNewApi', namespace: 'deepImageNewApi', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: newApiCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#newapi-response', create: () => ({ parse: value => value }) } }
    async function newApiRequest(path, { token, body } = {}) {
      if (!newApiRemote?.deepImageNewApi) throw new Error('模型服务尚未就绪，请稍后重试。')
      const response = await newApiRemote.deepImageNewApi.request({ path, token: token || '', body: body ?? null })
      if (!response.ok) throw new Error((response.error?.message || '模型服务请求失败。').replace(/\bnew[ _-]?api\b/gi, '模型服务'))
      const data = response.value
      if (data?.success === false) throw new Error(String(data.message || '模型服务请求失败。').replace(/\bnew[ _-]?api\b/gi, '模型服务'))
      return data
    }

    const withNewApiLock = action => navigator.locks ? navigator.locks.request('deepimage-newapi-account', action) : action()

    const chatRoutes = [
      { id: 'gemini', endpoint: 'gemini', api: 'google-generative-ai', displayName: 'AIKNA · Google Gemini', path: '/v1beta' },
      { id: 'anthropic', endpoint: 'anthropic', api: 'anthropic-messages', displayName: 'AIKNA · Anthropic Messages', path: '' },
      { id: 'responses', endpoint: 'openai-response', api: 'openai-responses', displayName: 'AIKNA · Responses', path: '/v1' },
      { id: 'chat', endpoint: 'openai', api: 'openai-completions', displayName: 'AIKNA', path: '/v1' },
    ]
    const chatRouteId = (userId, kind) => `deepimage-newapi-${userId}-${kind}`
    // Compare the stored user layer with our intended write, not a later
    // schema-resolved snapshot that may already include another page's edit.
    const settingsUserLayer = snapshot => Object.hasOwn(snapshot, 'user') ? snapshot.user || {} : snapshot.value || {}
    /* @chat-compaction-policy */
    /* @responses-protocol */
    const currentChatSyncVersion = 5
    let hostDefaultForm
    let hostSupportsGoogle = () => false
    let videoInputTypes
    let videoReferencePolicy
    const currentCatalogVersion = 8
    const nonChatTypes = new Set([
      'embedding', 'embeddings', 'text-embedding', 'openai-embeddings', 'feature-extraction', 'sentence-similarity',
      'rerank', 'reranker', 'reranking', 'jina-rerank',
      'image-generation', 'image-edit', 'image-editing', 'text-to-image', 'image-to-image',
      'openai-video', 'video-generation', 'text-to-video', 'image-to-video',
      'audio-speech', 'audio-transcription', 'text-to-speech', 'speech-to-text', 'transcription', 'automatic-speech-recognition', 'realtime', 'ocr',
      'moderation', 'text-classification', 'token-classification', 'image-classification', 'audio-classification',
    ])
    const nonChatIdPart = /(?:^|[/:._-])(?:embeddings?|embed|rerank(?:er|ing)?|bge|e5|ocr|transcrib(?:e|er)|whisper|asr|tts|realtime|seedance|seedream|dall-e|flux|midjourney|t2i|i2i|t2v|i2v|s2v|kf2v)(?=$|[/:._-])/i
    const nonChatModelFamily = /^(?:(?:gpt|qwen|wanx?\d+(?:\.\d+)*)-image|gemini-[\d.]+-(?:flash|pro)-image|imagen|stable-diffusion|minimax-h3|paddleocr)(?=$|[._-])/i
    function nativeChatRoute(item) {
      // The relay exposes its text/vision catalog through one Responses route.
      // Endpoint metadata still distinguishes text models from specialized media.
      return item.supported_endpoint_types.some(endpoint => chatRoutes.some(route => route.endpoint === endpoint))
        ? chatRoutes.find(route => route.id === 'responses') : undefined
    }
    function catalogCategory(item) {
      const facts = [item, item._deepImageModel].filter(Boolean).flatMap(source => [
        ...(source.supported_endpoint_types || []), source.model_type, source.task, source.pipeline_tag,
      ]).filter(v => typeof v === 'string').map(v => v.trim().toLowerCase().replaceAll('_', '-'))
      function matches(pattern) { return facts.some(v => pattern.test(v)) || pattern.test(item.model_name.toLowerCase()) }
      if (matches(/(?:^|[./:_-])(?:rerank(?:er|ing)?)(?:$|[./:_-])/)) return 'rerank'
      if (/(?:^|\/)bge-(?:m3|(?:small|base|large)-(?:en|zh))(?:$|-)/i.test(item.model_name)) return 'embedding'
      if (matches(/(?:^|[./:_-])(?:embeddings?|embed|feature-extraction|sentence-similarity)(?:$|[./:_-])/)) return 'embedding'
      if (matches(/(?:^|[./:_-])(?:transcriptions?|transcribe|asr|whisper|speech-to-text|automatic-speech-recognition)(?:$|[./:_-])/)) return 'asr'
      if (matches(/(?:^|[./:_-])(?:audio-speech|text-to-speech|tts)(?:$|[./:_-])/)) return 'audio'
      if (matches(/(?:^|[./:_-])(?:paddleocr|ocr)(?:$|[./:_-])/)) return 'ocr'
      if (facts.some(v => ['video','openai-video','video-generation','text-to-video','image-to-video'].includes(v))) return 'video'
      if (facts.some(v => ['image','image-generation','image-edit','image-editing','text-to-image','image-to-image'].includes(v))) return 'image'
      if (facts.some(v => ['audio', 'text-to-audio', 'audio-generation', 'music-generation'].includes(v))) return 'other'
      return isChatModel(item, facts) ? 'chat' : 'other'
    }
    function catalogInputs(item, category) {
      const supported = ['text', 'image', 'audio', 'video', 'file']
      const declared = [item, item._deepImageModel].filter(Boolean).flatMap(s => [
        s.input_modalities, s.inputModalities, s.architecture?.input_modalities, s.input,
      ]).find(list => Array.isArray(list) && list.length && list.every(v => supported.includes(v)))
      if (declared) return [...new Set(declared)]
      const tags = typeof item.tags === 'string' ? item.tags.split(',').map(s => s.trim()).filter(s => s.startsWith('deepimage.input=')) : []
      if (tags.length === 1) {
        const inputs = tags[0].slice('deepimage.input='.length).split('+')
        if (inputs.every(v => supported.includes(v))) return [...new Set(inputs)]
      }
      const tasks = [item, item._deepImageModel].filter(Boolean).flatMap(source => [source.pipeline_tag, source.task, source.model_type])
      const taskInputs = {
        'image-text-to-text': ['text', 'image'], 'image-to-text': ['image'], 'image-to-video': ['text', 'image'],
        'video-text-to-text': ['text', 'video'], 'audio-text-to-text': ['text', 'audio'],
        'text-generation': ['text'], 'text-to-image': ['text'], 'text-to-video': ['text'],
      }
      for (const task of tasks) if (typeof task === 'string' && Object.hasOwn(taskInputs, task)) return taskInputs[task]
      if (category === 'video') return videoInputTypes?.(item.model_name) || []
      if (category === 'embedding' || category === 'rerank') {
        const family = item.model_name.split('/').at(-1)
        if (/^qwen3-vl-(embedding|reranker)(-|$)/i.test(family)) return ['text', 'image', 'video']
        if (/^bge-(?:m3|(?:small|base|large)-(?:en|zh))(?:$|-)/i.test(family)) return ['text']
        if (/^qwen3-(embedding|reranker)(-|$)/i.test(family) || /(?:^|-)text-(?:embedding|rerank)(-|$)/i.test(family)) return ['text']
      }
      if (category === 'asr') return ['audio']
      if (category === 'ocr') return ['image']
      if (category === 'audio') return ['text']
      return []
    }

    function isChatModel(item, facts) {
      if (!nativeChatRoute(item) || facts.some(type => nonChatTypes.has(type))) return false
      // A channel's generic OpenAI label can also appear on specialized models.
      if (nonChatIdPart.test(item.model_name) || nonChatModelFamily.test(item.model_name.split('/').at(-1))) return false
      const sources = [item, item._deepImageModel].filter(Boolean)
      for (const source of sources) {
        const output = [source.output_modalities, source.outputModalities, source.architecture?.output_modalities].find(list => Array.isArray(list) && list.length > 0 && list.every(part => typeof part === 'string'))
        if (output) return output.some(part => part.trim().toLowerCase() === 'text')
      }
      return true
    }
    function managedChatRoute(profile, userId) {
      return profile && (profile.baseURL === `${newApiBase}/v1` || (profile.api === 'anthropic-messages' && profile.baseURL === newApiBase) || (profile.api === 'google-generative-ai' && profile.baseURL === newApiBase + '/v1beta')) && profile.apiKeyEnv === `DEEPIMAGE_NEWAPI_${userId}`
    }
    function chatModelMetadata(item) {
      const sources = [item, item._deepImageModel].filter(source => source && typeof source === 'object')
      const capacity = values => values.find(value => Number.isSafeInteger(value) && value > 0)
      const tags = [...new Set(sources.flatMap(source => Array.isArray(source.tags) ? source.tags
        : typeof source.tags === 'string' ? source.tags.split(',') : []).filter(tag => typeof tag === 'string').map(tag => tag.trim()))]
      const tagValue = name => {
        const values = tags.filter(tag => tag.startsWith(`${name}=`)).map(tag => tag.slice(name.length + 1))
        return values.length === 1 ? values[0] : undefined
      }
      const tagCapacity = name => {
        const value = tagValue(name)
        return typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : undefined
      }
      // The relay also publishes standalone capacity badges such as "1M". Only
      // use an unambiguous badge when no explicit context setting is present.
      const contextTag = 'deepimage.context_window'
      const badges = tags.map(tag => /^([1-9]\d*(?:\.\d+)?)([KM])$/i.exec(tag)).filter(Boolean)
      const badgeWindows = [...new Set(badges.map(([, size, unit]) => Number(size) * (unit.toUpperCase() === 'M' ? 1_000_000 : 1_000)))]
      const tagWindow = tags.some(tag => tag.startsWith(contextTag + '=')) ? tagCapacity(contextTag)
        : badgeWindows.length === 1 ? badgeWindows[0] : undefined
      const contextWindow = capacity([...sources.flatMap(source => [source.context_window, source.contextWindow, source.context_length, source.max_input_tokens, source.max_prompt_tokens, source.limit?.context]), tagWindow])
      const maxTokens = capacity([...sources.flatMap(source => [source.max_output_tokens, source.maxOutputTokens, source.max_tokens, source.maxTokens, source.max_completion_tokens, source.limit?.output, source.top_provider?.max_completion_tokens]), tagCapacity('deepimage.max_output_tokens')])
      let input
      for (const source of sources) {
        const lists = [source.input_modalities, source.inputModalities, source.architecture?.input_modalities, source.input]
        const declared = lists.find(value => Array.isArray(value) && value.length > 0 && value.every(part => ['text', 'image', 'audio', 'video', 'file'].includes(part)) && value.some(part => part === 'text' || part === 'image'))
        if (declared) {
          input = ['text', 'image'].filter(part => declared.includes(part))
          break
        }
      }
      if (input === undefined) {
        const declared = tagValue('deepimage.input')
        if (declared === 'text') input = ['text']
        else if (declared === 'text+image') input = ['text', 'image']
      }
      return { ...(contextWindow === undefined ? {} : { contextWindow }), ...(maxTokens === undefined ? {} : { maxTokens }), ...(input === undefined ? {} : { input }) }
    }
    function catalogChatProviders(userId, eligible) {
      const providers = {}
      for (const item of eligible) {
        if (catalogCategory(item) !== 'chat') continue
        const route = nativeChatRoute(item)
        const id = chatRouteId(userId, route.id)
        const profile = providers[id] ||= {
          displayName: route.displayName, defaultContextWindow: 32768, defaultMaxTokens: 4096,
          timeoutMs: 300000, streamIdleTimeoutMs: 300000, apiKeyEnv: `DEEPIMAGE_NEWAPI_${userId}`,
          baseURL: newApiBase + route.path, api: route.api, models: [],
        }
        profile.models.push({ id: item.model_name, ...chatModelMetadata(item) })
      }
      return providers
    }

    async function removeAccountChatRoutes(modelForm, userId) {
      const snapshot = modelForm.getSnapshot()
      if (snapshot.status !== 'ready' || !snapshot.writable) throw new Error('对话模型配置暂不可写，请稍后重试。')
      const ops = chatRoutes.map(route => chatRouteId(userId, route.id))
        .filter(id => managedChatRoute(snapshot.value?.providers?.[id], userId))
        .map(id => ({ op: 'unset', path: ['providers', id] }))
      if (ops.length && !await modelForm.mutate(ops, snapshot.revision)) throw new Error('对话模型配置未保存，可能已被其他页面修改，请重试。')
    }

    async function loadNewApiCatalog(bundle) {
      const token = bundle?.access_token
      const userId = bundle?.user?.id
      if (typeof token !== 'string' || !Number.isSafeInteger(userId) || userId <= 0) throw new Error('登录响应不完整，请检查中转站版本。')
      const pricing = await newApiRequest('/api/pricing', { token })
      if (!Array.isArray(pricing.data)) throw new Error('无法读取模型能力列表。')
      const name = 'deepImage'
      const search = await newApiRequest('/api/token/search?keyword=deepImage&page_size=100', { token })
      if (!Array.isArray(search.data?.items) || (Number.isFinite(search.data.total) && search.data.total > search.data.items.length)) throw new Error('无法完整读取 deepImage 密钥列表，请先整理 中转站中的同名密钥。')
      const matches = (search.data?.items || []).filter(item => item.name === name)
      if (matches.length > 1) throw new Error('存在多个 deepImage API 密钥，请在 中转站中保留一个后重试。')
      if (!matches.length) {
        await newApiRequest('/api/token/', { token, body: { name, expired_time: -1, unlimited_quota: true, model_limits_enabled: false, group: '', allow_user_quota_query: false } })
        const created = await newApiRequest('/api/token/search?keyword=deepImage&page_size=100', { token })
        if (!Array.isArray(created.data?.items) || (Number.isFinite(created.data.total) && created.data.total > created.data.items.length)) throw new Error('无法完整读取新建的密钥，请检查中转站后重试。')
        matches.push(...(created.data?.items || []).filter(item => item.name === name))
      }
      if (matches.length !== 1 || !Number.isSafeInteger(matches[0].id) || matches[0].status !== 1) throw new Error('deepImage API 密钥不可用，请在 中转站中检查后重试。')
      const keyResult = await newApiRequest(`/api/token/${matches[0].id}/key`, { token, body: {} })
      const rawKey = keyResult.data?.key
      if (typeof rawKey !== 'string' || !rawKey || rawKey.includes('*')) throw new Error('无法读取 deepImage API 密钥。')
      const key = rawKey.startsWith('sk-') ? rawKey : `sk-${rawKey}`
      const models = await newApiRequest('/v1/models', { token: key })
      if (!Array.isArray(models?.data) || models.has_more || models.next || (Number.isFinite(models.total) && models.total > models.data.length)) throw new Error('无法完整读取 API 密钥可用的模型。')
      const allowed = new Map()
      const byId = new Map()
      function merge(map, id, item) {
        if (typeof id !== 'string' || !id.trim() || !item) throw new Error('模型目录缺少型号，请重新同步。')
        const prior = map.get(id)
        const types = [...new Set([...(prior?.supported_endpoint_types || []), ...(Array.isArray(item.supported_endpoint_types) ? item.supported_endpoint_types : [])])]
        map.set(id, { ...prior, ...item, supported_endpoint_types: types })
      }
      for (const model of models.data) merge(allowed, model?.id, model)
      for (const item of pricing.data) {
        if (allowed.has(item?.model_name)) merge(byId, item.model_name, item)
      }
      const eligible = [...allowed].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, model]) => {
        const item = byId.get(id)
        const types = [...new Set([...(item?.supported_endpoint_types || []), ...model.supported_endpoint_types])]
        return { ...item, model_name: id, supported_endpoint_types: types, _deepImageModel: model }
      })
      const speechIds = new Set(eligible.filter(item => item.supported_endpoint_types.includes('audio-speech')).map(item => item.model_name))
      return { userId, token, key, eligible, speechIds, pricing, tokenGroup: matches[0].group }
    }

    function catalogDetails(items, pricing) {
      const vendors = new Map((Array.isArray(pricing.vendors) ? pricing.vendors : []).map(v => [String(v.id), v]))
      const iconNames = new Set('huggingface antgroup baidu bytedance claude deepseek doubao hunyuan kimi longcat minimax openai qwen wan zai alibaba anthropic moonshot volcengine gitee google gemini'.split(' '))
      return Object.fromEntries(items.map(item => {
        const vendor = vendors.get(String(item.vendor_id))
        const icon = [item.icon, item._deepImageModel?.icon, vendor?.icon].find(v => typeof v === 'string' && v.trim())?.trim() || ''
        const description = [item.description, item._deepImageModel?.description].find(v => typeof v === 'string' && v.trim())?.trim() || ''
        const slug = icon.split('.')[0].toLowerCase()
        const category = catalogCategory(item)
        const inputs = catalogInputs(item, category)
        return [item.model_name, { category, inputs, endpoints: item.supported_endpoint_types, icon, description, iconUrl: '/media-desk/assets/model-icon-' + (iconNames.has(slug) ? slug : 'generic') + (slug === 'wan' ? '.png' : '.svg') }]
      }))
    }

    function syncMediaProviders(kind, models, userId) {
      const ref = 'DEEPIMAGE_NEWAPI_' + userId
      const prefix = 'newapi:' + userId + ':' + kind + ':'
      const route = kind === 'video'
        ? { endpoint: newApiBase + '/v1/videos', statusEndpointTemplate: newApiBase + '/v1/videos/{taskId}', protocol: 'newapi-video', taskIdPath: 'id', statusPath: 'status', successStatuses: ['completed'], failureStatuses: ['failed', 'cancelled', 'expired'] }
        : { endpoint: newApiBase + (kind === 'audio' ? '/v1/audio/speech' : '/v1/images/generations') }
      return Array.from(models, model => ({ ...defaults(kind), ...route, id: prefix + model, model, apiKeyEnv: ref }))
    }

    function syncedVideoBilling(item, catalog, tokenGroup, user, status) {
      const mode = tokenGroup || user?.group
      const enabled = Array.isArray(item.enable_groups) ? item.enable_groups : []
      const automatic = Array.isArray(catalog.auto_groups) ? catalog.auto_groups : []
      const groups = mode === 'auto' ? automatic.filter(group => enabled.includes('all') || enabled.includes(group))
        : typeof mode === 'string' && mode ? [mode] : []
      const ratios = groups.map(group => Object.hasOwn(catalog.group_ratio || {}, group) ? catalog.group_ratio[group] : null)
      const variants = Array.isArray(item.billing_plugin_variants) ? item.billing_plugin_variants : []
      const sources = !variants.length || item.ordinary_pricing ? [item, ...variants] : variants
      const rules = sources.map(row => ({
        plugin: typeof row.plugin_key === 'string' ? row.plugin_key : '',
        expression: row.billing_mode === 'tiered_expr' && typeof row.billing_expr === 'string' && row.billing_expr.length <= 12_000 ? row.billing_expr : null,
        resolutions: (Array.isArray(row.billing_usage_schema?.resolution?.enum) ? row.billing_usage_schema.resolution.enum : [])
          .filter(value => typeof value === 'string' && /^(?:480p|720p|1080p|4k)$/i.test(value)),
        videoInput: Array.isArray(row.billing_usage_schema?.video_input?.enum) && row.billing_usage_schema.video_input.enum.includes('none'),
      }))
      return { ratios, rules,
        quotaPerUnit: Number.isFinite(status?.quota_per_unit) ? status.quota_per_unit : null,
        cnyRate: status?.quota_display_type === 'CNY' && Number.isFinite(status.usd_exchange_rate) ? status.usd_exchange_rate : null }
    }

    async function configureNewApi(bundle, form, credentials, modelForm, expectedAccountId, accountInfo) {
      if (expectedAccountId && (bundle?.user?.id !== expectedAccountId || form.getSnapshot().value?.newApiAccount?.id !== expectedAccountId)) throw new Error('当前账户已更换，请重新同步。')
      const { userId, token, key, eligible, speechIds, pricing, tokenGroup } = await loadNewApiCatalog(bundle)
      const ref = `DEEPIMAGE_NEWAPI_${userId}`
      const prefix = `newapi:${userId}:`
      const imageModels = eligible.filter(item => item.supported_endpoint_types.includes('image-generation'))
      const videoModels = eligible.filter(item => item.supported_endpoint_types.includes('openai-video'))
      const snapshot = form.getSnapshot()
      if (snapshot.status !== 'ready' || !snapshot.writable) throw new Error('当前配置不可写，请稍后重试。')
      const current = structuredClone(snapshot.value || {})
      if (expectedAccountId && (userId !== expectedAccountId || current.newApiAccount?.id !== expectedAccountId)) throw new Error('当前账户已更换，请重新同步。')
      const modelSnapshot = modelForm.getSnapshot()
      if (modelSnapshot.status !== 'ready' || !modelSnapshot.writable) throw new Error('对话模型配置暂不可写，请稍后重试。')
      const previousDetails = current.newApiAccount?.id === userId ? current.newApiAccount.modelDetails : undefined
      const currentNames = new Set([
        ...['imageProviders', 'videoProviders', 'audioProviders'].flatMap(key => (current[key] || []).filter(p => p.id.startsWith(prefix)).map(p => p.model)),
        ...chatRoutes.flatMap(route => {
          const profile = modelSnapshot.value?.providers?.[chatRouteId(userId, route.id)]
          return managedChatRoute(profile, userId) ? (profile.models || []).map(model => model.id) : []
        }),
      ])
      if (eligible.some(item => currentNames.has(item.model_name) && !item.supported_endpoint_types.length)) {
        throw new Error('中转站仍授权了现有模型，但没有返回其接口类型。已保留上次配置，请稍后重新同步。')
      }
      const nextRoutes = catalogChatProviders(userId, eligible)
      const imageProviders = syncMediaProviders('image', imageModels.map(p => p.model_name), userId)
      const videoProviders = syncMediaProviders('video', videoModels.map(p => p.model_name), userId)
      const audioProviders = syncMediaProviders('audio', speechIds, userId)
      function syncedDefault(providers, previousId) {
        return providers.find(item => item.id === previousId)?.id || providers[0]?.id || ''
      }
      const [selfResult, statusResult] = accountInfo
        ? [{ status: 'fulfilled', value: { data: accountInfo.user } }, { status: 'fulfilled', value: { data: accountInfo.status } }]
        : await Promise.allSettled([newApiRequest('/api/user/self', { token }), newApiRequest('/api/status')])
      if (selfResult.status === 'rejected' && isExpiredNewApiSession(selfResult.reason)) throw selfResult.reason
      const self = selfResult.status === 'fulfilled' && selfResult.value.data?.id === userId ? selfResult.value.data : bundle.user
      const status = statusResult.status === 'fulfilled' ? statusResult.value.data : null
      const videoBilling = new Map(videoModels.map(model => [`${prefix}video:${model.model_name}`, syncedVideoBilling(model, pricing, tokenGroup, self, status)]))
      for (const provider of videoProviders) {
        const entry = videoModels.find(row => row.model_name === provider.model)
        provider.referenceLimits = videoReferencePolicy?.(provider.model, entry?.reference_limits)
        if (videoBilling.has(provider.id)) {
          provider.billing = provider.endpoint === `${newApiBase}/v1/videos` && provider.protocol === 'newapi-video' ? videoBilling.get(provider.id) : null
        }
      }
      const routes = modelSnapshot.value?.providers || {}
      const changedIds = [...new Set([...Object.keys(routes), ...Object.keys(nextRoutes)])]
        .filter(id => JSON.stringify(routes[id]) !== JSON.stringify(nextRoutes[id]))
      const modelDetails = catalogDetails(eligible, pricing)
      const oldOwners = new Map()
      for (const route of chatRoutes) {
        const id = chatRouteId(userId, route.id)
        if (managedChatRoute(routes[id], userId)) {
          for (const model of routes[id].models || []) oldOwners.set(model.id, id)
        }
      }
      const nextOwners = new Map()
      for (const [id, profile] of Object.entries(nextRoutes)) {
        for (const model of profile.models) {
          nextOwners.set(model.id, id)
          modelDetails[model.id].providerId = id
          modelDetails[model.id].canvasProviderId = previousDetails?.[model.id]?.canvasProviderId || oldOwners.get(model.id) || id
        }
      }
      const selection = hostDefaultForm?.getSnapshot()
      const before = selection?.value && { ...selection.value }
      const defaultModel = before && (nextOwners.has(before.model) ? before.model : nextOwners.keys().next().value)
      const nextDefault = before && { provider: nextOwners.get(defaultModel) || '', model: defaultModel || '' }
      const defaultOps = value => ['provider', 'model'].map(field => ({ op: 'set', path: [field], value: value[field] }))
      let changedDefault = false
      let workflows = { rows: [], reason: '当前中转站目录尚未开放 ComfyUI。' }
      if (pricing.data.some(row => row.model_name === 'autodl-comfyui') || eligible.some(row => row.model_name === 'autodl-comfyui')) {
        const preferCurrent = tokenGroup === 'default' && eligible.some(row => row.model_name === 'autodl-comfyui')
        workflows = (await newApiRequest('/deepoperation/workflow-catalog', { token, body: { userId, preferCurrent, ...(preferCurrent && { currentKey: key }) } })).data
        if (!Array.isArray(workflows?.rows)) throw new Error('未能完整读取工作流目录，请重新同步。')
      }
      const chatCompaction = { version: 1, auto: true, modelPolicies: Object.entries(nextRoutes).flatMap(([provider, profile]) => profile.models.map(model => {
        const contextWindow = model.contextWindow || profile.defaultContextWindow
        return { provider, model: model.id, contextWindow, ...chatCompactionPolicy(contextWindow) }
      })) }
      const account = { ...newApiAccount(self, status), modelSyncId: crypto.randomUUID(), modelDetails, workflows, chatCompaction, catalogVersion: currentCatalogVersion, chatSyncVersion: currentChatSyncVersion, chatRoutesManaged: true }
      const savedValues = new Map(changedIds.map(id => [id, JSON.stringify(nextRoutes[id])]))
      if (changedIds.length && !await modelForm.mutate([{ op: 'set', path: ['providers'], value: nextRoutes }], modelSnapshot.revision)) throw new Error('对话模型配置已变化，请重新同步。')
      let savedMedia = false
      const mediaOps = [
        { op: 'set', path: ['imageProviders'], value: imageProviders },
        { op: 'set', path: ['videoProviders'], value: videoProviders },
        { op: 'set', path: ['audioProviders'], value: audioProviders },
        { op: 'set', path: ['defaultImageProvider'], value: syncedDefault(imageProviders, current.defaultImageProvider) },
        { op: 'set', path: ['defaultAudioProvider'], value: syncedDefault(audioProviders, current.defaultAudioProvider) },
        { op: 'set', path: ['newApiAccount'], value: account },
      ]
      const savedMediaValues = new Map(mediaOps.map(({ path: [field], value }) => [field, JSON.stringify(value)]))
      try {
        if (nextDefault && (nextDefault.provider !== before.provider || nextDefault.model !== before.model)) {
          changedDefault = await hostDefaultForm.mutate(defaultOps(nextDefault), selection.revision)
          if (!changedDefault) throw new Error('默认模型已变化，请重新同步。')
        }
        if (!await form.mutate(mediaOps, snapshot.revision)) throw new Error('配置未保存，可能已被其他页面修改。请重新同步。')
        savedMedia = true
        const saved = await credentials.set(ref, key)
        if (!saved.ok) throw new Error(saved.error?.message || 'API 密钥保存失败。')
      } catch (error) {
        let rollbackFailed = false
        if (savedMedia) {
          const latest = form.getSnapshot()
          const owned = settingsUserLayer(latest)
          const restore = mediaOps.filter(({ path: [field] }) => JSON.stringify(owned[field]) === savedMediaValues.get(field))
            .map(({ path: [field] }) => Object.hasOwn(current, field) ? { op: 'set', path: [field], value: current[field] } : { op: 'unset', path: [field] })
          if (restore.length && !await form.mutate(restore, latest.revision).catch(() => false)) rollbackFailed = true
        }
        if (changedDefault) {
          const latest = hostDefaultForm.getSnapshot()
          if (latest.value?.provider === nextDefault.provider && latest.value.model === nextDefault.model) {
            if (!await hostDefaultForm.mutate(defaultOps(before), latest.revision).catch(() => false)) rollbackFailed = true
          }
        }
        if (changedIds.length) {
          const latest = modelForm.getSnapshot()
          const restored = { ...latest.value?.providers }
          const owned = settingsUserLayer(latest).providers || {}
          let restoreRoutes = false
          for (const id of changedIds) {
            if (JSON.stringify(owned[id]) !== savedValues.get(id)) continue
            restoreRoutes = true
            if (Object.hasOwn(routes, id)) restored[id] = routes[id]
            else delete restored[id]
          }
          if (restoreRoutes && !await modelForm.mutate([{ op: 'set', path: ['providers'], value: restored }], latest.revision).catch(() => false)) rollbackFailed = true
        }
        if (rollbackFailed) throw new Error('配置在恢复期间已更改，请重新同步。')
        throw error
      }
      newApiSession = { token, id: userId, expiresAt: bundle.access_expires_at * 1000, catalogSynced: true, rememberPassword: bundle.remember_password ?? (newApiSession?.id === userId && newApiSession.rememberPassword === true) }
      return { chats: nextOwners.size, images: imageModels.length, videos: videoModels.length, audios: speechIds.size, workflowSummary: workflows.reason || ('已同步 ' + workflows.rows.length + ' 个工作流。'), chatError: '' }
    }

    function WorkflowList({ account }) {
      const [query, setQuery] = React.useState('')
      const config = account?.workflows
      const rows = (config?.rows || []).filter(row => (row.name + row.id + row.description).toLowerCase().includes(query.toLowerCase()))
      return h('section', { className: 'media-section' },
        h('h3', null, 'ComfyUI 工作流'), h('input', { className: 'media-input', placeholder: '搜索工作流', 'aria-label': '搜索工作流', value: query, onChange: e => setQuery(e.target.value) }),
        (!config || config.reason) && h('p', { role: 'status' }, config?.reason || '登录后点击「同步模型」获取目录。'),
        h('div', { style: { maxHeight: '44vh', overflowY: 'auto' } }, ...rows.map(row => h('div', { className: 'media-catalog-row', key: row.id },
          h('span', null, h('strong', null, row.name), h('small', { style: { display: 'block' } }, (config?.rows || []).some(other => other.id !== row.id && other.name === row.name) ? row.id : row.description || row.id)), !row.available && h('small', null, '计费方式待支持'))),
          config && !rows.length && !config.reason && h('p', null, '没有匹配的工作流。')))
    }

    function newApiAccount(user, status) {
      return {
        id: user.id,
        username: typeof user.username === 'string' ? user.username : '',
        displayName: typeof user.display_name === 'string' ? user.display_name : '',
        quota: typeof user.quota === 'number' && Number.isFinite(user.quota) ? user.quota : null,
        currency: typeof status?.quota_display_type === 'string' ? status.quota_display_type : '',
        quotaPerUnit: typeof status?.quota_per_unit === 'number' ? status.quota_per_unit : null,
        exchangeRate: typeof status?.usd_exchange_rate === 'number' ? status.usd_exchange_rate : null,
        customRate: typeof status?.custom_currency_exchange_rate === 'number' ? status.custom_currency_exchange_rate : null,
        customSymbol: typeof status?.custom_currency_symbol === 'string' ? status.custom_currency_symbol : '',
        updatedAt: Date.now(),
      }
    }

    function formatNewApiBalance(account) {
      if (!Number.isFinite(account.quota)) return '暂不可用'
      if (account.currency === 'TOKENS') return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      if (!Number.isFinite(account.quotaPerUnit) || account.quotaPerUnit <= 0) return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      const currency = account.currency
      const rate = currency === 'USD' ? 1 : currency === 'CNY' ? account.exchangeRate : currency === 'CUSTOM' ? account.customRate : null
      const symbol = currency === 'USD' ? '$' : currency === 'CNY' ? '¥' : currency === 'CUSTOM' ? account.customSymbol : ''
      if (!Number.isFinite(rate) || rate <= 0 || !symbol) return `${new Intl.NumberFormat('zh-CN').format(account.quota)} 额度`
      return `${symbol}${new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(account.quota / account.quotaPerUnit * rate)}`
    }

    function isExpiredNewApiSession(error) {
      return ['登录会话已失效，请重新登录。', '未找到可恢复的登录会话，请重新登录。', '登录会话无效，请重新登录。', '账户信息已变化，请重新登录。'].includes(error?.message)
    }

    const DoHandwriting = createDoHandwriting(React)

    const operationNoticeListeners = new Set()
    let operationNotices = { login: null, mobile: null, error: null, update: null, updateResult: null }
    let openPluginGateway
    let openPluginUpdates
    let openTaskWorkspace
    function subscribeOperationNotices(listener) {
      operationNoticeListeners.add(listener)
      return () => operationNoticeListeners.delete(listener)
    }
    function setOperationNotice(kind, notice) {
      operationNotices = { ...operationNotices, [kind]: notice }
      for (const listener of operationNoticeListeners) listener()
    }
    function notifyOperationError(title, message) {
      if (operationNotices.error?.title === title && operationNotices.error.message === message) return
      setOperationNotice('error', { title, message })
    }
    function notifyLoginRequired(accountId, message = accountId ? '请在模型配置中重新登录。' : '登录账户后，即可同步模型并使用账户服务。') {
      if (operationNotices.login?.accountId === accountId) return
      setOperationNotice('login', { accountId, title: accountId ? '账户登录已失效' : '登录 deepOperation', message })
    }
    function notifyAccountSignedOut(accountId) {
      if (operationNotices.login?.accountId === accountId && operationNotices.login.signedOut) return
      setOperationNotice('login', { accountId, signedOut: true, title: '模型服务账户已退出', message: '可以前往模型配置重新登录。' })
    }
    function resolveLoginNotice(accountId) {
      if (operationNotices.login && (accountId === undefined || operationNotices.login.accountId === accountId)) setOperationNotice('login', null)
    }
    function dismissLoginNotice() {
      if (operationNotices.login && !operationNotices.login.dismissed) setOperationNotice('login', { ...operationNotices.login, dismissed: true })
    }
    function watchPluginUpdates() {
      const retryDelay = 5 * 60_000
      let active = true, checking = false, nextCheck = 0, nextStatus = 0, observedRemote
      const check = async () => {
        if (!active || checking || document.hidden || !updateRemote?.deepImageUpdate) return
        const remote = updateRemote
        if (remote !== observedRemote) { observedRemote = remote; nextCheck = 0; nextStatus = 0 }
        checking = true
        try {
          if (Date.now() >= nextStatus) {
            const current = await updateRequest({ action: 'status' })
            if (!active || remote !== updateRemote) return
            if (current.readyUpdate) {
              if (current.readyUpdate.awaitingApproval) writePendingUpdate(null)
              await offerUpdateRestart(current.readyUpdate)
            }
            if (!updateOperationInProgress) recoverUpdateResult(current)
            nextStatus = Date.now() + (readPendingUpdate() ? 5000 : 60_000)
          }
          if (Date.now() < nextCheck) return
          const release = await checkPluginRelease()
          if (!active || document.hidden || remote !== updateRemote) return
          if (release.available) {
            const { claimed } = await updateRequest({ action: 'claimNotice', version: release.latest })
            if (claimed && remote === updateRemote) setOperationNotice('update', {
              title: `deepOperation ${release.latest} 可更新`,
              message: `当前版本为 ${release.version}，可在插件管理中查看并安装更新。`,
            })
            if (!readPendingUpdate()) await runPluginUpdate(release.latest)
          } else if (operationNotices.update) {
            setOperationNotice('update', null)
          }
          nextCheck = Date.now() + 4 * 60 * 60_000
        } catch {
          nextCheck = Date.now() + retryDelay
        } finally { checking = false }
      }
      updateRemoteListeners.add(check)
      document.addEventListener('visibilitychange', check)
      const timer = setInterval(check, 5000)
      void check()
      return () => {
        active = false
        clearInterval(timer)
        updateRemoteListeners.delete(check)
        document.removeEventListener('visibilitychange', check)
      }
    }
    function OperationNotices() {
      const notices = React.useSyncExternalStore(subscribeOperationNotices, () => operationNotices, () => operationNotices)
      React.useEffect(watchPluginUpdates, [])
      const login = notices.login?.dismissed ? null : notices.login
      const entries = [['login', login], ['mobile', notices.mobile], ['error', notices.error], ['update', notices.update], ['updateResult', notices.updateResult], ['tasks', notices.tasks]].filter(([, notice]) => notice)
      const dismissNotice = React.useCallback((kind, notice) => {
        if (operationNotices[kind] !== notice) return
        if (kind === 'tasks' && notice.onDismiss) {
          void Promise.resolve(notice.onDismiss()).then(() => { if (operationNotices.tasks === notice) setOperationNotice(kind, null) }).catch(error => notifyOperationError('通知未标记已读', error.message))
          return
        }
        setOperationNotice(kind, kind === 'login' ? { ...notice, dismissed: true } : null)
      }, [])
      React.useEffect(() => {
        if (!entries.length) return undefined
        const timers = entries.map(([kind, notice]) => setTimeout(() => dismissNotice(kind, notice), 10_000))
        return () => { for (const timer of timers) clearTimeout(timer) }
      }, [login, notices.mobile, notices.error, notices.update, notices.updateResult, notices.tasks, dismissNotice])
      if (!entries.length && !notices.restart) return null
      return h(React.Fragment, null, notices.restart && h(UpdateRestartPrompt, { key: notices.restart.version, update: notices.restart }), entries.length > 0 && createPortal(h('aside', { className: 'dop-notices', 'aria-label': 'deepOperation 通知' },
        h('style', null, `
          .dop-notices{position:fixed;z-index:100;inset-inline-end:16px;inset-block-start:64px;display:grid;gap:8px;width:min(360px,calc(100% - 32px));max-height:calc(100dvh - 80px);overflow:auto;pointer-events:none;font:var(--dsw-font-s-14,14px/22px sans-serif);color:var(--dsw-alias-label-primary,#151820)}
          .dop-notice{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:12px 14px;pointer-events:auto;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-2,#fff);box-shadow:var(--dsw-elevation-soft,0 4px 16px #0002)}
          .dop-notice strong{display:block;line-height:20px;font-weight:650}
          .dop-notice p{margin:4px 0 0;max-height:30vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,#565d68);font-size:13px}
          .dop-notice button{font:inherit;cursor:pointer;border:0;border-radius:var(--dsw-radius-sm,8px)}
          .dop-notice .dop-notice-close{align-self:start;padding:0;width:28px;height:28px;background:transparent;color:inherit;font-size:18px;line-height:1}
          .dop-notice-close:hover,.dop-notice-close:active{background:var(--dsw-alias-interactive-bg-hover,#8882)}
          .dop-notice-action{grid-column:1 / -1;justify-self:start;padding:5px 12px;background:var(--dsw-alias-button-primary-fill,#111);color:var(--dsw-alias-label-primary-inverted,#fff)}
          .dop-notice-action:hover,.dop-notice-action:active{background:var(--dsw-alias-button-primary-hover,#303236)}
          .dop-notice button:focus-visible{outline:2px solid var(--dsw-alias-link,#4263d9);outline-offset:2px}
        `),
        ...entries.map(([kind, notice]) => {
          const dismiss = () => dismissNotice(kind, notice)
          const action = kind === 'login' && openPluginGateway ? { run: openPluginGateway, label: notice.accountId && !notice.signedOut ? '重新登录' : '前往登录' }
            : notice.action || ((kind === 'update' || kind === 'updateResult') && openPluginUpdates ? { run: openPluginUpdates, label: '查看更新' } : null)
          return h('section', { key: kind, className: 'dop-notice', 'aria-label': notice.title },
            h('div', { role: kind === 'tasks' || kind === 'update' || (kind === 'updateResult' && !notice.failed) ? 'status' : 'alert' }, h('strong', null, notice.title), h('p', null, notice.message)),
            h('button', { type: 'button', className: 'dop-notice-close', 'aria-label': `关闭通知：${notice.title}`, onClick: dismiss }, '×'),
            action && h('button', { type: 'button', className: 'dop-notice-action', onClick: () => { action.run(); dismiss() } }, action.label))
        })), document.body))
    }

    async function ensureChatTimeouts(form, modelForm, userId) {
      if (form.getSnapshot().value?.newApiAccount?.id !== userId || typeof modelForm.getSnapshot !== 'function') return
      const snapshot = modelForm.getSnapshot()
      if (snapshot.status !== 'ready' || !snapshot.writable) return
      const ops = []
      for (const route of chatRoutes) {
        const id = chatRouteId(userId, route.id)
        const profile = snapshot.value?.providers?.[id]
        if (!managedChatRoute(profile, userId)) continue
        if (profile.timeoutMs !== undefined && profile.streamIdleTimeoutMs !== undefined) continue
        ops.push({ op: 'set', path: ['providers', id], value: { timeoutMs: 300000, streamIdleTimeoutMs: 300000, ...profile } })
      }
      if (ops.length && !await modelForm.mutate(ops, snapshot.revision)) throw new Error('对话模型超时配置未保存。')
    }

    async function clearExpiredNewApiAccount(form, modelForm, userId) {
      const before = form.getSnapshot()
      if (before.value?.newApiAccount?.id !== userId) return ''
      if (before.status !== 'ready' || !before.writable) throw new Error('登录已失效，但当前配置不可写，请检查配置后重试。')
      await newApiRequest('/api/user/auth/forget', { body: { userId } })
      newApiSession = null
      let routeError = ''
      try { await removeAccountChatRoutes(modelForm, userId) }
      catch (error) { if (before.value.newApiAccount.chatRoutesManaged || before.value.newApiAccount.chatSyncVersion > 0) routeError = error.message || '对话模型配置未移除。' }
      newApiNotice = routeError ? `登录已失效，请重新登录；${routeError}` : '登录已失效，请重新登录。'
      let saved = false
      for (let attempt = 0; attempt < 3 && !saved; attempt++) {
        const snapshot = form.getSnapshot()
        if (!snapshot.value?.newApiAccount) { saved = true; break }
        if (snapshot.value.newApiAccount.id !== userId) return ''
        if (!snapshot.writable) break
        saved = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: null }], snapshot.revision)
      }
      if (!saved) throw new Error('登录已失效，但退出状态未保存，请检查配置后重试。')
      return routeError
    }

    function LoginIcon({ name }) {
      const paths = {
        arrow: 'M5 12h14m-5-5 5 5-5 5',
        eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
        hidden: 'm3 3 18 18M10.6 6.1 12 6c6.5 0 10 6 10 6a19 19 0 0 1-3.1 3.5M6.2 6.2A20 20 0 0 0 2 12s3.5 6 10 6c1.7 0 3.3-.4 4.7-1.1',
      }
      return h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: paths[name] || paths.arrow }))
    }

    function LoginRibbon() {
      const videoRef = React.useRef(null)
      const [playing, setPlaying] = React.useState(false)
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => {
        const video = videoRef.current
        if (!video || failed) return
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
        let visible = false
        let disposed = false
        let requested = false
        video.muted = true
        const syncPlayback = () => {
          if (!visible || reducedMotion.matches || document.hidden) {
            video.pause()
            setPlaying(false)
          } else {
            if (video.readyState < 1) {
              if (!requested) { requested = true; video.preload = 'auto'; video.load() }
              return
            }
            video.play()?.catch(() => { if (!disposed) setPlaying(false) })
          }
        }
        const observer = new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting
          syncPlayback()
        })
        observer.observe(video)
        reducedMotion.addEventListener('change', syncPlayback)
        document.addEventListener('visibilitychange', syncPlayback)
        video.addEventListener('loadedmetadata', syncPlayback)
        return () => {
          disposed = true
          observer.disconnect()
          reducedMotion.removeEventListener('change', syncPlayback)
          document.removeEventListener('visibilitychange', syncPlayback)
          video.removeEventListener('loadedmetadata', syncPlayback)
          video.pause()
        }
      }, [failed])
      return h(React.Fragment, null,
        h('img', { className: 'dop-login-ribbon', src: '/media-desk/operation-assets/login-glass-ribbon.webp?v=motion1', alt: '', draggable: false }),
        !failed && h('video', { ref: videoRef, className: `dop-login-ribbon dop-login-ribbon-video${playing ? ' is-playing' : ''}`, src: '/media-desk/operation-assets/login-glass-ribbon.mp4', muted: true, loop: true, playsInline: true, preload: 'none', tabIndex: -1, onPlaying: () => setPlaying(true), onError: () => setFailed(true) }))
    }

    function LoginPageStyles() {
      return h('style', null, `
        .operation-shell.is-model-config:has(.dop-login-page){max-width:none}
        .media-settings:has(.dop-login-page){container-type:inline-size;max-width:none;padding:16px 24px 24px;display:block;overflow-y:auto}
        .media-settings:has(.dop-login-page)>h2{display:none}
        .media-settings:has(.dop-login-page):not(.shows-model-config)>:is(.media-tabs,[role=tabpanel]){display:none}
        .media-settings.is-login-page{box-sizing:border-box;display:grid;align-items:center;min-height:100%;max-width:none;padding:24px;container-type:inline-size}
        .media-settings.is-login-page:has(.dop-login-page){display:grid;padding:24px}
        .media-settings.is-login-page>.dop-login-slot{width:100%;min-width:0}
        .dop-login-page.media-newapi{--login-ink:#182520;--login-muted:#77827b;--login-paper:#fff;--login-field:#f5f7f5;--login-line:#e4eae5;color-scheme:light;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0;max-width:1080px;min-height:600px;margin:0 auto;padding:8px;border:1px solid #e5ebe6;border-radius:28px;background:#eef3ef;color:var(--login-ink);box-shadow:0 20px 64px #16291c08;overflow:hidden;isolation:isolate}
        .dop-login-paper{position:relative;z-index:1;display:flex;flex-direction:column;min-width:0;padding:28px 36px 24px;border-radius:21px;background:var(--login-paper)}
        .dop-login-paper.is-authenticating>:not(.dop-login-progress){visibility:hidden}
        .dop-login-progress{position:absolute;inset:0;z-index:2;display:grid;place-items:center;border-radius:inherit;background:var(--login-paper)}
        .dop-login-progress .dop-auth-loading{flex-direction:column;gap:20px;text-align:center}
        .dop-login-brand{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:30px}
        .dop-login-brand .dop-auth-loading{gap:9px;min-width:0;font-size:14px;font-weight:600;letter-spacing:-.02em;line-height:22px}
        .dop-login-brand .dop-auth-loading svg{width:46px;height:25px}
        .dop-login-body{width:100%;max-width:340px;align-self:center;display:flex;flex:1;flex-direction:column;justify-content:center;padding:36px 0}
        .dop-login-page .dop-login-heading{margin:0 0 32px;font-size:clamp(28px,3.2cqw,38px);line-height:1.3;font-weight:600;letter-spacing:-.045em;color:var(--login-ink)}
        .dop-login-fields{display:grid;gap:18px}
        .dop-login-page .dop-login-field{display:grid;gap:8px;font-size:12px;font-weight:500;line-height:18px;color:#59675f}
        .dop-login-input{position:relative;display:flex;align-items:center;min-width:0}
        .dop-login-page .dop-login-input input{width:100%;min-width:0;min-height:48px;margin:0;padding:13px 16px;border:1px solid transparent;border-radius:12px;background:var(--login-field);color:var(--login-ink);font-size:14px;line-height:20px;box-shadow:none;transition:background .16s,border-color .16s}
        .dop-login-page .dop-login-input input::placeholder{color:#a2aca5;font-size:13px}
        .dop-login-page .dop-login-input input:hover{background:#f0f4f0}
        .dop-login-page .dop-login-input input:focus{outline:none;border-color:#8da697;background:#fff}
        .dop-login-page .dop-login-input input:disabled{color:#5a695f;opacity:.75;cursor:wait}
        .dop-login-page .dop-login-input.has-action input{padding-inline-end:48px}
        .dop-login-page .dop-login-reveal{position:absolute;inset-inline-end:6px;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:8px;background:transparent;color:#7b8980;cursor:pointer}
        .dop-login-page .dop-login-reveal:hover{background:#e6ece6}
        .dop-login-page .dop-login-reveal:disabled{opacity:.4;cursor:wait}
        .dop-login-page .media-newapi-remember{display:flex;align-items:flex-start;gap:8px;margin-top:20px;color:var(--login-muted);font-size:11px;font-weight:400;line-height:18px}
        .dop-login-page .media-newapi-remember input[type=checkbox]{flex:none;appearance:auto;width:13px;height:13px;margin:3px 0 0;accent-color:var(--login-ink)}
        .dop-login-page .media-newapi-actions{display:flex;align-items:center;gap:10px;margin-top:24px}
        .dop-login-page .dop-login-submit{display:flex;align-items:center;justify-content:space-between;gap:16px;flex:1;min-height:48px;padding:7px 8px 7px 22px;border:0;border-radius:999px;background:var(--login-ink);color:#fff!important;font-size:13px;font-weight:500;line-height:20px;opacity:1;cursor:pointer;transition:background .16s}
        .dop-login-page .dop-login-submit:hover:not(:disabled){background:#30483b}
        .dop-login-page .dop-login-submit:active:not(:disabled){background:#0d1811}
        .dop-login-page .dop-login-submit:disabled{background:#64736a;color:#fff!important;opacity:1;cursor:wait}
        .dop-login-arrow{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:#fff;color:#1d3025}
        .dop-login-submit:disabled .dop-login-arrow{opacity:.55}
        .dop-login-page .dop-login-secondary{min-height:44px;padding:8px 12px;border:0;border-radius:999px;background:#edf2ed;color:#526257;font-size:12px}
        .dop-login-page :is(button,input,a):focus-visible{outline:2px solid #6a8a75;outline-offset:3px}
        .dop-login-page .dop-login-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:10px;line-height:18px;color:#8b968e}
        .dop-login-page .media-gateway-link{display:inline-flex;align-items:center;gap:4px;color:#53675b;font-size:11px;text-decoration:none}
        .dop-login-page .media-gateway-link:hover{text-decoration:underline}
        .dop-login-page .media-error{margin-top:16px!important;padding:10px 12px;border-radius:10px;background:#fff3f0;color:#aa493a;font-size:12px;line-height:1.6;overflow-wrap:anywhere}
        .dop-login-page p[role=status]{margin-top:14px;color:var(--login-muted);font-size:12px;line-height:1.6}
        .dop-login-art{position:relative;min-width:0;overflow:hidden;border-radius:20px;background:#e6f0eb}
        .dop-login-ribbon{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;pointer-events:none}
        .dop-login-ribbon-video{opacity:0}
        .dop-login-ribbon-video.is-playing{opacity:1}
        .media-login-config-toggle{display:block;margin:14px auto 0;padding:5px 12px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,#6b7280);font-size:11px!important;cursor:pointer}
        .shows-model-config .media-tabs{flex-wrap:wrap;gap:8px 20px;margin-top:28px}
        @container(max-width:700px){.dop-login-page.media-newapi{grid-template-columns:1fr;min-height:560px;max-width:480px}.dop-login-art{display:none}.dop-login-paper{padding:24px 28px}.dop-login-body{padding:36px 0}.dop-login-page .dop-login-heading{font-size:32px}}
        @container(max-width:380px){.dop-login-page.media-newapi{padding:5px;border-radius:22px;min-height:540px}.dop-login-paper{padding:22px 20px;border-radius:17px}.dop-login-page .dop-login-heading{font-size:28px}}
        @media(max-height:760px) and (min-width:900px){.dop-login-page.media-newapi{min-height:520px}.dop-login-paper{padding-block:22px}.dop-login-body{padding-block:24px}}
        @media(prefers-reduced-motion:reduce){.dop-login-ribbon-video{display:none}.dop-login-page :is(input,button){transition:none}}
      `)
    }

    function InstallationConsent() {
      return null
    }

    function NewApiLogin({ form, credentials, modelForm, modelReady, account, onBusyChange, background = false, loginRequest, onAuthenticated, onRequestLogin, onCancel }) {
      const [username, setUsername] = React.useState('')
      const [password, setPassword] = React.useState('')
      const [showPassword, setShowPassword] = React.useState(false)
      const [rememberPassword, setRememberPassword] = React.useState(false)
      const rememberEdited = React.useRef(false)
      const [automaticLogin, setAutomaticLogin] = React.useState(null)
      const [accountMenu, setAccountMenu] = React.useState(false)
      const [confirmExistingAccount, setReauthenticate] = React.useState(false)
      const reauthenticate = confirmExistingAccount && Boolean(account?.id)
      const [code, setCode] = React.useState('')
      const [challenge, setChallenge] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [authAction, setAuthAction] = React.useState('')
      const busyRef = React.useRef(false)
      const loginForm = React.useRef(null)
      const retryAccount = React.useRef(null)
      const setAccountBusy = value => { setBusy(value); onBusyChange(value) }
      const [notice, setNotice] = React.useState(() => ({ text: newApiNotice, error: Boolean(newApiNotice) }))
      const setMessage = (text, error = false, title) => {
        setNotice({ text, error })
        if (error && title) notifyOperationError(title, text)
      }
      const feedback = notice.text && h('p', { role: notice.error ? 'alert' : 'status', className: notice.error ? 'media-error' : undefined }, notice.text)
      const [sessionExpired, setSessionExpired] = React.useState(null)
      const submit = async event => {
        event.preventDefault()
        if (busyRef.current) return
        busyRef.current = true
        setAuthAction(challenge ? 'verify' : 'login')
        setAccountBusy(true); setMessage('')
        let authenticated = false
        try {
          await withNewApiLock(async () => {
          const response = challenge
            ? await newApiRequest('/api/user/login/verify', { body: { flow_token: challenge.flow_token, method: '2fa', code: code.trim(), ...(reauthenticate ? { expectedAccountId: account?.id } : {}) } })
            : await newApiRequest('/api/user/login', { body: { username: username.trim(), password, rememberPassword, ...(reauthenticate ? { expectedAccountId: account?.id } : {}) } })
          setPassword(''); setCode('')
          if (response.data?.require_verification) {
            if (!response.data.methods?.some(item => item.method === '2fa' && item.available)) throw new Error('此账号需要其他登录验证方式，请联系站点管理员。')
            setChallenge(response.data)
          } else {
            setChallenge(null)
            if (reauthenticate) {
              const session = response.data
              if (session?.user?.id !== account?.id || typeof session.access_token !== 'string' || !(session.access_expires_at * 1000 > Date.now())) throw new Error('登录会话无效，请重新登录。')
            }
            let result
            try { result = await configureNewApi(response.data, form, credentials, modelForm, reauthenticate ? account.id : undefined) }
            catch (error) {
              const id = response.data?.user?.id
              if (Number.isSafeInteger(id) && id > 0 && form.getSnapshot().value?.newApiAccount?.id !== id) {
                try { await newApiRequest('/api/user/auth/forget', { body: { userId: id } }) }
                catch { throw new Error('登录配置失败，且本地登录凭据未清理，请重试。') }
              }
              throw error
            }
            newApiNotice = ''
            resolveLoginNotice()
            setAutomaticLogin(response.data.remember_password === true)
            setReauthenticate(false)
            setSessionExpired(false)
            setMessage(result.chatError ? `登录成功。图片、视频和语音合成模型已配置，对话模型同步失败：${result.chatError}` : `登录成功。已同步 ${result.chats} 个对话模型、${result.images} 个图片模型、${result.videos} 个视频模型和 ${result.audios} 个语音合成模型。${result.workflowSummary}`)
            if (result.chatError) notifyOperationError('对话模型同步失败', result.chatError)
            authenticated = true
          }
          })
        } catch (error) {
          const failure = challenge ? '两步验证失败' : '登录失败'
          const rateLimited = /HTTP 429\b/.test(error.message || '')
          if (!rateLimited) { setChallenge(null); setPassword(''); setCode('') }
          const message = `${error.message || '请稍后重试。'}${challenge && !rateLimited ? ' 请重新登录并获取验证码。' : ''}`
          setMessage(`${failure}。${message}`, true)
          notifyOperationError(failure, message)
        } finally { busyRef.current = false; setAccountBusy(false); setAuthAction(''); if (authenticated) onAuthenticated?.() }
      }
      const refresh = async (mode = 'restore') => {
        if (busyRef.current) return
        busyRef.current = true; setAccountBusy(true); setAuthAction(mode === 'restore' ? 'restore' : ''); setMessage(mode === 'sync' ? '正在同步模型…' : mode === 'balance' ? '正在刷新余额…' : mode === 'token' ? '正在刷新令牌…' : '')
        try {
          await withNewApiLock(async () => {
          if (form.getSnapshot().value?.newApiAccount?.id !== account.id) return
          try {
          const restoreSession = async () => {
            const response = await newApiRequest('/api/user/auth/refresh', { body: { userId: account.id, ...(mode === 'token' ? { refreshModelToken: true } : {}) } })
            const session = response.data
            if (session?.user?.id !== account.id || typeof session.access_token !== 'string' || !Number.isFinite(session.access_expires_at) || session.access_expires_at * 1000 <= Date.now()) throw new Error('登录会话无效，请重新登录。')
            const catalogSynced = !response.recoveredLogin && newApiSession?.id === account.id && newApiSession.catalogSynced === true
            newApiSession = { token: session.access_token, id: account.id, expiresAt: session.access_expires_at * 1000, catalogSynced, rememberPassword: session.remember_password === true }
            return session
          }
          if (mode === 'token') {
            const session = await restoreSession()
            resolveLoginNotice(account.id)
            setAutomaticLogin(newApiSession.rememberPassword); setSessionExpired(false)
            setMessage(session.model_token_error ? `登录会话已续期，模型令牌刷新失败：${session.model_token_error}` : '登录会话和模型令牌已刷新。', Boolean(session.model_token_error))
            if (session.model_token_error) notifyOperationError('模型令牌刷新失败', session.model_token_error)
            return
          }
          if (!newApiSession || newApiSession.id !== account.id || !(newApiSession.expiresAt > Date.now() + 30000)) await restoreSession()
          let activeSession = newApiSession
          let self
          try { self = await newApiRequest('/api/user/self', { token: activeSession.token }) }
          catch (error) {
            if (!isExpiredNewApiSession(error)) throw error
            await restoreSession()
            activeSession = newApiSession
            self = await newApiRequest('/api/user/self', { token: activeSession.token })
          }
          if (self.data?.id !== account.id) throw new Error('账户信息已变化，请重新登录。')
          setAutomaticLogin(activeSession.rememberPassword === true)
          const snapshot = form.getSnapshot()
          if (snapshot.value?.newApiAccount?.id !== account.id) throw new Error('当前登录会话已更换，请刷新页面。')
          resolveLoginNotice(account.id)
          const needsCatalog = !activeSession.catalogSynced || snapshot.value.newApiAccount.catalogVersion !== currentCatalogVersion || snapshot.value.newApiAccount.chatSyncVersion !== currentChatSyncVersion
          if (mode !== 'sync' && !needsCatalog) {
            try { await ensureChatTimeouts(form, modelForm, account.id) } catch { /* Retry on the next session check. */ }
          }
          if (mode === 'background' && (!needsCatalog || !modelReady)) { setSessionExpired(false); return }
          const status = await newApiRequest('/api/status')
          setSessionExpired(false)
          if (mode === 'sync' || (needsCatalog && modelReady)) {
            const result = await configureNewApi({ access_token: activeSession.token, access_expires_at: activeSession.expiresAt / 1000, remember_password: activeSession.rememberPassword, user: self.data }, form, credentials, modelForm, account.id, { user: self.data, status: status.data })
            setMessage(result.chatError ? `图片、视频和语音合成模型已更新；对话模型同步失败：${result.chatError}` : `已全量同步：${result.chats} 个对话模型、${result.images} 个图片模型、${result.videos} 个视频模型和 ${result.audios} 个语音合成模型。${result.workflowSummary}`)
            if (result.chatError) notifyOperationError('对话模型同步失败', result.chatError)
          } else {
            const ok = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: { ...snapshot.value.newApiAccount, ...newApiAccount(self.data, status.data), chatSyncVersion: snapshot.value.newApiAccount.chatSyncVersion || 0, chatRoutesManaged: !!snapshot.value.newApiAccount.chatRoutesManaged } }], snapshot.revision)
            if (!ok) throw new Error('余额未更新，请重试。')
            if (mode === 'balance') setMessage('余额已更新。')
          }
          } catch (error) {
            if (!isExpiredNewApiSession(error)) throw error
            if (form.getSnapshot().value?.newApiAccount?.id !== account.id) return
            notifyLoginRequired(account.id)
            const routeError = await clearExpiredNewApiAccount(form, modelForm, account.id)
            setSessionExpired(false); setChallenge(null); setPassword(''); setCode('')
            setMessage(routeError ? `登录已失效，请重新登录。${routeError}` : '登录已失效，请重新登录。', true)
          }
          })
        } catch (error) {
          const loginRequired = /登录会话.*(?:重新登录|失效|无效)|登录已失效/.test(error.message || '')
          if (loginRequired && form.getSnapshot().value?.newApiAccount?.id === account.id) {
            newApiSession = null; setSessionExpired(true)
            notifyLoginRequired(account.id, error.message)
          } else setSessionExpired(null)
          const title = { sync: '模型同步失败', balance: '刷新余额失败', token: '刷新令牌失败' }[mode]
          setMessage(error.message || title || '无法验证账户登录状态，请稍后重试。', true, loginRequired ? undefined : title)
        } finally { busyRef.current = false; setAccountBusy(false); setAuthAction('') }
      }
      const changeAutomaticLogin = async () => {
        if (!automaticLogin || sessionExpired) {
          if (onRequestLogin) { onRequestLogin({ rememberPassword: true }); return }
          setUsername(account?.username || ''); setRememberPassword(true)
          setReauthenticate(true); setMessage('')
          return
        }
        if (busyRef.current) return
        busyRef.current = true; setAccountBusy(true)
        try {
          await withNewApiLock(() => newApiRequest('/api/user/auth/forget-password', { body: { userId: account.id } }))
          if (newApiSession?.id === account.id) newApiSession = { ...newApiSession, rememberPassword: false }
          setAutomaticLogin(false)
          setMessage('已关闭自动登录，并删除本机保存的密码。')
        } catch (error) { setMessage(error.message || '无法删除本机保存的密码。', true, '关闭自动登录失败') }
        finally { busyRef.current = false; setAccountBusy(false) }
      }
      const logout = async () => {
        if (busyRef.current) return
        if (!form.getSnapshot().writable) { setMessage('当前配置不可写，无法退出登录。', true, '退出登录失败'); return }
        busyRef.current = true; setAccountBusy(true); setAuthAction('logout'); setMessage('')
        let signedOut = false
        try {
          await withNewApiLock(async () => {
          await newApiRequest('/api/user/auth/logout', { body: { userId: account.id } })
          let routeError = ''
          const currentAccount = form.getSnapshot().value?.newApiAccount
          try { await removeAccountChatRoutes(modelForm, account.id) } catch (error) { if (currentAccount?.chatRoutesManaged || currentAccount?.chatSyncVersion > 0) routeError = error.message || '对话模型配置未移除。' }
          if (routeError) throw new Error(`会话已退出，但${routeError} 请再次点击退出登录。`)
          newApiSession = null
          setSessionExpired(true)
          let saved = false
          for (let attempt = 0; attempt < 3 && !saved; attempt++) {
            const snapshot = form.getSnapshot()
            if (!snapshot.value?.newApiAccount) { saved = true; break }
            if (snapshot.value.newApiAccount.id !== account.id) throw new Error('当前登录会话已更换，请刷新页面。')
            if (!snapshot.writable) break
            saved = await form.mutate([{ op: 'set', path: ['newApiAccount'], value: null }], snapshot.revision)
          }
          if (!saved) throw new Error('会话已退出，但配置未保存，请再次点击退出登录。')
          newApiNotice = ''
          if (!form.getSnapshot().value?.newApiAccount) notifyAccountSignedOut(account.id)
          setChallenge(null); setPassword(''); setCode(''); setSessionExpired(false)
          setMessage('已退出登录。')
          signedOut = true
          })
        } catch (error) { newApiSession = null; setSessionExpired(true); setMessage(error.message || '请稍后重试。', true, '退出登录失败') }
        finally {
          busyRef.current = false; setAccountBusy(false); setAuthAction('')
          const navigate = onRequestLogin || openPluginGateway
          if (signedOut && navigate) { dismissLoginNotice(); navigate() }
        }
      }
      React.useEffect(() => { if (account?.id) void refresh() }, [account?.id])
      React.useEffect(() => {
        if (!background || !account?.id) return
        const timer = setInterval(() => { void refresh('background') }, 60000)
        return () => clearInterval(timer)
      }, [account?.id, background, modelReady])
      React.useEffect(() => { if (!account?.id && newApiNotice) setMessage(newApiNotice, true) }, [account?.id])
      React.useEffect(() => {
        if (account?.id && (!newApiSession?.catalogSynced || account.chatSyncVersion !== currentChatSyncVersion || account.catalogVersion !== currentCatalogVersion) && modelReady && !busy && !busyRef.current && retryAccount.current !== account.id) {
          retryAccount.current = account.id
          void refresh()
        }
      }, [account?.id, account?.chatSyncVersion, account?.catalogVersion, modelReady, busy])
      React.useEffect(() => {
        if (!loginRequest) return
        rememberEdited.current = false
        if (!account?.id) {
          loginForm.current?.querySelector('input[autocomplete="username"]')?.focus()
          return
        }
        setUsername(account.username || '')
        setPassword(''); setCode(''); setChallenge(null)
        setReauthenticate(true)
      }, [loginRequest])
      React.useEffect(() => {
        if (loginRequest && !rememberEdited.current) setRememberPassword(loginRequest.rememberPassword ?? automaticLogin === true)
      }, [loginRequest, automaticLogin])
      if (background) return null
      if (!account && onRequestLogin) return h('section', { className: 'media-newapi' }, h('button', { type: 'button', className: 'media-form-button', onClick: () => onRequestLogin() }, '登录 deepOperation'))
      const authenticating = busy && authAction
      const authLabel = authAction === 'verify' ? '正在验证…' : authAction === 'restore' ? '正在验证登录状态…' : authAction === 'logout' ? '正在退出登录…' : '正在登录…'
      if (account && !reauthenticate && !(busy && (authAction === 'login' || authAction === 'verify'))) {
        const name = account.username || '模型服务用户'
        const connection = sessionExpired === null ? (busy ? '正在验证登录状态…' : '登录状态待确认') : sessionExpired ? '需要重新登录' : '已登录'
        const updated = Number.isFinite(account.updatedAt) ? new Date(account.updatedAt).toLocaleString('zh-CN', { hour12: false }) : ''
        const menuAction = (label, action, disabled = false) => h(MenuItemButton, {
          disabled: busy || disabled,
          onSelect: () => { setAccountMenu(false); action() },
        }, label)
        return h('section', { className: 'media-newapi media-newapi-account', 'aria-label': '模型服务账户' },
          h('div', { className: 'media-account-main' },
            h('div', { className: 'media-account-identity' },
              h('span', { className: 'media-account-avatar', 'aria-hidden': true }, Array.from(name.trim())[0]?.toUpperCase() || '?'),
              h('div', { className: 'media-account-name' }, h('strong', null, name),
                h('span', { className: 'media-account-status', role: authenticating ? undefined : 'status' }, authenticating ? h(DoHandwriting, { label: authLabel, compact: true }) :
                  h(React.Fragment, null, h('i', { className: `media-account-indicator ${sessionExpired === false ? 'is-connected' : sessionExpired === true ? 'is-expired' : ''}`, 'aria-hidden': true }), connection)))),
            h('div', { className: 'media-account-balance' }, h('span', { className: 'media-account-label' }, '可用余额'), h('strong', null, formatNewApiBalance(account)),
              updated && h('span', { className: 'media-account-updated' }, `更新于 ${updated}`)),
            !background && h('div', { className: 'media-account-actions' },
              h('button', { type: 'button', className: 'media-form-button', title: sessionExpired ? undefined : '使用当前账户的中转模型目录覆盖全部旧模型配置', disabled: busy, onClick: sessionExpired ? changeAutomaticLogin : () => refresh('sync') }, sessionExpired ? '重新登录' : '同步模型'),
              h(Menu, { open: accountMenu, onClose: () => setAccountMenu(false), align: 'end', portal: true, autoFocus: true,
                anchor: h('button', { type: 'button', className: 'media-account-more', disabled: busy, 'aria-label': '账户操作', title: '账户操作', 'aria-haspopup': 'menu', 'aria-expanded': accountMenu, onClick: () => setAccountMenu(open => !open) }, '•••') },
                menuAction('刷新余额', () => refresh('balance')),
                menuAction('刷新令牌', () => refresh('token')),
                !sessionExpired && menuAction(automaticLogin ? '关闭自动登录' : '设置自动登录', changeAutomaticLogin, automaticLogin === null),
                menuAction('退出登录', logout, !form.getSnapshot().writable)))),
          feedback)
      }
      return h('form', { className: 'media-newapi dop-login-page', ref: loginForm, onSubmit: submit, 'aria-busy': Boolean(authenticating), 'aria-label': '登录 deepOperation' },
        h(LoginPageStyles),
        h('section', { className: `dop-login-paper${authenticating ? ' is-authenticating' : ''}` },
          authenticating && h('div', { className: 'dop-login-progress' }, h(DoHandwriting, { label: authLabel })),
          h('header', { className: 'dop-login-brand' }, h(DoHandwriting, { label: 'deepOperation', compact: true, still: true })),
          h('div', { className: 'dop-login-body' },
            h('h1', { className: 'dop-login-heading' }, challenge ? '两步验证' : reauthenticate ? '确认登录' : '登录'),
            h('div', { className: 'dop-login-fields' }, challenge
              ? h('label', { className: 'dop-login-field' }, '两步验证码或备用码', h('span', { className: 'dop-login-input' }, h('input', { required: true, disabled: busy, autoFocus: true, autoComplete: 'one-time-code', placeholder: '输入验证码或备用码', value: code, onChange: e => setCode(e.target.value) })))
              : h(React.Fragment, null,
                h('label', { className: 'dop-login-field' }, '用户名或邮箱', h('span', { className: 'dop-login-input' }, h('input', { required: true, disabled: busy, autoFocus: Boolean(loginRequest && !reauthenticate), autoComplete: 'username', placeholder: '输入你的用户名或邮箱', readOnly: reauthenticate, value: username, onChange: e => setUsername(e.target.value) }))),
                h('label', { className: 'dop-login-field' }, '密码', h('span', { className: 'dop-login-input has-action' }, h('input', { required: true, disabled: busy, type: showPassword ? 'text' : 'password', 'aria-label': '密码', autoFocus: Boolean(reauthenticate && loginRequest), autoComplete: 'current-password', placeholder: '输入你的密码', value: password, onChange: e => setPassword(e.target.value) }), h('button', { type: 'button', className: 'dop-login-reveal', disabled: busy, 'aria-label': showPassword ? '隐藏密码' : '显示密码', 'aria-pressed': showPassword, onClick: () => setShowPassword(value => !value) }, h(LoginIcon, { name: showPassword ? 'hidden' : 'eye' })))))),
            !challenge && h('label', { className: 'media-newapi-remember' }, h('input', { type: 'checkbox', disabled: busy, checked: rememberPassword, onChange: e => { rememberEdited.current = true; setRememberPassword(e.target.checked) } }), '在本机记住密码并自动登录'),
            h('div', { className: 'media-newapi-actions' }, (challenge || reauthenticate) && h('button', { type: 'button', className: 'dop-login-secondary', disabled: busy, onClick: () => { if (!challenge) { setReauthenticate(false); onCancel?.() }; setChallenge(null); setCode(''); setPassword(''); setShowPassword(false) } }, '返回'), h('button', { type: 'submit', className: 'dop-login-submit', disabled: busy }, h('span', null, busy ? (challenge ? '正在验证…' : '正在登录…') : challenge ? '验证并连接' : reauthenticate ? '确认登录' : '登录并连接'), h('span', { className: 'dop-login-arrow' }, h(LoginIcon, { name: 'arrow' })))),
            feedback),
          h('footer', { className: 'dop-login-footer' }, h('a', { className: 'media-gateway-link', href: newApiBase, target: '_blank', rel: 'noopener noreferrer' }, 'AIKNA 账户中心 ↗'))),
        h('aside', { className: 'dop-login-art', 'aria-hidden': true }, h(LoginRibbon)))
    }

    function NewApiSessionMonitor({ form, credentials, modelForm }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const modelSnapshot = React.useSyncExternalStore(modelForm.subscribe.bind(modelForm), modelForm.getSnapshot.bind(modelForm), modelForm.getSnapshot.bind(modelForm))
      const ready = React.useSyncExternalStore(subscribeNewApiRemote, () => Boolean(newApiRemote?.deepImageNewApi), () => false)
      const accountId = snapshot.value?.newApiAccount?.id ?? null
      const previousAccount = React.useRef(undefined)
      React.useEffect(() => {
        if (snapshot.status !== 'ready') return
        const previousId = previousAccount.current
        previousAccount.current = accountId
        if (previousId && !accountId) {
          if (newApiSession?.id === previousId) newApiSession = null
          if (operationNotices.login?.accountId !== previousId) notifyAccountSignedOut(previousId)
        } else if (!accountId && !operationNotices.login) {
          notifyLoginRequired(null)
        } else if (accountId && previousId !== undefined && previousId !== accountId) {
          resolveLoginNotice()
        }
      }, [snapshot.status, accountId])
      return h(React.Fragment, null, h(OperationNotices),
        ready && snapshot.status === 'ready' && h('div', { hidden: true }, h(NewApiLogin, { form, credentials, modelForm, modelReady: modelSnapshot.status === 'ready' && modelSnapshot.writable, account: snapshot.value?.newApiAccount, onBusyChange: () => {}, background: true })))
    }

    let updateRemote
    let updateOperationInProgress = false
    let uninstallScheduled = false
    const updateRemoteListeners = new Set()
    const updateCodec = { mode: 'strict', typeSymbol: 'deepimage#update-request', create: () => ({ parse: value => value }) }
    const updateDescriptor = { id: 'deepimage/update-request', service: 'deepImageUpdate', namespace: 'deepImageUpdate', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: updateCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#update-response', create: () => ({ parse: value => value }) } }
    async function updateRequest(input) {
      if (!updateRemote?.deepImageUpdate) throw new Error('更新服务尚未就绪，请稍后重试。')
      const response = await updateRemote.deepImageUpdate.request(input)
      if (!response.ok) throw new Error(response.error?.message || '更新请求失败。')
      return response.value
    }

    const updatePendingKey = 'deepimage-update-pending'
    function readPendingUpdate() {
      try {
        const value = JSON.parse(localStorage.getItem(updatePendingKey) || sessionStorage.getItem(updatePendingKey) || 'null')
        return typeof value?.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.version) ? value : null
      } catch { return null }
    }
    function writePendingUpdate(value) {
      try {
        if (value) localStorage.setItem(updatePendingKey, JSON.stringify(value))
        else localStorage.removeItem(updatePendingKey)
        sessionStorage.removeItem(updatePendingKey)
      } catch {}
    }

    let updateActivity = { progress: null, result: '' }
    let automaticUpdateTask
    let lastUpdateResult = ''
    function recoverUpdateResult(current) {
      if (operationNotices.restart?.version === current.version) setOperationNotice('restart', null)
      if (pluginRelease?.available && current.version === pluginRelease.latest) {
        publishPluginRelease({ ...pluginRelease, version: current.version, available: false })
        if (operationNotices.update) setOperationNotice('update', null)
      }
      const pending = readPendingUpdate()
      const state = current.updateState
      const matching = state && (!pending || (pending.version === state.version && (!pending.id || pending.id === state.id)))
      let message = '', failed = false, key = ''
      if (matching && state.stage === 'failed' && current.version !== state.version) {
        if (operationNotices.restart) setOperationNotice('restart', null)
        message = state.message + (state.logPath ? `\n更新日志：${state.logPath}` : '')
        failed = true; key = state.id + ':failed'
      } else if ((matching && state.stage === 'succeeded' && current.version === state.version) || (pending && current.version === pending.version)) {
        message = `已更新到 ${current.version}。`
        key = current.version + ':succeeded'
      } else if (matching && !['succeeded', 'failed'].includes(state.stage)) return state.message
      else if (pending) return pending.restarting ? '自动重启更新已启动，完成后会自动重新打开并确认版本。' : '更新已提交，正在等待 Harness 确认；连接恢复后会自动检查结果。'
      if (!message) return ''
      if (pending) writePendingUpdate(null)
      if (operationNotices.error?.title === '更新结果待确认') setOperationNotice('error', null)
      let seen = lastUpdateResult === key
      try { seen ||= localStorage.getItem('deepoperation-update-result-seen') === key } catch {}
      if (!seen) {
        lastUpdateResult = key
        try { localStorage.setItem('deepoperation-update-result-seen', key) } catch {}
        setUpdateActivity(null, message)
        setOperationNotice('updateResult', { title: failed ? '插件更新失败' : '插件更新成功', message, failed })
      }
      return message
    }
    const releaseListeners = new Set()
    let pluginRelease = null
    const getPluginRelease = () => pluginRelease
    const subscribePluginRelease = listener => { releaseListeners.add(listener); return () => releaseListeners.delete(listener) }
    function publishPluginRelease(release) {
      pluginRelease = release
      for (const listener of releaseListeners) listener(release)
    }
    let releaseCheck
    function checkPluginRelease() {
      const remote = updateRemote
      if (releaseCheck && releaseCheck.remote === remote) return releaseCheck.promise
      const promise = updateRequest({ action: 'check' }).then(release => {
        if (remote === updateRemote) publishPluginRelease(release)
        return release
      }).finally(() => { if (releaseCheck?.promise === promise) releaseCheck = null })
      releaseCheck = { remote, promise }
      return promise
    }
    const updateProgressListeners = new Set()
    function subscribeUpdateProgress(listener) {
      updateProgressListeners.add(listener)
      return () => updateProgressListeners.delete(listener)
    }
    function getUpdateActivity() { return updateActivity }
    function setUpdateActivity(progress, result = '') {
      updateActivity = { progress, result }
      for (const listener of updateProgressListeners) listener()
    }

    function watchUpdateProgress(version) {
      let stopped = false, timer
      const poll = async () => {
        try {
          const { progress } = await updateRequest({ action: 'progress' })
          if (!stopped && progress?.version === version) setUpdateActivity(progress)
        } catch {}
        if (!stopped) timer = setTimeout(poll, 500)
      }
      void poll()
      return () => { stopped = true; clearTimeout(timer) }
    }

    async function offerUpdateRestart(update, interactive = false) {
      if (!update?.restartRequired) return
      if (operationNotices.updateResult?.readyUpdate?.version !== update.version) {
        setOperationNotice('updateResult', {
          title: update.awaitingApproval ? '更新已准备好' : '更新等待重启',
          message: update.awaitingApproval ? `版本 ${update.version} 已下载并校验，授权后会自动重启并完成更新。` : `版本 ${update.version} 正在自动重启更新，完成后会自动重新打开 Harness。`,
          readyUpdate: update,
          ...(update.awaitingApproval ? { action: { label: '继续更新', run: () => { void offerUpdateRestart(update, true) } } } : {}),
        })
      }
      if (operationNotices.restart?.version === update.version) return
      const claimed = interactive || (await updateRequest({ action: 'claimRestart', version: update.version })).claimed
      if (claimed) setOperationNotice('restart', update)
    }
    function runPluginUpdate(version, interactive = false) {
      if (automaticUpdateTask) return automaticUpdateTask
      if (updateOperationInProgress || uninstallScheduled) return Promise.resolve()
      updateOperationInProgress = true
      setUpdateActivity({ version, stage: 'starting' })
      writePendingUpdate({ version })
      const stopWatching = watchUpdateProgress(version)
      automaticUpdateTask = (async () => {
        try {
          const result = await updateRequest({ action: 'autoUpdate', version })
          if (operationNotices.update) setOperationNotice('update', null)
          if (result.application === 'applied') {
            writePendingUpdate({ version: result.version })
            recoverUpdateResult({ version: result.version })
          } else if (result.restartRequired) {
            if (result.awaitingApproval) writePendingUpdate(null)
            else writePendingUpdate({ version, scheduled: result.scheduled, restarting: result.restarting, id: result.id })
            await offerUpdateRestart(result, interactive)
          } else throw new Error('未能确认自动更新结果，请重新检查。')
        } catch (error) {
          // A disconnect may be the successful update replacing this client.
          try {
            const current = await updateRequest({ action: 'status' })
            if (current.version === version) { recoverUpdateResult(current); return }
            if (current.readyUpdate?.version === version) {
              if (current.readyUpdate.awaitingApproval) writePendingUpdate(null)
              await offerUpdateRestart(current.readyUpdate, interactive)
              return
            }
            if (!current.progress) writePendingUpdate(null)
          } catch {}
          notifyOperationError(readPendingUpdate() ? '更新结果待确认' : '自动更新未完成', error.message || '连接恢复后会自动重试。')
          throw error
        } finally {
          stopWatching(); updateOperationInProgress = false; automaticUpdateTask = null
          setUpdateActivity(null, getUpdateActivity().result)
        }
      })()
      return automaticUpdateTask
    }
    function UpdateRestartPrompt({ update }) {
      const ref = React.useRef(null)
      const [busy, setBusy] = React.useState(false)
      const busyRef = React.useRef(false)
      const [error, setError] = React.useState('')
      const [accepted, setAccepted] = React.useState(Boolean(update.restarting))
      const cancel = () => { if (!busyRef.current && !accepted) setOperationNotice('restart', null) }
      React.useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        const show = () => {
          if (document.hidden || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return
          dialog.showModal(); observer.disconnect()
        }
        const observer = new MutationObserver(show)
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'aria-modal'] })
        document.addEventListener('visibilitychange', show)
        show()
        return () => { observer.disconnect(); document.removeEventListener('visibilitychange', show); if (dialog.open) dialog.close() }
      }, [])
      const approve = async () => {
        if (busyRef.current) return
        busyRef.current = true; setBusy(true); setError('')
        writePendingUpdate({ version: update.version })
        try {
          const result = await updateRequest({ action: 'approveUpdate', version: update.version })
          if (result.application === 'applied') {
            writePendingUpdate({ version: result.version })
            recoverUpdateResult({ version: result.version })
            setOperationNotice('restart', null)
            return
          }
          if (!result.restarting || result.awaitingApproval) throw new Error('自动重启任务尚未启动，请重试。')
          writePendingUpdate({ version: result.version, scheduled: result.scheduled, restarting: result.restarting, id: result.id })
          setOperationNotice('updateResult', { title: '正在自动重启更新', message: `版本 ${result.version} 已获授权，正在安全退出、安装并重新打开 Harness。`, readyUpdate: result })
          setAccepted(true)
        } catch (failure) {
          try {
            const current = await updateRequest({ action: 'status' })
            if (current.version === update.version) {
              recoverUpdateResult(current); setOperationNotice('restart', null); return
            }
            if (current.readyUpdate?.awaitingApproval || !current.progress) writePendingUpdate(null)
          } catch {}
          setError(failure.message || '更新未完成，请重试。')
        }
        finally { busyRef.current = false; setBusy(false) }
      }
      return createPortal(h('dialog', { ref, className: 'dop-update-restart', 'aria-labelledby': 'dop-update-restart-title', 'aria-describedby': 'dop-update-restart-description',
        onCancel: event => { event.preventDefault(); cancel() } },
        h('style', null, `
          .dop-update-restart{box-sizing:border-box;width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:hidden;margin:auto;padding:0;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:20px;background:var(--dsw-alias-bg-layer-2,#fff);color:var(--dsw-alias-label-primary,#151820);box-shadow:0 16px 64px #0003;font:var(--dsw-font-s-14,14px/22px sans-serif)}
          .dop-update-restart[open]{display:flex;flex-direction:column}.dop-update-restart::backdrop{background:#0006}.dop-update-restart header{flex:none;padding:24px 24px 12px}.dop-update-restart h2{margin:0;font-size:20px;line-height:28px}.dop-update-restart-body{min-height:0;overflow:auto;padding:0 24px}.dop-update-restart p{margin:0;color:var(--dsw-alias-label-secondary,#565d68);overflow-wrap:anywhere}.dop-update-restart [role=alert]{margin-top:12px;color:var(--dsw-alias-status-error,#c43228)}
          .dop-update-restart-actions{display:flex;flex:none;justify-content:flex-end;flex-wrap:wrap;gap:10px;padding:24px}.dop-update-restart button{border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:10px;padding:9px 14px;background:transparent;color:inherit;font:inherit;cursor:pointer}.dop-update-restart button.is-primary{background:#ff7431;border-color:#ff7431;color:#211008;font-weight:600}.dop-update-restart button:disabled{opacity:.5;cursor:wait}
        `),
        h('header', null, h('h2', { id: 'dop-update-restart-title' }, accepted ? '正在自动重启更新' : '授权更新并重启')),
        h('div', { className: 'dop-update-restart-body' }, h('p', { id: 'dop-update-restart-description' }, accepted
          ? `正在安全退出 Harness，安装并校验版本 ${update.version}，完成后会自动重新打开。`
          : `版本 ${update.version} 已下载并通过校验。请先保存当前工作；授权后会自动退出、完成更新并重新打开。取消则继续使用当前版本，更新包会保留。`),
          error && h('p', { role: 'alert' }, error)),
        h('footer', { className: 'dop-update-restart-actions' },
          accepted ? h('span', { role: 'status' }, '正在自动重启…') : h(React.Fragment, null,
            h('button', { type: 'button', disabled: busy, onClick: cancel, autoFocus: true }, '取消，稍后更新'),
            h('button', { type: 'button', className: 'is-primary', disabled: busy, onClick: approve }, busy ? '正在准备重启…' : '授权并自动重启')))), document.body)
    }

    function UpdateProgress({ progress }) {
      const label = {
        starting: '正在准备下载更新包…',
        downloading: '正在下载更新包',
        verifying: '正在校验更新包…',
        preparing: '正在准备安装…',
        installing: '正在安装更新…',
      }[progress.stage]
      if (!label) return null
      const percent = progress.stage === 'downloading' && progress.total > 0
        ? Math.min(100, Math.floor(progress.received / progress.total * 100))
        : null
      const size = bytes => `${(bytes / 1_000_000).toFixed(1)} MB`
      return h('div', { className: 'media-update-progress' },
        h('p', { className: 'media-update-message' }, h(DoHandwriting, { label, compact: true }),
          progress.stage === 'downloading' && h('span', null, percent === null
            ? ` · 已下载 ${size(progress.received)}`
            : ` · ${percent}%（${size(progress.received)} / ${size(progress.total)}）`)),
        percent !== null && h('progress', { max: 100, value: percent, 'aria-label': label,
          style: { display: 'block', width: '100%', height: 8, margin: '8px 0 0', accentColor: 'var(--dsw-alias-brand-text, #4263d9)' } }))
    }

    function UninstallPanel({ locked, lockedRef }) {
      const [confirm, setConfirm] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState(uninstallScheduled ? '请完全退出 Harness，退出后将自动卸载和清理。' : '')
      const [error, setError] = React.useState(false)
      const unavailable = locked || busy || uninstallScheduled
      const uninstall = async () => {
        if (unavailable || lockedRef?.current || updateOperationInProgress) return
        updateOperationInProgress = true
        setBusy(true)
        setMessage('')
        setError(false)
        try {
          const result = await updateRequest({ action: 'uninstall' })
          setConfirm(false)
          if (result.scheduled) {
            uninstallScheduled = true
            setMessage('请完全退出 Harness，退出后将自动卸载和清理。请等卸载完成后再打开。')
          } else if (result.removed) {
            uninstallScheduled = true
            setError(Boolean(result.failures?.length))
            setMessage(result.failures?.length ? `插件已卸载，部分文件清理失败：${result.failures.join('、')}。` : result.restartRequired ? '插件已卸载，请重启 Harness。' : '插件和专用依赖已清理。')
          } else throw new Error('未能确认卸载结果。')
        } catch (failure) {
          const message = failure.message || '请稍后重试。'
          setError(true); setMessage(message)
          notifyOperationError('卸载插件失败', message)
        }
        finally { updateOperationInProgress = false; setBusy(false) }
      }
      return h('section', { className: 'media-update media-uninstall', 'aria-label': '卸载插件' },
        h('div', { className: 'media-update-head' }, h('div', null, h('strong', null, '卸载 deepOperation'), h('p', null, '清理插件专用依赖和下载缓存，保留创作内容、账号数据及共用依赖。')),
          !confirm && h('button', { type: 'button', className: 'media-form-button', disabled: unavailable, onClick: () => { if (!lockedRef?.current && !updateOperationInProgress) setConfirm(true) } }, '卸载插件')),
        confirm && h('div', { className: 'media-form-actions', role: 'group', 'aria-label': '确认卸载 deepOperation' },
          h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => setConfirm(false) }, '取消'),
          h('button', { type: 'button', className: 'media-form-button', disabled: unavailable, onClick: uninstall }, busy ? '正在卸载…' : '确认卸载')),
        message && h('p', { role: error ? 'alert' : 'status', className: 'media-uninstall-message' }, message))
    }

    function UpdatePanel({ showUninstall = true } = {}) {
      const [status, setStatus] = React.useState(null)
      const [message, setMessage] = React.useState('')
      const [pendingMessage, setPendingMessage] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const { progress, result: updateResult } = React.useSyncExternalStore(subscribeUpdateProgress, getUpdateActivity, getUpdateActivity)
      const busyRef = React.useRef(false)
      React.useEffect(() => {
        let active = true, timer
        const recover = async () => {
          try {
            const current = await updateRequest({ action: 'status' })
            if (!active) return
            if (!updateOperationInProgress) setPendingMessage(recoverUpdateResult(current))
          } catch { if (active && readPendingUpdate()) setPendingMessage('更新结果暂时无法确认，连接恢复后会自动重试。') }
          if (active) timer = setTimeout(recover, 5000)
        }
        void recover()
        return () => { active = false; clearTimeout(timer) }
      }, [])
      const check = async (interactive = false) => {
        if (busyRef.current || getUpdateActivity().progress) return
        if (interactive) setUpdateActivity(null)
        busyRef.current = true; setBusy(true); setMessage('')
        try {
          await checkPluginRelease()
        } catch (error) {
          try { const current = await updateRequest({ action: 'status' }); setStatus(old => old || current) } catch {}
          const message = error.message || '检查更新失败，请重试。'
          setMessage(message)
          if (interactive) notifyOperationError('检查更新失败', message)
        }
        finally { busyRef.current = false; setBusy(false) }
      }
      React.useEffect(() => {
        const showRelease = value => {
          setStatus(value)
          setMessage(value.linked ? '当前是本地开发链接；请更新源码后重启开发预览。' : value.available ? `发现新版本 ${value.latest}。` : `当前已是最新版本 ${value.version}。`)
        }
        releaseListeners.add(showRelease)
        const ready = () => { if (updateRemote?.deepImageUpdate) void check() }
        updateRemoteListeners.add(ready)
        ready()
        return () => { updateRemoteListeners.delete(ready); releaseListeners.delete(showRelease) }
      }, [])
      const install = async () => {
        if (busyRef.current || !status?.available) return
        try { await runPluginUpdate(status.latest, true) } catch (error) { setMessage(error.message) }
      }
      return h(React.Fragment, null, h('section', { className: 'media-update', 'aria-label': '插件更新' },
        h('div', { className: 'media-update-head' }, h('div', null, h('strong', null, '插件更新'), h('p', null, status ? `当前 ${status.version} · ${status.edition === 'integrated' ? '整合版' : status.edition === 'newapi' ? '封装版' : '开源版'}` : '检查当前版本的更新。')),
          progress || status?.available ? h('button', { type: 'button', className: 'media-form-button media-form-primary', disabled: busy || Boolean(progress), onClick: install }, `更新到 ${progress?.version || status.latest}`) : h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => check(true) }, busy ? '检查中…' : '检查更新')),
        pendingMessage && h('p', { className: 'media-update-message', role: 'status' }, pendingMessage),
        progress ? h(UpdateProgress, { progress }) : (updateResult || message) && h('p', { className: 'media-update-message', role: 'status' }, updateResult || message),
        status?.latest && h('div', { className: 'media-release-notes' }, h('strong', null, `版本 ${status.latest} 更新说明`), status.notes ? h('pre', null, status.notes) : h('p', null, '此版本暂无更新说明。'),
          h('a', { href: status.releaseUrl, target: '_blank', rel: 'noopener noreferrer' }, status.edition === 'integrated' ? '查看版本说明' : '查看 GitHub Release'))),
        showUninstall && h(UninstallPanel, { locked: Boolean(progress) }))
    }

    function GeneratedImage({ attachment, loadImage, alt = '生成的图片' }) {
      const [url, setUrl] = React.useState(() => loadImage.peek?.(attachment) || '')
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => {
        let active = true
        setUrl(loadImage.peek?.(attachment) || '')
        setFailed(false)
        loadImage(attachment).then(value => { if (active) setUrl(value) }, () => { if (active) setFailed(true) })
        return () => { active = false }
      }, [attachment, loadImage])
      return url && !failed ? h('img', { className: 'deepimage-result-image', src: url, alt, onError: () => setFailed(true) })
        : failed ? h('p', null, '图片加载失败，请查看工具详情。') : h(DoHandwriting, { label: '正在加载图片…', compact: true })
    }

    function GeneratedUrlImage({ url, alt = '生成的图片' }) {
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => { setFailed(false) }, [url])
      return failed ? h('p', null, '图片链接已失效或无法访问，请查看工具详情。')
        : h('img', { src: url, alt, loading: 'lazy', onError: () => setFailed(true) })
    }

    function generatedImages(calls) {
      const images = []
      const visit = call => {
        if (!call) return
        const imageResult = call.name === 'generate_image' || (!call.name && (call.content || []).some(part => part?.type === 'text' && typeof part.text === 'string' && /^Image generated with .+\./.test(part.text)))
        if (call.kind === 'tool-result' && imageResult && !call.isError) {
          const content = call.content || []
          const hasAttachments = content.some(part => part?.type === 'image' && part.attachment)
          for (const [index, part] of content.entries()) {
            if (part?.type === 'image' && part.attachment) images.push({ attachment: part.attachment, key: `${call.callId}:${part.attachment.attachmentId}:${index}` })
            else if (part?.type === 'text' && typeof part.text === 'string') {
              const numbered = /^Image #\d+ URL: (https?:\/\/\S+)$/m.exec(part.text)
              const legacy = !hasAttachments && /^Image URL: (https?:\/\/\S+)$/m.exec(part.text)
              const match = numbered || legacy
              if (match) images.push({ url: match[1], key: `${call.callId}:${match[1]}:${index}` })
            }
          }
        }
        for (const child of call.subCalls || []) visit(child)
      }
      for (const entry of calls) visit(entry.root)
      return images
    }

    function TurnGeneratedImages({ turn, sessionId, useChat, uiConversation }) {
      const nodes = useChat(snapshot => snapshot.nodes)
      const source = React.useMemo(() => nodes.turnDataSource(turn.turn, 'tool-call'), [nodes, turn.turn])
      const calls = React.useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot)
      const loadImage = React.useMemo(() => Object.assign(
        attachment => uiConversation.imageUrl(sessionId, attachment),
        { peek: attachment => uiConversation.peekImageUrl(sessionId, attachment) },
      ), [uiConversation, sessionId])
      const images = generatedImages(calls)
      const [selectedKey, setSelectedKey] = React.useState('')
      if (!images.length) return null
      const selected = images.find(image => image.key === selectedKey) || images[0]
      const renderImage = (image, alt) => image.attachment
        ? h(GeneratedImage, { attachment: image.attachment, loadImage, alt })
        : h(GeneratedUrlImage, { url: image.url, alt })
      return h('div', { className: 'deepimage-turn-images', 'aria-label': '生成的图片' },
        h('style', null, `
          .deepimage-turn-images{display:flex;gap:16px;align-items:flex-start;width:min(100%,720px);margin:10px 0}
          .deepimage-gallery-main{flex:1;min-width:0;overflow:hidden;border-radius:20px;background:var(--dsw-alias-settings-card-fill,#f2f2f2)}
          .deepimage-gallery-main img{display:block;width:100%;max-height:680px;object-fit:contain;border-radius:20px}
          .deepimage-gallery-thumbs{display:flex;flex-direction:column;gap:10px;max-height:680px;overflow-y:auto;flex:0 0 94px;padding:3px}
          .deepimage-gallery-thumb{display:block;box-sizing:border-box;overflow:hidden;width:88px;aspect-ratio:1;border:2px solid transparent;border-radius:16px;padding:0;background:var(--dsw-alias-settings-card-fill,#eee);cursor:pointer}
          .deepimage-gallery-thumb[aria-pressed=true]{border-color:#438bff;box-shadow:0 0 0 2px #438bff}
          .deepimage-gallery-thumb img{display:block;width:100%;height:100%;object-fit:cover}
          .deepimage-turn-images p{margin:12px;color:var(--dsw-alias-label-secondary,#6b7280)}
          @media(max-width:520px){.deepimage-turn-images{flex-direction:column}.deepimage-gallery-main{width:100%}.deepimage-gallery-thumbs{flex-direction:row;max-width:100%;max-height:none;overflow-x:auto;flex:initial;box-sizing:border-box}.deepimage-gallery-thumb{flex:0 0 66px;width:66px}}
        `),
        h('div', { className: 'deepimage-gallery-main', key: selected.key }, renderImage(selected, '生成的图片')),
        images.length > 1 && h('div', { className: 'deepimage-gallery-thumbs', 'aria-label': '选择图片' },
          ...images.map((image, index) => h('button', { key: image.key, type: 'button', className: 'deepimage-gallery-thumb', 'aria-label': `查看第 ${index + 1} 张图片`, 'aria-pressed': image.key === selected.key, onClick: () => setSelectedKey(image.key) }, renderImage(image, '')))))
    }

    let videoPreviewRemote
    let videoPreviewMountFailed = false
    const videoPreviewListeners = new Set()
    const videoPreviewCodec = { mode: 'strict', typeSymbol: 'deepoperation#video-preview-request', create: () => ({ parse: value => value }) }
    const videoPreviewDescriptor = { id: 'deepoperation/video-preview', service: 'deepOperationVideoPreview', namespace: 'deepOperationVideoPreview', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: videoPreviewCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#video-preview-response', create: () => ({ parse: value => value }) } }
    async function previewRequest(input) {
      if (!videoPreviewRemote?.deepOperationVideoPreview) throw new Error('视频预览服务尚未就绪。')
      const response = await videoPreviewRemote.deepOperationVideoPreview.request(input)
      if (!response.ok) throw new Error(response.error?.message || '视频预览失败。')
      return response.value
    }
    function generatedVideos(calls) {
      const videos = [], seen = new Set()
      const visit = call => {
        if (!call) return
        const content = call.content || []
        const videoResult = ['generate_video', 'check_video_task'].includes(call.name) || (!call.name && content.some(part => part?.type === 'text' && /^Video generation completed with /.test(part.text || '')))
        if (call.kind === 'tool-result' && videoResult && !call.isError) for (const part of content) {
          let video
          if (part?.type === 'file' && part.attachment && /\.(mp4|webm|mov)$/i.test(part.attachment.name || '')) video = { attachment: part.attachment, key: `file:${part.attachment.attachmentId}` }
          if (part?.type === 'text' && typeof part.text === 'string') {
            const match = /^Video URL: (https?:\/\/\S+)$/m.exec(part.text)
            if (match) { try { const url = new URL(match[1]); if (!url.username && !url.password && ['http:', 'https:'].includes(url.protocol)) video = { url: url.href, key: `url:${url.href}` } } catch {} }
          }
          if (video && !seen.has(video.key)) { seen.add(video.key); videos.push(video) }
        }
        for (const child of call.subCalls || []) visit(child)
      }
      for (const entry of calls) visit(entry.root)
      return videos
    }
    function GeneratedVideo({ video }) {
      const [url, setUrl] = React.useState(video.url || '')
      const [error, setError] = React.useState('')
      const [ready, setReady] = React.useState(Boolean(videoPreviewRemote?.deepOperationVideoPreview))
      const [unavailable, setUnavailable] = React.useState(videoPreviewMountFailed)
      const [progress, setProgress] = React.useState(0)
      React.useEffect(() => {
        const update = () => { setReady(Boolean(videoPreviewRemote?.deepOperationVideoPreview)); setUnavailable(videoPreviewMountFailed) }
        videoPreviewListeners.add(update); update()
        return () => videoPreviewListeners.delete(update)
      }, [])
      React.useEffect(() => {
        if (video.url) { setUrl(video.url); return }
        if (!video.attachment || !ready) return
        let active = true, handle, blobUrl
        setUrl(''); setError(''); setProgress(0)
        ;(async () => {
          try {
            const opened = await previewRequest({ action: 'open', attachment: video.attachment })
            handle = opened.handle
            const chunks = []
            while (active) {
              const part = await previewRequest({ action: 'read', handle })
              if (!active) break
              if (part.data) { const raw = atob(part.data); const bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); chunks.push(bytes) }
              setProgress(part.bytes ? Math.floor(part.read / part.bytes * 100) : 0)
              if (part.done) { handle = undefined; const mime = /\.webm$/i.test(video.attachment.name) ? 'video/webm' : /\.mov$/i.test(video.attachment.name) ? 'video/quicktime' : 'video/mp4'; blobUrl = URL.createObjectURL(new Blob(chunks, { type: mime })); setUrl(blobUrl); break }
            }
          } catch (err) { if (active) setError(err.message || '视频加载失败。') }
          finally { if (handle) void previewRequest({ action: 'close', handle }).catch(() => {}) }
        })()
        return () => { active = false; if (blobUrl) URL.revokeObjectURL(blobUrl) }
      }, [video.key, ready])
      return h('div', { className: 'deepimage-video-preview' }, url
        ? h('video', { controls: true, playsInline: true, preload: 'metadata', src: url, onError: () => setError('视频无法播放，请检查视频格式或链接。') })
        : error || unavailable ? h('p', { role: 'status' }, error || '视频预览服务不可用，请查看工具返回的文件。') : h(DoHandwriting, { label: ready ? `正在加载视频${progress ? ` ${progress}%` : '…'}` : '正在连接视频预览服务…', compact: true }),
        url && error && h('p', { role: 'alert' }, error))
    }
    function TurnGeneratedVideos({ turn, sessionId, useChat }) {
      const nodes = useChat(snapshot => snapshot.nodes)
      const source = React.useMemo(() => nodes.turnDataSource(turn.turn, 'tool-call'), [nodes, turn.turn])
      const calls = React.useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot)
      const videos = generatedVideos(calls)
      if (!videos.length) return null
      return h('div', { className: 'deepimage-turn-videos', 'aria-label': '生成的视频' },
        h('style', null, '.deepimage-turn-videos{display:grid;gap:12px;width:min(100%,720px);margin:10px 0}.deepimage-video-preview video{display:block;max-width:100%;max-height:680px;width:100%;border-radius:16px;background:#111}.deepimage-video-preview p{color:var(--dsw-alias-label-secondary,#6b7280)}'),
        ...videos.map(video => h(GeneratedVideo, { key: video.key, video })))
    }

    const activeMediaCalls = new Set()
    function MediaToolView({ phase, block, loadImage, inspect, openFile, kind = 'image' }) {
      const [now, setNow] = React.useState(() => Date.now())
      const progress = Math.min(95, Math.floor(95 * (1 - Math.exp(-Math.max(0, now - block.time) / 60000))))
      const video = kind === 'video'
      const label = video ? '视频' : '图片'
      const elapsed = Math.max(0, Math.floor((now - block.time) / 1000))
      const elapsedText = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
      const content = phase === 'result' && Array.isArray(block.content) ? block.content : []
      const outcome = content.find(part => part?.type === 'text' && /^Video outcome: /.test(part.text || ''))?.text.slice(15)
      const hostPath = video && content.map(part => part?.text || '').join('\n').match(/Host file path: ([^\r\n]+)/)?.[1]
      const failed = block.isError || outcome === 'failure'
      const completed = !video || outcome === 'success' || content.some(part => part?.type === 'file' || /^Video URL: https?:/.test(part?.text || ''))
      const failureReason = failed && content.find(part => part?.type === 'text' && typeof part.text === 'string' && !part.text.startsWith('Video outcome: '))?.text
      React.useEffect(() => {
        if (phase === 'start') {
          if (block.callId) {
            if (activeMediaCalls.size >= 128) activeMediaCalls.delete(activeMediaCalls.values().next().value)
            activeMediaCalls.add(block.callId)
          }
          setNow(Date.now())
          const timer = setInterval(() => setNow(Date.now()), 1000)
          return () => clearInterval(timer)
        }
        if (phase === 'result' && activeMediaCalls.delete(block.callId) && failed) {
          notifyOperationError(`${label}生成失败`, failureReason || '请查看工具详情。')
        }
      }, [phase, block.callId, failed, failureReason, label])
      return h('div', { className: 'deepimage-tool' },
        h('style', null, `
          .deepimage-tool{max-width:356px;margin:8px 0;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/22px sans-serif)}
          .deepimage-loading{position:relative;display:grid;place-items:center;overflow:hidden;width:100%;aspect-ratio:1;border-radius:30px;background:var(--dsw-alias-settings-card-fill,#f2f2f2)}
          .deepimage-result{overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,inherit)}.deepimage-result p{margin:4px 0;white-space:pre-wrap}.deepimage-result-image{display:block;max-width:100%;height:auto;border-radius:12px;margin:8px 0}.deepimage-inspect{font:inherit;color:inherit;background:transparent;border:0;padding:4px 0;cursor:pointer;text-decoration:underline}
        `),
        phase !== 'result'
          ? h('div', { className: 'deepimage-loading' }, h(DoHandwriting, { label: phase === 'start' ? (video ? `视频生成中 · 已等待 ${elapsedText}` : `正在生成图片 · ${progress}%（估算）`) : `正在准备生成${label}` }))
          : h('div', { className: 'deepimage-result' },
              h('strong', null, failed ? `${label}生成失败` : completed ? `${label}生成完成` : '视频任务尚未完成'),
              ...content.filter(part => (block.isError || (part?.type !== 'image' && (!video || part?.type !== 'file'))) && !(video && part?.type === 'text' && /^Video outcome: /.test(part.text || ''))).map((part, index) => part?.type === 'image' && part.attachment
                ? h(GeneratedImage, { key: index, attachment: part.attachment, loadImage })
                : part?.type === 'text' && typeof part.text === 'string'
                  ? h('p', { key: index }, part.text)
                  : h('p', { key: index }, JSON.stringify(part))),
              hostPath && openFile && h('button', { type: 'button', className: 'deepimage-inspect', onClick: () => openFile(hostPath) }, '打开视频文件'),
              inspect && h('button', { type: 'button', className: 'deepimage-inspect', onClick: inspect }, '查看工具详情')))
    }

    function ImageToolView(props) { return h(MediaToolView, { ...props, kind: 'image' }) }
    function VideoToolView(props) { return h(MediaToolView, { ...props, kind: 'video' }) }

    let skillsRemote
    const skillsRemoteListeners = new Set()
    let officialSkillsRemote
    const officialSkillsRemoteListeners = new Set()
    const officialSkillsCodec = { mode: 'strict', typeSymbol: 'deepimage#skills-request', create: () => ({ parse: value => value }) }
    const officialSkillsDescriptor = { id: 'deepimage/skills-request', service: 'deepImageSkills', namespace: 'deepImageSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: officialSkillsCodec }], result: { mode: 'strict', typeSymbol: 'deepimage#skills-response', create: () => ({ parse: value => value }) } }
    async function officialSkillsRequest(input) {
      if (!officialSkillsRemote?.deepImageSkills) throw new Error('官网技能服务尚未就绪，请稍后重试。')
      const response = await officialSkillsRemote.deepImageSkills.request(input)
      if (!response.ok) throw new Error(response.error?.message || '官网技能请求失败。')
      return response.value
    }
    const skillCodec = { mode: 'strict', typeSymbol: 'deepoperation#skill-request', create: () => ({ parse: value => value }) }
    const skillDescriptor = { id: 'deepoperation/skill-request', service: 'deepOperationSkills', namespace: 'deepOperationSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: skillCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#skill-response', create: () => ({ parse: value => value }) } }
    async function skillRequest(input) {
      if (!skillsRemote?.deepOperationSkills) throw new Error('技能服务尚未就绪，请稍后重试。')
      const response = await skillsRemote.deepOperationSkills.request(input)
      if (!response.ok) throw new Error(response.error?.message || '技能请求失败。')
      return response.value
    }

    function SkillPreview({ src, icon = false }) {
      const [failed, setFailed] = React.useState(false)
      React.useEffect(() => setFailed(false), [src])
      return h('div', { className: 'skill-cover' + (icon ? ' is-icon' : ''), 'aria-hidden': true },
        src && !failed
          ? h('img', { src, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(true) })
          : h('div', { className: 'skill-cover-placeholder' },
              h('svg', { viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 },
                h('path', { d: 'M24 7 27.7 19.3 40 23 27.7 26.7 24 39 20.3 26.7 8 23 20.3 19.3 24 7Z' }),
                h('path', { d: 'm36 7 1.5 5L42 13.5 37.5 15 36 20l-1.5-5L30 13.5l4.5-1.5L36 7Z' }))))
    }

    function SkillManager({ artwork = {}, active = true, reveal, personal = false } = {}) {
      const [items, setItems] = React.useState([])
      const [detail, setDetail] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [tab, setTab] = React.useState('installed')
      const [query, setQuery] = React.useState('')
      const [searched, setSearched] = React.useState('')
      const [page, setPage] = React.useState(1)
      const [catalog, setCatalog] = React.useState(null)
      const [message, setMessage] = React.useState('')
      const [installing, setInstalling] = React.useState('')
      const lastReveal = React.useRef(null)
      const previewFor = item => item.coverUrl || artwork[item.name] || artwork[item.slug]
      const load = async (isCurrent = () => true) => {
        setBusy(true); setError('')
        try {
          const local = await skillRequest({ action: 'list' })
          if (!isCurrent()) return
          setItems(personal ? local.filter(item => item.source !== 'runtime') : local)
          if (!personal && local.some(item => item.source === 'official') && officialSkillsRemote?.deepImageSkills) {
            void officialSkillsRequest({ action: 'list' }).then(catalog => {
              if (!isCurrent()) return
              setItems(current => current.map(item => {
                const match = item.source === 'official' ? catalog.find(entry => entry.slug === item.name) : undefined
                return match?.coverUrl ? { ...item, coverUrl: match.coverUrl } : item
              }))
            }).catch(() => {})
          }
        }
        catch (err) { if (isCurrent()) setError(err.message || '无法读取技能。') }
        finally { if (isCurrent()) setBusy(false) }
      }
      const view = async (name, isCurrent = () => true) => {
        setBusy(true); setError('')
        try {
          const skill = await skillRequest({ action: 'get', name })
          if (!isCurrent()) return false
          setDetail(skill)
          return true
        }
        catch (err) {
          if (isCurrent()) setError(err.message || '无法读取技能详情。')
          return false
        }
        finally { if (isCurrent()) setBusy(false) }
      }
      React.useEffect(() => {
        if (!active) return
        let subscribed = true
        let revealing = false
        const isCurrent = () => subscribed
        const ready = async () => {
          if (!subscribed || revealing || !skillsRemote?.deepOperationSkills) return
          if (!reveal?.name || reveal === lastReveal.current) {
            await load(isCurrent)
            return
          }
          revealing = true
          setTab('installed')
          setDetail(null)
          setMessage('')
          await load(isCurrent)
          if (subscribed) {
            const opened = await view(reveal.name, isCurrent)
            if (subscribed && opened) lastReveal.current = reveal
          }
          revealing = false
        }
        skillsRemoteListeners.add(ready)
        officialSkillsRemoteListeners.add(ready)
        void ready()
        return () => {
          subscribed = false
          skillsRemoteListeners.delete(ready)
          officialSkillsRemoteListeners.delete(ready)
        }
      }, [active, reveal])
      const search = async (term, nextPage = 1) => {
        setBusy(true); setError(''); setMessage('')
        try {
            const all = await officialSkillsRequest({ action: 'list' })
            const needle = term.trim().toLowerCase()
            const matches = all.filter(item => !needle || [item.title, item.slug, item.summary].some(value => String(value || '').toLowerCase().includes(needle)))
            const result = { total: matches.length, items: matches.slice((nextPage - 1) * 12, nextPage * 12).map(item => ({ slug: item.slug, name: item.title, description: item.summary || '', version: item.version, owner: 'deepOperation', coverUrl: item.coverUrl, installedVersion: item.installedVersion, updateAvailable: item.updateAvailable })) }
          setCatalog(result); setSearched(term.trim()); setPage(nextPage)
        }
        catch (err) { setError(/HTTP 404/.test(err.message || '') ? '官网技能商店尚未上线或暂不可用，请稍后重试。' : err.message || '无法读取技能目录。') }
        finally { setBusy(false) }
      }
      const install = async item => {
        if (installing) return
        setInstalling(item.slug); setError(''); setMessage('')
        try {
          const result = await officialSkillsRequest({ action: 'install', slug: item.slug })
          setItems(await skillRequest({ action: 'list' }))
          await search(searched, page)
          setMessage('已安装 ' + (result.name || result.slug) + '。打开新对话即可查找；部分技能可能需要额外配置。')
        } catch (err) {
          const message = err.message || '请稍后重试。'
          setError(message)
          notifyOperationError('技能下载失败', message)
        }
        finally { setInstalling('') }
      }
      return h('section', { className: 'operation-skills', 'aria-label': '技能' },
        h('style', null, `
          .operation-skills { min-width: 0; }
          .operation-skills h2 { margin: 12px 0 4px; font-size: 24px; line-height: 32px; overflow-wrap: anywhere; }
          .operation-skills :is(.skill-description, .skill-message, .skill-command) { color: var(--ink2); }
          .operation-skills .skill-message { margin: 12px 0; }
          .operation-skills .skill-command { margin-top: 20px; }
          .operation-skills .skill-content {
            padding: 16px; border: 1px solid var(--line); border-radius: var(--r-md);
            background: var(--card); white-space: pre-wrap; overflow-wrap: anywhere; font: inherit;
          }
          .operation-skills .skill-tabs { display: flex; gap: 24px; border-bottom: 1px solid var(--line); }
          .operation-skills .skill-tabs button { padding: 8px 0; border-bottom: 2px solid transparent; color: var(--ink2); }
          .operation-skills .skill-tabs button[aria-pressed=true] { border-color: var(--ink); color: var(--ink); font-weight: 600; }
          .operation-skills :is(.skill-toolbar, .skill-search) { display: flex; align-items: center; gap: 8px; margin: 14px 0; }
          .operation-skills .skill-toolbar { justify-content: space-between; }
          .operation-skills .skill-search input {
            flex: 1; min-width: 0; padding: 7px 12px; border: 1px solid var(--line-strong);
            border-radius: var(--r-md); background: var(--card);
          }
          .operation-skills .skill-grid {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 14px;
          }
          .operation-skills .skill-card {
            display: flex; flex-direction: column; min-width: 0; overflow: hidden; padding: 0;
            border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--card);
          }
          .operation-skills button.skill-card:not(:disabled):hover { border-color: var(--line-strong); background: var(--hover); }
          .operation-skills .skill-cover {
            display: grid; place-items: center; width: 100%; aspect-ratio: 1.8; overflow: hidden; background: #171c2f;
          }
          .operation-skills .skill-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
          .operation-skills .skill-cover.is-icon { background: linear-gradient(135deg, #222b42, #131726); }
          .operation-skills .skill-cover.is-icon img { width: 72px; height: 72px; max-width: 35%; max-height: 65%; object-fit: contain; border-radius: var(--r-md); }
          .operation-skills .skill-cover-placeholder {
            display: grid; place-items: center; width: 100%; height: 100%; color: #b3c6e2;
            background: radial-gradient(circle at 76% 22%, #57759a 0%, transparent 35%), linear-gradient(135deg, #22324a, #101622);
          }
          .operation-skills .skill-cover-placeholder svg { width: 48px; height: 48px; opacity: .8; }
          .operation-skills .skill-card-body {
            display: flex; flex: 1; flex-direction: column; align-items: flex-start; gap: 8px; min-width: 0; padding: 14px 16px 16px;
          }
          .operation-skills .skill-card-body :is(strong, span) { overflow-wrap: anywhere; }
          .operation-skills .skill-card-body > span {
            display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; color: var(--ink2);
          }
          .operation-skills .skill-card-body small { margin-top: auto; color: var(--ink2); }
          .operation-skills .skill-actions {
            display: flex; width: 100%; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px;
          }
          .operation-skills .skill-actions a { color: var(--accent); text-decoration: none; }
          .operation-skills .skill-pages { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin: 20px 0; }
        `),
        detail
          ? h(React.Fragment, null,
              h('button', { type: 'button', className: 'md-btn is-small', onClick: () => setDetail(null) }, '关闭详情'),
              h('h2', null, detail.label || detail.name, help(detail.label || detail.name, detail.description)),
              h('p', { className: 'skill-command' }, '对话中使用：', h('code', null, `/${detail.name}`)),
              h('pre', { className: 'skill-content' }, detail.content))
          : h(React.Fragment, null,
              !personal && h('div', { className: 'skill-tabs' },
                h('button', { type: 'button', 'aria-pressed': tab === 'installed', onClick: () => { setTab('installed'); setError(''); setMessage(''); void load() } }, '已安装'),
                h('button', { type: 'button', 'aria-pressed': tab === 'catalog', onClick: () => { setTab('catalog'); setError(''); setMessage(''); if (!catalog) void search('') } }, '技能广场')),
              tab === 'installed'
                ? h('div', { className: 'skill-toolbar' }, h('strong', null, '本地技能'), h('button', { type: 'button', className: 'md-btn is-small', disabled: busy, onClick: () => load() }, '刷新'))
                : h(React.Fragment, null,
                    h('form', { className: 'skill-search', onSubmit: event => { event.preventDefault(); void search(query) } },
                      h('input', { value: query, onChange: event => setQuery(event.target.value), placeholder: '搜索技能', 'aria-label': '搜索技能' }),
                      h('button', { type: 'submit', className: 'md-btn', disabled: busy }, '搜索'))),
              error && h('p', { role: 'alert', className: 'skill-message' }, error),
              message && h('p', { role: 'status', className: 'skill-message' }, message),
              busy && h('p', { className: 'skill-message' }, h(DoHandwriting, { label: '正在读取技能…', compact: true })),
              !busy && !error && tab === 'installed' && !items.length && h('p', { className: 'skill-message' }, '暂无技能。'),
              !busy && !error && tab === 'catalog' && catalog && !catalog.items.length && h('p', { className: 'skill-message' }, !searched ? '官网暂未发布技能。' : '没有找到相关技能。'),
              tab === 'installed' && h('div', { className: 'skill-grid' }, ...items.map(item =>
                h('button', { type: 'button', key: item.name, className: 'skill-card', disabled: busy, onClick: () => view(item.name) },
                  h(SkillPreview, { src: previewFor(item), icon: !!item.coverUrl && item.source === 'skillhub' }),
                  h('div', { className: 'skill-card-body' },
                    h('strong', null, item.label || item.name),
                    item.label && item.description && h('span', null, item.description))))),
              tab === 'catalog' && catalog && h(React.Fragment, null,
                h('div', { className: 'skill-grid' }, ...catalog.items.map(item =>
                  h('article', { key: item.slug, className: 'skill-card' },
                    h(SkillPreview, { src: previewFor(item) }),
                    h('div', { className: 'skill-card-body' }, h('strong', null, item.name, help(item.name, item.description)), h('small', null, [item.owner, item.version].filter(Boolean).join(' · ')),
                      h('div', { className: 'skill-actions' },
                        h('a', { href: 'https://deepoperation.aikna.cn/skills/' + encodeURIComponent(item.slug), target: '_blank', rel: 'noopener noreferrer' }, '查看来源 ↗'),
                        h('button', { type: 'button', className: 'md-btn is-small', disabled: !!installing || busy || !item.owner || !item.version || (item.installedVersion && !item.updateAvailable), onClick: () => install(item) }, installing === item.slug ? '下载中…' : item.installedVersion ? (item.updateAvailable ? '更新技能' : '已安装') : '下载技能')))))),
                catalog.total > 0 && h('div', { className: 'skill-pages' },
                  h('button', { type: 'button', className: 'md-btn is-small', disabled: busy || page <= 1, onClick: () => search(searched, page - 1) }, '上一页'),
                  h('span', null, '第 ' + page + ' 页'),
                  h('button', { type: 'button', className: 'md-btn is-small', disabled: busy || page * 12 >= catalog.total, onClick: () => search(searched, page + 1) }, '下一页')))))
    }

    function createDeskSkillManager(posters, platformImages = {}) {
      const artwork = {
        'deepoperation-content-plan': posters.gateway,
        'deepoperation-visual': posters.workspace,
        'deepoperation-xiaohongshu': platformImages.xiaohongshu,
        'deepoperation-douyin': platformImages.douyin,
      }
      return function DeskSkillManager({ active = true, reveal, personal } = {}) {
        return h(SkillManager, { artwork, active, reveal, personal })
      }
    }

    const defaultMobileServerUrl = 'https://distance.aikna.cn'
    const mobileAuthorizationTitle = '手机访问授权已失效'
    const mobileAuthorizationMessage = '重新授权后即可恢复手机访问。如原配对失效，请在手机上重新扫码。'

    function WechatSyncSettings({ remote, userId, clients }) {
      const [status, setStatus] = React.useState(null)
      const [operation, setOperation] = React.useState('status')
      const [error, setError] = React.useState('')
      const [deviceId, setDeviceId] = React.useState('')
      const [files, setFiles] = React.useState([])
      const [fileFeedback, setFileFeedback] = React.useState('')
      const revision = React.useRef(0)
      const inFlight = React.useRef(false)
      const callWechat = async (name, selection) => {
        const result = await remote.deepOperationMobile.request({ action: `wechat-${name}`, userId, ...(selection && { selection }) })
        if (!result.ok) throw new Error(result.error?.message || '微信同步暂不可用。')
        return result.value
      }
      const request = async (name, selection, onSuccess) => {
        if (inFlight.current && name !== 'disable') return
        const current = ++revision.current
        inFlight.current = true
        setOperation(name)
        setError('')
        try {
          let result
          if (name === 'files' || name === 'messages') {
            const { id } = await callWechat('file-start', {
              deviceId, files: files.map(({ name, size }) => ({ name, size })), messages: name === 'messages',
            })
            for (const [index, file] of files.entries()) {
              for (let offset = 0; offset < file.size || (offset === 0 && file.size === 0); offset += 48 * 1024) {
                if (current !== revision.current) return
                const bytes = new Uint8Array(await file.slice(offset, offset + 48 * 1024).arrayBuffer())
                if (current !== revision.current) return
                result = await callWechat('file-chunk', { id, index, offset, data: btoa(String.fromCharCode(...bytes)) })
              }
            }
            if (!result?.completed) throw new Error('微信文件未准备完成。')
          } else {
            result = await callWechat(name, selection)
          }
          if (current !== revision.current) return
          onSuccess(result)
        } catch (e) {
          if (current === revision.current) setError(e.message || '微信同步暂不可用。')
        } finally {
          if (current === revision.current) {
            setOperation('')
            inFlight.current = false
          }
        }
      }
      React.useEffect(() => {
        inFlight.current = false
        setStatus(null)
        setDeviceId('')
        setFiles([])
        setFileFeedback('')
        void request('status', null, setStatus)
        return () => { revision.current++ }
      }, [remote, userId])
      const disable = () => request('disable', null, value => {
        setStatus(value)
        setFileFeedback('')
      })
      const canPrepare = !operation && files.length > 0 && clients.some(client => client.deviceId === deviceId)
      const prepareFiles = name => {
        setFileFeedback('')
        void request(name, null, result => {
          if (name === 'messages') {
            setStatus(previous => ({ ...previous, batch: { count: result.count } }))
          } else {
            setFileFeedback(`已准备 ${files.length} 个文件。请在目标手机的「本地知识库 → 微信同步」选择「导入电脑微信文件」。`)
          }
        })
      }
      const actionButton = (title, onClick, disabled) => h('button', { type: 'button', className: 'md-btn is-small', onClick, disabled }, title)
      return h('section', { className: 'dop-mobile-pairing dop-wechat', 'aria-label': '微信同步' },
        h('div', { className: 'dop-mobile-head' },
          h('h3', null, '微信同步'),
          status?.enabled
            ? actionButton(operation === 'disable' ? '正在关闭…' : '关闭微信同步', disable, operation === 'disable')
            : status && actionButton(operation === 'enable' ? '正在开启…' : '开启微信同步', () => request('enable', null, setStatus), !!operation)),
        !status && operation === 'status' && h(DoHandwriting, { label: '正在读取同步设置…', compact: true }),
        !status && error && actionButton('重试', () => request('status', null, setStatus), !!operation),
        error && h('p', { role: 'alert' }, error),
        status?.enabled && h(React.Fragment, null,
          status.batch && h('p', { role: 'status' }, `已准备 ${status.batch.count} 条消息。请在目标手机的「本地知识库 → 微信同步」选择「导入微信消息」。`),
          h('div', { className: 'dop-wechat-form' },
            h('label', null, '目标手机', h('select', { value: deviceId, onChange: e => setDeviceId(e.target.value), disabled: !!operation },
              h('option', { value: '' }, clients.length ? '选择已配对手机' : '暂无已配对手机'),
              ...clients.map(client => h('option', { key: client.deviceId, value: client.deviceId }, `${client.name} · ${client.deviceId.slice(-6)}`)))),
            h('label', null, '聊天记录或微信文件', h('input', { type: 'file', multiple: true, disabled: !!operation, onChange: e => {
              setFiles(Array.from(e.target.files || [])); setFileFeedback('')
            } })),
            h('p', null, '已导出的 JSON 聊天记录可导入为消息。其他文件可作为资料同步至手机。'),
            h('div', { className: 'dop-mobile-actions' },
              actionButton(operation === 'messages' ? '正在解析记录…' : '准备聊天记录', () => prepareFiles('messages'),
                !canPrepare || files.some(file => !/\.json$/i.test(file.name))),
              actionButton(operation === 'files' ? '正在准备文件…' : '准备文件同步', () => prepareFiles('files'), !canPrepare)),
            fileFeedback && h('p', { role: 'status' }, fileFeedback))))
    }

    function MobileBinding({ mediaForm, onLogin }) {
      const remote = React.useSyncExternalStore(subscribeMobileRemote, () => mobileRemote, () => mobileRemote)
      const subscribe = React.useCallback(listener => mediaForm.subscribe(listener), [mediaForm])
      const getSnapshot = React.useCallback(() => mediaForm.getSnapshot(), [mediaForm])
      const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
      const status = snapshot.status
      const userId = status === 'ready' ? snapshot.value?.newApiAccount?.id : undefined
      return h(MobileDevices, { key: userId ?? 'signed-out', remote, status, userId, onLogin })
    }

    function MobileDevices({ remote, status, userId, onLogin }) {
      const [state, setState] = React.useState(null), [error, setError] = React.useState(null), [busy, setBusy] = React.useState(false)
      const [statusError, setStatusError] = React.useState('')
      const [pairing, setPairing] = React.useState(null)
      const [now, setNow] = React.useState(Date.now)
      const [pairingMessage, setPairingMessage] = React.useState('')
      const [edit, setEdit] = React.useState(null)
      const [retrySeconds, setRetrySeconds] = React.useState(0)
      const retryAt = error?.retryAt
      React.useEffect(() => {
        if (!retryAt) return
        const timer = setInterval(() => {
          const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
          setRetrySeconds(seconds)
          if (seconds === 0) clearInterval(timer)
        }, 1000)
        return () => clearInterval(timer)
      }, [retryAt])
      const mounted = React.useRef(true), reading = React.useRef(null), actionInFlight = React.useRef(false)
      const savingName = React.useRef(false), requestVersion = React.useRef(0)
      const currentRemote = React.useRef(remote)
      currentRemote.current = remote
      const isMounted = () => mounted.current && currentRemote.current === remote
      const activePairing = React.useRef(null), renewal = React.useRef(null)
      const updatePairing = value => {
        activePairing.current = value
        setPairing(value)
        setNow(Date.now())
        if (!value) setError(current => current?.renewal ? null : current)
      }
      const finishPairing = phase => {
        updatePairing(null)
        setPairingMessage(phase === 'approved' ? '手机已配对。' : '配对码已更新，请重新打开二维码。')
      }
      const call = async input => {
        if (!remote?.deepOperationMobile) throw new Error('手机绑定服务尚未就绪，请稍后重试。')
        const result = await remote.deepOperationMobile.request(input)
        if (!result.ok) throw new Error(result.error?.message || '手机访问服务暂不可用。')
        return result.value
      }
      const refresh = async (force = false) => {
        if (!force && (reading.current !== null || actionInFlight.current)) return
        const version = ++requestVersion.current
        reading.current = version
        const id = activePairing.current?.id
        const isCurrent = () => isMounted() && version === requestVersion.current
        try {
          const value = await call({ action: 'status', ...(id && { id }) })
          if (!isCurrent()) return
          setState(value); setStatusError('')
          if (id && id === activePairing.current?.id && (value.pairing === 'approved' || value.pairing === 'replaced')) {
            finishPairing(value.pairing)
          }
        } catch (e) {
          if (isCurrent()) setStatusError(e.message || '请稍后重试。')
        } finally {
          if (reading.current === version) reading.current = null
        }
      }
      React.useEffect(() => {
        mounted.current = true; void refresh(true)
        const visibleRefresh = () => { if (document.visibilityState === 'visible') void refresh() }
        const timer = setInterval(visibleRefresh, 5000)
        document.addEventListener('visibilitychange', visibleRefresh)
        return () => {
          mounted.current = false; requestVersion.current++
          clearInterval(timer)
          document.removeEventListener('visibilitychange', visibleRefresh)
        }
      }, [remote])
      const action = async input => {
        const authAction = input.action === 'enable' || input.action === 'reauthorize'
        if (actionInFlight.current || (authAction && retrySeconds > 0)) return
        actionInFlight.current = true
        requestVersion.current++
        const renewing = input.action === 'pair' && !!input.id
        setBusy(true); if (!renewing) setError(null); setRetrySeconds(0)
        try {
          const result = await call({ ...input, userId })
          if (!isMounted()) return
          if (input.action === 'pair') {
            setError(null)
            if (result.phase === 'approved' || result.phase === 'replaced') {
              finishPairing(result.phase)
            } else if (result.phase === 'active') {
              updatePairing({ ...activePairing.current, expiresAt: result.expiresAt })
            } else {
              updatePairing(result)
              setPairingMessage('')
            }
            await refresh(true)
          } else if (authAction || input.action === 'disable') {
            setState(result); setStatusError('')
            if (input.action !== 'enable') { updatePairing(null); setPairingMessage('') }
            if (input.action === 'enable' && operationNotices.error?.title === '开启手机访问失败') setOperationNotice('error', null)
            if (input.action === 'reauthorize') {
              if (result.authorizationRequired) {
                const message = '远程服务仍拒绝设备凭据，请稍后重试。'
                setError({ message })
                notifyOperationError('重新授权失败', message)
              } else if (operationNotices.error?.title === '重新授权失败') setOperationNotice('error', null)
            }
          } else {
            await refresh(true)
            if (!isMounted()) return
            if (input.action === 'decision' && result.approved) {
              if (activePairing.current?.id === input.id) finishPairing('approved')
              setPairingMessage('手机已配对。')
            }
          }
        } catch (e) {
          if (isMounted()) {
            const failure = { enable: '开启手机访问失败', reauthorize: '重新授权失败', disable: '关闭手机访问失败', pair: '生成配对码失败', decision: '处理配对请求失败', revoke: '撤销手机访问失败' }[input.action]
            const message = e.message || '请稍后重试。'
            if (renewing) {
              setError({ message: '暂时无法刷新配对码，将自动重试。', renewal: true })
              return
            }
            if (authAction && /HTTP 429\b/.test(message)) {
              const seconds = Number(/(\d+)\s*秒后重试/.exec(message)?.[1] || 60)
              setRetrySeconds(seconds)
              setError({ message: '认证请求过于频繁。', retryAt: Date.now() + seconds * 1000 })
              notifyOperationError(failure, '认证请求过于频繁。请等倒计时结束后重试。')
              return
            }
            const loginRequired = authAction && (isExpiredNewApiSession(e) || /登录会话.*(?:重新登录|失效|无效)/.test(message))
            setError({ message: `${failure}。${message}`, loginRequired })
            if (loginRequired) notifyLoginRequired(input.userId, message)
            else notifyOperationError(failure, message)
          }
        }
        finally { actionInFlight.current = false; if (mounted.current) setBusy(false) }
      }
      const enabled = !!userId && state?.enabled === true && state.userId === userId
      const authorizationRequired = enabled && state.authorizationRequired === true
      const pending = enabled ? state.pending || [] : []
      const clients = enabled ? state.clients || [] : []
      const computers = enabled ? state.computers : undefined
      const formUnavailable = status !== 'ready' && status !== 'loading'
      const needsLogin = status === 'ready' && (!userId || error?.loginRequired)
      const pairingAction = React.useRef(action)
      pairingAction.current = action
      React.useEffect(() => {
        if (!pairing || !enabled || authorizationRequired || needsLogin) return
        const tick = () => {
          if (activePairing.current !== pairing) return
          const time = Date.now()
          setNow(time)
          const retryAt = renewal.current?.id === pairing.id ? renewal.current.retryAt : 0
          if (time >= Math.max(pairing.expiresAt, retryAt) && document.visibilityState === 'visible' && !actionInFlight.current) {
            renewal.current = { id: pairing.id, retryAt: time + 10_000 }
            void pairingAction.current({ action: 'pair', id: pairing.id })
          }
        }
        const timer = setInterval(tick, 1000)
        document.addEventListener('visibilitychange', tick)
        return () => {
          clearInterval(timer)
          document.removeEventListener('visibilitychange', tick)
        }
      }, [pairing, enabled, authorizationRequired, needsLogin])
      React.useEffect(() => {
        if (!enabled || authorizationRequired || needsLogin) {
          if (activePairing.current) updatePairing(null)
          setEdit(null)
          setPairingMessage('')
        }
      }, [enabled, authorizationRequired, needsLogin, userId])
      const saveName = async event => {
        event.preventDefault()
        if (!edit || savingName.current) return
        const { deviceId, value } = edit
        const name = value.trim()
        if (!name || new TextEncoder().encode(name).length > 128 || /\p{Cc}/u.test(name)) {
          setEdit({ ...edit, error: '请输入有效名称，最多 128 字节。' })
          return
        }
        savingName.current = true
        setEdit({ ...edit, saving: true, error: '' })
        try {
          const changed = await call({ action: 'rename', id: deviceId, name, userId })
          if (!isMounted()) return
          requestVersion.current++
          const applyName = items => items?.map(item => item.deviceId === changed.deviceId ? changed : item)
          setState(previous => previous && { ...previous, computers: applyName(previous.computers), clients: applyName(previous.clients) })
          setEdit(current => current?.deviceId === deviceId ? null : current)
          await refresh(true)
        } catch (e) {
          if (isMounted()) setEdit(current => current?.deviceId === deviceId
            ? { ...current, saving: false, error: e.message || '保存名称失败，请重试。' } : current)
        } finally { savingName.current = false }
      }
      const reauthorize = () => action({ action: 'reauthorize', userId })
      const recoveryAction = React.useRef(reauthorize)
      recoveryAction.current = reauthorize
      React.useEffect(() => {
        if (!authorizationRequired || needsLogin) return
        const notice = { title: mobileAuthorizationTitle, message: mobileAuthorizationMessage,
          action: { label: '重新授权这台电脑', run: () => recoveryAction.current() } }
        setOperationNotice('mobile', notice)
        return () => { if (operationNotices.mobile === notice) setOperationNotice('mobile', null) }
      }, [authorizationRequired, needsLogin, userId])
      const computerOnline = enabled && state.host?.online && !statusError && !authorizationRequired
      const computerStatus = authorizationRequired ? '授权已失效'
        : statusError ? '状态待确认'
        : status === 'loading' || (userId && !state) ? '正在读取状态…'
        : !enabled ? '手机访问未开启'
        : computerOnline ? '在线'
        : state.host?.reconnecting ? '正在重连' : '离线'
      const button = (label, onClick, variant = '', disabled = false) =>
        h('button', { type: 'button', className: `md-btn ${variant}`, disabled: busy || disabled, onClick }, label)
      const deviceIcon = computer => h('span', { className: 'dop-mobile-device-icon', 'aria-hidden': true },
        h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
          computer
            ? h(React.Fragment, null, h('rect', { x: 3, y: 4, width: 18, height: 13, rx: 2 }), h('path', { d: 'M12 17v3m-4 0h8' }))
            : h(React.Fragment, null, h('rect', { x: 7, y: 3, width: 10, height: 18, rx: 2 }), h('path', { d: 'M11 17.5h2' }))))
      const deviceRow = ({ key, deviceId, name, status, tone, computer, isCurrent, platform, lastSeenAt, controls, editable }) =>
        h('li', { key, className: 'dop-mobile-row' },
          deviceIcon(computer),
          h('div', { className: 'dop-mobile-device-name' },
            h('strong', null, name, isCurrent && h('small', null, '这台电脑')),
            h('span', { className: `dop-mobile-status ${tone || ''}` }, [status, platform].filter(Boolean).join(' · ')),
            deviceId && h('span', { className: 'dop-mobile-device-id' }, '设备 ID ', h('code', null, deviceId)),
            status === '离线' && lastSeenAt > 0 && h('span', { className: 'dop-mobile-device-id' }, '最近连接 ', new Date(lastSeenAt).toLocaleString()),
            editable && edit?.deviceId === deviceId && h('form', { className: 'dop-mobile-rename', onSubmit: saveName },
              h('div', { className: 'dop-mobile-actions' },
                h('input', { value: edit.value, maxLength: 128, disabled: edit.saving, autoFocus: true, 'aria-label': '设备名称',
                  onChange: event => setEdit({ ...edit, value: event.target.value, error: '' }),
                  onKeyDown: event => { if (event.key === 'Escape' && !edit.saving) { event.stopPropagation(); setEdit(null) } } }),
                h('button', { type: 'submit', className: 'md-btn is-small is-primary', disabled: edit.saving || edit.value.trim() === name }, edit.saving ? '正在保存…' : '保存'),
                h('button', { type: 'button', className: 'md-btn is-small', disabled: edit.saving, onClick: () => setEdit(null) }, '取消')),
              edit.error && h('p', { role: 'alert' }, edit.error))),
          (controls || editable) && h('div', { className: 'dop-mobile-actions' },
            editable && edit?.deviceId !== deviceId && button('编辑名称', () => setEdit({ deviceId, value: name }), 'is-small', edit?.saving),
            ...(controls || [])))
      const currentDeviceId = enabled ? state.identity?.deviceId : undefined
      const deviceStatus = item => statusError ? '状态待确认' : item.online ? '在线' : '离线'
      const platformName = platform => ({ darwin: 'macOS', win32: 'Windows', linux: 'Linux', android: 'Android', ios: 'iOS' })[platform] || platform
      const secondsLeft = pairing ? Math.max(0, Math.ceil((pairing.expiresAt - now) / 1000)) : 0
      const pairingPending = pairing && pending.some(item => item.id === pairing.id)
      const computerCount = Math.max(1, computers?.length || 0)
      const phoneCount = pending.length + clients.length
      const statusTone = authorizationRequired ? 'is-pending' : computerOnline ? 'is-online' : ''
      return h('section', { className: 'dop-mobile', 'aria-label': '手机绑定' },
        h('style', null, `
          .dop-mobile{display:grid;gap:18px;padding:24px;color:var(--ink,var(--dsw-alias-label-primary))}
          .dop-mobile :is(h2,h3,p,ul){margin:0}
          .dop-mobile h2{font-size:22px;line-height:30px;font-weight:600;letter-spacing:-.02em}
          .dop-mobile h3{font-size:14px;line-height:20px;font-weight:600}
          .dop-mobile .md-btn:disabled{cursor:not-allowed}
          .dop-mobile-hero{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding:20px 22px;border:1px solid var(--line,var(--dsw-alias-border-l2));border-radius:var(--r-xl,20px);background:linear-gradient(135deg,color-mix(in srgb,var(--card,var(--dsw-alias-bg-layer-2)) 92%,var(--accent,#4f46e5) 8%),var(--card,var(--dsw-alias-bg-layer-2)));box-shadow:0 4px 20px -8px rgba(15,23,42,.12)}
          .dop-mobile-hero-main{display:flex;align-items:center;gap:14px;min-width:0;flex:1}
          .dop-mobile-hero-badge{display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:14px;background:color-mix(in srgb,var(--ink,#111827) 8%,transparent);color:var(--ink,var(--dsw-alias-label-primary))}
          .dop-mobile-hero-copy{display:grid;gap:4px;min-width:0}
          .dop-mobile-hero-title{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
          .dop-mobile-pill{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;border:1px solid var(--line,var(--dsw-alias-border-l2));background:var(--bg,var(--dsw-alias-bg-layer-1));font-size:12px;line-height:18px;color:var(--ink2,var(--dsw-alias-label-secondary))}
          .dop-mobile-pill::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--ink3,var(--dsw-alias-label-tertiary))}
          .dop-mobile-pill.is-online{color:#159764;border-color:color-mix(in srgb,#159764 30%,transparent)}
          .dop-mobile-pill.is-online::before{background:#159764}
          .dop-mobile-pill.is-pending{color:#c4831b;border-color:color-mix(in srgb,#c4831b 30%,transparent)}
          .dop-mobile-pill.is-pending::before{background:#c4831b}
          .dop-mobile-hero-sub{color:var(--ink2,var(--dsw-alias-label-secondary));font-size:13px;line-height:20px}
          .dop-mobile-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
          .dop-mobile-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px;align-items:start}
          .dop-mobile-devices,.dop-mobile-pairing{min-width:0;border:1px solid var(--line,var(--dsw-alias-border-l2));border-radius:var(--r-xl,18px);background:var(--card,var(--dsw-alias-bg-layer-2));overflow:hidden}
          .dop-mobile-section-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 18px;border-bottom:1px solid var(--line,var(--dsw-alias-border-l2))}
          .dop-mobile-count{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:var(--hover,var(--dsw-alias-interactive-bg-hover));color:var(--ink2,var(--dsw-alias-label-secondary));font-size:12px;font-variant-numeric:tabular-nums}
          .dop-mobile-devices ul{padding:0;list-style:none}
          .dop-mobile-row{display:flex;align-items:center;gap:12px;min-width:0;padding:14px 18px;transition:background .15s ease}
          .dop-mobile-row:hover{background:color-mix(in srgb,var(--hover,var(--dsw-alias-interactive-bg-hover)) 55%,transparent)}
          .dop-mobile-row+.dop-mobile-row,.dop-mobile-empty{border-top:1px solid var(--line,var(--dsw-alias-border-l2))}
          .dop-mobile-device-icon{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:12px;background:var(--hover,var(--dsw-alias-interactive-bg-hover));color:var(--ink2,var(--dsw-alias-label-secondary))}
          .dop-mobile-device-name{display:grid;flex:1;min-width:0;gap:3px;overflow-wrap:anywhere}
          .dop-mobile-device-name strong{font-weight:600;font-size:14px}
          .dop-mobile-device-name small{font-weight:500;margin-inline-start:8px;padding:1px 7px;border-radius:999px;background:var(--hover,var(--dsw-alias-interactive-bg-hover));font-size:11px}
          .dop-mobile-device-id,.dop-mobile-device-name small,.dop-mobile-status,.dop-mobile-empty,.dop-mobile-pairing p{color:var(--ink2,var(--dsw-alias-label-secondary));font-size:12px}
          .dop-mobile-device-id code{user-select:all}
          .dop-mobile-status{display:flex;align-items:center;gap:6px}
          .dop-mobile-status::before{content:'';flex:none;width:6px;height:6px;border-radius:50%;background:var(--ink3,var(--dsw-alias-label-tertiary))}
          .dop-mobile-status.is-online::before{background:#159764}
          .dop-mobile-status.is-pending::before{background:#c4831b}
          .dop-mobile .dop-mobile-empty{padding:24px 18px;text-align:center}
          .dop-mobile-pairing{display:flex;align-items:center;flex-wrap:wrap;gap:20px;padding:18px 20px}
          .dop-mobile-qr{display:grid;place-items:center;width:136px;aspect-ratio:1;max-width:100%;padding:8px;border-radius:14px;background:#fff;border:1px solid var(--line,var(--dsw-alias-border-l2));box-shadow:0 4px 12px rgba(0,0,0,.06)}
          .dop-mobile-qr img{display:block;width:100%;height:auto;border-radius:8px;background:#fff}
          .dop-mobile-pairing-copy,.dop-mobile-feedback{display:grid;gap:8px;justify-items:start}
          .dop-mobile .dop-wechat,.dop-wechat-form{display:grid;gap:12px}
          .dop-wechat-form label{display:flex;gap:8px;align-items:center;min-width:0;font-size:13px}
          .dop-wechat-form :is(input:not([type=checkbox]),select){min-width:0;max-width:100%;padding:6px;border:1px solid var(--line,var(--dsw-alias-border-l2));border-radius:var(--r-sm,8px);background:var(--bg,var(--dsw-alias-bg-layer-1));color:inherit}
          .dop-mobile-rename{display:grid;gap:6px;margin-top:6px}
          .dop-mobile-rename input{min-width:0;width:min(100%,230px);padding:6px 9px;border:1px solid var(--line,var(--dsw-alias-border-l2));border-radius:var(--r-sm,8px);background:var(--bg,var(--dsw-alias-bg-layer-1));color:inherit;font:inherit}
          .dop-mobile [role=alert]{color:var(--dsw-alias-label-danger,#b43f3f);overflow-wrap:anywhere}
          @media(max-width:520px){.dop-mobile{padding:16px}.dop-mobile-hero{padding:16px}.dop-mobile-row{flex-wrap:wrap}.dop-mobile-row > .dop-mobile-actions{flex-basis:100%;padding-left:52px}}
        `),
        h('header', { className: 'dop-mobile-hero' },
          h('div', { className: 'dop-mobile-hero-main' },
            h('span', { className: 'dop-mobile-hero-badge', 'aria-hidden': true },
              h('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' },
                h('rect', { x: 7, y: 2, width: 10, height: 20, rx: 2.5 }),
                h('path', { d: 'M11 18h2' }))),
            h('div', { className: 'dop-mobile-hero-copy' },
              h('div', { className: 'dop-mobile-hero-title' },
                h('h2', null, '手机绑定'),
                h('span', { className: `dop-mobile-pill ${statusTone}` }, computerStatus)),
              h('p', { className: 'dop-mobile-hero-sub' }, '配对手机后，可在移动端远程查看画布任务、接收交付通知与审批生成。'))),
          h('div', { className: 'dop-mobile-actions' },
            needsLogin ? button('登录账户', onLogin, 'is-primary')
              : enabled ? h(React.Fragment, null,
                button('关闭手机访问', () => action({ action: 'disable' })),
                authorizationRequired
                  ? button(busy ? '正在重新授权…' : retrySeconds > 0 ? `${retrySeconds} 秒后重试` : '重新授权这台电脑', reauthorize, 'is-primary', retrySeconds > 0)
                  : button(pairing ? '更新配对码' : '配对手机', () => action({ action: 'pair' }), 'is-primary', pairingPending))
              : state && userId && button(busy ? '正在开启…' : retrySeconds > 0 ? `${retrySeconds} 秒后重试` : '开启手机访问', () => action({ action: 'enable', serverUrl: defaultMobileServerUrl, userId }), 'is-primary', retrySeconds > 0))),
        (authorizationRequired || error || statusError || formUnavailable || (needsLogin && newApiNotice)) &&
          h('div', { className: 'dop-mobile-feedback' },
            authorizationRequired && h('p', null, mobileAuthorizationMessage),
            error && h('p', { role: 'alert' }, error.message),
            !error && needsLogin && newApiNotice && h('p', { role: 'alert' }, newApiNotice),
            formUnavailable && h('p', { role: 'alert' }, '无法读取账户登录状态。'),
            statusError && h('p', { role: 'alert' }, statusError),
            statusError && !authorizationRequired && button('重试', () => refresh(), 'is-small')),
        pairingMessage && enabled && h('p', { role: 'status' }, pairingMessage),
        enabled && !authorizationRequired && pairing && h('section', { className: 'dop-mobile-pairing', 'aria-label': '配对手机' },
          h('div', { className: 'dop-mobile-qr' }, secondsLeft > 0
            ? h('img', { src: pairing.qr, alt: '手机配对二维码' })
            : h('p', null, busy ? '正在刷新…' : '配对码已过期')),
          h('div', { className: 'dop-mobile-pairing-copy' },
            h('h3', null, '使用手机 App 扫码'),
            h('p', null, pairingPending ? '已扫码，请在下方确认手机。' : '用同一账号登录手机 App。二维码到期后自动刷新。'),
            secondsLeft > 0 && h('span', { className: 'dop-mobile-pill is-pending' }, `有效期 ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`),
            h('div', { className: 'dop-mobile-actions' },
              secondsLeft > 0 && !pairingPending && button('复制配对码', () => navigator.clipboard.writeText(pairing.uri).catch(() => setError({ message: '复制失败，请使用二维码。' })), 'is-small'),
              button('关闭二维码', () => updatePairing(null), 'is-small')))),
        enabled && !authorizationRequired && h(WechatSyncSettings, { remote, userId, clients }),
        h('div', { className: 'dop-mobile-grid' },
          h('section', { className: 'dop-mobile-devices', 'aria-label': '同账号电脑' },
            h('div', { className: 'dop-mobile-section-head' },
              h('h3', null, '同账号电脑'),
              h('span', { className: 'dop-mobile-count' }, computerCount)),
            h('ul', { role: 'list' },
              !computers?.some(item => item.deviceId === currentDeviceId) &&
                deviceRow({ key: 'computer', deviceId: currentDeviceId, name: '这台电脑', status: computerStatus, tone: computerOnline ? 'is-online' : '', computer: true }),
              ...(computers || []).slice().sort((a, b) => Number(b.deviceId === currentDeviceId) - Number(a.deviceId === currentDeviceId)
                || a.name.localeCompare(b.name) || a.deviceId.localeCompare(b.deviceId))
                .map(item => deviceRow({ ...item, key: item.deviceId, isCurrent: item.deviceId === currentDeviceId, computer: true, editable: true,
                  platform: platformName(item.platform), status: item.deviceId === currentDeviceId ? computerStatus : deviceStatus(item),
                  tone: !statusError && (item.deviceId === currentDeviceId ? computerOnline : item.online) ? 'is-online' : '' }))),
            enabled && !authorizationRequired && !statusError && !computers &&
              h('p', { className: 'dop-mobile-empty' }, '中继服务更新后可查看其他电脑并编辑设备名称。')),
          h('section', { className: 'dop-mobile-devices', 'aria-label': '本机配对的手机' },
            h('div', { className: 'dop-mobile-section-head' },
              h('h3', null, '本机配对的手机'),
              h('span', { className: 'dop-mobile-count' }, phoneCount)),
            h('ul', { role: 'list' },
              ...pending.map(item => deviceRow({ key: `pending-${item.id}`, deviceId: item.client.deviceId, name: item.client.name,
                platform: platformName(item.client.platform), status: '待确认配对', tone: 'is-pending',
                controls: [
                  button('拒绝', () => action({ action: 'decision', id: item.id, approve: false }), 'is-small'),
                  button('允许配对', () => action({ action: 'decision', id: item.id, approve: true }), 'is-small'),
                ] })),
              ...clients.map(item => deviceRow({ ...item, key: `client-${item.deviceId}`, editable: !!computers,
                platform: platformName(item.platform), status: deviceStatus(item), tone: item.online && !statusError ? 'is-online' : '',
                controls: [button('撤销访问', () => action({ action: 'revoke', id: item.deviceId }), 'is-small')] }))),
            !pending.length && !clients.length && !statusError && !authorizationRequired && (state || needsLogin) &&
              h('p', { className: 'dop-mobile-empty' }, needsLogin ? '登录后可配对手机' : enabled ? '暂无已配对手机' : '开启手机访问后可配对手机'))))
    }

    function createIntegratedHome(posters) {
      return function IntegratedHome(props) {
        const [screen, setScreen] = React.useState('home')
        const [visited, setVisited] = React.useState([])
        const [returnToMobile, setReturnToMobile] = React.useState(false)
        const release = React.useSyncExternalStore(subscribePluginRelease, getPluginRelease, getPluginRelease)
        const { progress } = React.useSyncExternalStore(subscribeUpdateProgress, getUpdateActivity, getUpdateActivity)
        const hasUpdate = Boolean(release?.available && !release.linked && !progress && !readPendingUpdate() && !uninstallScheduled)
        const open = (key, fromMobile = false) => {
          const login = props.onLogin || openPluginGateway
          if (key === 'gateway' && !props.form.getSnapshot().value?.newApiAccount?.id && login) { login(); return }
          setVisited(old => old.includes(key) ? old : [...old, key]); setReturnToMobile(fromMobile); setScreen(key)
        }
        React.useEffect(() => { if (props.openSettings && props.WorkbenchSettings) { open(props.openSettings === 'management' ? 'management' : 'workbench'); props.onSettingsOpened?.() } }, [props.openSettings, props.WorkbenchSettings])
        const [loginRequest, setLoginRequest] = React.useState(null)
        React.useEffect(() => {
          if (!props.gatewayRequest) return
          setLoginRequest(props.gatewayRequest)
          open('gateway')
          props.onGatewayOpened()
        }, [props.gatewayRequest])
        return h('div', { className: screen === 'gateway' ? 'operation-shell is-model-config' : 'operation-shell' },
          h('style', null, `
            .operation-shell{max-width:960px;color:var(--dsw-alias-label-primary,#1b2230);font:var(--dsw-font-s-14,14px/22px sans-serif)}
            .operation-shell.is-model-config{max-width:760px;height:100%;max-height:100dvh;display:flex;flex-direction:column}
            .is-model-config > .operation-backbar{flex:none}
            .operation-model-config:not([hidden]),.operation-model-config > .media-settings,.operation-model-config [role=tabpanel]:not([hidden]),.operation-model-config .media-section{display:flex;flex:1 1 auto;flex-direction:column;min-height:0}
            .operation-model-config > .media-settings{overflow-y:auto}
            .operation-model-config .media-settings > :not([role=tabpanel]),.operation-model-config .media-section > :not(.model-catalog-list,.media-card-list){flex:none}
            .operation-model-config .media-section > :is(.model-catalog-list,.media-card-list){min-height:0;overflow-y:auto;overscroll-behavior-y:contain;scrollbar-gutter:stable}
            .operation-model-config [role=tabpanel]:has(.media-section){min-height:9rem}
            .operation-model-config .media-card-list .media-model-list{max-height:none;overflow:visible}
            @media(max-height:750px){
              .is-model-config > .operation-backbar{padding-top:4px}
              .is-model-config .operation-back{padding-block:3px}
              .operation-model-config > .media-settings{padding-block:8px}
              .operation-model-config .media-newapi{margin-top:8px;padding-block:10px}
              .operation-model-config .media-tabs{margin-top:8px}
              .operation-model-config .media-section{margin-top:12px}
              .operation-model-config .media-heading{margin-bottom:6px}
              .operation-model-config .model-catalog-filters{margin-block:6px}
            }
            .operation-landing{padding:28px 28px 40px}.operation-landing h2,.operation-landing p{margin:0}.operation-landing-head{margin-bottom:24px}.operation-landing h2{font-size:26px;font-weight:500;line-height:34px;letter-spacing:-.03em;color:var(--dsw-alias-label-primary,#1b2230)}.operation-landing-sub{margin-top:6px!important;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#5f6776)}
            .operation-bento{display:grid;grid-template-columns:1.06fr 1fr 1fr;grid-template-rows:224px 212px;gap:16px}
            .operation-bento:not(.has-workbench) .operation-card-mgmt{grid-column:2 / 4}
            .operation-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-width:0;padding:24px 26px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 6%,transparent);border-radius:22px;overflow:hidden;background:var(--dsw-alias-bg-layer-1,#ffffff);color:var(--dsw-alias-label-primary,#1b2230);text-align:left;font:inherit;cursor:pointer;box-shadow:0 2px 10px -4px rgba(15,23,42,.05);transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s cubic-bezier(.22,1,.36,1),border-color .28s cubic-bezier(.22,1,.36,1)}
            .operation-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 12%,transparent);box-shadow:0 20px 44px -26px rgba(15,23,42,.18),0 2px 6px rgba(15,23,42,.04)}
            .operation-card:active{transform:translateY(0)}.operation-card:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px}
            .operation-card-tall{grid-column:1 / 2;grid-row:1 / 3;background:var(--dsw-alias-bg-layer-1,#eef0f4);color:var(--dsw-alias-label-primary,#1b2230)}
            .operation-card-wide{grid-column:2 / 4;grid-row:1 / 2;background:var(--dsw-alias-bg-layer-1,#f1f3f6);color:var(--dsw-alias-label-primary,#1b2230)}
            .operation-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none;transition:transform .7s cubic-bezier(.22,1,.36,1)}
            body[data-ds-dark-theme] .operation-art{filter:invert(.91) hue-rotate(180deg) brightness(.88) contrast(1.06);opacity:.78}
            .operation-card:hover .operation-art{transform:scale(1.035)}
            .operation-art-tall{object-position:center 44%}.operation-art-wide{object-position:right center}
            .operation-veil{position:absolute;inset:0;z-index:1;pointer-events:none;--op-surface:var(--dsw-alias-bg-layer-1,#ffffff)}
            .operation-veil-tall{background:linear-gradient(180deg,color-mix(in srgb,var(--op-surface) 64%,transparent) 0%,transparent 24%,transparent 54%,color-mix(in srgb,var(--op-surface) 86%,transparent) 76%,color-mix(in srgb,var(--op-surface) 97%,transparent) 100%)}
            .operation-veil-wide{background:linear-gradient(90deg,color-mix(in srgb,var(--op-surface) 95%,transparent) 0%,color-mix(in srgb,var(--op-surface) 82%,transparent) 40%,color-mix(in srgb,var(--op-surface) 22%,transparent) 64%,transparent 82%)}
            .operation-z{position:relative;z-index:2}
            .operation-micro-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%}
            .operation-micro{font-size:10.5px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-secondary,#8f97a6);opacity:.82;font-variant-numeric:tabular-nums}
            .operation-card-tall strong,.operation-card-wide strong{display:block;font-size:21px;font-weight:500;line-height:1.28;letter-spacing:-.025em;color:var(--dsw-alias-label-primary,#1b2230)}
            .operation-card-sq strong{display:block;font-size:16px;font-weight:500;line-height:1.35;letter-spacing:-.02em;color:var(--dsw-alias-label-primary,#1b2230)}
            .operation-desc{display:block;margin-top:7px;font-size:13px;line-height:1.58;color:var(--dsw-alias-label-secondary,#5f6776)}
            .operation-tall-bottom{margin-top:auto;width:100%}
            .operation-wide-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;width:100%}
            .operation-wide-copy{max-width:265px}
            .operation-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin-top:16px}
            .operation-foot-label{font-size:12px;color:var(--dsw-alias-label-secondary,#5f6776)}
            .operation-foot-link{font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary,#1b2230)}
            .operation-orb{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 7%,transparent);color:var(--dsw-alias-label-primary,#1b2230);font-size:14px;line-height:1;flex:none;transition:background .2s cubic-bezier(.22,1,.36,1),transform .24s cubic-bezier(.22,1,.36,1)}
            .operation-orb.is-lg{width:38px;height:38px;font-size:15px}
            .operation-orb-glass{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#ffffff) 82%,transparent);color:var(--dsw-alias-label-primary,#1b2230);border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 8%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(15,23,42,.08)}
            .operation-card:hover .operation-orb{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1b2230) 13%,transparent);transform:translate(1px,-1px)}
            .operation-card:hover .operation-orb-glass{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#ffffff) 95%,transparent)}
            .operation-center-orb{display:flex;align-items:center;justify-content:center;flex:1;padding:6px 0}
            .operation-card-center .operation-center-copy{text-align:center;width:100%}.operation-card-center .operation-desc{margin-top:4px;font-size:12px}
            .operation-card-mgmt.is-update-available{background:#32170e;border-color:#ff743166;color:#fff}
            .operation-card-mgmt.is-update-available:hover{border-color:#ff7431}
            .operation-update-waves{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 20% 0%,#ffac72,transparent 58%),radial-gradient(ellipse at 100% 48%,#ff7431,transparent 70%),#6b2c16}
            .operation-update-waves canvas{display:block;width:100%;height:100%}
            .operation-update-waves::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#26110938,transparent 40%,#210e08e8)}
            .is-update-available .operation-micro{color:#fff;opacity:.85}
            .is-update-available .operation-micro-row{flex-wrap:wrap;gap:6px}
            .is-update-available .operation-center-copy strong{color:#fff}
            .is-update-available .operation-desc{color:#ffe4d5;overflow-wrap:anywhere}
            .is-update-available .operation-orb,.is-update-available:hover .operation-orb{background:#2c140d99;color:#fff;border:1px solid #ffffff38}
            .operation-update-badge{max-width:75%;padding:3px 8px;border:1px solid #ffffff38;border-radius:20px;background:#30170dbf;color:#fff;font-size:10.5px;line-height:16px;overflow-wrap:anywhere;text-align:center}
            .operation-arrow{flex:none;font-size:14px;color:#8f97a6;transition:transform .22s cubic-bezier(.22,1,.36,1),color .22s}
            .operation-card:hover .operation-arrow{color:var(--dsw-alias-label-primary,#1b2230);transform:translate(1.5px,-1.5px)}
            .operation-backbar{padding:24px 24px 0}.operation-back{padding:6px 0;border:0;background:none;color:var(--dsw-alias-label-secondary,#6b7280);font:inherit;cursor:pointer}.operation-back:hover{color:var(--dsw-alias-label-primary,inherit)}.operation-back:focus-visible{outline:2px solid var(--dsw-alias-brand-text,#4263d9);outline-offset:3px;border-radius:2px}
            .operation-management{padding:24px}.operation-management h2{margin:0;font-size:24px;line-height:32px}.operation-management .media-update{margin-top:20px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#ddd);border-radius:12px}.operation-management .media-update-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.operation-management .media-update p{margin:6px 0 0;color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px;line-height:20px}.operation-management .media-form-button{flex-shrink:0;white-space:nowrap;padding:8px 14px;border:1px solid var(--dsw-alias-border-l3,#ddd);border-radius:8px;background:transparent;color:inherit;cursor:pointer;font:inherit}.operation-management .media-form-button:disabled{opacity:.5;cursor:not-allowed}.operation-management .media-form-primary{background:var(--dsw-alias-brand-primary,#4d6bfe);border-color:transparent;color:white}.operation-management .media-release-notes{margin-top:16px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l3,#ddd)}.operation-management .media-release-notes pre{font:inherit;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}.operation-management .media-release-notes a{font-size:13px;color:var(--dsw-alias-brand-text,#4263d9)}.operation-management .media-update-message{overflow-wrap:anywhere;white-space:pre-wrap}
            @media(max-width:740px){.operation-landing{padding:20px}.operation-backbar{padding:16px 16px 0}.operation-bento{grid-template-columns:1fr;grid-template-rows:auto;gap:14px}.operation-card-tall,.operation-card-wide,.operation-bento:not(.has-workbench) .operation-card-mgmt{grid-column:auto;grid-row:auto}.operation-card-tall{min-height:320px}.operation-card-wide{min-height:200px}.operation-card-sq{min-height:176px}}
            @media(max-width:360px){.operation-management{padding:16px}.operation-management .media-update-head{align-items:flex-start;flex-direction:column}}
            @media(prefers-reduced-motion:reduce){.operation-card,.operation-art,.operation-orb,.operation-arrow{transition:none}}
          `),
          h('section', { className: 'operation-landing', hidden: screen !== 'home' },
            h('div', { className: 'operation-landing-head' },
              h('h2', null, '工具'),
              h('p', { className: 'operation-landing-sub' }, '模型、移动端协同与工作台核心配置')),
            h('div', { className: props.WorkbenchSettings ? 'operation-bento has-workbench' : 'operation-bento' },
              h('button', { type: 'button', className: 'operation-card operation-card-tall', onClick: () => open('gateway') },
                h('img', { className: 'operation-art operation-art-tall', src: posters.toolGateway || posters.gateway, alt: '', draggable: false }),
                h('span', { className: 'operation-veil operation-veil-tall', 'aria-hidden': true }),
                h('div', { className: 'operation-micro-row operation-z' },
                  h('span', { className: 'operation-micro' }, '01 /'),
                  h('span', { className: 'operation-micro' }, 'Model Engine')),
                h('div', { className: 'operation-tall-bottom operation-z' },
                  h('strong', null, '模型配置'),
                  h('span', { className: 'operation-desc' }, '统一管理对话、图像、视频与语音生成模型，切换渠道与状态。'),
                  h('div', { className: 'operation-foot' },
                    h('span', { className: 'operation-foot-label' }, '模型与渠道'),
                    h('span', { className: 'operation-orb operation-orb-glass', 'aria-hidden': true }, '↗')))),
              h('button', { type: 'button', className: 'operation-card operation-card-wide', onClick: () => open('mobile') },
                h('img', { className: 'operation-art operation-art-wide', src: posters.toolMobile || posters.mobile, alt: '', draggable: false }),
                h('span', { className: 'operation-veil operation-veil-wide', 'aria-hidden': true }),
                h('div', { className: 'operation-wide-top operation-z' },
                  h('div', { className: 'operation-wide-copy' },
                    h('strong', null, '手机绑定'),
                    h('span', { className: 'operation-desc' }, '扫码配对移动端，随时远程查看任务并下发创作指令。')),
                  h('span', { className: 'operation-micro' }, '02 /')),
                h('div', { className: 'operation-foot operation-z' },
                  h('span', { className: 'operation-foot-label' }, '移动端协同'),
                  h('span', { className: 'operation-orb operation-orb-glass', 'aria-hidden': true }, '↗'))),
              props.WorkbenchSettings && h('button', { type: 'button', className: 'operation-card operation-card-sq', onClick: () => open('workbench') },
                h('div', { className: 'operation-micro-row' },
                  h('span', { className: 'operation-micro' }, 'Workspace'),
                  h('span', { className: 'operation-micro' }, '03 /')),
                h('div', { style: { marginTop: 18 } },
                  h('strong', null, '工作台设置'),
                  h('span', { className: 'operation-desc' }, '输出目录、画幅与默认偏好。')),
                h('div', { className: 'operation-foot' },
                  h('span', { className: 'operation-foot-link' }, '进入设置'),
                  h('span', { className: 'operation-arrow', 'aria-hidden': true }, '↗'))),
              h('button', { type: 'button', className: 'operation-card operation-card-sq operation-card-center operation-card-mgmt' + (hasUpdate ? ' is-update-available' : ''), onClick: () => open('management') },
                hasUpdate && h(PluginUpdateWaves, { active: props.active !== false && screen === 'home' }),
                h('div', { className: 'operation-micro-row operation-z' },
                  h('span', { className: 'operation-micro' }, 'Plugins'),
                  hasUpdate ? h('span', { className: 'operation-update-badge' }, `新版本 v${release.latest}`)
                    : h('span', { className: 'operation-micro' }, props.WorkbenchSettings ? '04 /' : '03 /')),
                h('div', { className: 'operation-center-orb operation-z' },
                  h('span', { className: 'operation-orb is-lg', 'aria-hidden': true }, '↗')),
                h('div', { className: 'operation-center-copy operation-z' },
                  h('strong', null, '插件管理'),
                  h('span', { className: 'operation-desc' }, hasUpdate ? '发现新版本，点击查看更新' : '版本与扩展状态管理'))))),
          screen !== 'home' && h('div', { className: 'operation-backbar' }, h('button', { type: 'button', className: 'operation-back', onClick: () => setScreen(screen === 'gateway' && returnToMobile ? 'mobile' : 'home') }, screen === 'gateway' && returnToMobile ? '← 返回手机绑定' : '← 返回 deepOperation')),
          screen === 'mobile' && h(MobileBinding, { mediaForm: props.form, onLogin: () => open('gateway', true) }),
          visited.includes('gateway') && h('div', { className: 'operation-model-config', hidden: screen !== 'gateway' }, h(MediaSettings, { ...props, title: '模型配置', showManagement: false, loginRequest })),
          visited.includes('workbench') && props.WorkbenchSettings && h('div', { hidden: screen !== 'workbench' }, h(props.WorkbenchSettings, { DefaultModels: props.defaultModels, active: props.active && screen === 'workbench' })),
          visited.includes('management') && h('div', { className: 'operation-management', hidden: screen !== 'management' }, h('h2', null, '插件管理'), h(InstallationConsent, {form:props.form}), h(UpdatePanel)))
      }
    }

    // Original shader: slow, domain-warped orange ribbons, confined to the update card.
    // The CSS underneath is also the static fallback for reduced motion or unavailable WebGL.
    function PluginUpdateWaves({ active }) {
      const canvasRef = React.useRef(null)
      React.useEffect(() => {
        const canvas = canvasRef.current
        if (!active || !canvas) return
        let gl
        try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }) } catch { return }
        if (!gl) return
        const shaders = [], program = gl.createProgram(), buffer = gl.createBuffer()
        const compile = (type, source) => {
          const shader = gl.createShader(type)
          if (!shader) return null
          shaders.push(shader)
          gl.shaderSource(shader, source); gl.compileShader(shader)
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null
          gl.attachShader(program, shader)
          return shader
        }
        const dispose = () => {
          if (buffer) gl.deleteBuffer(buffer)
          if (program) gl.deleteProgram(program)
          for (const shader of shaders) gl.deleteShader(shader)
        }
        if (!program || !buffer || !compile(gl.VERTEX_SHADER, `
          attribute vec2 position;
          void main() { gl_Position = vec4(position, 0.0, 1.0); }
        `) || !compile(gl.FRAGMENT_SHADER, `
          precision mediump float;
          uniform vec2 resolution;
          uniform float time;
          void main() {
            vec2 p = (gl_FragCoord.xy / resolution - 0.5) * 2.0;
            p.x *= resolution.x / resolution.y;
            float t = time * 0.18;
            vec2 q = p;
            for (int i = 0; i < 4; i++) {
              float layer = float(i) + 1.0;
              q += 0.38 * vec2(sin(q.y * 1.7 + t + layer * 1.4), cos(q.x * 1.4 - t * 0.8 + layer));
            }
            float wave = sin(q.x * 2.6 + q.y * 1.8 + sin(q.y * 2.0 - t) + t);
            float fold = pow(0.5 + 0.5 * wave, 1.6);
            vec3 orange = vec3(1.0, 0.454902, 0.192157); // #FF7431
            vec3 color = mix(vec3(0.12, 0.035, 0.018), orange, smoothstep(0.08, 0.84, fold));
            color = mix(color, vec3(1.0, 0.76, 0.49), pow(fold, 10.0) * 0.72);
            gl_FragColor = vec4(color, 1.0);
          }
        `)) { dispose(); return }
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return }
        gl.useProgram(program)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const position = gl.getAttribLocation(program, 'position')
        gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
        const resolution = gl.getUniformLocation(program, 'resolution'), time = gl.getUniformLocation(program, 'time')
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
        let frame = 0, lastFrame = 0, elapsed = 0, visible = typeof IntersectionObserver === 'undefined', lost = false
        const draw = () => {
          if (lost || !canvas.width || !canvas.height) return
          gl.viewport(0, 0, canvas.width, canvas.height)
          gl.uniform2f(resolution, canvas.width, canvas.height); gl.uniform1f(time, elapsed)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
        }
        const stop = () => { cancelAnimationFrame(frame); frame = 0; lastFrame = 0 }
        const tick = now => {
          frame = requestAnimationFrame(tick)
          if (lastFrame && now - lastFrame < 1000 / 30) return
          if (lastFrame) elapsed += Math.min(now - lastFrame, 100) / 1000
          lastFrame = now
          draw()
        }
        const resume = () => {
          stop()
          if (lost || document.hidden || !visible) return
          draw()
          if (!reduced.matches) frame = requestAnimationFrame(tick)
        }
        const resize = () => {
          const { width, height } = canvas.getBoundingClientRect()
          const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
          canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio))
          resume()
        }
        const contextLost = event => { event.preventDefault(); lost = true; stop(); canvas.style.opacity = '0' }
        const resizeObserver = new ResizeObserver(resize)
        const intersection = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting; resume()
        }) : null
        resizeObserver.observe(canvas); intersection?.observe(canvas)
        document.addEventListener('visibilitychange', resume)
        reduced.addEventListener('change', resume)
        canvas.addEventListener('webglcontextlost', contextLost)
        resize()
        return () => {
          stop(); resizeObserver.disconnect(); intersection?.disconnect()
          document.removeEventListener('visibilitychange', resume)
          reduced.removeEventListener('change', resume)
          canvas.removeEventListener('webglcontextlost', contextLost)
          dispose()
        }
      }, [active])
      return h('span', { className: 'operation-update-waves', 'aria-hidden': true }, h('canvas', { ref: canvasRef }))
    }

    function help(name, text) {
      if (!text) return null
      return h(Tooltip, { label: text, side: 'top', delayMs: 120, focusDelayMs: 0, openOnClick: true, portal: true },
        h('button', { type: 'button', className: 'model-help-trigger', 'aria-label': name + '说明' }, '?'))
    }
    const catalogKinds = { chat: '对话', image: '图片生成', video: '视频生成', audio: '语音合成', asr: '语音识别', embedding: '向量化（Embedding）', rerank: '重排（Rerank）', ocr: '文字识别', other: '其他' }
    const inputNames = { text: '文本', image: '图片', audio: '音频', video: '视频', file: '文件' }
    function inputLabel(inputs) {
      if (!inputs?.length) return '输入未声明'
      return (inputs.length > 1 ? '多模态' : '单模态') + ' · ' + inputs.map(v => inputNames[v] || v).join(' / ')
    }
    function CatalogModels({ account }) {
      const [query, setQuery] = React.useState('')
      const [kind, setKind] = React.useState('')
      const [modality, setModality] = React.useState('')
      const rows = Object.entries(account?.modelDetails || {})
      const visible = rows.filter(([id, entry]) => {
        const count = entry.inputs?.length || 0
        const mode = count > 1 ? 'multi' : count === 1 ? 'single' : 'unknown'
        return (!kind || kind === entry.category) && (!modality || modality === mode) &&
          (!query.trim() || [id, entry.description, catalogKinds[entry.category]].some(text => text?.toLowerCase().includes(query.trim().toLowerCase())))
      })
      return h('section', { className: 'media-section' },
        h('div', { className: 'media-heading' }, h('h3', null, '模型目录', help('输入能力', '按中转站公布的输入、已知模型规格或视频接口支持的素材类型区分。缺少依据时显示“输入未声明”。'))),
        h('div', { className: 'model-catalog-filters' },
          h('input', { type: 'search', 'aria-label': '搜索模型目录', placeholder: '搜索型号或用途', value: query, onChange: e => setQuery(e.target.value) }),
          h('select', { 'aria-label': '模型用途', value: kind, onChange: e => setKind(e.target.value) }, h('option', { value: '' }, '全部用途'), Object.entries(catalogKinds).map(([id, label]) => h('option', { key: id, value: id }, label))),
          h('select', { 'aria-label': '输入模态', value: modality, onChange: e => setModality(e.target.value) }, [['', '全部输入'], ['multi', '多模态'], ['single', '单模态'], ['unknown', '输入未声明']].map(([value,label]) => h('option', { key: value, value }, label)))),
        visible.length ? h('ul', { className: 'model-catalog-list', 'aria-label': '模型目录结果', tabIndex: 0 }, visible.map(([id, entry]) =>
          h('li', { key: id }, h('img', { className: 'media-model-logo', alt: '', src: entry.iconUrl, loading: 'lazy' }),
            h('div', null, h('strong', null, id), h('small', null, (catalogKinds[entry.category] || '其他') + ' · ' + inputLabel(entry.inputs))),
            help(id, entry.description)))) : h('p', { className: 'media-empty' }, rows.length ? '没有匹配的模型。' : '登录并同步后可查看模型目录。'))
    }

    function managedFieldLabel(value) {
      if (/^DEEPIMAGE_NEWAPI_\d+$/.test(value)) return '账户凭据'
      if (/^(?:deepimage-newapi-\d+-|newapi:\d+:)/.test(value)) return '账户同步的服务商'
      return ''
    }
    // The generated reference stays in the configuration unless the user enters a replacement.
    function providerFieldValue(current, saved, required, onChange) {
      const placeholder = managedFieldLabel(saved)
      const useSaved = placeholder && current === saved
      return { value: useSaved ? '' : current, placeholder: placeholder || undefined, required: required && !useSaved,
        onChange: event => onChange(event.target.value || (placeholder ? saved : '')) }
    }

    function TextModelSettings({ modelForm, modelSnapshot, credentials, account, embedded = false }) {
      const [editor, setEditor] = React.useState(null)
      const [secret, setSecret] = React.useState('')
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [openMenu, setOpenMenu] = React.useState(null)
      const providers = modelSnapshot.value?.providers || {}
      const start = (id, data) => {
        setEditor({ original: id || '', revision: modelSnapshot.revision, id: id || '', name: data?.displayName || '', endpoint: data?.baseURL || '', api: !data?.api || data.api === 'openai-completions' ? 'openai-responses' : data.api, ref: data?.apiKeyEnv || '', models: (data?.models || []).map(model => model.id).join('\n') })
        setSecret(''); setError('')
      }
      const field = (key, label, options = {}) => {
        const saved = key === 'ref' ? providers[editor.original]?.apiKeyEnv : key === 'id' ? editor.original : undefined
        return h('label', { key }, label, h('input', { disabled: options.disabled, ...providerFieldValue(editor[key], saved, options.required, value => setEditor(old => ({ ...old, [key]: value }))) }))
      }
      const save = async event => {
        event.preventDefault()
        if (busy || !editor) return
        setError('')
        let saving = false
        try {
          const id = editor.id.trim(), ref = editor.ref.trim(), models = [...new Set(editor.models.split(/[\n,，]+/).map(x => x.trim()).filter(Boolean))]
          if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id)) throw new Error('服务商 ID 只能包含字母、数字、点、下划线和连字符。')
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(ref)) throw new Error('凭据引用只能包含字母、数字和下划线，且不能以数字开头。')
          if (!models.length) throw new Error('请至少填写一个模型 ID。')
          if (id !== editor.original && providers[id]) throw new Error('服务商 ID 已存在。')
          const url = new URL(editor.endpoint)
          if (url.username || url.password || url.hash || (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) throw new Error('模型地址需要使用 HTTPS 或本机 HTTP，且不能包含账户信息。')
          if (account?.modelDetails && url.origin === newApiBase) {
            const incompatible = models.filter(model => {
              const category = account.modelDetails[model]?.category
              return category && category !== 'chat'
            })
            if (incompatible.length) throw new Error('DeepSeek Harness 仅配置对话模型，请移除：' + incompatible.join('、'))
          }
          const old = providers[editor.original] || {}
          let next = { ...old, displayName: editor.name.trim() || id, baseURL: editor.endpoint.trim().replace(/\/+$/, ''), apiKeyEnv: ref, defaultContextWindow: old.defaultContextWindow || 32768, defaultMaxTokens: old.defaultMaxTokens || 4096, models: models.map(model => (old.models || []).find(row => row.id === model) || { id: model }) }
          next.api = editor.api && editor.api !== 'openai-completions' ? editor.api : 'openai-responses'
          if(next.api === 'openai-responses')next=responsesProfile(next)
          saving = true
          setBusy(true)
          if (secret) { const result = await credentials.set(ref, secret); if (!result.ok) throw new Error(result.error?.message || '密钥保存失败。') }
          const ops = [{ op: 'set', path: ['providers', id], value: next }]
          if (editor.original && editor.original !== id) ops.push({ op: 'unset', path: ['providers', editor.original] })
          if (!await modelForm.mutate(ops, editor.revision)) throw new Error('配置未保存，请重新打开后再试。')
          setEditor(null); setSecret('')
        } catch (err) {
          const message = err.message || String(err)
          setError(message)
          if (saving) notifyOperationError('保存文本模型失败', message)
        } finally { setBusy(false) }
      }
      const remove = async id => {
        if (busy) return
        setBusy(true); setError('')
        try { if (!await modelForm.mutate([{ op: 'unset', path: ['providers', id] }], modelSnapshot.revision)) throw new Error('删除未保存，请刷新后重试。') }
        catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      if (modelSnapshot.status !== 'ready') return h('p', null, '文本模型配置暂不可用。')
      if (editor) return h('form', { className: 'media-form', onSubmit: save },
        h('h3', null, editor.original ? '编辑文本服务商' : '添加文本服务商'),
        field('id', '服务商 ID', { required: true, disabled: Boolean(editor.original) }), field('name', '显示名称'), field('endpoint', 'API 基础地址（例如 https://example.com/v1）', { required: true }),
        h('div', { className: 'md-field' }, h('span', null, '接口类型', help('接口类型', '默认使用 OpenAI Responses，支持流式输出与工具调用。')), h('select', { 'aria-label': '接口类型', value: editor.api, onChange: e => setEditor(old => ({ ...old, api: e.target.value })) }, h('option', { value: 'openai-responses' }, 'OpenAI Responses'), h('option', { value: 'anthropic-messages' }, 'Anthropic Messages'), (hostSupportsGoogle() || editor.api === 'google-generative-ai') && h('option', { value: 'google-generative-ai' }, 'Google Gemini'), editor.api && !chatRoutes.some(route => route.api === editor.api) && h('option', { value: editor.api }, `当前配置：${editor.api}`))),
        field('ref', '凭据引用名称', { required: true }), h('label', null, 'API Key（留空使用已有凭据）', h('input', { type: 'password', autoComplete: 'new-password', value: secret, onChange: e => setSecret(e.target.value) })),
        h('label', null, '模型 ID（每行一个）', h('textarea', { required: true, value: editor.models, onChange: e => setEditor(old => ({ ...old, models: e.target.value })) })),
        error && h('p', { className: 'media-error', role: 'alert' }, error), h('div', { className: 'media-form-actions' }, h('button', { type: 'button', className: 'media-form-button', onClick: () => { setEditor(null); setSecret(''); setError('') } }, '取消'), h('button', { type: 'submit', className: 'media-form-button media-form-primary', disabled: busy || !modelSnapshot.writable }, busy ? '保存中…' : '保存')))
      return h('section', { className: 'media-section' }, h('div', { className: 'media-heading' }, h('div', null, h('h3', null, '对话模型', help('接口协议', '账户同步的对话和视觉模型统一使用 Responses。自建服务商默认使用 Responses。'))), h('button', { type: 'button', className: 'media-add', disabled: !modelSnapshot.writable, onClick: () => start('', null) }, '+ 添加服务商')),
        error && h('p', { className: 'media-error', role: 'alert' }, error),
        Object.entries(providers).length ? h('div', { className: 'media-card-list', role: 'region', 'aria-label': '对话服务商列表', tabIndex: 0 }, Object.entries(providers).map(([id, provider]) => h('article', { className: 'media-card', key: id }, h('div', { className: 'media-card-body' }, h('div', { className: 'media-card-identity' }, h('strong', null, provider.displayName || managedFieldLabel(id) || id)), h('div', { className: 'media-card-meta' }, h('details', null, h('summary', null, `${(provider.models || []).length} 个模型`), h('ul', { className: 'media-model-list' }, (provider.models || []).map(model => {
              const details = account && provider.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + account.id && account.modelDetails?.[model.id]
              return h('li', { key: model.id }, h('img', { className: 'media-model-logo', src: details?.iconUrl || '/media-desk/assets/model-icon-generic.svg', loading: 'lazy', alt: '' }), h('div', null, model.name || model.id, help(model.name || model.id, details?.description), h('small', null, inputLabel(details?.inputs || model.input))))
            }))))), h('div', { className: 'media-card-actions' }, h('button', { type: 'button', className: 'media-edit', disabled: busy || !modelSnapshot.writable, onClick: () => start(id, provider) }, '编辑'), h(Menu, { open: openMenu === id, onClose: () => setOpenMenu(null), align: 'end', portal: !embedded, autoFocus: true, anchor: h('button', { type: 'button', className: 'media-more', disabled: busy || !modelSnapshot.writable, 'aria-label': `${provider.displayName || managedFieldLabel(id) || id} 的更多操作`, 'aria-haspopup': 'menu', 'aria-expanded': openMenu === id, onClick: () => setOpenMenu(current => current === id ? null : id) }, '•••') }, h(MenuItemButton, { onSelect: () => { setOpenMenu(null); remove(id) } }, '删除服务商')))))) : h('div', { className: 'media-empty' }, '暂无文本服务商。'))
    }

    function DeskModelDefaults({ value, onChange, catalog, loading, translate = value => value }) {
      const saved = value.text
      const owner = /^deepimage-newapi-(\d+)-/.exec(saved?.provider)?.[1]
      const currentRoute = owner && catalog?.providers?.find(row => row.provider.startsWith('deepimage-newapi-' + owner + '-') && row.models.some(model => model.id === saved.model))
      const text = saved ? JSON.stringify([currentRoute?.provider || saved.provider, saved.model]) : ''
      const textChoices = (catalog?.providers || []).flatMap(provider => provider.models.map(model => ({ inputs: model.inputs, description: model.description, iconUrl: model.iconUrl, value: JSON.stringify([provider.provider, model.id]), label: `${provider.name || provider.provider} · ${model.name}`, available: model.available })))
      const currentText = value.text ? `${managedFieldLabel(value.text.provider) || value.text.provider} · ${value.text.model}` : ''
      const mediaChoices = kind => (catalog?.media?.[kind] || []).map(model => ({ value: model.id, label: model.route ? model.label + ' · ' + model.route : model.label, description: model.description, iconUrl: model.iconUrl, inputs: model.inputs }))
      const picker = (kind, label, choices, current, fallback) => {
        const selected = choices.find(option => option.value === current)
        const missing = current && !choices.some(option => option.value === current)
        return h('div', { className: 'md-field', key: kind }, h('span', null, label, help(label, selected?.description)),
          h('select', { 'aria-label': label, value: current, disabled: !catalog || loading, onChange: event => {
            const next = event.target.value
            onChange(kind, kind === 'text' ? (next ? (() => { const [provider, model] = JSON.parse(next); return { provider, model } })() : null) : next)
          } }, h('option', { value: '' }, fallback),
            missing && h('option', { value: current }, translate('已不可用：{model}', { model: kind === 'text' ? currentText : current.replace(/^newapi:\d+:(?:image|audio|video):/, '') })),
            ...choices.map(option => h('option', { key: option.value, value: option.value, title: option.description, disabled: option.available === false }, option.available === false ? translate('已不可用：{model}', { model: option.label }) : option.label))),
          selected && h('small', null, h('img', { className: 'md-model-logo', alt: '', src: selected.iconUrl || '/media-desk/assets/model-icon-generic.svg' }), ' ', inputLabel(selected.inputs)))
      }
      return h('div', { className: 'md-field' },
        h('span', null, translate('工作台默认模型'), help(translate('工作台默认模型'), translate('对话模型会在当前对话中沿用。选择“跟随默认模型”时使用这里的设置。'))),
        h('div', { className: 'md-field-row' }, picker('text', translate('文字'), textChoices, text, translate(loading ? '正在读取模型…' : '跟随对话默认模型')), picker('image', translate('图片'), mediaChoices('image'), value.image || '', translate('跟随 deepOperation 默认'))),
        h('div', { className: 'md-field-row' }, picker('video', translate('视频'), mediaChoices('video'), value.video || '', translate('未设置')), picker('audio', translate('音频'), mediaChoices('audio'), value.audio || '', translate('未设置'))),
        )
    }

    function MediaSettings({ form, credentials, modelForm, title = 'deepOperation', showManagement = true, embedded = false, loginRequest, loginOnly = false, onAuthenticated }) {
      const snapshot = React.useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form), form.getSnapshot.bind(form))
      const modelSnapshot = React.useSyncExternalStore(modelForm.subscribe.bind(modelForm), modelForm.getSnapshot.bind(modelForm), modelForm.getSnapshot.bind(modelForm))
      const [editor, setEditor] = React.useState(null)
      const [secret, setSecret] = React.useState('')
      const [body, setBody] = React.useState('')
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [openMenu, setOpenMenu] = React.useState(null)
      const [activeKind, setActiveKind] = React.useState('catalog')
      const [accountBusy, setAccountBusy] = React.useState(false)
      const [showModelConfig, setShowModelConfig] = React.useState(false)
      React.useEffect(() => { if (loginRequest) setShowModelConfig(false) }, [loginRequest])
      const value = snapshot.value || {}
      const shownKind = activeKind
      const open = (kind, provider, index) => {
        setEditor({ kind, index, revision: snapshot.revision, data: { ...defaults(kind), ...(provider || {}) }, timeoutText: provider?.timeoutMs > 0 ? String(provider.timeoutMs / 1000) : '', statusText: { successStatuses: (provider?.successStatuses ?? ['succeeded', 'completed']).join(', '), failureStatuses: (provider?.failureStatuses ?? ['failed', 'error', 'cancelled', 'expired']).join(', ') } })
        setBody(provider?.requestBody ? JSON.stringify(provider.requestBody, null, 2) : '')
        setSecret(''); setError('')
      }
      const change = (key, next) => setEditor(old => ({ ...old, data: { ...old.data, [key]: next } }))
      const save = async (event) => {
        event.preventDefault()
        if (busy || !editor) return
        setError('')
        let saving = false
        const { kind, index, data, revision } = editor
        const listKey = kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'
        const list = value[listKey] || []
        try {
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(data.apiKeyEnv)) throw new Error('凭据引用只能包含字母、数字和下划线，且不能以数字开头。')
          if (!data.id.trim() || !data.model.trim()) throw new Error('请填写服务商 ID 和模型 ID。')
          if (list.some((item, i) => item.id === data.id && i !== index)) throw new Error('该类型下的服务商 ID 已存在。')
          for (const address of [data.endpoint, ...(kind === 'video' ? [data.statusEndpointTemplate.replace('{taskId}', 'task')] : [])]) {
            const parsed = new URL(address)
            if (parsed.username || parsed.password || parsed.hash) throw new Error('API 地址不能包含用户名、密码或片段。')
            if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && (data.allowInsecureHttp || ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)))) throw new Error('API 地址需要使用 HTTPS；仅在临时调试时开启 HTTP 选项。')
          }
          if (kind === 'video' && !data.statusEndpointTemplate.includes('{taskId}')) throw new Error('查询任务地址需要包含 {taskId}。')
          const next = { ...data }
          const timeoutText = editor.timeoutText.trim()
          if (timeoutText) {
            const seconds = Number(timeoutText)
            if (!/^\d+(?:\.\d{1,3})?$/.test(timeoutText) || !Number.isFinite(seconds) || seconds < 1 || seconds > 2147483.647) throw new Error('超时时间需为 1 至 2147483.647 秒，最多保留三位小数。')
            next.timeoutMs = Math.round(seconds * 1000)
          } else delete next.timeoutMs
          if (kind === 'video') {
            for (const key of ['successStatuses', 'failureStatuses']) next[key] = editor.statusText[key].split(',').map(x => x.trim()).filter(Boolean)
          }
          if (body.trim()) {
            try { next.requestBody = JSON.parse(body) } catch { throw new Error('请求体不是有效的 JSON。') }
          } else delete next.requestBody
          saving = true
          setBusy(true)
          if (secret) {
            const result = await credentials.set(data.apiKeyEnv, secret)
            if (!result.ok) throw new Error(result.error?.message || '密钥保存失败。')
          }
          const updated = [...list]
          if (index === null) updated.push(next); else updated[index] = next
          const ops = [{ op: 'set', path: [listKey], value: updated }]
          const defaultKey = kind === 'image' ? 'defaultImageProvider' : kind === 'audio' ? 'defaultAudioProvider' : ''
          if (defaultKey && index !== null && list[index]?.id === value[defaultKey] && list[index].id !== next.id) ops.push({ op: 'set', path: [defaultKey], value: next.id })
          const ok = await form.mutate(ops, revision)
          if (!ok) throw new Error('配置未保存，可能已被其他页面修改。请重新打开后再试。')
          setEditor(null); setSecret('')
        } catch (err) {
          const message = err.message || String(err)
          setError(message)
          if (saving) notifyOperationError('保存模型服务商失败', message)
        } finally { setBusy(false) }
      }
      const remove = async (kind, index) => {
        if (busy) return
        setBusy(true); setError('')
        try {
          const key = kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'
          const list = value[key] || []
          const ops = [{ op: 'set', path: [key], value: list.filter((_, i) => i !== index) }]
          const defaultKey = kind === 'image' ? 'defaultImageProvider' : kind === 'audio' ? 'defaultAudioProvider' : ''
          if (defaultKey && list[index]?.id === value[defaultKey]) ops.push({ op: 'set', path: [defaultKey], value: '' })
          const ok = await form.mutate(ops, snapshot.revision)
          if (!ok) throw new Error('删除未保存，请刷新后重试。')
        } catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      const setDefault = async (kind, id) => {
        if (busy) return
        setBusy(true); setError('')
        try {
          const ok = await form.mutate([{ op: 'set', path: [kind === 'audio' ? 'defaultAudioProvider' : 'defaultImageProvider'], value: id }], snapshot.revision)
          if (!ok) throw new Error('默认服务商未保存，请刷新后重试。')
        } catch (err) { setError(err.message || String(err)) } finally { setBusy(false) }
      }
      const section = (kind, title) => {
        const modelInfo = p => value.newApiAccount && (p.apiKeyEnv === 'DEEPIMAGE_NEWAPI_' + value.newApiAccount.id || p.endpoint?.startsWith(newApiBase + '/v1/')) && value.newApiAccount.modelDetails?.[p.model]
        const list = (value[kind === 'image' ? 'imageProviders' : kind === 'audio' ? 'audioProviders' : 'videoProviders'] || []).map((provider, index) => ({ provider, index })).filter(({ provider }) => { const idOwner = /^newapi:(\d+):/.exec(provider.id)?.[1]; const credentialOwner = /^DEEPIMAGE_NEWAPI_(\d+)$/.exec(provider.apiKeyEnv)?.[1]; const activeId = String(value.newApiAccount?.id || ''); return (!idOwner || idOwner === activeId) && (!credentialOwner || credentialOwner === activeId) })
        return h('section', { className: 'media-section', key: kind },
          h('div', { className: 'media-heading' },
            h('div', null, h('h3', null, title, kind === 'audio' && help('音频接口', '此处配置文字转语音服务。语音识别模型可在目录中查看。'))),
            h('button', { type: 'button', className: 'media-add', disabled: !snapshot.writable || busy || accountBusy, onClick: () => open(kind, null, null) }, h('span', { 'aria-hidden': true }, '+'), '添加服务商')),
          list.length ? h('div', { className: 'media-card-list', role: 'region', 'aria-label': title + '列表', tabIndex: 0 }, list.map(({ provider, index }) => h('article', { className: 'media-card', key: provider.id },
            h('div', { className: 'media-card-body' },
              h('div', { className: 'media-card-identity' }, h('img', { className: 'media-model-logo', loading: 'lazy', width: 22, height: 22, alt: '', src: modelInfo(provider)?.iconUrl || '/media-desk/assets/model-icon-generic.svg' }), h('strong', null, provider.model), help(provider.model, modelInfo(provider)?.description), (kind === 'image' ? value.defaultImageProvider : kind === 'audio' ? value.defaultAudioProvider : '') === provider.id && h('span', { className: 'media-badge' }, '默认')),
              h('div', { className: 'media-card-meta' },
                h('div', null, h('span', null, '凭据引用'), h('span', null, managedFieldLabel(provider.apiKeyEnv) || provider.apiKeyEnv)))),
            h('div', { className: 'media-card-actions' },
              h('button', { type: 'button', className: 'media-edit', disabled: busy || accountBusy || !snapshot.writable, onClick: () => open(kind, provider, index) }, '编辑'),
              h(Menu, {
                open: openMenu === `${kind}:${provider.id}`,
                onClose: () => setOpenMenu(null), align: 'end', portal: !embedded, autoFocus: true,
                anchor: h('button', { type: 'button', className: 'media-more', disabled: busy || accountBusy || !snapshot.writable, 'aria-label': `${provider.model}（${managedFieldLabel(provider.apiKeyEnv) || provider.apiKeyEnv}）的更多操作`, 'aria-haspopup': 'menu', 'aria-expanded': openMenu === `${kind}:${provider.id}`, onClick: () => setOpenMenu(current => current === `${kind}:${provider.id}` ? null : `${kind}:${provider.id}`) }, '•••'),
              },
              (kind === 'image' || kind === 'audio') && (kind === 'image' ? value.defaultImageProvider : value.defaultAudioProvider) !== provider.id && h(MenuItemButton, { onSelect: () => { setOpenMenu(null); setDefault(kind, provider.id) } }, '设为默认'),
              h(MenuItemButton, { onSelect: () => { setOpenMenu(null); remove(kind, index) } }, '删除服务商')))))) : h('div', { className: 'media-empty' }, '暂无服务商，添加后即可使用。'))
      }
      return h('div', { className: `media-settings${embedded ? ' is-embedded' : ''}${showModelConfig ? ' shows-model-config' : ''}${loginOnly ? ' is-login-page' : ''}` },
        h('style', null, `
          .model-help-trigger{display:inline-grid;place-items:center;margin-inline-start:6px;padding:0;min-width:18px;height:18px;line-height:1;border-radius:50%;border:1px solid var(--dsw-alias-settings-card-stroke,#aaa);background:transparent;color:inherit;font:500 12px/1 system-ui;cursor:help;vertical-align:middle}
          .model-catalog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.model-catalog-filters :is(input,select){min-width:0;font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-settings-card-stroke,#ccc);border-radius:8px;padding:6px 8px}.model-catalog-filters input{flex:1 1 12em}
          .model-catalog-list{list-style:none;margin:0;padding:0}.model-catalog-list li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--dsw-alias-settings-card-stroke,#ddd)}.model-catalog-list li div{flex:1;min-width:0;overflow-wrap:anywhere}.model-catalog-list small{display:block;font-size:12px;color:var(--dsw-alias-label-secondary,#747a82)}.model-catalog-list img{width:22px;height:22px}
          .media-settings{max-width:720px;padding:24px;color:var(--dsw-alias-label-primary,inherit);font:var(--dsw-font-s-14,14px/22px sans-serif)}
          .media-settings.is-embedded{max-width:none;padding:0}
          .media-settings h2{margin:0;font:var(--dsw-font-xl-24,600 24px/32px sans-serif)}
          .media-settings h3,.media-settings p{margin:0}
          .media-settings button,.media-settings input,.media-settings textarea,.media-settings select,.media-settings summary{font:inherit;color:inherit}
          .media-settings button{cursor:pointer}
          .media-settings button:disabled{opacity:.45;cursor:not-allowed}
          .media-settings button:focus-visible,.media-settings summary:focus-visible,.media-settings input:focus-visible,.media-settings textarea:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d6bfe);outline-offset:2px}
          .media-update{margin-top:20px;padding:14px 16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px)}.media-update-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.media-update p{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px;line-height:20px}.media-update-message{margin-top:10px!important;overflow-wrap:anywhere}.media-release-notes{margin-top:16px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l4,#e2e5eb)}.media-release-notes pre{font:inherit;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary,#6b7280)}.media-release-notes a{font-size:13px;color:var(--dsw-alias-brand-text,#4263d9)}.media-uninstall-message{white-space:pre-wrap}
          .media-tabs{display:flex;gap:24px;margin-top:24px;border-bottom:1px solid var(--dsw-alias-border-l4,#e2e5eb)}
          .media-tab{position:relative;padding:8px 2px 12px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#6b7280)!important}
          .media-tab[aria-selected=true]{color:var(--dsw-alias-label-primary,inherit)!important;font-weight:600}
          .media-tab[aria-selected=true]::after{content:'';position:absolute;bottom:-1px;left:0;right:0;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary,#4d6bfe)}
          .media-section{margin-top:24px}
          .media-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:14px}
          .media-heading h3{font:var(--dsw-font-base-strong-16,600 16px/24px sans-serif)}
          .media-section-description{color:var(--dsw-alias-label-tertiary,#858b98);font-size:13px;line-height:20px;margin-top:2px!important}
          .media-add,.media-form-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent);white-space:nowrap}
          .media-add span{font-size:18px;line-height:1}
          .media-add:hover,.media-form-button:hover,.media-edit:hover,.media-more:hover{background:var(--dsw-alias-interactive-bg-hover,#e9ebf0)}
          .media-card-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px}
          .media-card{position:relative;display:flex;flex-direction:column;min-width:0;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-settings-card-fill,#f7f8fa)}.media-card-body{flex:1;min-width:0;padding:16px 16px 18px}
                    .media-card-identity{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;padding-top:4px}
          .media-card-identity strong{font-weight:600;overflow-wrap:anywhere}
          .media-badge{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;color:var(--dsw-alias-brand-text,#4263d9);background:var(--dsw-alias-interactive-bg-hover-accent,#e8edff);font-size:12px;line-height:20px;font-weight:500}
          .media-card-actions{display:flex;justify-content:flex-end;align-items:center;gap:4px;min-height:46px;padding:4px 10px;border-top:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb)}
          .media-edit,.media-more{display:inline-flex;align-items:center;justify-content:center;min-height:30px;border:0;border-radius:var(--dsw-radius-xs,4px);background:transparent}
          .media-edit{padding:0 9px;color:var(--dsw-alias-label-secondary,#5b6170)!important}
          .media-more{width:32px;letter-spacing:1px}
          .media-card-meta{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:14px}.media-card-meta div{display:grid;gap:2px;min-width:0}.media-card-meta span:first-child{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#858b98)}.media-card-meta span:last-child{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#5b6170);overflow-wrap:anywhere}
          .media-empty{padding:20px;border:1px dashed var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-md,12px);color:var(--dsw-alias-label-tertiary,#858b98)}
          .media-form{display:grid;gap:16px;margin-top:24px}.media-form h3{font:var(--dsw-font-base-strong-16,600 16px/24px sans-serif)}.media-form label{display:grid;gap:6px;color:var(--dsw-alias-label-secondary,#5b6170)}
          .media-form input:not([type=checkbox]),.media-form textarea{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit)}.media-form textarea{min-height:100px;font-family:var(--ds-font-family-code,monospace)}
          .media-form details{padding:12px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-sm,8px)}.media-form details summary{cursor:pointer}.media-form details label{margin-top:12px}
          .media-form-actions{display:flex;justify-content:flex-end;gap:8px}.media-form-primary{background:var(--dsw-alias-button-primary-fill,#4d6bfe);color:var(--dsw-alias-label-primary-inverted,#fff)!important;border-color:transparent}.media-form-primary:hover{opacity:.9}
          .media-error{margin-top:16px!important;color:var(--dsw-alias-label-danger,#c44);white-space:pre-wrap}
          .media-newapi{display:grid;gap:12px;margin-top:20px;padding:16px;border:1px solid var(--dsw-alias-settings-card-stroke,#e2e5eb);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-settings-card-fill,#f7f8fa)}.media-newapi h3{font-weight:600}.media-newapi p{color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px}.media-gateway-link{width:fit-content;color:var(--dsw-alias-brand-text,#4263d9);text-decoration:none}.media-gateway-link:hover{text-decoration:underline}.media-gateway-link:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d6bfe);outline-offset:3px;border-radius:2px}.media-newapi label{display:grid;gap:4px;color:var(--dsw-alias-label-secondary,#6b7280)}.media-newapi input{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l3,#d9dce3);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1,transparent)}.media-newapi-actions{display:flex;gap:8px}.media-newapi .media-newapi-remember{display:flex;align-items:center;gap:8px}.media-newapi-remember input[type=checkbox]{appearance:auto;width:auto;margin:0;accent-color:var(--dsw-alias-brand-primary,#4d6bfe)}
          .media-newapi-account{container-type:inline-size}
          .media-account-main{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:12px 24px}
          .media-account-identity{display:flex;align-items:center;gap:10px;min-width:0}
          .media-account-avatar{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;background:var(--dsw-alias-interactive-bg-hover-accent,#e8edff);color:var(--dsw-alias-brand-text,inherit);font-size:16px;font-weight:600}
          .media-account-name,.media-account-balance{display:grid;min-width:0;gap:2px;overflow-wrap:anywhere}
          .media-account-name strong{font-size:16px}.media-account-status,.media-account-label,.media-account-updated{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary,#6b7280)}
          .media-account-status{display:flex;align-items:center;gap:5px}.media-account-indicator{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-label-tertiary,#858b98)}
          .media-account-indicator.is-connected{background:var(--dsw-alias-label-success,#26845d)}.media-account-indicator.is-expired{background:var(--dsw-alias-label-warning,#b77524)}
          .media-account-balance strong{font-size:18px;line-height:24px;font-variant-numeric:tabular-nums}
          .media-account-actions{display:flex;align-items:center;gap:4px}.media-account-more{display:grid;place-items:center;width:32px;height:34px;border:0;border-radius:var(--dsw-radius-sm,8px);letter-spacing:1px;background:transparent}
          .media-account-more:hover,.media-account-more[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover,#8882)}
          @container(max-width:430px){.media-account-main{grid-template-columns:minmax(0,1fr) auto;gap:10px}.media-account-actions{grid-column:1/-1;justify-content:flex-end}}
          @container(max-width:260px){.media-account-main{grid-template-columns:minmax(0,1fr)}.media-account-actions{justify-content:flex-start}}
          @media(max-width:600px){.media-settings{padding:16px}.media-card-meta{grid-template-columns:1fr;gap:8px}.media-heading{align-items:flex-start}.media-section-description{max-width:28ch}}
        `),
        loginOnly && h(LoginPageStyles),
        !loginOnly && !embedded && h('h2', null, title),
        !embedded && snapshot.status === 'ready' && h('div', { className: 'dop-login-slot', hidden: !!editor && !loginRequest }, h(NewApiLogin, { form, credentials, modelForm, modelReady: modelSnapshot.status === 'ready' && modelSnapshot.writable, account: value.newApiAccount, onBusyChange: setAccountBusy, loginRequest, onAuthenticated, onCancel: onAuthenticated, onRequestLogin: loginOnly ? undefined : openPluginGateway })),
        !loginOnly && !embedded && snapshot.status === 'ready' && !value.newApiAccount?.id && h('button', { type: 'button', className: 'media-login-config-toggle', disabled: accountBusy, 'aria-expanded': showModelConfig, onClick: () => setShowModelConfig(value => !value) }, showModelConfig ? '收起模型配置 ↑' : '手动配置模型服务商 ↗'),
        !loginOnly && !editor && snapshot.status === 'ready' && h('div', { className: 'media-tabs', role: 'tablist', 'aria-label': 'deepOperation 页面' },
          ...[['catalog', '目录'], ['text', '对话'], ['image', '图片'], ['video', '视频'], ['audio', '音频'], ['workflow', '工作流'], ...(showManagement ? [['settings', '设置']] : [])].map(([kind, label]) => h('button', {
            key: kind, id: `media-tab-${kind}`, type: 'button', className: 'media-tab', role: 'tab', 'aria-selected': shownKind === kind,
            'aria-controls': kind === 'settings' ? 'media-settings-panel' : 'media-provider-panel', tabIndex: shownKind === kind ? 0 : -1,
            onClick: () => { setOpenMenu(null); setError(''); setActiveKind(kind) },
            onKeyDown: e => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              e.preventDefault()
              const kinds = showManagement ? ['catalog', 'text', 'image', 'video', 'audio', 'workflow', 'settings'] : ['catalog', 'text', 'image', 'video', 'audio', 'workflow']
              const next = kinds[(kinds.indexOf(kind) + (e.key === 'ArrowRight' ? 1 : -1) + kinds.length) % kinds.length]
              setOpenMenu(null); setError(''); setActiveKind(next)
              e.currentTarget.parentElement.querySelector(`[data-media-kind="${next}"]`)?.focus()
            }, 'data-media-kind': kind,
          }, label))),
        snapshot.status !== 'ready' ? (snapshot.status === 'loading' ? h(DoHandwriting, { label: '正在加载配置…', compact: !loginOnly }) : h('p', null, '配置暂不可用。')) : !loginOnly && !editor && shownKind !== 'settings' && h('div', { id: 'media-provider-panel', role: 'tabpanel', 'aria-labelledby': `media-tab-${shownKind}` }, shownKind === 'workflow' ? h(WorkflowList, { account: value.newApiAccount }) : shownKind === 'catalog' ? h(CatalogModels, { account: value.newApiAccount }) : shownKind === 'text' ? h(TextModelSettings, { modelForm, modelSnapshot, credentials, account: value.newApiAccount, embedded }) : section(shownKind, shownKind === 'image' ? '绘图服务商' : shownKind === 'audio' ? '音频服务商' : '视频服务商')),
        showManagement && snapshot.status === 'ready' && h('div', { id: 'media-settings-panel', role: 'tabpanel', 'aria-labelledby': 'media-tab-settings', hidden: !!editor || shownKind !== 'settings' }, h(InstallationConsent, {form}), h(UpdatePanel)),
        error && h('p', { className: 'media-error', role: 'alert' }, error),
        editor && h('form', { className: 'media-form', onSubmit: save },
          h('h3', null, `${editor.index === null ? '添加' : '编辑'}${editor.kind === 'image' ? '绘图' : editor.kind === 'audio' ? '音频' : '视频'}服务商`),
          ...fields.slice(0, 4).map(([key, label, required]) => h('label', { key }, key === 'endpoint' && editor.kind !== 'video' ? 'API 地址' : label, h('input', providerFieldValue(editor.data[key] ?? '', ['id', 'apiKeyEnv'].includes(key) ? value[editor.kind + 'Providers']?.[editor.index]?.[key] : undefined, required, next => change(key, next))))),
          editor.kind === 'video' && h('label', null, '查询任务地址（包含 {taskId}）', h('input', { required: true, value: editor.data.statusEndpointTemplate ?? '', onChange: e => change('statusEndpointTemplate', e.target.value) })),
          editor.kind === 'audio' && h('label', null, '音色（voice）', h('input', { value: editor.data.voice ?? '', onChange: e => change('voice', e.target.value) })),
          editor.kind === 'audio' && h('label', null, '音频格式', h('select', { value: editor.data.format || 'mp3', onChange: e => change('format', e.target.value) }, ...['mp3', 'wav', 'opus', 'aac', 'flac', 'pcm'].map(format => h('option', { key: format, value: format }, format)))),
          h('label', null, 'API Key（留空使用已有凭据）', h('input', { type: 'password', autoComplete: 'new-password', value: secret, onChange: e => setSecret(e.target.value) })),
          h('label', null, '请求超时（秒）', h('input', { type: 'number', min: 1, max: 2147483.647, step: 0.001, inputMode: 'decimal', value: editor.timeoutText, placeholder: `留空使用默认值（${(!value.timeoutMs || Number(value.timeoutMs) === 60000 ? 300000 : Math.min(Number(value.timeoutMs), 2147483647)) / 1000} 秒）`, onChange: e => setEditor(old => ({ ...old, timeoutText: e.target.value })) })),
          h('details', null, h('summary', null, '高级设置'),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, h('input', { type: 'checkbox', style: { width: 'auto' }, checked: !!editor.data.allowInsecureHttp, onChange: e => change('allowInsecureHttp', e.target.checked) }), '允许外部 HTTP（仅限调试；密钥会明文传输）'),
            ...[...fields.slice(4), ...(editor.kind === 'image' ? imageFields : editor.kind === 'video' ? videoFields.slice(1) : [])].map(([key, label, required]) => h('label', { key }, label, h('input', { value: editor.data[key] ?? '', required, onChange: e => change(key, e.target.value) }))),
            ...(editor.kind === 'video' ? [['successStatuses', '成功状态（逗号分隔）'], ['failureStatuses', '失败状态（逗号分隔）']].map(([key, label]) => h('label', { key }, label, h('input', { value: editor.statusText[key], onChange: e => setEditor(old => ({ ...old, statusText: { ...old.statusText, [key]: e.target.value } })) }))) : []),
            h('label', null, '请求体 JSON（留空使用默认格式）', h('textarea', { value: body, onChange: e => setBody(e.target.value), placeholder: '{ "model": "{{model}}", "prompt": "{{prompt}}" }' }))),
          h('div', { className: 'media-form-actions' }, h('button', { type: 'button', className: 'media-form-button', disabled: busy, onClick: () => { setEditor(null); setSecret(''); setError('') } }, '取消'), h('button', { type: 'submit', className: 'media-form-button media-form-primary', disabled: busy }, busy ? '保存中…' : '保存'))))
    }
    return {
      inject: ['slots', 'configForms', 'remote', 'remote.credentials'],
      apply(ctx) {
        const form = ctx.configForms.get('tool-media-generation')
        const modelForm = ctx.configForms.get('llm-pi-ai')
        hostDefaultForm = ctx.configForms.get('agent-default-model')
        ctx.inject(['settingsSchema'], child => {
          hostSupportsGoogle = () => {
            const ns = ctx.configForms.describe().getSnapshot().view?.namespaces.find(entry => entry.ns === 'llm-pi-ai')
            if (!ns?.schema) return false
            const schema = child.settingsSchema
            const protocol = schema.nodeAtPath(schema.rehydrate(ns.schema), ['providers', 'example', 'api'])
            return protocol?.list?.some(option => option.value === 'google-generative-ai') === true
          }
          return () => { hostSupportsGoogle = () => false }
        })
        const credentials = ctx.remote.credentials
        ctx.remote.$mount({ package: 'dsh-media-generation-updater', descriptors: [updateDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageUpdate'], child => { updateRemote = child.remote; for (const listener of updateRemoteListeners) listener(); return () => { updateRemote = undefined } })
        }, () => { updateRemote = undefined })
        ctx.remote.$mount({ package: 'deepoperation-video-preview', descriptors: [videoPreviewDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationVideoPreview'], child => { videoPreviewRemote = child.remote; videoPreviewMountFailed = false; for (const listener of videoPreviewListeners) listener(); return () => { videoPreviewRemote = undefined; for (const listener of videoPreviewListeners) listener() } })
        }, () => { videoPreviewRemote = undefined; videoPreviewMountFailed = true; for (const listener of videoPreviewListeners) listener() })
        ctx.remote.$mount({ package: 'deepoperation-skills', descriptors: [skillDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationSkills'], child => { skillsRemote = child.remote; for (const listener of skillsRemoteListeners) listener(); return () => { skillsRemote = undefined } })
        }, () => { skillsRemote = undefined })
        ctx.remote.$mount({ package: 'dsh-media-generation-skills', descriptors: [officialSkillsDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageSkills'], child => { officialSkillsRemote = child.remote; for (const listener of officialSkillsRemoteListeners) listener(); return () => { officialSkillsRemote = undefined } })
        }, () => { officialSkillsRemote = undefined })
        ctx.remote.$mount({ package: 'dsh-media-generation-mobile', descriptors: [mobileDescriptor] }).then(() => {
          ctx.inject(['remote.deepOperationMobile'], child => {
            mobileRemote = child.remote
            for (const listener of mobileRemoteListeners) listener()
            return () => { mobileRemote = undefined; for (const listener of mobileRemoteListeners) listener() }
          })
        }, () => {})
        ctx.remote.$mount({ package: 'dsh-media-generation-newapi', descriptors: [newApiDescriptor] }).then(() => {
          ctx.inject(['remote.deepImageNewApi'], child => {
            newApiRemote = child.remote
            for (const listener of newApiRemoteListeners) listener()
            return () => { newApiRemote = undefined; for (const listener of newApiRemoteListeners) listener() }
          })
        }, () => { newApiRemote = undefined })
        // The current Harness settings shell chooses icons by its own hard-coded
        // section IDs. Mark this plugin's row until the shell exposes an icon slot.
        ctx.effect(() => {
          const style = document.createElement('style')
          style.textContent = `[data-deepimage-settings-nav] > svg{display:none}
            [data-deepimage-settings-nav]::before{content:'';flex:none;width:16px;height:16px;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m14.5 6.5 3-3a2.12 2.12 0 0 1 3 3l-9 9-3.5.5.5-3.5 6-6Z'/%3E%3Cpath d='M8.5 14.5c-2.5 0-3 1.5-3 3 0 1-.6 1.7-1.5 2 2.5 1 6 .5 6-2.5'/%3E%3C/svg%3E") center / contain no-repeat}`
          document.head.appendChild(style)
          const markRow = () => {
            for (const button of document.querySelectorAll('[data-shortcut-modal="settings"] nav button')) {
              if (button.lastElementChild?.textContent === 'deepOperation') button.setAttribute('data-deepimage-settings-nav', '')
            }
          }
          const observer = new MutationObserver(markRow)
          observer.observe(document.body, { childList: true, subtree: true })
          markRow()
          return () => {
            observer.disconnect()
            document.querySelectorAll('[data-deepimage-settings-nav]').forEach(button => button.removeAttribute('data-deepimage-settings-nav'))
            style.remove()
          }
        })
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'media-generation', order: 15,
          label: () => 'deepOperation', inject: () => ({ form, credentials, modelForm }),
        }, MediaSettings))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'deepimage-newapi-session',
          inject: () => ({ form, credentials, modelForm }),
        }, NewApiSessionMonitor))
        ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview', key: 'generate_image',
        }, ImageToolView))
        for (const key of ['generate_video', 'check_video_task']) ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview', key,
        }, VideoToolView))
        ctx.inject(['uiConversation'], child => {
          child.slots.inject('conversation.chat.turnTail', () => child.slots.register({
            name: 'conversation.chat.turnTail', id: 'deepimage-generated-images',
            inject: () => ({ uiConversation: child.uiConversation }),
          }, TurnGeneratedImages))
          child.slots.inject('conversation.chat.turnTail', () => child.slots.register({
            name: 'conversation.chat.turnTail', id: 'deepimage-generated-videos',
          }, TurnGeneratedVideos))
        })
      },
    }
  },
})
