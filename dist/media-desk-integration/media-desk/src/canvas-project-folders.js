// Canvas Project Folders Engine:
// Mirrors every project's creative memory, script, character/scene/prop assets,
// 3D director references, shot takes, dialogue audio, and packaged deliveries
// into structured folders inside BOTH the active canvas workspace directory AND
// the Toonflow global canvas asset library ($DSH_HOME/media-desk/toonflow/assets/项目库/<project>/).

import { randomUUID } from 'node:crypto'
import { copyFile, link, lstat, mkdir, readdir, readFile, realpath, rename, stat, writeFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { formatDramaScriptText } from './creative-drama-pipeline.js'
import { bindDramaAssets, syncDramaAssets } from './drama-assets.js'
import { attachLibraryAssets, copyProjectSource, sourceFileRevision } from './asset-library.js'
import { itemMaterials, projectMaterialFile } from './creative-materials.js'
import { getActiveVideoVersionId, getShotVideoVersions } from './video-versions.js'

export const MEMORY_FIELDS = {
  ratio: '常用画幅',
  genre: '题材与调性',
  brand: '品牌色与字体',
  pace: '剪辑节奏',
  model: '模型偏好',
  voice: '配音与音色偏好',
  avoid: '风格禁忌',
}

const REVERSE_MEMORY_LABELS = Object.fromEntries(
  Object.entries(MEMORY_FIELDS).flatMap(([key, label]) => [
    [label, key],
    [key.toLowerCase(), key],
  ])
)

const KIND_SUBFOLDER = {
  character: '角色',
  scene: '场景',
  prop: '道具',
}

const SUBFOLDER_TO_KIND = {
  角色: 'character',
  场景: 'scene',
  道具: 'prop',
}

export const STANDARD_VIEWS_BY_KIND = {
  character: ['front', 'side', 'back', 'close'],
  scene: ['wide', 'reverse', 'detail'],
  prop: ['front', 'detail'],
}

const error = (message, status = 400) => Object.assign(new Error(message), { status })

export function sanitizeFolderSegment(value, fallback = '未命名') {
  const cleaned = String(value || '')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 60)
  return cleaned || fallback
}

export function projectFolderSlug(item) {
  const shortId = String(item?.id || 'proj').replace(/[^a-zA-Z0-9_-]/g, '').slice(-6) || 'proj'
  const title = sanitizeFolderSegment(item?.title || item?.dramaPipeline?.script?.title || '创作项目', '创作项目')
  return `${title}-${shortId}`
}

export function formatMemoryMarkdown(profile = {}, project = {}) {
  const merged = { ...profile, ...project }
  const lines = ['# 创作记忆与风格规范', '']
  for (const [key, label] of Object.entries(MEMORY_FIELDS)) {
    const val = typeof merged[key] === 'string' ? merged[key].trim() : ''
    lines.push(`- ${label}：${val || '（未设置）'}`)
  }
  return lines.join('\n') + '\n'
}

export function parseMemoryMarkdown(text) {
  if (typeof text !== 'string') return {}
  const values = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/^[-*•\d.)\s]+/, '').trim()
    if (!line || line.startsWith('#')) continue
    const match = /^([^：:]+)[：:]\s*(.*)$/.exec(line)
    if (!match) continue
    const key = REVERSE_MEMORY_LABELS[match[1].trim().toLowerCase()] || REVERSE_MEMORY_LABELS[match[1].trim()]
    if (!key) continue
    const val = match[2].trim()
    values[key] = val === '（未设置）' || val === '(未设置)' ? '' : val.slice(0, 600)
  }
  return values
}

async function atomicWriteText(filePath, content) {
  await mkdir(resolve(filePath, '..'), { recursive: true, mode: 0o700 })
  const existing = await readFile(filePath, 'utf8').catch(() => null)
  if (existing === content) return false
  const tmp = `${filePath}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`
  await writeFile(tmp, content, { mode: 0o600 })
  await rename(tmp, filePath)
  return true
}

async function syncBinaryFile(sourcePath, targetPath) {
  if (!sourcePath) return false
  const srcStat = await lstat(sourcePath).catch(() => null)
  if (!srcStat?.isFile() || !srcStat.size) return false
  await mkdir(resolve(targetPath, '..'), { recursive: true, mode: 0o700 })
  const dstStat = await lstat(targetPath).catch(() => null)
  if (dstStat?.isFile() && dstStat.size === srcStat.size && dstStat.ino === srcStat.ino) return false
  if (dstStat?.isFile() && dstStat.size === srcStat.size && Math.abs(dstStat.mtimeMs - srcStat.mtimeMs) < 1) return false
  const tmp = `${targetPath}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`
  try {
    await link(sourcePath, tmp).catch(async () => {
      await copyFile(sourcePath, tmp)
    })
    await rename(tmp, targetPath)
    return true
  } catch {
    return false
  }
}

