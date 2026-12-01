const clean = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : ''

export function visualDesign(value) {
  const direction = clean(value?.direction, 500)
  const assets = []
  const keys = new Set()
  for (const row of (Array.isArray(value?.assets) ? value.assets : []).slice(0, 8)) {
    const key = clean(row?.key, 30)
    const name = clean(row?.name, 80)
    const description = clean(row?.description, 500)
    if (!/^[a-z][a-z0-9-]{0,29}$/.test(key) || keys.has(key) ||
        !['character', 'scene'].includes(row?.kind) || !name || !description) continue
    keys.add(key)
    assets.push({ key, kind:row.kind, name, description })
  }
  return direction || assets.length ? { direction, assets } : undefined
}

export function visualReferences(value, design) {
  const requested = new Set((Array.isArray(value) ? value : []).slice(0, 8))
  return (design?.assets || []).filter(asset => requested.has(asset.key)).map(asset => asset.key)
}

export function shotVisualAssets(plan, shot) {
  const keys = new Set(shot?.visualRefs)
  return (plan?.visualDesign?.assets || []).filter(asset => keys.has(asset.key))
}

export function visualPrompt(prompt, plan, shot) {
  const notes = [
    plan.visualDesign?.direction && '全片视觉方向：' + plan.visualDesign.direction,
    ...shotVisualAssets(plan, shot).map(asset =>
      (asset.kind === 'character' ? '保持人物外观' : '保持场景陈设') + '「' + asset.name + '」：' + asset.description),
  ].filter(Boolean)
  return notes.length ? [prompt, ...notes].join('\n\n') : prompt
}

export const visualAssetTitle = ({ kind, name }) => (kind === 'character' ? '人物资产 · ' : '环境资产 · ') + name
