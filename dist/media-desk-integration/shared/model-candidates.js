// Keep the first choice compatible with existing single-model adapters.
export const modelChoices = value => Array.isArray(value) ? value : value ? [value] : []

export function toggleModelChoice(value, row) {
  const rows = modelChoices(value)
  return rows.some(item => item.key === row.key) ? rows.filter(item => item.key !== row.key) : [...rows, row]
}

export function modelChoicePayload(choices = {}) {
  const models = {}, modelCandidates = {}
  for (const [kind, value] of Object.entries(choices)) {
    const rows = modelChoices(value)
    if (!rows.length) continue
    models[kind] = rows[0].selection
    if (kind !== 'text') modelCandidates[kind] = rows.map(row => row.selection)
  }
  return {models, modelCandidates}
}

export async function resolveMediaChoices(input, adapters, analysisCatalog = {}) {
  const models = {}, modelCandidates = {}
  for (const kind of [...Object.keys(adapters), 'embedding', 'rerank', 'ocr', 'asr']) {
    const primary = input.models?.[kind]
    const requested = input.modelCandidates?.[kind] ?? (primary === undefined ? [] : [primary])
    if (!Array.isArray(requested) || requested.length > 12 || requested.some(id => typeof id !== 'string' || !id.trim() || id.length > 250) ||
        new Set(requested).size !== requested.length || primary !== undefined && primary !== requested[0]) {
      throw Object.assign(new Error('所选模型候选无效，请重新选择。'), {status:400})
    }
    if (!requested.length) continue
    const catalog = adapters[kind] ? await adapters[kind]?.list?.() || [] : null
    const ids = requested.map(id => {
      const model = catalog?.find(row => row.id === id || row.aliases?.includes(id))
      if (catalog ? !model || model.unavailableReason : analysisCatalog[id]?.category !== kind) {
        throw Object.assign(new Error(model?.unavailableReason || '所选模型已不可用，请重新选择。'), {status:400})
      }
      return model?.id || id
    })
    modelCandidates[kind] = [...new Set(ids)]
    models[kind] = ids[0]
  }
  return {models, modelCandidates}
}
