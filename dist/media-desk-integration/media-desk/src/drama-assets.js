const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const legacyRows = (design, bible, names) => {
  const rows = bible?.[names] || design?.[names]
  return Array.isArray(rows) ? rows : []
}

export function syncDramaAssets(item, bible = item.dramaPipeline?.bible) {
  const project = item.videoProject
  if (!project) return
  const design = project.visualDesign || {}
  const assets = new Map((design.assets || []).map(row => [row.id || row.key, { ...row, id:row.id || row.key }]))
  for (const [kind, names] of [['character','characters'], ['scene','environments'], ['prop','props']]) {
    const records = legacyRows(design,bible,names)
    const existing = [...assets.values()]
    for (const [index, row] of records.entries()) {
      const name = text(row?.name, 80)
      if (!name) continue
      const sameName = existing.filter(asset => asset.kind === kind && asset.name === name)
      const legacyId = text(row.assetId || row.id || row.key, 128)
      const known = assets.get(legacyId)
      const previous = known?.kind === kind ? known : !legacyId && sameName.length === 1 &&
        records.filter(candidate => text(candidate?.name,80) === name).length === 1 ? sameName[0] : undefined
      let id = previous?.id || legacyId || `${kind}-${index + 1}`
      while (assets.has(id) && assets.get(id) !== previous) id += '-2'
      const baseKey = id.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24)
      let key = previous?.key || (/^[a-z]/.test(baseKey) ? baseKey : kind + '-' + (index + 1))
      let suffix = 1
      while ([...assets.values()].some(asset => asset.id !== id && asset.key === key)) key = baseKey.slice(0, 20).replace(/^[^a-z]/, 'a') + '-' + (++suffix)
      assets.set(id, { ...previous, id, key, kind, name,
        description:text(row.summary || row.description, 500) || previous?.description || name,
        prompt:text(row.visualPrompt || row.prompt, 2000) || previous?.prompt || '',
      })
    }
  }
  const rows = [...assets.values()].slice(0, 32)
  const projection = kind => rows.filter(asset => asset.kind === kind).map(({ id, name, description, prompt }) => ({ id, name, description, prompt }))
  project.visualDesign = { ...design, direction:bible?.styleDirection || design.direction || project.style || '', assets:rows,
    characters:projection('character'), environments:projection('scene'), props:projection('prop') }
  for (const shot of project.shots || []) bindDramaAssets(shot, rows)
  if (bible) {
    const links = (names, kind) => legacyRows(design,bible,names).filter(row => row?.name).map(row => {
      const matches = rows.filter(asset => asset.kind === kind && asset.name === row.name)
      const asset = rows.find(candidate => candidate.id === (row.assetId || row.id) && candidate.kind === kind)
        || (matches.length === 1 ? matches[0] : undefined)
      return { ...row, ...(asset && { assetId:asset.id }) }
    })
    bible.characters = links('characters', 'character')
    bible.environments = links('environments', 'scene')
    bible.props = links('props', 'prop')
  }
}

export function bindDramaAssets(shot, assets) {
  const unresolved = []
  const bindings = []
  const requested = [...(shot.visualRefs || []), ...(shot.visualAssetRefs || []).map(r => r?.assetId).filter(Boolean), ...(shot.unresolvedVisualRefs || [])]
  for (const value of new Set(requested)) {
    const exact = assets.filter(row => row.id === value || row.key === value)
    const named = exact.length ? exact : assets.filter(row => row.name === value)
    if (named.length !== 1) {
      unresolved.push(value)
      continue
    }
    const asset = named[0]
    if (bindings.some(row => row.assetId === asset.id)) continue
    const saved = shot.visualAssetRefs?.find(row => row.assetId === asset.id)
    const candidateVersion = saved?.versionId && asset.versions?.some(row => row.id === saved.versionId)
      ? saved.versionId
      : asset.activeVersionId && asset.versions?.some(row => row.id === asset.activeVersionId)
        ? asset.activeVersionId
        : saved?.versionId
    if (candidateVersion && !asset.versions?.some(row => row.id === candidateVersion)) unresolved.push(value)
    bindings.push({ assetId:asset.id, ...(candidateVersion && { versionId:candidateVersion }) })
  }
  shot.visualAssetRefs = bindings
  shot.visualRefs = bindings.map(({ assetId }) => assets.find(row => row.id === assetId)?.key).filter(Boolean)
  if (unresolved.length) shot.unresolvedVisualRefs = unresolved
  else delete shot.unresolvedVisualRefs
}
