import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { attachLibraryAssets, copyProjectSource, sourceFileRevision } from './asset-library.js'
import {
  importLibraryAssetFolder,
  listLibraryProjectAssetFolders,
  MEMORY_FIELDS,
  projectFolderSlug,
  STANDARD_VIEWS_BY_KIND,
  syncCanvasProjectFolders,
} from './canvas-project-folders.js'
import { packagingOptions } from './drama-packaging.js'
import { canvasMaterials, importCanvasMaterial } from './workflow-materials.js'
import { itemMaterials, projectMaterialFile } from './creative-materials.js'
import { invalidateDramaShots, summarizeDramaPipeline } from './creative-drama-pipeline.js'
import { bindDramaAssets, syncDramaAssets } from './drama-assets.js'

const views = ['front', 'side', 'back', 'close', 'wide', 'reverse', 'detail']
const error = (message, status = 400) => Object.assign(new Error(message), { status })
const findItem = (state, id) => {
  const item = state.items.find(row => row.id === id)
  if (!item) throw error('找不到创作项目。', 404)
  return item
}

export function memoryContext(state, item) {
  return Object.fromEntries(
    Object.entries({ ...state?.creativeMemory, ...item?.creativeMemory })
      .filter(([key, value]) => Object.hasOwn(MEMORY_FIELDS, key) && typeof value === 'string' && value.trim())
      .map(([key, value]) => [MEMORY_FIELDS[key], value.trim()])
  )
}

export function readDramaWorkspace(state, id) {
  const item = findItem(state, id)
  const mergedMemory = memoryContext(state, item)
  const allMaterials = [
    ...(item.dramaPipeline?.referenceMaterials || []),
    ...(item.creativeReferences || []),
    ...itemMaterials(item),
  ]
  const slug = item.canvasFolderSlug || projectFolderSlug(item)
  return {
    drama: summarizeDramaPipeline(item, mergedMemory),
    projectFolder: `项目库/${slug}`,
    hasReferenceVideo: allMaterials.some(row => row?.kind === 'video' && !row.splitFrom),
    packaging: packagingOptions(item, state),
    memory: { profile: state.creativeMemory || {}, project: item.creativeMemory || {}, fields: MEMORY_FIELDS },
    assets: item.videoProject?.visualDesign?.assets || [],
    images: itemMaterials(item).filter(row => row.kind === 'image').map(({ id: imgId, title, src }) => ({ id: imgId, title, src })),
    reusable: state.items.flatMap(source => source.id === id ? [] : (source.videoProject?.visualDesign?.assets || [])
      .filter(row => row.versions?.length).map(({ id: assetId, kind, name, versions }) => ({ id: assetId, kind, name, versions, projectId: source.id, projectTitle: source.title }))),
  }
}

export async function updateDramaMemory(store, { id, scope = 'project', values }) {
  if (!['profile', 'project'].includes(scope) || !values || typeof values !== 'object' || Array.isArray(values) ||
      Object.entries(values).some(([key, value]) => !Object.hasOwn(MEMORY_FIELDS, key) || typeof value !== 'string' || value.length > 600)) {
    throw error('创作记忆格式无效。')
  }
  const saved = await store.mutate('更新创作记忆', state => {
    const item = id ? findItem(state, id) : undefined
    const target = scope === 'profile' ? state : item
    if (!target) throw error('请指定要保存记忆的项目。')
    const memory = target.creativeMemory ||= {}
    for (const [key, value] of Object.entries(values)) {
      if (value.trim()) memory[key] = value.trim()
      else delete memory[key]
    }
    return { state, item, memory: item ? readDramaWorkspace(state, id).memory : { profile: state.creativeMemory || {}, project: {}, fields: MEMORY_FIELDS } }
  })
  if (saved.item) await syncCanvasProjectFolders(store, saved.state, saved.item).catch(() => {})
  return saved.memory
}