function resolveLocalMaterialPath(store, src) {
  const file = projectMaterialFile(store, src)
  if (!file || file.root !== store.filesDir) return null
  const full = resolve(store.filesDir, file.name)
  return full.startsWith(resolve(store.filesDir) + sep) ? full : null
}

async function ensureSafeLibraryRoot(store) {
  const storeRoot = await realpath(store.root).catch(async () => {
    await mkdir(store.root, { recursive: true, mode: 0o700 })
    return realpath(store.root)
  })
  const assetsRoot = join(storeRoot, 'toonflow', 'assets')
  await mkdir(assetsRoot, { recursive: true, mode: 0o700 })
  const canonical = await realpath(assetsRoot)
  if (canonical !== assetsRoot) throw error('画布素材库目录不可用。')
  return canonical
}

function buildAssetCardMarkdown(asset) {
  const roleLabel = KIND_SUBFOLDER[asset.kind] || '资产'
  return [
    `# ${roleLabel} · ${asset.name}`,
    '',
    `- 资产 ID：${asset.id}`,
    `- 引用键：${asset.key}`,
    `- 类别：${asset.kind}`,
    `- 设定描述：${asset.description || ''}`,
    asset.prompt ? `- 英文定妆锚点：${asset.prompt}` : '',
    asset.activeVersionId ? `- 当前激活版本：${asset.activeVersionId}` : '',
    '',
  ].filter(v => v !== undefined).join('\n')
}

