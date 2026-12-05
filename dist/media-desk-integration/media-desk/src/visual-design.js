const clean = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : ''

export const MAX_VISUAL_ASSETS = 32
export const ASSET_KINDS = ['character', 'scene', 'prop']

export function visualDesign(value) {
  const direction = clean(value?.direction, 500)
  const assets = []
  const keys = new Set()
  for (const row of (Array.isArray(value?.assets) ? value.assets : []).slice(0, MAX_VISUAL_ASSETS)) {
    const key = clean(row?.key, 30)
    const name = clean(row?.name, 80)
    const description = clean(row?.description, 500)
    if (!/^[a-z][a-z0-9-]{0,29}$/.test(key) || keys.has(key) ||
        !ASSET_KINDS.includes(row?.kind) || !name || !description) continue
    keys.add(key)
    assets.push({ key, kind:row.kind, name, description })
  }
  return direction || assets.length ? { direction, assets } : undefined
}

export function visualReferences(value, design) {
  const requested = new Set((Array.isArray(value) ? value : []).slice(0, 12))
  return (design?.assets || []).filter(asset => requested.has(asset.key)).map(asset => asset.key)
}

export function shotVisualAssets(plan, shot) {
  const keys = new Set(shot?.visualRefs)
  return (plan?.visualDesign?.assets || []).filter(asset => keys.has(asset.key))
}

const assetRoleLabel = kind => kind === 'character' ? '保持人物外观' : kind === 'prop' ? '保持关键道具外观' : '保持场景陈设'

export function visualPrompt(prompt, plan, shot) {
  const notes = [
    plan.visualDesign?.direction && '全片视觉方向：' + plan.visualDesign.direction,
    ...shotVisualAssets(plan, shot).map(asset =>
      assetRoleLabel(asset.kind) + '「' + asset.name + '」：' + asset.description),
  ].filter(Boolean)
  return notes.length ? [prompt, ...notes].join('\n\n') : prompt
}

export const visualAssetTitle = ({ kind, name }) =>
  (kind === 'character' ? '人物资产 · ' : kind === 'prop' ? '道具资产 · ' : '环境资产 · ') + name