export async function updateDramaAsset(store, body, signal) {
  if (body.action === 'import_folder') {
    return importLibraryAssetFolder(store, { targetItemId: body.id, folderPath: body.folderPath }, signal)
  }
  if (body.action === 'list_folders') {
    return { folders: await listLibraryProjectAssetFolders(store) }
  }
  const saved = await store.mutate('保存画布项目资产版本', async state => {
    const item = findItem(state, body.id)
    const now = new Date().toISOString()
    if (body.action === 'import') {
      item.videoProject ||= {
        shots: [],
        ratio: item.dramaPipeline?.script?.ratio || '9:16',
        seconds: 5,
        style: '',
        status: 'storyboard',
        createdAt: now,
      }
      item.videoProject.visualDesign ||= { direction: item.videoProject.style || '', assets: [] }
    }
    const design = item.videoProject?.visualDesign
    if (!design) throw error('请先保存人物、场景或道具设定。', 409)
    const assets = design.assets ||= []
    if (body.action === 'bind') {
      const shot = item.videoProject.shots[body.number - 1]
      if (!shot || !Array.isArray(body.bindings) || body.bindings.length > assets.length || body.bindings.some(binding =>
          !binding || !assets.some(row => row.id === binding.assetId && (!binding.versionId || row.versions?.some(version => version.id === binding.versionId))))) {
        throw error('分镜资产或版本选择无效。')
      }
      const before = JSON.stringify([shot.visualRefs, shot.visualAssetRefs, shot.unresolvedVisualRefs])
      shot.visualRefs = body.bindings.map(row => row.assetId)
      shot.visualAssetRefs = body.bindings.map(({ assetId, versionId }) => ({ assetId, versionId }))
      delete shot.unresolvedVisualRefs
      bindDramaAssets(shot, assets)
      if (JSON.stringify([shot.visualRefs, shot.visualAssetRefs, shot.unresolvedVisualRefs]) === before) {
        return { state, item, workspace: readDramaWorkspace(state, item.id) }
      }
      invalidateDramaShots(item, [body.number - 1])
      return { state, item, workspace: readDramaWorkspace(state, item.id) }
    }
    let asset = assets.find(row => row.id === body.assetId)
    if (body.action === 'activate') {
      if (!asset || !asset.versions?.some(row => row.id === body.versionId)) throw error('找不到该资产版本。', 404)
      asset.activeVersionId = body.versionId
    } else if (body.action === 'import') {
      const source = findItem(state, body.sourceId)
      const sourceAsset = source.videoProject?.visualDesign?.assets?.find(row => row.id === body.assetId)
      const version = sourceAsset?.versions?.find(row => row.id === body.versionId)
      if (!version) throw error('找不到该资产版本。', 404)
      const origin = sourceAsset.origin || { projectId: source.id, assetId: sourceAsset.id }
      asset = assets.find(row => row.origin?.projectId === origin.projectId && row.origin?.assetId === origin.assetId)
      if (asset?.versions?.some(row => row.id === version.id)) {
        return { state, item, workspace: readDramaWorkspace(state, item.id) }
      }
      if (!asset) {
        const nextId = 'asset-' + randomUUID().slice(0, 20)
        asset = { ...sourceAsset, id: nextId, key: nextId, origin, versions: [] }
        assets.push(asset)
      }
      const input = new Map(itemMaterials(source).map(row => [row.id, row]))
      const output = {}
      for (const [view, matId] of Object.entries(version.views)) {
        const image = input.get(matId)
        const path = image && projectMaterialFile(store, image.src)
        const info = path && await stat(join(path.root, path.name)).catch(() => undefined)
        if (!info?.isFile() || !info.size) throw error('源图已不可用。', 409)
        const copy = await copyProjectSource(store, image, sourceFileRevision(info), signal)
        attachLibraryAssets(item, [copy])
        output[view] = itemMaterials(item).find(row => row.src === copy.src &&
          row.sourceProject?.materialId === copy.sourceProject.materialId)?.id
        if (!output[view]) throw error('无法登记可复用的参考图。', 409)
      }
      asset.versions.push({ ...version, views: output })
      asset.activeVersionId = version.id
      syncDramaAssets(item)
    } else {
      if (!asset || !body.views || typeof body.views !== 'object') throw error('请选择资产及参考视图。')
      const required = asset.kind === 'character'
        ? (body.allowSingleAnchor ? ['front'] : ['front', 'side', 'back', 'close'])
        : asset.kind === 'prop'
          ? (body.allowSingleAnchor ? ['front'] : ['front', 'detail'])
          : (body.allowSingleAnchor ? ['wide'] : ['wide', 'reverse'])
      const materials = new Map(itemMaterials(item).map(row => [row.id, row]))
      const selected = Object.entries(body.views).filter(([, matId]) => matId)
      if (required.some(view => !body.views[view]) || selected.some(([view, matId]) => !views.includes(view) ||
          materials.get(matId)?.kind !== 'image' || !projectMaterialFile(store, materials.get(matId)?.src))) {
        throw error('至少填写标准视图，并选择项目内已保存的图片。')
      }
      const version = {
        id: randomUUID(),
        label: String(body.label || '定妆').slice(0, 80),
        views: Object.fromEntries(selected),
        createdAt: now,
      }
      ;(asset.versions ||= []).push(version)
      asset.activeVersionId = version.id
    }
    // Automatically re-bind all storyboard shots so newly created/imported turnaround versions take effect immediately.
    for (const shot of item.videoProject.shots || []) {
      bindDramaAssets(shot, assets)
    }
    if (item.dramaPipeline) {
      item.dramaPipeline.bibleRevision = randomUUID()
      if (!body.preserveApproval) delete item.dramaPipeline.approvedBible
    }
    return { state, item, workspace: readDramaWorkspace(state, item.id) }
  })
  await syncCanvasProjectFolders(store, saved.state, saved.item).catch(() => {})
  return saved.workspace
}