async function writeProjectTreeToRoot(store, state, item, targetRoot) {
  await mkdir(targetRoot, { recursive: true, mode: 0o700 })
  const directories = [
    '00-创作记忆',
    '01-剧本与分场',
    '02-项目资产/角色',
    '02-项目资产/场景',
    '02-项目资产/道具',
    '03-导演预演与分镜/预演参考',
    '04-镜头素材与配音/原片切片',
    '04-镜头素材与配音/对白音频',
    '04-镜头素材与配音/镜头版本',
    '05-剪辑与成片交付',
  ]
  for (const rel of directories) {
    await mkdir(join(targetRoot, ...rel.split('/')), { recursive: true, mode: 0o700 })
  }

  // 00-创作记忆
  const memoryMd = formatMemoryMarkdown(state?.creativeMemory, item?.creativeMemory)
  await atomicWriteText(join(targetRoot, '00-创作记忆', 'memory.md'), memoryMd)

  // 01-剧本与分场
  const script = item?.dramaPipeline?.script
  const scriptText = item?.drafts?.script?.text || formatDramaScriptText(script) || item?.body || ''
  if (scriptText) {
    await atomicWriteText(join(targetRoot, '01-剧本与分场', 'script.md'), scriptText + '\n')
  }
  if (script) {
    await atomicWriteText(join(targetRoot, '01-剧本与分场', 'script.json'), JSON.stringify(script, null, 2) + '\n')
  }

  // 02-项目资产（角色 / 场景 / 道具）
  const design = item?.videoProject?.visualDesign
  const bible = item?.dramaPipeline?.bible
  if (bible || design?.direction) {
    const bibleLines = [
      '# 视觉总控（Visual Bible）',
      '',
      `- 视觉方向：${bible?.styleDirection || design?.direction || item?.videoProject?.style || ''}`,
      bible?.palette ? `- 色彩方案：${bible.palette}` : '',
      bible?.lighting ? `- 光线设计：${bible.lighting}` : '',
      bible?.negativeRules ? `- 画面禁忌：${bible.negativeRules}` : '',
    ].filter(Boolean).join('\n') + '\n'
    await atomicWriteText(join(targetRoot, '02-项目资产', 'bible.md'), bibleLines)
  }

  const materialsById = new Map(itemMaterials(item).map(row => [row.id, row]))
  const assets = design?.assets || []
  let archivedAssetViews = 0
  for (const asset of assets) {
    const categoryDir = KIND_SUBFOLDER[asset.kind] || '角色'
    const assetFolder = join(targetRoot, '02-项目资产', categoryDir, sanitizeFolderSegment(asset.name, asset.key || asset.id))
    await mkdir(assetFolder, { recursive: true, mode: 0o700 })
    await atomicWriteText(join(assetFolder, 'card.md'), buildAssetCardMarkdown(asset))
    const activeVersion = asset.versions?.find(v => v.id === asset.activeVersionId) || asset.versions?.at(-1)
    const viewFiles = {}
    if (activeVersion?.views && typeof activeVersion.views === 'object') {
      for (const [view, matId] of Object.entries(activeVersion.views)) {
        const mat = materialsById.get(matId)
        const srcPath = mat && resolveLocalMaterialPath(store, mat.src)
        if (!srcPath) continue
        const ext = extname(srcPath).toLowerCase() || '.png'
        const fileName = `${sanitizeFolderSegment(view, 'view')}${ext}`
        if (await syncBinaryFile(srcPath, join(assetFolder, fileName))) archivedAssetViews++
        else if (await stat(join(assetFolder, fileName)).catch(() => null)) archivedAssetViews++
        viewFiles[view] = fileName
      }
    }
    const cardMeta = {
      id: asset.id,
      key: asset.key,
      kind: asset.kind,
      name: asset.name,
      description: asset.description || '',
      prompt: asset.prompt || '',
      sourceProjectId: item.id,
      sourceProjectTitle: item.title || '',
      versionLabel: activeVersion?.label || '标准定妆',
      viewFiles,
    }
    await atomicWriteText(join(assetFolder, 'card.json'), JSON.stringify(cardMeta, null, 2) + '\n')
  }

  // 03-导演预演与分镜
  const shots = item?.videoProject?.shots || []
  if (shots.length) {
    const storyboardSummary = {
      ratio: item.videoProject.ratio || '9:16',
      defaultShotSeconds: item.videoProject.seconds || 5,
      totalSeconds: item.videoProject.totalSeconds || shots.reduce((s, row) => s + (row.seconds || 5), 0),
      groups: item.dramaPipeline?.groups || [],
      shots: shots.map((shot, i) => ({
        no: i + 1,
        scene: shot.scene,
        seconds: shot.seconds,
        shot: shot.shot,
        visual: shot.visual,
        voice: shot.voice,
        prompt: shot.prompt,
        visualRefs: shot.visualRefs,
        continueFromPrevious: Boolean(shot.continueFromPrevious),
      })),
    }
    await atomicWriteText(join(targetRoot, '03-导演预演与分镜', 'storyboard.json'), JSON.stringify(storyboardSummary, null, 2) + '\n')
    for (const [idx, shot] of shots.entries()) {
      const no = String(idx + 1).padStart(3, '0')
      for (const kind of ['composition', 'depth']) {
        const refSrc = shot.directorReferences?.[kind]?.src
        const srcPath = refSrc && resolveLocalMaterialPath(store, refSrc)
        if (!srcPath) continue
        const ext = extname(srcPath).toLowerCase() || '.png'
        await syncBinaryFile(srcPath, join(targetRoot, '03-导演预演与分镜', '预演参考', `shot-${no}-${kind}${ext}`))
      }
    }
  }

  // 04-镜头素材与配音
  for (const mat of item.materials || []) {
    if (mat.kind === 'video' && mat.splitFrom && mat.src) {
      const srcPath = resolveLocalMaterialPath(store, mat.src)
      if (srcPath) {
        const no = String(mat.shotNumber || 1).padStart(3, '0')
        const ext = extname(srcPath).toLowerCase() || '.mp4'
        await syncBinaryFile(srcPath, join(targetRoot, '04-镜头素材与配音', '原片切片', `shot-${no}-ref${ext}`))
      }
    }
  }
  for (const run of item.creativeRuns || []) {
    for (const cue of run.narration || []) {
      const srcPath = cue.src && resolveLocalMaterialPath(store, cue.src)
      if (srcPath) {
        const no = String(cue.number || 1).padStart(3, '0')
        const ext = extname(srcPath).toLowerCase() || '.mp3'
        await syncBinaryFile(srcPath, join(targetRoot, '04-镜头素材与配音', '对白音频', `shot-${no}-line-${cue.line || 1}${ext}`))
      }
    }
  }
  for (const [idx, shot] of shots.entries()) {
    const versions = getShotVideoVersions(shot)
    const activeId = getActiveVideoVersionId(shot)
    const no = String(idx + 1).padStart(3, '0')
    for (const [vIdx, ver] of versions.entries()) {
      const srcPath = ver.src && resolveLocalMaterialPath(store, ver.src)
      if (!srcPath) continue
      const ext = extname(srcPath).toLowerCase() || '.mp4'
      const suffix = ver.id === activeId ? '-active' : ''
      const tag = ver.instruction === '对白口型对齐' ? '-lipsync' : ''
      await syncBinaryFile(srcPath, join(targetRoot, '04-镜头素材与配音', '镜头版本', `shot-${no}-v${vIdx + 1}${tag}${suffix}${ext}`))
    }
  }

  // 05-剪辑与成片交付
  const deliveries = [
    ...(item.creativeRuns || []).flatMap(run => run.exports || []),
    ...(item.packagedVideos || []),
    ...(item.videoProject?.openfilmExport?.src ? [item.videoProject.openfilmExport] : []),
  ]
  for (const [dIdx, file] of deliveries.entries()) {
    const srcPath = file?.src && resolveLocalMaterialPath(store, file.src)
    if (!srcPath) continue
    const ext = extname(srcPath).toLowerCase() || '.mp4'
    const label = sanitizeFolderSegment(file.sequenceName || file.title || `成片-${dIdx + 1}`, `成片-${dIdx + 1}`)
    await syncBinaryFile(srcPath, join(targetRoot, '05-剪辑与成片交付', `${String(dIdx + 1).padStart(2, '0')}-${label}${ext}`))
  }

  return {
    assetCount: assets.length,
    archivedAssetViews,
    shotCount: shots.length,
    deliveryCount: deliveries.length,
  }
}