function buildDefaultDirectorScene(item, shot) {
  const assets = item.videoProject?.visualDesign?.assets || []
  const boundIds = new Set((shot.visualAssetRefs || []).map(r => r.assetId))
  const boundChars = assets.filter(a => a.kind === 'character' && boundIds.has(a.id))
  const chars = boundChars.length ? boundChars : assets.filter(a => a.kind === 'character').slice(0, 2)
  const colors = ['#6b9cff', '#ff8b6b', '#6bd6a8', '#e2b857']
  const objects = chars.map((char, idx) => {
    const spread = chars.length > 1 ? (idx - (chars.length - 1) / 2) * 1.1 : 0
    return {
      threeJsonId: `actor_${idx + 1}`,
      name: char.name,
      objType: 'mannequin',
      geometry: {},
      material: { type: 'standard', color: colors[idx % colors.length] },
      position: { x: Number(spread.toFixed(2)), y: 0, z: 0 },
      rotation: { x: 0, y: chars.length > 1 ? (idx === 0 ? 0.25 : -0.25) : 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    }
  })
  const shotDesc = `${shot.shot || ''} ${shot.prompt || ''}`.toLowerCase()
  const isClose = /ecu|cu\b|特写|近景|close/i.test(shotDesc)
  const isWide = /ws\b|aerial|全景|远景|wide/i.test(shotDesc)
  const camZ = isClose ? 2.1 : isWide ? 5.6 : 3.4
  const camY = isClose ? 1.58 : isWide ? 2.1 : 1.45
  const fov = isClose ? 32 : isWide ? 58 : 45
  const duration = Math.max(1, Number(shot.seconds) || 5)
  const pushIn = /push|dolly\s*in|推镜|推进/i.test(shotDesc)
  const cameraFrames = pushIn
    ? [
        { time: 0, position: { x: 0, y: camY, z: camZ }, target: { x: 0, y: 1.45, z: 0 }, fov, easing: 'smooth' },
        { time: duration, position: { x: 0, y: camY, z: Math.max(1.5, camZ - 1.1) }, target: { x: 0, y: 1.5, z: 0 }, fov: Math.max(28, fov - 6), easing: 'smooth' },
      ]
    : [{ time: 0, position: { x: 0, y: camY, z: camZ }, target: { x: 0, y: 1.45, z: 0 }, fov, easing: 'smooth' }]
  return {
    scene: { objects },
    plan: {
      name: `第 ${shot.no || 1} 镜预演`,
      duration,
      tracks: [],
      cameraFrames,
    },
  }
}

export async function openShotDirector(store, bridge, { id, number, canvasId, connectionId, scene, plan, open }, signal) {
  const item = findItem(await store.read(), id)
  const shot = item.videoProject?.shots?.[number - 1]
  if (!shot || !Number.isSafeInteger(number)) throw error('找不到分镜。', 404)
  const target = await bridge.canvasTarget(id, canvasId, signal, connectionId)
  const label = `第 ${number} 镜 · 3D 导演台`
  const saved = shot.director
  let nodeId = saved?.canvasId === target.canvasId ? saved.nodeId : undefined
  if (nodeId) {
    const existing = await bridge.call('getCanvasNodes', { nodeIds: [nodeId] }, target, { signal })
    if (!existing.details?.nodes?.some(row => row.id === nodeId)) nodeId = undefined
  }
  let createdNew = false
  if (!nodeId) {
    const shotNodeId = item.videoProject?.toonflow?.shots?.[String(number - 1)]
    let pos = null
    if (shotNodeId) {
      const shotNodeInfo = await bridge.call('getCanvasNodes', { nodeIds: [shotNodeId], fields: ['position'] }, target, { signal }).catch(() => null)
      const shotPos = shotNodeInfo?.details?.nodes?.[0]?.position
      if (shotPos) pos = { x: shotPos.x - 380, y: shotPos.y }
    }
    if (!pos) {
      const { details } = await bridge.call('getCanvas', {}, target, { signal })
      const { x, y, zoom } = details.viewport
      pos = { x: (180 - x) / zoom, y: (170 - y) / zoom }
    }
    const created = await bridge.call('addNode', { type: 'remote-director3dNode', label, position: pos }, target, { signal })
    nodeId = created?.details?.node?.id
    if (!nodeId) throw error('画布未能创建导演台。', 409)
    createdNew = true
    await store.mutate('关联分镜导演台', state => {
      const current = findItem(state, id)
      const row = current.videoProject?.shots?.[number - 1]
      if (!row || current.dramaPipeline?.storyboardRevision !== item.dramaPipeline?.storyboardRevision) throw error('分镜已变化。', 409)
      row.director = { nodeId, canvasId: target.canvasId }
    }, { undoable: false })
  }
  if (scene) {
    await bridge.call('nodeTools', { nodeId, name: 'node:setShotScene', args: { scene, ...(plan && { plan }) } }, target, { signal })
  } else if (createdNew) {
    const defaults = buildDefaultDirectorScene(item, shot)
    if (defaults.scene.objects.length) {
      await bridge.call('nodeTools', { nodeId, name: 'node:setShotScene', args: defaults }, target, { signal }).catch(() => {})
    }
  }
  if (open === true) {
    const [width,height] = String(item.videoProject.ratio || '9:16').split(':').map(Number)
    await bridge.call('nodeTools', { nodeId, name: 'node:openShotEditor', args: { ratio: width > height ? '16:9' : '9:16' } }, target, { signal })
  }
  return { nodeId, canvasId: target.canvasId, standardViews: STANDARD_VIEWS_BY_KIND }
}

export async function captureDirectorReference(store, bridge, { id, number, canvasId, connectionId, nodeId, path }, signal) {
  const item = findItem(await store.read(), id)
  const shot = item.videoProject?.shots?.[number - 1]
  if (!shot?.director || shot.director.canvasId !== canvasId || typeof nodeId !== 'string') throw error('请在原画布选择本镜导演台导出的图片。')
  const target = await bridge.canvasTarget(id, canvasId, signal, connectionId)
  const { details } = await bridge.call('getCanvasNodes', { nodeIds: [nodeId], fields: ['data', 'outputs'], dataKeys: ['directorReference'] }, target, { signal })
  const node = details?.nodes?.[0]
  const marker = node?.data?.directorReference
  if (marker?.nodeId !== shot.director.nodeId || !['composition', 'depth'].includes(marker.kind) ||
      node?.outputs?.image?.value?.url !== path) throw error('所选图片不属于本镜导演台，或原版本已更新。')
  const row = (await canvasMaterials(store, item, { onlyCanvas: canvasId, signal })).find(entry => entry.nodeId === nodeId && entry.path === path)
  if (!row) throw error('该图片正在保存，请稍后重试。', 409)
  const copy = await importCanvasMaterial(store, row)
  const mutated = await store.mutate('绑定分镜预演参考图', state => {
    const current = findItem(state, id)
    const output = current.videoProject?.shots?.[number - 1]
    if (output?.director?.nodeId !== marker.nodeId) throw error('当前分镜已更新。', 409)
    if (output.directorReferences?.[marker.kind]?.src === copy.src) return { state, item: current, kind: marker.kind }
    const materials = current.materials ||= []
    if (!itemMaterials(current).some(entry => entry.src === copy.src)) materials.push({ kind: 'image', title: copy.title, src: copy.src })
    const material = itemMaterials(current).find(entry => entry.src === copy.src)
    ;(output.directorReferences ||= {})[marker.kind] = { id: material.id, src: material.src }
    invalidateDramaShots(current, [number - 1])
    return { state, item: current, kind: marker.kind }
  })
  await syncCanvasProjectFolders(store, mutated.state, mutated.item).catch(() => {})
  return { kind: mutated.kind }
}