export async function syncCanvasProjectFolders(store, state, item, { workspaceDirectory } = {}) {
  if (!item?.id) return null
  const assetsRoot = await ensureSafeLibraryRoot(store)
  const slug = item.canvasFolderSlug || projectFolderSlug(item)
  const libraryProjectDir = join(assetsRoot, '项目库', slug)
  const stats = await writeProjectTreeToRoot(store, state, item, libraryProjectDir)

  const wsDir = workspaceDirectory || item.videoProject?.toonflow?.directory || item.toonflow?.directory
  let syncedWorkspaceDir = null
  if (typeof wsDir === 'string' && wsDir) {
    const projectDirInWorkspace = join(wsDir, '项目文件夹')
    await writeProjectTreeToRoot(store, state, item, projectDirInWorkspace)
    syncedWorkspaceDir = projectDirInWorkspace
  }

  return {
    slug,
    libraryFolder: `项目库/${slug}`,
    libraryAbsolutePath: libraryProjectDir,
    workspaceFolder: syncedWorkspaceDir,
    ...stats,
  }
}

export async function listLibraryProjectAssetFolders(store) {
  const assetsRoot = await ensureSafeLibraryRoot(store)
  const projectsRoot = join(assetsRoot, '项目库')
  const projectDirs = await readdir(projectsRoot, { withFileTypes: true }).catch(() => [])
  const results = []
  for (const projEntry of projectDirs) {
    if (!projEntry.isDirectory() || projEntry.name.startsWith('.')) continue
    for (const [subName, kind] of Object.entries(SUBFOLDER_TO_KIND)) {
      const catDir = join(projectsRoot, projEntry.name, '02-项目资产', subName)
      const assetDirs = await readdir(catDir, { withFileTypes: true }).catch(() => [])
      for (const assetEntry of assetDirs) {
        if (!assetEntry.isDirectory() || assetEntry.name.startsWith('.')) continue
        const cardPath = join(catDir, assetEntry.name, 'card.json')
        const raw = await readFile(cardPath, 'utf8').catch(() => null)
        let meta = null
        try { meta = raw ? JSON.parse(raw) : null } catch { meta = null }
        const folderPath = `项目库/${projEntry.name}/02-项目资产/${subName}/${assetEntry.name}`
        results.push({
          folderPath,
          projectFolder: projEntry.name,
          kind: meta?.kind || kind,
          name: meta?.name || assetEntry.name,
          description: meta?.description || '',
          prompt: meta?.prompt || '',
          sourceProjectId: meta?.sourceProjectId || '',
          sourceProjectTitle: meta?.sourceProjectTitle || projEntry.name,
          views: Object.keys(meta?.viewFiles || {}),
        })
      }
    }
  }
  return results
}

export async function importLibraryAssetFolder(store, { targetItemId, folderPath }, signal) {
  signal?.throwIfAborted()
  if (typeof folderPath !== 'string' || !folderPath.startsWith('项目库/') || folderPath.includes('..') || folderPath.includes('\\')) {
    throw error('请选择有效的画布素材库项目资产文件夹路径。')
  }
  const assetsRoot = await ensureSafeLibraryRoot(store)
  const fullFolder = resolve(assetsRoot, ...folderPath.split('/'))
  const canonicalFolder = await realpath(fullFolder).catch(() => null)
  if (!canonicalFolder || !canonicalFolder.startsWith(assetsRoot + sep)) {
    throw error('找不到指定的画布项目资产文件夹。', 404)
  }

  const cardJsonRaw = await readFile(join(canonicalFolder, 'card.json'), 'utf8').catch(() => null)
  let card = null
  try { card = cardJsonRaw ? JSON.parse(cardJsonRaw) : null } catch { card = null }
  const segments = folderPath.split('/')
  const subCategory = segments[segments.length - 2]
  const inferredKind = card?.kind || SUBFOLDER_TO_KIND[subCategory] || 'character'
  const assetName = String(card?.name || segments.at(-1) || '导入资产').slice(0, 80)

  const dirEntries = await readdir(canonicalFolder, { withFileTypes: true })
  const viewFiles = card?.viewFiles && typeof card.viewFiles === 'object' ? { ...card.viewFiles } : {}
  if (!Object.keys(viewFiles).length) {
    for (const entry of dirEntries) {
      if (!entry.isFile()) continue
      const match = /^(front|side|back|close|wide|reverse|detail)\.(?:png|jpe?g|webp)$/i.exec(entry.name)
      if (match) viewFiles[match[1].toLowerCase()] = entry.name
    }
  }

  const copiedViews = {}
  for (const [view, fileName] of Object.entries(viewFiles)) {
    if (typeof fileName !== 'string' || fileName.includes('/') || fileName.includes('\\')) continue
    const filePath = await realpath(join(canonicalFolder, fileName)).catch(() => null)
    if (!filePath || !filePath.startsWith(canonicalFolder + sep)) continue
    const info = await stat(filePath).catch(() => null)
    if (!info?.isFile() || !info.size) continue
    const copied = await copyProjectSource(store, {
      kind: 'image',
      title: `${assetName} · ${view}`,
      file: filePath,
      itemId: card?.sourceProjectId || 'library',
      project: card?.sourceProjectTitle || '项目库',
      id: `${folderPath}/${fileName}`,
    }, sourceFileRevision(info), signal)
    copiedViews[view] = copied
  }

  const result = await store.mutate('从画布项目文件夹导入资产', draft => {
    const item = draft.items.find(row => row.id === targetItemId)
    if (!item) throw error('找不到目标创作项目。', 404)
    const now = new Date().toISOString()
    item.videoProject ||= {
      shots: [],
      ratio: item.dramaPipeline?.script?.ratio || '9:16',
      seconds: 5,
      style: '',
      status: 'storyboard',
      createdAt: now,
    }
    const design = item.videoProject.visualDesign ||= { direction: item.videoProject.style || '', assets: [] }
    const assets = design.assets ||= []

    const copiedList = Object.values(copiedViews)
    if (copiedList.length) attachLibraryAssets(item, copiedList)
    const mats = itemMaterials(item)
    const viewMaterialIds = {}
    for (const [view, copied] of Object.entries(copiedViews)) {
      const registered = mats.find(m => m.src === copied.src)
      if (registered) viewMaterialIds[view] = registered.id
    }

    let asset = assets.find(a => a.kind === inferredKind && a.name === assetName)
    let changed = !asset
    if (!asset) {
      const id = `${inferredKind}-${randomUUID().slice(0, 8)}`
      asset = {
        id,
        key: id,
        kind: inferredKind,
        name: assetName,
        description: String(card?.description || assetName).slice(0, 500),
        prompt: String(card?.prompt || '').slice(0, 2000),
        origin: { folderPath, projectId: card?.sourceProjectId || 'library', assetId: card?.id || id },
        versions: [],
      }
      assets.push(asset)
    }
    if (Object.keys(viewMaterialIds).length) {
      const versionId = randomUUID()
      asset.versions ||= []
      asset.versions.push({
        id: versionId,
        label: String(card?.versionLabel || '导入定妆').slice(0, 80),
        views: viewMaterialIds,
        createdAt: now,
      })
      asset.activeVersionId = versionId
      changed = true
    }
    syncDramaAssets(item)
    for (const shot of item.videoProject.shots || []) bindDramaAssets(shot, item.videoProject.visualDesign.assets)
    if (item.dramaPipeline && changed) {
      item.dramaPipeline.bibleRevision = randomUUID()
    }
    return { item, state: draft, assetId: asset.id, name: asset.name, kind: asset.kind, views: Object.keys(viewMaterialIds) }
  })

  await syncCanvasProjectFolders(store, result.state, result.item)
  return { assetId: result.assetId, name: result.name, kind: result.kind, views: result.views, folderPath }
}
