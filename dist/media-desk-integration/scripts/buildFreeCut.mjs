import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync,rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const plugin = fileURLToPath(new URL('..', import.meta.url))
const repository = resolve(plugin, '../..')
const source = resolve(repository, '.dsh-dev/freeCutSource')
const canvas = resolve(process.argv[2] || process.env.DEEP_OPERATION_TOONFLOW_ROOT || resolve(plugin, '../toonflow-integration'))
const revision = '5ceeeb388eef5423640b7db157706274bf1b8165'
const upstream = 'https://github.com/walterlow/freecut.git'

if (!existsSync(resolve(canvas, 'apps/web/package.json'))) throw new Error('找不到 Toonflow Web 源码。')
mkdirSync(source, { recursive: true })
const run = (command, args) => execFileSync(command, args, { cwd: source, stdio: 'inherit' })
if (!existsSync(resolve(source, '.git'))) run('git', ['init', '-q'])
try {
  execFileSync('git', ['cat-file', '-e', revision + '^{commit}'], { cwd: source, stdio: 'ignore' })
} catch {
  run('git', ['fetch', '--depth=1', upstream, revision])
}
if (!existsSync(resolve(source, 'node_modules/.bin/vp'))) {
  run('git', ['checkout', '--detach', revision])
  run('npm', ['ci', '--no-audit', '--no-fund'])
}

function patch(file, pairs) {
  let contents = execFileSync('git', ['show', revision + ':' + file], { cwd: source, encoding: 'utf8' })
  for (const [old, replacement, count = 1] of pairs) {
    if (contents.split(old).length - 1 !== count) {
      throw new Error('FreeCut integration patch did not match ' + file + ': ' + old)
    }
    contents = contents.replaceAll(old, () => replacement)
  }
  writeFileSync(resolve(source, file), contents)
}

const bridge = resolve(plugin, 'media-desk/toonflow/freeCut')
for (const file of ['workbench.ts', 'workbenchTimeline.ts', 'workbenchTimelinePlayback.tsx', 'workbenchDraft.ts', 'workbenchMode.ts', 'workbenchTheme.ts', 'workbenchTheme.css', 'workbenchGrid.tsx', 'workbenchAudio.ts', 'workbenchSpeech.tsx', 'workbenchCaptions.ts', 'workbenchFrame.ts', 'workbenchSticker.ts', 'workbenchMedia.ts', 'workbenchClip.ts', 'workbenchMusic.ts', 'workbenchAgentExport.tsx']) cpSync(resolve(bridge, file), resolve(source, 'src', file))
for (const file of ['workbenchLocaleZh.json', 'workbenchUiZh.json', 'workbenchUiText.ts']) cpSync(resolve(bridge, file), resolve(source, 'src', file))
cpSync(resolve(bridge, 'localizeFreeCut.mjs'), resolve(source, 'localizeFreeCut.mjs'))
cpSync(resolve(bridge, 'workbenchSubtitleExport.ts'), resolve(source, 'src/workbenchSubtitleExport.ts'))
cpSync(resolve(canvas, 'packages/nodeShared/src/gridReveal.ts'), resolve(source, 'src/gridReveal.ts'))

patch('src/features/project-bundle/services/bundle-export-service.ts', [
  ['export async function exportProjectBundle(\n  projectId: string,\n  onProgress?: (progress: ExportProgress) => void,',
    'export async function exportProjectBundle(\n  projectId: string,\n  onProgress?: (progress: ExportProgress) => void,\n  selectedMediaIds?: readonly string[],'],
  ['\n  const mediaIds = await getProjectMediaIds(projectId)', '\n  const mediaIds = selectedMediaIds ?? await getProjectMediaIds(projectId)'],
])

patch('src/types/timeline.ts', [
  ['type BaseTimelineItem = {', "type BaseTimelineItem = {\n  workbenchSticker?: { clipId?: string; preset?: 'star' | 'heart' | 'sparkle' | 'arrow' | 'check' }"],
  ['export interface TimelineTranscriptCaptionCue {', 'export type WorkbenchCaptionTranslation = { source: string; rendered: string }\n\nexport interface TimelineTranscriptCaptionCue {\n  workbenchCaptionTranslation?: WorkbenchCaptionTranslation'],
  ['interface TimelineTranscriptCaptions {', 'interface TimelineTranscriptCaptions {\n  /** Preserve manually laid-out captions when the media transcript refreshes. */\n  workbenchLayoutEdited?: true'],
  ['    captionSource?: GeneratedCaptionSource', '    captionSource?: GeneratedCaptionSource\n    workbenchCaptionTranslation?: WorkbenchCaptionTranslation'],
  ['export interface SubtitleSegmentCue {', 'export interface SubtitleSegmentCue {\n  workbenchCaptionTranslation?: WorkbenchCaptionTranslation'],
])

patch('src/shared/utils/linked-media.ts', [
  ["import type { AudioItem, CompositionItem, TimelineItem, VideoItem }", "import type { AudioItem, CompositionItem, ImageItem, TimelineItem, VideoItem }"],
  ["item is VideoItem | CompositionItem {\n  return item.type === 'video' || item.type === 'composition'", "item is VideoItem | ImageItem | CompositionItem {\n  return item.type === 'video' || item.type === 'image' || item.type === 'composition'"],
  ["  if (anchor.type !== 'video') return null", "  if (anchor.type !== 'video' && !(anchor.type === 'image' && anchor.linkedGroupId)) return null"],
  ["  videoClip: VideoItem | CompositionItem,", "  videoClip: VideoItem | ImageItem | CompositionItem,"],
])
patch('src/runtime/renderer/audio/linked-media.ts', [
  ["    if (leftClip?.type !== 'video' || rightClip?.type !== 'video') continue", "    if (!leftClip || !rightClip || !['video', 'image'].includes(leftClip.type) || !['video', 'image'].includes(rightClip.type)) continue"],
])

patch('src/features/timeline/stores/actions/edit/trim-actions.ts', [
  ['export function rollingTrimItems(leftId: string, rightId: string, editPointDelta: number): void {',
    'export function rollingTrimItems(leftId: string, rightId: string, editPointDelta: number, options: { forceLinked?: boolean } = {}): void {'],
  ['rightId,\n        isLinkedSelectionEnabled(),\n      )\n      const rightBefore',
    'rightId,\n        options.forceLinked === true || isLinkedSelectionEnabled(),\n      )\n      const rightBefore'],
])

patch('src/features/timeline/stores/actions/edit/rate-stretch-actions.ts', [[
  '  newSpeed: number,\n): void {\n  const itemsStore = useItemsStore.getState()\n  const itemsBefore = itemsStore.items\n  const synchronizedItems = getSynchronizedLinkedItemsForEdit(\n    itemsBefore,\n    id,\n    isLinkedSelectionEnabled(),\n  )\n  const anchorBefore',
  `  newSpeed: number,
  options: { linkedMediaIds?: ReadonlySet<string>; rippleTrackIds?: ReadonlySet<string> } = {},
): void {
  const itemsStore = useItemsStore.getState()
  const itemsBefore = itemsStore.items
  const synchronizedItems = getSynchronizedLinkedItemsForEdit(
    itemsBefore,
    id,
    options.linkedMediaIds !== undefined || isLinkedSelectionEnabled(),
  ).filter(item => !options.linkedMediaIds || options.linkedMediaIds.has(item.id))
  const anchorBefore`,
], [
  '  const touchedTrackIds = collectTouchedTrackIds(synchronizedItems, freshItems)\n\n  if (endDelta !== 0)',
  '  const touchedTrackIds = collectTouchedTrackIds(synchronizedItems, freshItems)\n  for (const trackId of options.rippleTrackIds ?? []) touchedTrackIds.add(trackId)\n\n  if (endDelta !== 0)',
]])

patch('src/features/timeline/stores/commands/types.ts', [
  ['  beforeSnapshot: TimelineSnapshot', `  beforeSnapshot: TimelineSnapshot
  workbenchChanges?: {
    metadata: string[]
    compositions: {id: string; fields: string[]}[]
    sequenceTabs: string[]
  }`],
])

patch('src/features/timeline/stores/timeline-command-store.ts', [
  ["import { captureSnapshot, restoreSnapshot, snapshotsEqual } from './commands/snapshot'", "import { captureSnapshot, restoreSnapshot, snapshotsEqual } from './commands/snapshot'\nimport { useTimelineSettingsStore } from './timeline-settings-store'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['interface HistoryStacks {', `function valueAt(value: object | null | undefined, key: string) {
  return value ? (value as Record<string, unknown>)[key] : undefined
}

function changedFields(before: object | null | undefined, after: object | null | undefined) {
  return [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])]
    .filter(key => !Object.is(valueAt(before, key), valueAt(after, key)))
}

function historyEntry(command: TimelineCommand, beforeSnapshot: TimelineSnapshot, after: TimelineSnapshot): CommandEntry {
  const entry: CommandEntry = { command, beforeSnapshot, timestamp: Date.now() }
  if (!workbenchEmbedded && command.type !== '剪辑助手') return entry

  const before = new Map(beforeSnapshot.compositions.map(row => [row.id, row]))
  const next = new Map(after.compositions.map(row => [row.id, row]))
  return { ...entry, workbenchChanges: {
    metadata: changedFields(beforeSnapshot.projectMetadata, after.projectMetadata),
    compositions: [...new Set([...before.keys(), ...next.keys()])].flatMap(id => {
      const old = before.get(id), current = next.get(id)
      const fields = old === current ? [] : changedFields(old, current)
      return fields.length ? [{ id, fields }] : []
    }),
    sequenceTabs: [...beforeSnapshot.topLevelSequenceIds.filter(id => !after.topLevelSequenceIds.includes(id)),
      ...after.topLevelSequenceIds.filter(id => !beforeSnapshot.topLevelSequenceIds.includes(id))],
  } }
}

function restoreScopedEdit(entry: CommandEntry, current: TimelineSnapshot) {
  const snapshot = entry.beforeSnapshot
  const changes = entry.workbenchChanges
  if (!changes) return restoreSnapshot(snapshot)

  // Leave other tabs' newer edits intact during undo and redo.
  const recorded = new Map(snapshot.compositions.map(row => [row.id, row]))
  const compositions = new Map(current.compositions.map(row => [row.id, row]))
  for (const { id, fields } of changes.compositions) {
    const previous = recorded.get(id), live = compositions.get(id)
    if (!previous) compositions.delete(id)
    else compositions.set(id, live ? {
      ...live, ...Object.fromEntries(fields.map(key => [key, valueAt(previous, key)])),
    } : previous)
  }
  const projectMetadata = current.projectMetadata && changes.metadata.length ? {
    ...current.projectMetadata,
    ...Object.fromEntries(changes.metadata.map(key => [key, valueAt(snapshot.projectMetadata, key)])),
  } : current.projectMetadata
  const affectedTabs = new Set(changes.sequenceTabs)
  const topLevelSequenceIds = current.topLevelSequenceIds.filter(id => !affectedTabs.has(id))
  for (const [index,id] of snapshot.topLevelSequenceIds.entries()) {
    if (!affectedTabs.has(id)) continue
    const previous = snapshot.topLevelSequenceIds.slice(0,index).findLast(id => topLevelSequenceIds.includes(id))
    const next = snapshot.topLevelSequenceIds.slice(index+1).find(id => topLevelSequenceIds.includes(id))
    const position = previous ? topLevelSequenceIds.indexOf(previous) + 1 : next ? topLevelSequenceIds.indexOf(next) : topLevelSequenceIds.length
    topLevelSequenceIds.splice(position,0,id)
  }
  restoreSnapshot({ ...snapshot, compositions: [...compositions.values()], projectMetadata,topLevelSequenceIds })
}

interface HistoryStacks {`],
  ['      // Restore previous state\n      restoreSnapshot(entry.beforeSnapshot)', '      // Restore previous state\n      restoreScopedEdit(entry, currentSnapshot)\n      useTimelineSettingsStore.getState().markDirty()'],
  ['      // Restore the "after" state (which is stored in beforeSnapshot after undo swapped it)\n      restoreSnapshot(entry.beforeSnapshot)', '      // Restore the "after" state (which is stored in beforeSnapshot after undo swapped it)\n      restoreScopedEdit(entry, currentSnapshot)\n      useTimelineSettingsStore.getState().markDirty()'],
  ['            { command, beforeSnapshot, timestamp: Date.now() },', '            historyEntry(command, beforeSnapshot, afterSnapshot),', 2],
  ['          { command: entry.command, beforeSnapshot: currentSnapshot, timestamp: entry.timestamp },\n        ],\n        canUndo: state.undoStack.length', '          { ...entry, beforeSnapshot: currentSnapshot },\n        ],\n        canUndo: state.undoStack.length'],
  ['          { command: entry.command, beforeSnapshot: currentSnapshot, timestamp: entry.timestamp },\n        ],\n        canUndo: true', '          { ...entry, beforeSnapshot: currentSnapshot },\n        ],\n        canUndo: true'],
])

patch('src/features/timeline/stores/actions/shared.ts', [
  ["import { emitDomainEvent } from '@/shared/utils/domain-events'", "import { emitDomainEvent } from '@/shared/utils/domain-events'\nimport { workbenchTimelinePreview } from '@/workbenchMode'"],
  ["  if (broken.length > 0) {", "  if (broken.length > 0 && !workbenchTimelinePreview) {"],
])

patch('src/features/timeline/stores/commands/snapshot.ts', [
  ["import { updateProject } from '@/infrastructure/storage'", "import { updateProject } from '@/infrastructure/storage'\nimport { workbenchEmbedded, workbenchTimelinePreview } from '@/workbenchMode'"],
  ['  void Promise.resolve(\n    updateProject(snapshot.projectId, {', '  if (workbenchEmbedded || workbenchTimelinePreview) return\n\n  void Promise.resolve(\n    updateProject(snapshot.projectId, {'],
])

patch('src/features/timeline/stores/timeline-persistence.ts', [
  ["import type { LoadTimelineOptions } from '../types'", "import type { LoadTimelineOptions } from '../types'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { useProjectStore } from '@/features/timeline/deps/projects'"],
  ['  rootTimeline: TimelineSnapshotLike\n  compositions: SubComposition[]', '  rootTimeline: TimelineSnapshotLike\n  compositions: SubComposition[]\n  topLevelSequenceIds: string[]'],
  ['    rootTimeline,\n    compositions,\n    currentFrame:', '    rootTimeline,\n    compositions,\n    topLevelSequenceIds: useSequencesStore.getState().topLevelSequenceIds,\n    currentFrame:'],
  ['      const topLevelSequenceIds = useSequencesStore\n        .getState()\n        .topLevelSequenceIds.filter', '      const topLevelSequenceIds = snapshot.topLevelSequenceIds.filter'],
  ['export async function saveTimeline(projectId: string): Promise<void> {', `let workbenchSave: Promise<void> | undefined
export function saveTimeline(projectId: string): Promise<void> {
  if (!workbenchEmbedded) return saveTimelineNow(projectId)
  const snapshot = captureTimelinePersistenceSnapshot()
  const dirtyRevision = useTimelineSettingsStore.getState().dirtyRevision
  const currentProject = useProjectStore.getState().currentProject
  const { width, height } = currentProject?.metadata ?? {}
  const canvas = currentProject?.id === projectId && width && height ? { width, height } : undefined
  workbenchSave = (workbenchSave ?? Promise.resolve()).catch(() => {}).then(() => saveTimelineNow(projectId, snapshot, dirtyRevision, canvas))
  return workbenchSave
}

async function saveTimelineNow(projectId: string, persistenceSnapshot = captureTimelinePersistenceSnapshot(),
  dirtyRevision = useTimelineSettingsStore.getState().dirtyRevision, canvas?: {width:number;height:number}): Promise<void> {`],
  ['  const persistenceSnapshot = captureTimelinePersistenceSnapshot()\n  const rootTimeline', '  const rootTimeline'],
  ['    event.merge({\n      fps: project.metadata?.fps,', '    const metadata = canvas ? { ...project.metadata, ...canvas } : project.metadata\n    event.merge({\n      fps: metadata?.fps,'],
  ['      width: project.metadata?.width,\n      height: project.metadata?.height,', '      width: metadata?.width,\n      height: metadata?.height,'],
  ['        const width = project.metadata?.width || DEFAULT_PROJECT_WIDTH\n        const height = project.metadata?.height || DEFAULT_PROJECT_HEIGHT', '        const width = metadata?.width || DEFAULT_PROJECT_WIDTH\n        const height = metadata?.height || DEFAULT_PROJECT_HEIGHT'],
  ['    await updateProject(projectId, {\n      timeline: sanitizedTimeline,', `    await updateProject(projectId, {
      timeline: sanitizedTimeline,
      ...(workbenchEmbedded && {duration:itemsState.items.reduce(
        (end,item)=>Math.max(end,item.from + item.durationInFrames),0) / (metadata?.fps || 30)}),
      ...(canvas && (canvas.width !== project.metadata.width || canvas.height !== project.metadata.height) && {metadata}),`],
  ['    // Mark as clean after successful save\n    useTimelineSettingsStore.getState().markClean()',
    '    const settings = useTimelineSettingsStore.getState()\n    if (settings.dirtyRevision === dirtyRevision) settings.markClean()'],
])

patch('src/features/editor/components/preview-area.tsx', [
  ["import { useProjectStore } from '@/features/editor/deps/projects'", "import { useProjectStore } from '@/features/editor/deps/projects'\nimport { useCompositionNavigationStore, useCompositionsStore } from '@/features/editor/deps/timeline-store'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['  const width = preferProjectStoreMetadata ? (projectWidth ?? project.width) : project.width', `  const sequenceId = useCompositionNavigationStore((state) => workbenchEmbedded ? state.activeCompositionId : null)
  const sequence = useCompositionsStore((state) => sequenceId ? state.compositionById[sequenceId] : undefined)
  const width = preferProjectStoreMetadata ? (sequence?.width ?? projectWidth ?? project.width) : project.width`],
  ['  const height = preferProjectStoreMetadata ? (projectHeight ?? project.height) : project.height', '  const height = preferProjectStoreMetadata ? (sequence?.height ?? projectHeight ?? project.height) : project.height'],
  ['  const fps = preferProjectStoreMetadata ? (projectFps ?? project.fps) : project.fps', '  const fps = preferProjectStoreMetadata ? (sequence?.fps ?? projectFps ?? project.fps) : project.fps'],
  ["    ? (projectBgColor ?? project.backgroundColor ?? '#000000')", "    ? (sequence?.backgroundColor ?? projectBgColor ?? project.backgroundColor ?? '#000000')"],
])

patch('src/features/timeline/stores/actions/composition-settings-actions.ts', [
  ["import { execute } from './shared'", "import { execute } from './shared'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { useSequencesStore } from '../sequences-store'"],
  ["      if (!composition || composition.editorKind !== 'composite-2d') return", "      if (!composition || composition.editorKind !== 'composite-2d' &&\n          !(workbenchEmbedded && useSequencesStore.getState().topLevelSequenceIds.includes(compositionId))) return"],
])

patch('src/features/editor/components/properties-sidebar/canvas-panel/index.tsx', [
  ["import { CompositionControlsAuthoringSection }", "import { workbenchEmbedded } from '@/workbenchMode'\nimport { useSequencesStore } from '@/features/timeline/stores/sequences-store'\nimport { CompositionControlsAuthoringSection }"],
  ["  const isLayerComposition = activeComposition?.editorKind === 'composite-2d'", "  const isLayerComposition = activeComposition?.editorKind === 'composite-2d'\n  const isStandalone = useSequencesStore((state) => workbenchEmbedded && !!activeCompositionId && state.topLevelSequenceIds.includes(activeCompositionId))\n  const hasOwnCanvas = !!activeComposition && (isLayerComposition || isStandalone)"],
  ['  const width = isLayerComposition ? activeComposition.width : projectWidth', '  const width = hasOwnCanvas ? activeComposition.width : projectWidth'],
  ['  const height = isLayerComposition ? activeComposition.height : projectHeight', '  const height = hasOwnCanvas ? activeComposition.height : projectHeight'],
  ['  const storedBackgroundColor = isLayerComposition', '  const storedBackgroundColor = hasOwnCanvas'],
  ['    if (isLayerComposition && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, { width:', '    if (hasOwnCanvas && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, { width:'],
  ['  }, [activeCompositionId, applyProjectMetadataChange, height, isLayerComposition, width])', '  }, [activeCompositionId, applyProjectMetadataChange, height, hasOwnCanvas, width])'],
  ['      if (isLayerComposition && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { width:', '      if (hasOwnCanvas && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { width:'],
  ['      if (isLayerComposition && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { height:', '      if (hasOwnCanvas && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { height:'],
  ['      if (isLayerComposition && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { backgroundColor:', '      if (hasOwnCanvas && activeCompositionId) {\n        setCompositionCanvasSettings(activeCompositionId, { backgroundColor:'],
  ['    if (isLayerComposition && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, {\n        width: projectWidth,', '    if (hasOwnCanvas && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, {\n        width: projectWidth,'],
  ['    const resetColor = isLayerComposition ? projectBackgroundColor', '    const resetColor = hasOwnCanvas ? projectBackgroundColor'],
  ['    if (isLayerComposition && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, { backgroundColor: resetColor })', '    if (hasOwnCanvas && activeCompositionId) {\n      setCompositionCanvasSettings(activeCompositionId, { backgroundColor: resetColor })'],
  ['    [activeCompositionId, applyProjectMetadataChange, isLayerComposition],\n  )\n\n  const handleHeightChange', '    [activeCompositionId, applyProjectMetadataChange, hasOwnCanvas],\n  )\n\n  const handleHeightChange'],
  ['    [activeCompositionId, applyProjectMetadataChange, isLayerComposition],\n  )\n\n  const handleSwapDimensions', '    [activeCompositionId, applyProjectMetadataChange, hasOwnCanvas],\n  )\n\n  const handleSwapDimensions'],
  ['    [activeCompositionId, applyProjectMetadataChange, isLayerComposition],\n  )\n\n  // The duration field', '    [activeCompositionId, applyProjectMetadataChange, hasOwnCanvas],\n  )\n\n  // The duration field'],
  ['    isLayerComposition,\n    projectHeight,', '    hasOwnCanvas,\n    projectHeight,'],
  ['    isLayerComposition,\n    projectBackgroundColor,', '    hasOwnCanvas,\n    projectBackgroundColor,'],
  ["title={\n                isLayerComposition", "title={\n                hasOwnCanvas"],
  ["{isLayerComposition\n              ? t('editor.canvasPanel.matchProject'", "{hasOwnCanvas\n              ? t('editor.canvasPanel.matchProject'"],
])

patch('src/infrastructure/storage/workspace-fs/fs-primitives.ts', [
  ["import { withKeyLock } from './with-key-lock'", "import { withKeyLock } from './with-key-lock'\nimport { isWorkbenchDraft } from '@/workbenchDraft'"],
  ["  return wrap('writeJsonAtomic', () =>", "  if (isWorkbenchDraft(root)) {\n    const json = JSON.stringify(data, null, 2)\n    await writeBlob(root, segments, json)\n    return json.length\n  }\n  return wrap('writeJsonAtomic', () =>"],
])

patch('src/i18n/index.ts', [
  ["import en from './locales/en.json'", "import en from './locales/en.json'\nimport workbenchLocaleZh from '@/workbenchLocaleZh.json'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ["export const I18N_STORAGE_KEY = 'freecut-language'", "export const I18N_STORAGE_KEY = 'freecut-language'\nconst workbenchLanguageKey = 'deepoperation-freecut-language'"],
  ["      caches: ['localStorage'],", "      caches: workbenchEmbedded ? [] : ['localStorage'],"],
  ["  i18n.addResourceBundle(resolved, 'translation', tree, false, true)", "  if (resolved === 'zh') deepMerge(tree, workbenchLocaleZh)\n  i18n.addResourceBundle(resolved, 'translation', tree, false, true)"],
  ['  await i18n.changeLanguage(resolved)\n}', "  await i18n.changeLanguage(resolved)\n  if (workbenchEmbedded) localStorage.setItem(workbenchLanguageKey, resolved)\n}"],
  ["  const initial = resolveSupportedLanguage(\n    persistedLanguage ?? detectedLanguage,\n  )\n  if (initial !== DEFAULT_LANGUAGE) await loadLanguageResources(initial)",
    "  const initial = resolveSupportedLanguage(workbenchEmbedded ? localStorage.getItem(workbenchLanguageKey) ?? 'zh' : persistedLanguage ?? detectedLanguage)\n  if (initial !== DEFAULT_LANGUAGE) await loadLanguageResources(initial)\n  await i18n.changeLanguage(initial)"],
])
patch('src/shared/ui/language-switcher.tsx', [
  ['  const buttonClass =', "  const chineseNames = currentLanguage === 'zh' ? new Intl.DisplayNames('zh-CN', { type: 'language' }) : undefined\n  const buttonClass ="],
  ['          {getLanguageButtonLabel(currentLanguage)}', "          {currentLanguage === 'zh' ? '中文' : getLanguageButtonLabel(currentLanguage)}"],
  ['<span className="truncate">{lng.nativeName}</span>', '<span className="truncate">{chineseNames?.of(lng.code) ?? lng.nativeName}</span>'],
  ['                  {lng.englishName}', '                  {chineseNames ? lng.nativeName === lng.englishName ? undefined : lng.nativeName : lng.englishName}'],
])
patch('src/app.tsx', [
  ['RouterProvider, createRouter', 'RouterProvider, createMemoryHistory, createRouter'],
  ["import { routeTree } from './routeTree.gen'", "import { routeTree } from './routeTree.gen'\nimport { workbenchEmbedded } from './workbenchMode'"],
  ['{ routeTree, defaultErrorComponent: RouteErrorScreen }',
    "{ routeTree, defaultErrorComponent: RouteErrorScreen, history: workbenchEmbedded ? createMemoryHistory() : undefined, basepath: workbenchEmbedded ? '/' : import.meta.env.BASE_URL }"],
  ['  const [showToaster, setShowToaster] = useState(false)', `  const [showToaster, setShowToaster] = useState(false)
  const [workbenchReady, setWorkbenchReady] = useState(false)
  useEffect(() => {
    if (!workbenchEmbedded) return
    let mounted = true
    void prepareWorkbench().then(() => { if (mounted) { setWorkbenchReady(true); setShowToaster(true) } }).catch(() => {})
    return () => { mounted = false }
  }, [])`],
  ['        <WorkspaceGate>\n          <RouterProvider router={router} />\n        </WorkspaceGate>',
    '        {workbenchEmbedded ? (workbenchReady && <RouterProvider router={router} />) : <WorkspaceGate><RouterProvider router={router} /></WorkspaceGate>}'],
  ['        <PwaInstallPrompt />', '        {!workbenchEmbedded && <PwaInstallPrompt />}'],
  ['export function App() {', `let workbenchLoad: Promise<void> | undefined
function prepareWorkbench() {
  return workbenchLoad ??= import('./workbench').then(({ openWorkbench }) => openWorkbench(projectId => router.navigate({ to: '/editor/$projectId', params: { projectId } })))
}

export function App() {`],
])
patch('src/main.tsx', [
  ["import './index.css'", "import './index.css'\nimport './workbenchTheme'"],
  ["if (import.meta.env.PROD && 'serviceWorker' in navigator)", "if (window.parent === window && import.meta.env.PROD && 'serviceWorker' in navigator)"],
  ['fetch(`/?__freecut_update_check=', 'fetch(`${import.meta.env.BASE_URL}?__freecut_update_check='],
  [".register('/sw.js')", ".register(import.meta.env.BASE_URL + 'sw.js')"],
])
patch('src/features/editor/components/audio-meter-panel.tsx', [
  ['      setMasterBusDb(db)\n    },', '      if (db === usePlaybackStore.getState().masterBusDb) return\n      setMasterBusDb(db)\n      markDirty()\n    },'],
])
patch('src/features/editor/components/editor.tsx', [
  ["import { useAutoSave } from '../hooks/use-auto-save'", "import { useAutoSave } from '../hooks/use-auto-save'\nimport { flushWorkbenchTimeline, workbenchEditorReady, workbenchEditorError, type WorkbenchExportRequest } from '@/workbench'\nimport { WorkbenchTimelinePlaybackDialog } from '@/workbenchTimelinePlayback'\nimport { WorkbenchAgentExport } from '@/workbenchAgentExport'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['  const [exportDialogOpen, setExportDialogOpen] = useState(false)', '  const [exportDialogOpen, setExportDialogOpen] = useState(false)\n  const [agentExportRequest, setAgentExportRequest] = useState<WorkbenchExportRequest>()'],
  ['            onClose={() => setExportDialogOpen(false)}', '            onClose={() => {\n              setExportDialogOpen(false)\n              setAgentExportRequest(undefined)\n            }}\n            agentRequest={agentExportRequest}'],
  ['        await loadTimeline(projectId, { allowProjectUpgrade: migration.requiresUpgrade })',
    '        await loadTimeline(projectId, { allowProjectUpgrade: migration.requiresUpgrade })\n        if (!cancelled) workbenchEditorReady(projectId)'],
  ["        logger.error('Failed to load timeline:', error)", "        logger.error('Failed to load timeline:', error)\n        if (!cancelled) workbenchEditorError(error)"],
  ['      await saveTimeline(projectId)', '      if (workbenchEmbedded) await flushWorkbenchTimeline(projectId)\n      else await saveTimeline(projectId)'],
  ['      {ttsGenerateDialogOpen && (', '      {workbenchEmbedded && <WorkbenchAgentExport />}\n      {workbenchEmbedded && <WorkbenchTimelinePlaybackDialog />}\n      {ttsGenerateDialogOpen && ('],
  ['          <LazyTtsGenerateDialog />', '          {workbenchEmbedded ? <LazyWorkbenchSpeechDialog /> : <LazyTtsGenerateDialog />}'],
  ['const LazyTtsGenerateDialog = lazy', "const LazyWorkbenchSpeechDialog = lazy(() => import('@/workbenchSpeech').then(module => ({ default: module.WorkbenchSpeechDialog })))\nconst LazyTtsGenerateDialog = lazy"],
  ['  const handleOpenRenderQueue = useCallback(() => {', `  useEffect(() => {
    const open = (event: Event) => {
      const { request, finish } = (event as CustomEvent<{request?: WorkbenchExportRequest; finish?: (failure?: string) => void}>).detail ?? {}
      if (exportDialogOpen) { finish?.('当前剪辑已打开导出窗口，请先完成或关闭它。'); return }
      setAgentExportRequest(request)
      handleExport()
      finish?.()
    }
    window.addEventListener('deepoperation:export', open)
    return () => window.removeEventListener('deepoperation:export', open)
  }, [exportDialogOpen, handleExport])

  const handleOpenRenderQueue = useCallback(() => {`],
])
patch('src/features/timeline/stores/timeline-settings-store.ts', [
  ['  isDirty: boolean', '  isDirty: boolean\n  dirtyRevision: number'],
  ['    isDirty: false,', '    isDirty: false,\n    dirtyRevision: 0,'],
  ['  (set, get) => ({', '  (set) => ({'],
  ['    markDirty: () => {\n      if (!get().isDirty) set({ isDirty: true })\n    },',
    '    markDirty: () => set(state => ({ isDirty: true, dirtyRevision: state.dirtyRevision + 1 })),'],
])
patch('src/features/editor/components/toolbar.tsx', [
  ["import { useNavigate } from '@tanstack/react-router'", "import { useNavigate } from '@tanstack/react-router'\nimport { useProjectStore } from '@/features/timeline/deps/projects'"],
  ['  project,\n  onSave,', '  project: originalProject,\n  onSave,'],
  ['  const navigate = useNavigate()', '  const currentMetadata = useProjectStore(state => state.currentProject?.id === projectId ? state.currentProject.metadata : undefined)\n  const project = { ...originalProject, ...currentMetadata }\n  const navigate = useNavigate()'],
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { i18n } from '@/i18n'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['function formatProjectDuration(seconds: number): string {', `function formatProjectDuration(seconds: number): string {
  if (i18n.language === 'zh') {
    if (seconds < 60) return i18n.t('toolbar.formatDurationSeconds', { seconds: Math.round(seconds), defaultValue: '{{seconds}} 秒' })
    const minutes = Math.floor(seconds / 60)
    const remaining = Math.round(seconds % 60)
    return remaining
      ? i18n.t('toolbar.formatDurationMinutesSeconds', { minutes, seconds: remaining, defaultValue: '{{minutes}} 分 {{seconds}} 秒' })
      : i18n.t('toolbar.formatDurationMinutes', { minutes, defaultValue: '{{minutes}} 分钟' })
  }`],
  [`          data-tooltip={t('toolbar.backToProjects')}
          data-tooltip-side="right"
          aria-label={t('toolbar.backToProjectsAria')}`,
    `          data-tooltip={workbenchEmbedded ? '返回画布' : t('toolbar.backToProjects')}
          data-tooltip-side="right"
          aria-label={workbenchEmbedded ? '返回画布' : t('toolbar.backToProjectsAria')}`],
  ['  const handleBackClick = () => {', `  const handleBackClick = () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'freecut:back' }, window.location.origin)
      return
    }`],
  ['      <LocalInferenceStatusPill />', '      {!workbenchEmbedded && <LocalInferenceStatusPill />}'],
  ['      <WhatsNewDialog open={showWhatsNewDialog} onOpenChange={setShowWhatsNewDialog} />',
    '      {!workbenchEmbedded && <WhatsNewDialog open={showWhatsNewDialog} onOpenChange={setShowWhatsNewDialog} />}'],
  ['        {/* Socials */}', '        {!workbenchEmbedded && <>\n        {/* Socials */}'],
  ['        </Button>\n        <Button\n          variant="outline"\n          size="icon"\n          className="h-7 w-7"\n          onClick={() => setShowSettingsDialog(true)}',
    '        </Button>\n        </>}\n        <Button\n          variant="outline"\n          size="icon"\n          className="h-7 w-7"\n          onClick={() => setShowSettingsDialog(true)}'],
])
patch('src/features/editor/components/media-sidebar.tsx', [
  ["import { TransitionsPanel } from './transitions-panel'", "import { TransitionsPanel } from './transitions-panel'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { workbenchTextPreset, workbenchUiText } from '@/workbenchUiText'"],
  ['const LazyAiPanel = lazy', "const LazyWorkbenchAudioPanel = lazy(() => import('@/workbenchSpeech').then(module => ({ default: module.WorkbenchAudioPanel })))\nconst LazyAiPanel = lazy"],
  ['  const activeTab = useEditorStore((s) => s.activeTab)', "  const activeTab = useEditorStore((s) => workbenchEmbedded && s.activeTab === 'lottie' ? 'media' : s.activeTab)"],
  ["    { id: 'lottie' as const, icon: Sticker, label: t('lottieBrowser.tabLabel') },", "    ...(!workbenchEmbedded ? [{ id: 'lottie' as const, icon: Sticker, label: t('lottieBrowser.tabLabel') }] : []),"],
  ['{lottieTabActivated && <LottieBrowserPanel />}', '{!workbenchEmbedded && lottieTabActivated && <LottieBrowserPanel />}'],
  ['                  <LazyAiPanel />', "                  {workbenchEmbedded ? <LazyWorkbenchAudioPanel active={activeTab === 'ai'} /> : <LazyAiPanel />}"],
  ['{ADD_TEXT_TEMPLATE_LABEL}', '{workbenchUiText(ADD_TEXT_TEMPLATE_LABEL)}'],
  ['label: DEFAULT_TEXT_TEMPLATE_LABEL,', 'label: workbenchUiText(DEFAULT_TEXT_TEMPLATE_LABEL),'],
  ['{presets.map((preset) => (', '{presets.map(workbenchTextPreset).map((preset) => ('],
  ['label: preset.name,', 'label: workbenchUiText(preset.name),'],
  ['{preset.name}', '{workbenchUiText(preset.name)}'],
  ['{def.name}', '{workbenchUiText(def.name)}'],
  ['handleAddAdjustmentLayer(preset.effects, preset.name)', 'handleAddAdjustmentLayer(preset.effects, workbenchUiText(preset.name))'],
])
patch('src/features/media-library/components/media-library.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ["            <HeaderActionTooltip label={t('media.library.importMediaFromUrl')}>", "            {!workbenchEmbedded && <HeaderActionTooltip label={t('media.library.importMediaFromUrl')}>"],
  ['            </HeaderActionTooltip>\n\n            {/* Workspace health scan indicator */}', '            </HeaderActionTooltip>}\n\n            {/* Workspace health scan indicator */}'],
  ['const sceneBrowserOpen = useSceneBrowserStore((s) => s.open)', 'const sceneBrowserOpen = useSceneBrowserStore((s) => !workbenchEmbedded && s.open)'],
  [`          <div
            role="group"
            aria-label={t('media.library.libraryView')}`,
    `          {!workbenchEmbedded && <div
            role="group"
            aria-label={t('media.library.libraryView')}`],
  ['            </HeaderActionTooltip>\n          </div>\n        </div>\n\n        {!sceneBrowserOpen', '            </HeaderActionTooltip>\n          </div>}\n        </div>\n\n        {!sceneBrowserOpen'],
])
patch('src/shared/typography/text-style-presets.ts', [
  ['const TEXT_STYLE_RECIPES:', "import { workbenchTextPreset } from '@/workbenchUiText'\n\nconst TEXT_STYLE_RECIPES:"],
  ['  const preset = getPresetById(presetId)\n  const styles = buildResolvedPresetStyle', '  const preset = workbenchTextPreset(getPresetById(presetId))\n  const styles = buildResolvedPresetStyle'],
])
patch('src/features/timeline/utils/generated-layer-items.ts', [
  ["import type { VisualEffect } from '@/types/effects'", "import type { VisualEffect } from '@/types/effects'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['    label: label ?? \'Text\',', "    label: label ?? workbenchUiText('Text'),"],
  ["    text: text ?? 'Your Text Here',", "    text: text ?? workbenchUiText('Your Text Here'),"],
  ["      TEXT_STYLE_PRESETS.find((preset) => preset.id === textStylePresetId)?.label ??\n      baseTextItem.label,", "      workbenchUiText(TEXT_STYLE_PRESETS.find((preset) => preset.id === textStylePresetId)?.label ?? baseTextItem.label),"],
])
patch('src/features/editor/components/properties-sidebar/clip-panel/text-content-controls.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['{preset.label}', '{workbenchUiText(preset.label)}'],
])
patch('src/features/editor/components/properties-sidebar/clip-panel/caption-style-controls.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['{preset.label}', '{workbenchUiText(preset.label)}'],
])
patch('src/features/editor/components/transitions-panel.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['  const { Icon, showPreview, previewDirection }', '  useTranslation()\n  const { Icon, showPreview, previewDirection }'],
  ['title={config.description}', 'title={workbenchUiText(config.description)}'],
  ['{config.label}', '{workbenchUiText(config.label)}'],
])
patch('src/features/editor/components/properties-sidebar/transition-panel/index.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['return config.direction ? config.description : config.label', 'return workbenchUiText(config.direction ? config.description : config.label)'],
  ['[config.id, config.label, config.description, config.direction, category, categoryTitle]', '[config.id, config.label, config.description, getPresentationOptionLabel(config), workbenchUiText(config.description), config.direction, category, categoryTitle]'],
  ['label={parameter.label} tooltip={parameter.description}', 'label={workbenchUiText(parameter.label)} tooltip={parameter.description ? workbenchUiText(parameter.description) : undefined}'],
  ['label={parameter.label}', 'label={workbenchUiText(parameter.label)}'],
  ["title={t('editor.transitionPanel.resetParam', { label: parameter.label })}", "title={t('editor.transitionPanel.resetParam', { label: workbenchUiText(parameter.label) })}"],
  ["aria-label={t('editor.transitionPanel.resetParam', { label: parameter.label })}", "aria-label={t('editor.transitionPanel.resetParam', { label: workbenchUiText(parameter.label) })}"],
])
patch('src/features/editor/components/settings-dialog.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { workbenchUiText } from '@/workbenchUiText'"],
  ['{preset.label}', '{workbenchUiText(preset.label)}'],
  ['{option.label}', '{workbenchUiText(option.label)}'],
  ["                    {activeSection === 'ai' && (\n                      <div className=\"space-y-3\">", "                    {activeSection === 'ai' && (\n                      <div className=\"space-y-3\">\n                        {workbenchEmbedded && <p className=\"text-sm text-muted-foreground\">配音与转写共用工作台中转站配置。</p>}"],
  [`                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label className="text-sm">
                                {t('settings.ai.captionSampleInterval')}`, `                        {!workbenchEmbedded && <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label className="text-sm">
                                {t('settings.ai.captionSampleInterval')}`],
  [`                        </div>

                        <div className="space-y-2">
                          <div className="space-y-0.5">
                            <Label className="text-sm">
                              {t('settings.ai.defaultCaptionStyle')}`, `                        </div>}

                        <div className="space-y-2">
                          <div className="space-y-0.5">
                            <Label className="text-sm">
                              {t('settings.ai.defaultCaptionStyle')}`],
  ['                        <Separator className="bg-white/8" />\n                        <div className="space-y-3">\n                          <div className="space-y-1">\n                            <Label className="text-sm">{t(\'settings.storage.localAi\')}</Label>', '                        {!workbenchEmbedded && <>\n                        <Separator className="bg-white/8" />\n                        <div className="space-y-3">\n                          <div className="space-y-1">\n                            <Label className="text-sm">{t(\'settings.storage.localAi\')}</Label>'],
  ['                          <LocalModelCacheControl />\n                        </div>', '                          <LocalModelCacheControl />\n                        </div>\n                        </>}'],
])
patch('src/types/storage.ts', [
  ['  mediaId: string\n  model: MediaTranscriptModel', '  mediaId: string\n  relayModel?: string\n  model: MediaTranscriptModel'],
])
patch('src/features/media-library/services/media-transcription-service.ts', [
  ["import { TRANSCRIPTION_CANCELLED_MESSAGE }", "import { workbenchEmbedded } from '@/workbenchMode'\nimport { getRelayCaptionSegments, getWorkbenchAsrSelection, transcribeWorkbenchMedia, type WorkbenchAsrSelection, type TranscriptionRange } from '@/workbenchAudio'\nimport { TRANSCRIPTION_CANCELLED_MESSAGE }"],
  ["    item.transcriptCaptions.mediaId !== mediaId ||\n    (item.transcriptCaptions.sourceTranscriptUpdatedAt", "    item.transcriptCaptions.mediaId !== mediaId ||\n    item.transcriptCaptions.workbenchLayoutEdited ||\n    (item.transcriptCaptions.sourceTranscriptUpdatedAt"],
  ['interface TranscriptionRequestOptions {', 'interface TranscriptionRequestOptions {\n  relay?: WorkbenchAsrSelection\n  draftOnly?: boolean\n  sourceRange?: TranscriptionRange\n  signal?: AbortSignal'],
  ['interface QueuedTranscriptionJob {', 'interface QueuedTranscriptionJob {\n  relay?: WorkbenchAsrSelection\n  draftOnly?: boolean\n  sourceRange?: TranscriptionRange\n  signal?: AbortSignal'],
  ['    const language = normalizeWhisperLanguage(options.language ?? settings.defaultWhisperLanguage)', '    const language = normalizeWhisperLanguage(options.draftOnly ? options.language : options.language ?? settings.defaultWhisperLanguage)'],
  ["    const requestKey = `${mediaId}:${model}:${quantization}:${language ?? 'auto'}`", "    const relay = workbenchEmbedded ? options.relay ?? await getWorkbenchAsrSelection() : undefined\n    const requestKey = relay ? JSON.stringify([mediaId, relay.scope, relay.model, language, !!options.draftOnly, options.sourceRange]) : `${mediaId}:${model}:${quantization}:${language ?? 'auto'}`"],
  ['    const job = this.createJob({\n      mediaId,', '    const job = this.createJob({\n      relay,\n      draftOnly: options.draftOnly,\n      sourceRange: options.sourceRange,\n      signal: options.signal,\n      mediaId,'],
  ['    if (existingJob) {\n      this.attachListener(existingJob, listener)', '    if (existingJob && !existingJob.signal?.aborted) {\n      this.attachListener(existingJob, listener)'],
  ['  private createJob({\n    mediaId,', '  private createJob({\n    relay,\n    draftOnly,\n    sourceRange,\n    signal,\n    mediaId,'],
  ['  }: {\n    mediaId: string\n    requestKey:', '  }: {\n    relay?: WorkbenchAsrSelection\n    draftOnly?: boolean\n    sourceRange?: TranscriptionRange\n    signal?: AbortSignal\n    mediaId: string\n    requestKey:'],
  ['    return {\n      mediaId,\n      requestKey,', '    return {\n      relay,\n      draftOnly,\n      sourceRange,\n      signal,\n      mediaId,\n      requestKey,'],
  ['    await saveTranscript(transcript)\n    this.syncExistingTranscriptCaptions', '    if (job.draftOnly) return transcript\n    await saveTranscript(transcript)\n    this.syncExistingTranscriptCaptions'],
  ['    const stream = this.transcriber.transcribe(file, {', `    let relayModel: string | undefined
    let relayText: string | undefined
    const report = (progress: Parameters<NonNullable<TranscribeOptions['onProgress']>>[0]) => {
      for (const listener of job.listeners) listener.onProgress?.(progress)
    }
    const relay = new AbortController()
    const selection = job.relay
    const stream = selection ? {
      cancel: () => relay.abort(),
      collect: async () => {
        report({ stage: 'transcribing', progress: 0, indeterminate: true })
        const signal = job.signal ? AbortSignal.any([job.signal, relay.signal]) : relay.signal
        const result = await transcribeWorkbenchMedia(selection, file, job.language, media.duration, signal,job.sourceRange)
        relayModel = result.model
        relayText = result.text
        return getRelayCaptionSegments(result)
      },
    } : this.transcriber.transcribe(file, {`],
  ['    const segments = await stream.collect()\n    this.throwIfCancelled(job)', '    const segments = await stream.collect().catch(error => {\n      this.throwIfCancelled(job)\n      throw error\n    })\n    this.throwIfCancelled(job)'],
  ['      text: joinTranscriptWords(segments.map((segment) => segment.text)),', '      relayModel,\n      text: relayText ?? joinTranscriptWords(segments.map((segment) => segment.text)),'],
  ['model: getMediaTranscriptionModelLabel(transcript.model),', 'model: transcript.relayModel ?? getMediaTranscriptionModelLabel(transcript.model),'],
])
patch('src/features/media-library/components/media-info-popover.tsx', [
  ['{getMediaTranscriptionModelLabel(transcript.model)}', '{transcript.relayModel ?? getMediaTranscriptionModelLabel(transcript.model)}'],
])
patch('src/features/media-library/components/transcribe-dialog.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { useWorkbenchAudioCatalog, type WorkbenchAsrSelection } from '@/workbenchAudio'\nimport { WorkbenchGrid } from '@/workbenchGrid'"],
  ['export interface TranscribeDialogValues {', 'export interface TranscribeDialogValues {\n  relay?: WorkbenchAsrSelection'],
  ['  const defaultModel = useSettingsStore', '  const relay = useWorkbenchAudioCatalog(workbenchEmbedded && open)\n  const defaultModel = useSettingsStore'],
  ['      language: isParakeetModel(model)', '      language: !workbenchEmbedded && isParakeetModel(model)'],
  ['  const handleStart = () => {\n    onStart({', `  const handleStart = () => {
    const scope = relay.catalog?.scope
    const selected = relay.catalog?.asr[0]
    if (workbenchEmbedded && (!scope || !selected)) return
    onStart({
      ...(scope && selected ? { relay: { scope, model: selected.id } } : {}),`],
  ['        <div className="space-y-3">\n          <div className="space-y-1.5">', `        <div className="space-y-3">
          {workbenchEmbedded ? (
            <div className="space-y-1.5">
              <Label>工作台中转站模型</Label>
              <div className="flex items-center justify-between gap-2">
                <p role="status" className="text-xs text-muted-foreground">{relay.pending ? '正在读取模型…' : relay.error || relay.catalog?.asr[0]?.label || (relay.catalog?.scope ? '当前中转站没有可用的语音转写模型。' : '请先在工作台登录中转站。')}</p>
                <Button size="sm" variant="ghost" disabled={relay.pending || isRunning} onClick={relay.refresh}>刷新</Button>
              </div>
            </div>
          ) : <>
          <div className="space-y-1.5">`],
  ['          {isParakeetModel(model) ? (', '          </>}\n          {!workbenchEmbedded && isParakeetModel(model) ? ('],
  [`              <p className="text-xs leading-relaxed text-muted-foreground">
                {t('media.transcribe.whisperLanguageHint')}
              </p>`, `              {!workbenchEmbedded && <p className="text-xs leading-relaxed text-muted-foreground">{t('media.transcribe.whisperLanguageHint')}</p>}`],
  ['                <Loader2 className="h-3.5 w-3.5 animate-spin" />', '                {workbenchEmbedded ? <WorkbenchGrid className="workbenchPreparingGrid" /> : <Loader2 className="h-3.5 w-3.5 animate-spin" />}'],
  ['<Button onClick={handleStart}>', '<Button onClick={handleStart} disabled={workbenchEmbedded && (relay.pending || !relay.catalog?.asr.length)}>'],
])
patch('src/features/media-library/services/media-transcription-runner.ts', [
  ["import type { TranscribeOptions }", "import { workbenchEmbedded } from '@/workbenchMode'\nimport type { WorkbenchAsrSelection } from '@/workbenchAudio'\nimport type { TranscribeOptions }"],
  ['export interface RunMediaTranscriptionJobOptions {', 'export interface RunMediaTranscriptionJobOptions {\n  relay?: WorkbenchAsrSelection'],
  ['        model,\n        quantization: options.quantization,', '        ...(options.relay ? { relay: options.relay } : {}),\n        model,\n        quantization: options.quantization,'],
  ["store.setTranscriptProgress(mediaId, { stage: 'downloading', progress: 0 })", "store.setTranscriptProgress(mediaId, workbenchEmbedded ? { stage: 'transcribing', progress: 0, indeterminate: true } : { stage: 'downloading', progress: 0 })"],
  ["if (options.model !== 'whisper-large' || !isTranscriptionOutOfMemoryError(error))", "if (workbenchEmbedded || options.model !== 'whisper-large' || !isTranscriptionOutOfMemoryError(error))"],
])
patch('src/features/timeline/components/timeline-item/use-timeline-item-actions.ts', [
  ["const SCENE_DETECTION_OVERLAY_ID", "import { workbenchEmbedded } from '@/workbenchMode'\nimport type { WorkbenchAsrSelection } from '@/workbenchAudio'\n\nconst SCENE_DETECTION_OVERLAY_ID"],
  ['        forceTranscription?: boolean', '        relay?: WorkbenchAsrSelection\n        forceTranscription?: boolean'],
  ['        language: string\n      },', '        language: string\n        relay?: WorkbenchAsrSelection\n      },'],
  ['              model,\n              quantization: options?.quantization,', '              model,\n              relay: options?.relay,\n              quantization: options?.quantization,'],
  ['        quantization: values.quantization,', '        quantization: values.quantization,\n        relay: values.relay,'],
  ['forceTranscription || !existingTranscript || existingTranscript.model !== model', 'forceTranscription || !existingTranscript || (!workbenchEmbedded && existingTranscript.model !== model)'],
  ["          if (needsTranscription) {\n            const result", "          let captionModel = existingTranscript?.relayModel\n          if (needsTranscription) {\n            const result"],
  ["            if (result.status === 'cancelled') {\n              return\n            }\n          } else {", "            if (result.status === 'cancelled') {\n              return\n            }\n            captionModel = result.transcript.relayModel\n          } else {"],
  ['const modelLabel = getMediaTranscriptionModelLabel(model)', 'const modelLabel = captionModel ?? getMediaTranscriptionModelLabel(model)'],
])
patch('src/features/media-library/components/media-card.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['  if (showAiGroup) {', '  if (!workbenchEmbedded && showAiGroup) {'],
  ['  if (showInterpolationGroup) {', '  if (!workbenchEmbedded && showInterpolationGroup) {'],
  ['  if (showUpscaleGroup) {', '  if (!workbenchEmbedded && showUpscaleGroup) {'],
  ['                model: values.model,', '                model: values.model,\n                relay: values.relay,'],
])
patch('src/features/preview/components/color-scopes-view.tsx', [
  ["import { Activity } from 'lucide-react'", "import { Activity } from 'lucide-react'\nimport { useWorkbenchUiLanguage, workbenchUiText } from '@/workbenchUiText'"],
  ['  const [waveformMode, setWaveformMode]', '  useWorkbenchUiLanguage()\n  const [waveformMode, setWaveformMode]'],
  ['{view.label}', '{workbenchUiText(view.label)}'],
  ["{status === 'live' ? (gpuReady ? 'gpu' : 'cpu') : status === 'error' ? 'err' : 'idle'}", "{status === 'live' ? (gpuReady ? 'GPU' : 'CPU') : status === 'error' ? workbenchUiText('Error') : workbenchUiText('Idle')}"],
])
patch('src/features/timeline/components/timeline-item/item-context-menu.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['{sceneVerificationModelOptions.map((option) => (', '{!workbenchEmbedded && sceneVerificationModelOptions.map((option) => ('],
])
patch('src/features/media-library/services/media-library-service.ts', [
  ['  private async importMediaFileToOpfs(', `  async importWorkbenchFile(file: File, projectId: string) {
    return this.importMediaFileToOpfs(file, projectId)
  }

  private async importMediaFileToOpfs(`],
])
patch('src/features/media-library/stores/media-import-actions.ts', [
  ["import { hasMediaFilePickerSupport, showMediaFilePicker } from '../utils/media-file-picker'",
    "import { getSupportedMediaFormatLabels, hasMediaFilePickerSupport, showMediaFilePicker } from '../utils/media-file-picker'\nimport { pickWorkbenchFiles, workbenchEmbedded } from '@/workbenchMode'"],
  ['      // Check if File System Access API is supported', `      if (workbenchEmbedded) {
        const accept = getSupportedMediaFormatLabels().map(extension => '.' + extension.toLowerCase()).join(',')
        const files = await pickWorkbenchFiles(accept)
        if (files.length === 0) return []
        const { mediaLibraryService } = await loadMediaLibraryService()
        const imports = await Promise.allSettled(files.map(file => mediaLibraryService.importWorkbenchFile(file, currentProjectId)))
        const results = imports.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])
        await get().loadMediaItems()
        if (results.length < imports.length) set({ error: '部分素材无法导入，请检查文件格式。' })
        return results
      }

      // Check if File System Access API is supported`],
])
patch('src/features/editor/services/moss-tts-service.ts', [
  ["const WORKER_PATH = '/moss-tts/moss_tts.worker.js'", "const WORKER_PATH = import.meta.env.BASE_URL + 'moss-tts/moss_tts.worker.js'"],
])
patch('src/features/export/components/export-complete-view.tsx', [
  ['  onDownload: () => void', '  onDownload: () => void\n  onCanvasExport?: () => Promise<void>'],
  ["import { useTranslation } from 'react-i18next'", "import { useState } from 'react'\nimport { toast } from 'sonner'\nimport { useTranslation } from 'react-i18next'"],
  ['  onDownload,', '  onDownload,\n  onCanvasExport,'],
  ['  const { t } = useTranslation()', `  const { t } = useTranslation()
  const [canvasStatus, setCanvasStatus] = useState<'ready' | 'saving' | 'saved'>('ready')
  const [canvasError, setCanvasError] = useState('')
  async function saveToCanvas() {
    setCanvasStatus('saving')
    setCanvasError('')
    try {
      await onCanvasExport?.()
      setCanvasStatus('saved')
      toast.success('已添加到画布')
    } catch (error) {
      setCanvasStatus('ready')
      setCanvasError(error instanceof Error ? error.message : '添加到画布失败')
    }
  }`],
  ['      <div className="flex justify-end gap-2">', '      {canvasError && <p role="alert" className="text-sm text-destructive">{canvasError}</p>}\n      <div className="flex justify-end gap-2">'],
  ['        <Button onClick={onDownload}>', `        {onCanvasExport && (
          <Button variant="outline" disabled={canvasStatus !== 'ready'} onClick={saveToCanvas}>
            {canvasStatus === 'ready' ? '添加到画布' : canvasStatus === 'saving' ? '正在添加…' : '已添加到画布'}
          </Button>
        )}
        <Button onClick={onDownload}>`],
])
patch('src/features/export/components/export-dialog.tsx', [
  ["import { detectTranscriptSubtitles, getSubtitleModeOptions }", "import { hasEditableCaptions } from '@/workbenchSubtitleExport'\nimport { getSubtitleModeOptions }"],
  ['detectTranscriptSubtitles(items)', 'hasEditableCaptions(items)'],
  ["import { useClientRender } from '../hooks/use-client-render'", "import { useClientRender } from '../hooks/use-client-render'\nimport { sendWorkbenchExport, type WorkbenchExportRequest } from '@/workbench'\nimport { deliverySequencePrefix, workbenchTimelineRevision } from '@/workbenchTimeline'\nimport { workbenchEmbedded } from '@/workbenchMode'\nimport { useCompositionNavigationStore } from '@/features/timeline/stores/composition-navigation-store'"],
  ['  onClose: () => void', '  onClose: () => void\n  agentRequest?: WorkbenchExportRequest'],
  ["function getDefaultCodecForFormat(format: 'mp4' | 'webm')", 'function getDefaultCodecForFormat(format: ClientVideoContainer)'],
  ['export function ExportDialog({ open, onClose, onOpenRenderQueue }: ExportDialogProps) {\n  const { t } = useTranslation()', 'export function ExportDialog({ open, onClose, onOpenRenderQueue, agentRequest }: ExportDialogProps) {\n  const { t } = useTranslation()\n  const agentOptions = agentRequest?.options\n  const initialSequenceId = useCallback(() => agentRequest ? agentRequest.sequenceId : getActiveExportSequenceId(), [agentRequest])'],
  ['    getExportableSequence(null),', '    getExportableSequence(initialSequenceId()),'],
  ['    const id = getActiveExportSequenceId()\n    setSelectedSequenceId(id)\n    setSequenceOptions(listExportableSequences())\n    setExportable(getExportableSequence(id))\n  }, [open])', '    const sequence = getExportableSequence(initialSequenceId())\n    const options = listExportableSequences()\n    if (!options.some(option => option.id === sequence.id)) options.push({id:sequence.id,name:sequence.name})\n    setSelectedSequenceId(sequence.id)\n    setSequenceOptions(options)\n    setExportable(sequence)\n  }, [open, initialSequenceId])'],
  ['  const projectHeight = exportable.height', '  const projectHeight = exportable.height\n  const exportContainer = agentOptions?.container ?? \'mp4\'\n  const requestedShortEdge = agentOptions?.shortEdge\n  const initialResolution = useMemo(() => requestedShortEdge\n    ? scaledResolution(projectWidth, projectHeight, requestedShortEdge / Math.min(projectWidth, projectHeight))\n    : { width: projectWidth, height: projectHeight }, [projectWidth, projectHeight, requestedShortEdge])'],
  ["    codec: getDefaultCodecForFormat('mp4'),\n    quality: 'medium',\n    resolution: { width: projectWidth, height: projectHeight },", "    codec: getDefaultCodecForFormat(exportContainer),\n    quality: 'medium',\n    resolution: initialResolution,\n    outputFps: agentOptions?.fps,"],
  ["useState<ClientVideoContainer>('mp4')", 'useState<ClientVideoContainer>(exportContainer)'],
  ['  const [renderWholeProject, setRenderWholeProject] = useState(false)', "  const [renderWholeProject, setRenderWholeProject] = useState(agentOptions?.range === 'full')\n  const outputFps = settings.outputFps ?? fps"],
  ['        fps,\n        rateControl: settings.rateControl,', '        fps: outputFps,\n        rateControl: settings.rateControl,'],
  ['      fps,\n      settings.codec,', '      outputFps,\n      settings.codec,'],
  ['  const resolutionOptions = useMemo(\n    () => getResolutionOptions(projectWidth, projectHeight, t),\n    [projectWidth, projectHeight, t],\n  )', "  const resolutionOptions = useMemo(() => {\n    const options = getResolutionOptions(projectWidth, projectHeight, t)\n    const { width, height } = initialResolution\n    const value = width + 'x' + height\n    return requestedShortEdge && !options.some(option => option.value === value)\n      ? [...options, { value, label: t('export.settings.resolutionScaled', { p:requestedShortEdge, width, height }) }]\n      : options\n  }, [initialResolution, projectWidth, projectHeight, requestedShortEdge, t])"],
  ['      resolution: { width: projectWidth, height: projectHeight },\n    }))\n  }, [projectWidth, projectHeight])', '      resolution: initialResolution,\n    }))\n  }, [initialResolution])'],
  ["      setVideoContainer('mp4')\n      setAudioContainer('mp3')\n      setSubtitleMode('burn')\n      setRenderWholeProject(false)\n      setSettings({\n        codec: getDefaultCodecForFormat('mp4'),\n        quality: 'medium',\n        resolution: { width: projectWidth, height: projectHeight },", "      setVideoContainer(exportContainer)\n      setAudioContainer('mp3')\n      setSubtitleMode(agentOptions?.subtitleMode ?? 'burn')\n      setRenderWholeProject(agentOptions?.range === 'full')\n      setSettings({\n        codec: getDefaultCodecForFormat(exportContainer),\n        quality: 'medium',\n        resolution: initialResolution,\n        outputFps: agentOptions?.fps,"],
  ['  }, [open, projectHeight, projectWidth, resetState, resetView])', '  }, [open, initialResolution, exportContainer, agentOptions, resetState, resetView])'],
  ['  const hasSupportedVideoPath = videoContainerOptions.some((option) => option.supported)', '  const keepAgentContainer = agentOptions?.container === videoContainer\n  const hasSupportedVideoPath = videoContainerOptions.some(option => option.supported && (!keepAgentContainer || option.value === videoContainer))'],
  ["    if (exportMode !== 'video' || !hasCapabilityData) return", "    if (exportMode !== 'video' || !hasCapabilityData || keepAgentContainer) return"],
  ['  }, [exportMode, hasCapabilityData, videoContainer, videoContainerOptions])', '  }, [exportMode, hasCapabilityData, keepAgentContainer, videoContainer, videoContainerOptions])'],
  ['                codecOptions,\n                resolutionOptions,', '                codecOptions,\n                resolutionOptions,\n                timelineFps:fps,'],
  ['        className={`overflow-hidden ${', `        className={\`\${workbenchEmbedded
          ? view === 'settings'
            ? 'max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden'
            : 'max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] overflow-y-auto'
          : 'overflow-hidden'} \${`],
  ['  const clientRender = useClientRender()', `  const clientRender = useClientRender()
  const canvasExport = useRef<{id:string; revision?:string; sequenceName?:string; sidecar:boolean; exportRange:'full'|'marked'} | undefined>(undefined)`],
  ["    setView('progress')\n    await startExport(buildExtendedSettings())", `    const sequence = workbenchEmbedded ? getExportableSequence(selectedSequenceId) : undefined
    if (sequence && !exportSelectionIsCurrent(sequence)) return
    if (workbenchEmbedded) canvasExport.current = {id:crypto.randomUUID(),sidecar:effectiveSubtitleMode === 'sidecar',
      exportRange:renderWholeProject || !hasInOutPoints ? 'full' : 'marked',
      sequenceName:sequence?.id?.startsWith(deliverySequencePrefix) ? sequence.name : undefined,
      revision:selectedSequenceId === useCompositionNavigationStore.getState().activeCompositionId ? workbenchTimelineRevision() : undefined}
    setView('progress')
    await startExport(buildExtendedSettings(), sequence)
    if (canvasExport.current?.revision && canvasExport.current.revision !== workbenchTimelineRevision()) {
      canvasExport.current.revision = undefined
    }`],
  ['            onDownload={downloadVideo}', `            onDownload={() => downloadVideo(canvasExport.current?.sequenceName)}
            onCanvasExport={workbenchEmbedded && exportMode === 'video' && canvasExport.current && clientRender.result?.mimeType.startsWith('video/mp4')
              ? () => sendWorkbenchExport(clientRender.result!.blob, canvasExport.current!,
                  canvasExport.current!.sidecar ? clientRender.result!.subtitleSidecar?.content ?? null : undefined)
              : undefined}`],
  ['  // Start export\n  const handleStartExport', "  const exportSelectionIsCurrent = (sequence: ExportableSequence) => {\n    if (sequence.id !== selectedSequenceId || (agentRequest && sequence.id === agentRequest.sequenceId &&\n        agentRequest.revision !== workbenchTimelineRevision())) {\n      toast.error(t('export.settings.selectionChanged', { defaultValue:'The sequence has changed. Reopen the export settings.' }))\n      return false\n    }\n    return true\n  }\n\n  // Start export\n  const handleStartExport"],
  ['    const settings = buildExtendedSettings()\n    revealQueue()', '    if (!exportSelectionIsCurrent(captureSelection())) return\n    const settings = buildExtendedSettings()\n    revealQueue()'],
])
patch('src/features/export/components/export-video-format-fields.tsx', [
  ["import type { ExportSettings } from '@/types/export'", "import type { ExportSettings } from '@/types/export'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['  resolutionOptions: ResolutionOption[]', '  resolutionOptions: ResolutionOption[]\n  timelineFps?: number'],
  ['  resolutionOptions,\n  projectWidth,', '  resolutionOptions,\n  timelineFps,\n  projectWidth,'],
  ['  const { t } = useTranslation()', '  const { t } = useTranslation()\n  const frameRates = [...new Set([24, 25, 30, 50, 60, settings.outputFps])]\n    .filter((rate): rate is number => rate !== undefined).sort((a, b) => a - b)'],
  ['    </div>\n  )\n}', '      {workbenchEmbedded && timelineFps !== undefined && (\n        <div className="space-y-2">\n          <Label htmlFor="export-fps">{t(\'export.settings.outputFrameRate\', { defaultValue: \'Frame rate\' })}</Label>\n          <Select value={settings.outputFps?.toString() ?? \'timeline\'}\n            onValueChange={value => setSettings(previous => ({...previous, outputFps:value === \'timeline\' ? undefined : Number(value)}))}>\n            <SelectTrigger id="export-fps"><SelectValue /></SelectTrigger>\n            <SelectContent>\n              <SelectItem value="timeline">{t(\'export.settings.sameFrameRate\', { fps:timelineFps, defaultValue: \'Same as timeline ({{fps}} fps)\' })}</SelectItem>\n              {frameRates.map(rate => <SelectItem key={rate} value={String(rate)}>\n                {t(\'export.settings.framesPerSecond\', { fps:rate, defaultValue: \'{{fps}} fps\' })}\n              </SelectItem>)}\n            </SelectContent>\n          </Select>\n        </div>\n      )}\n    </div>\n  )\n}'],
])
patch('src/types/export.ts', [
  ['export interface ExportSettings {\n', 'export interface ExportSettings {\n  /** Output cadence, independent of the timeline timebase. */\n  outputFps?: number\n'],
])
patch('src/shared/utils/time-utils.ts', [
  ['  return frames / fps\n}', '  return frames / fps\n}\n\nexport function outputVideoFrameCount(seconds: number, fps: number): number {\n  return Math.max(1, Math.ceil(seconds * fps - 0.00000001))\n}'],
])
patch('src/features/export/utils/export-preflight.ts', [
  ["import { framesToSeconds } from '@/shared/utils/time-utils'", "import { framesToSeconds, outputVideoFrameCount } from '@/shared/utils/time-utils'"],
  ['        frames: durationFrames.toLocaleString(),', "        frames: (settings.mode === 'video' && settings.outputFps !== undefined\n          ? outputVideoFrameCount(estimatedDurationSeconds, settings.outputFps) : durationFrames).toLocaleString(),"],
])
patch('src/features/export/components/export-range-summary.tsx', [
  ["import { formatTime } from '../utils/export-format'\n", ''],
  ['{formatTime(framesToSeconds(range.duration, fps))}', "{t('export.settings.exportDurationSeconds', {\n              seconds:Number(framesToSeconds(range.duration,fps).toFixed(2)), defaultValue:'{{seconds}} s',\n            })}"],
])
patch('src/features/export/components/export-smart-copy-block.tsx', [
  ['{t(' + '\x60' + 'export.settings.smartCopyStatus.' + '$' + '{assessment.reason}' + '\x60' + ')}', "{settings.outputFps === undefined ? t(" + '\x60' + 'export.settings.smartCopyStatus.' + '$' + '{assessment.reason}' + '\x60' + ") : t('export.settings.fixedFrameRateEncoding', { defaultValue:'Re-encode at the selected frame rate.' })}"],
  ['          checked={settings.smartCopy !== false}', '          checked={settings.outputFps === undefined && settings.smartCopy !== false}\n          disabled={settings.outputFps !== undefined}'],
])
patch('src/runtime/renderer/client-renderer.ts', [
  ['  const codec = mapExportCodecToClientCodec(settings.codec)\n  const container', '  const outputFps = settings.outputFps ?? fps\n  const codec = mapExportCodecToClientCodec(settings.codec)\n  const container'],
  ['    fps,\n    videoBitrate: resolveVideoBitrate({', '    fps: outputFps,\n    videoBitrate: resolveVideoBitrate({'],
  ['      fps,\n      rateControl: settings.rateControl,', '      fps: outputFps,\n      rateControl: settings.rateControl,'],
  ['    smartCopy: settings.smartCopy ?? true,', '    smartCopy: settings.outputFps === undefined && (settings.smartCopy ?? true),'],
])
patch('src/runtime/renderer/packet-remux-plan.ts', [
  ["  if (settings.mode !== 'video') return false", "  if (settings.mode !== 'video' || settings.smartCopy === false) return false"],
])
patch('src/runtime/renderer/canvas-render-orchestrator.ts', [
  ['    frameRenderer = await createCompositionRenderer(renderCompositionInput, renderCanvas, ctx)', '    frameRenderer = await createCompositionRenderer(renderCompositionInput, renderCanvas, ctx, {\n      omitEditableCaptions: renderCompositionInput !== composition,\n    })'],
  ["import { createLogger } from '@/shared/logging/logger'", "import { createLogger } from '@/shared/logging/logger'\nimport { outputVideoFrameCount } from '@/shared/utils/time-utils'"],
  ['  const totalFrames = durationInFrames\n  const durationSeconds = totalFrames / fps', '  const outputFps = settings.fps ?? fps\n  const durationSeconds = durationInFrames / fps\n  const totalFrames = outputVideoFrameCount(durationSeconds, outputFps)'],
  ['  output.addVideoTrack(videoSource, {\n    frameRate: fps,\n  })', '  // Leave the last sample its exact duration when the range ends between output frames.\n  const endsOnOutputFrame = Math.abs(totalFrames - durationSeconds * outputFps) < 0.00000001\n  output.addVideoTrack(videoSource, endsOnOutputFrame ? { frameRate: outputFps } : {})'],
  ['        await renderer.renderFrame(frame)\n        // Scale to output resolution', '        const timelineFrame = Math.min(durationInFrames - 1, Math.floor(frame * fps / outputFps + 0.000001))\n        await renderer.renderFrame(timelineFrame)\n        // Scale to output resolution'],
  ['new VideoSample(outputCanvas, { timestamp: frame / fps, duration: 1 / fps })', 'new VideoSample(outputCanvas, {\n          timestamp: frame / outputFps,\n          duration: Math.min(1 / outputFps, durationSeconds - frame / outputFps),\n        })'],
])
patch('src/runtime/renderer/render-export-policy.ts', [
  ["import type { CompositionInputProps, SubtitleExportMode }", "import { editableSubtitleCues, omitCaptions } from '@/workbenchSubtitleExport'\nimport { serializeVtt } from '@/shared/utils/subtitles'\nimport type { CompositionInputProps, SubtitleExportMode }"],
  ['  buildTranscriptSubtitleWebVtt,\n  omitTranscriptSubtitleItemsForSoftSubtitleExport,\n', ''],
  ["  const transcriptSubtitleVtt =\n    subtitleMode === 'embedded' ? buildTranscriptSubtitleWebVtt(options.composition) : null",
    "  const cues = subtitleMode === 'embedded' ? editableSubtitleCues(options.composition) : []\n  const transcriptSubtitleVtt = cues.length ? serializeVtt(cues) : null"],
  ['      : omitTranscriptSubtitleItemsForSoftSubtitleExport(options.composition),',
    '      : { ...options.composition, tracks:omitCaptions(options.composition.tracks) },'],
])
patch('src/features/export/utils/timeline-to-composition.ts', [
  ["import { createLogger } from '@/shared/logging/logger'", "import { createLogger } from '@/shared/logging/logger'\nimport { useCompositionsStore } from '../deps/timeline-compositions'\nimport { getRenderTimelineSourceStart } from '@/runtime/renderer/render-span'"],
  [`        // Update sourceStart for composition items (sub-comp frame offset)
        // Composition items use sourceStart to tell renderCompositionItem
        // where in the sub-comp to start playing (in timeline frames, same fps).
        if (item.type === 'composition' && additionalTrimStart > 0) {
          adjustedItem.sourceStart = (item.sourceStart || 0) + additionalTrimStart
        }`,`        if (item.type === 'composition' && additionalTrimStart > 0) {
          const nested = useCompositionsStore.getState().compositionById[item.compositionId]
          const sourceFps = item.sourceFps ?? nested?.fps ?? fps
          adjustedItem.sourceStart = getRenderTimelineSourceStart(item) +
            timelineToSourceFrames(additionalTrimStart,item.speed ?? 1,fps,sourceFps)
        }`],
])
patch('src/runtime/renderer/client-render-engine.ts', [
  ["import type { CompositionInputProps }", "import { isExportCaption } from '@/workbenchSubtitleExport'\nimport type { CompositionInputProps }"],
  ['    renderText?: boolean', '    renderText?: boolean\n    omitEditableCaptions?: boolean'],
  ['    const sortedWithItems = buildSubCompositionRenderTracks(subComp)',
    '    const authoredTracks = buildSubCompositionRenderTracks(subComp)\n    const sortedWithItems = options.omitEditableCaptions\n      ? authoredTracks.map(track=>({...track,items:track.items.filter(item=>!isExportCaption(item))}))\n      : authoredTracks'],
])
patch('src/runtime/renderer/workers/export-render.worker.ts', [
  ['    const tracks = composition.tracks ?? []',
    `    const tracks = composition.tracks ?? []
    if (tracks.some(track=>track.items?.some(item=>item.type === 'composition' || ('compositionId' in item && !!item.compositionId)))) {
      // Nested timelines are resolved from the editor's composition store.
      throw new Error('WORKER_REQUIRES_MAIN_THREAD:nested-composition')
    }`],
])
patch('src/features/export/components/export-settings-view.tsx', [
  ["import type { ExportPreflightResult } from '../utils/export-preflight'", "import type { ExportPreflightResult } from '../utils/export-preflight'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['    <div className="py-4">', "    <div className={workbenchEmbedded ? 'flex min-h-0 flex-col' : 'py-4'}>"],
  ['      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">', `      <div className={workbenchEmbedded
        ? 'grid min-h-0 gap-6 overflow-y-auto pr-2 min-[620px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'
        : 'grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]'}>`],
])
patch('src/features/export/components/export-settings-footer.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['    <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">', `    <div className={workbenchEmbedded
      ? 'mt-3 flex shrink-0 flex-wrap justify-end gap-2 border-t border-border pt-3'
      : 'mt-6 flex justify-end gap-2 border-t border-border pt-4'}>`],
])
patch('src/features/export/hooks/use-client-render.ts', [
  ["import { buildTranscriptSubtitleCues } from '../deps/renderer'\nimport { serializeSrt } from '@/shared/utils/subtitles'",
    "import { editableSubtitleSidecar } from '@/workbenchSubtitleExport'"],
  ['        const smartCopy = await trySmartCopyExport(', "        const separateSubtitles = requested.clientSettings.subtitleMode === 'sidecar'\n        const smartCopy = separateSubtitles ? null : await trySmartCopyExport("],
  ['        if (smartCopy.result) {', '        if (smartCopy?.result) {'],
  ['        const totalCompositionItems = composition.tracks.reduce(', '        const subtitleSidecar = separateSubtitles ? editableSubtitleSidecar(composition) : undefined\n        const totalCompositionItems = composition.tracks.reduce('],
  [`        // Sidecar mode: the video is muxed clean; build the .srt from the same
        // (export-trimmed) composition on the main thread and attach it so the
        // dialog can offer it as a second download.
        let finalResult = renderResult
        if (clientSettings.subtitleMode === 'sidecar') {
          const cues = buildTranscriptSubtitleCues(composition)
          if (cues.length > 0) {
            finalResult = {
              ...renderResult,
              subtitleSidecar: { filename: 'subtitles.srt', content: serializeSrt(cues) },
            }
            event.set('subtitleSidecarCues', cues.length)
          }
        }`, '        const finalResult = subtitleSidecar ? { ...renderResult, subtitleSidecar } : renderResult'],
  ['  downloadVideo: () => void', '  downloadVideo: (title?: string) => void'],
  ['  const downloadVideo = useCallback(() => {', '  const downloadVideo = useCallback((title?: string) => {'],
  ['    const baseName = `export-${Date.now()}`', String.raw`    const name = title?.replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').trim().slice(0, 100)
    const baseName = (name || 'export') + '-' + Date.now()`],
  ['  startExport: (settings: ExportSettings | ExtendedExportSettings) => Promise<void>',
    "  startExport: (settings: ExportSettings | ExtendedExportSettings, sequence?: import('../deps/timeline-compositions').ExportableSequence) => Promise<void>"],
  ['    async (settings: ExportSettings | ExtendedExportSettings) => {',
    "    async (settings: ExportSettings | ExtendedExportSettings, sequence?: import('../deps/timeline-compositions').ExportableSequence) => {"],
  ['        const { tracks, items } = useItemsStore.getState()', '        const { tracks, items } = sequence ?? useItemsStore.getState()'],
  ['        const { transitions } = useTransitionsStore.getState()', '        const { transitions } = sequence ?? useTransitionsStore.getState()'],
  ['        const { keyframes } = useKeyframesStore.getState()', '        const { keyframes } = sequence ?? useKeyframesStore.getState()'],
  ['        const { inPoint, outPoint } = useMarkersStore.getState()', '        const { inPoint, outPoint } = sequence ?? useMarkersStore.getState()'],
  ['        const { fps } = useTimelineSettingsStore.getState()', '        const { fps } = sequence ?? useTimelineSettingsStore.getState()'],
  ['        const busAudioEq = usePlaybackStore.getState().busAudioEq\n        const masterBusDb = usePlaybackStore.getState().masterBusDb\n        const backgroundColor = currentProject?.metadata?.backgroundColor',
    '        const playback = usePlaybackStore.getState()\n        const busAudioEq = sequence ? sequence.busAudioEq : playback.busAudioEq\n        const masterBusDb = sequence?.masterBusDb ?? playback.masterBusDb\n        const backgroundColor = sequence ? sequence.backgroundColor : currentProject?.metadata?.backgroundColor'],
  ['        const projectWidth = currentProject?.metadata?.width ?? DEFAULT_PROJECT_WIDTH', '        const projectWidth = sequence?.width ?? currentProject?.metadata?.width ?? DEFAULT_PROJECT_WIDTH'],
  ['        const projectHeight = currentProject?.metadata?.height ?? DEFAULT_PROJECT_HEIGHT', '        const projectHeight = sequence?.height ?? currentProject?.metadata?.height ?? DEFAULT_PROJECT_HEIGHT'],
])
patch('src/features/export/hooks/use-render-queue-runner.ts', [
  ["import { useEffect } from 'react'", "import { useEffect } from 'react'\nimport { editableSubtitleSidecar } from '@/workbenchSubtitleExport'"],
  ["    const smartCopy = await trySmartCopyExport(", "    const separateSubtitles = job.clientSettings.subtitleMode === 'sidecar'\n    const smartCopy = separateSubtitles ? null : await trySmartCopyExport("],
  ['    if (smartCopy.result) {','    if (smartCopy?.result) {'],
  ['    // Resolve mediaIds → blob URLs fresh at render time (export never proxies).',
    '    const subtitleSidecar = separateSubtitles ? editableSubtitleSidecar(composition) : undefined\n    // Resolve mediaIds → blob URLs fresh at render time (export never proxies).'],
  [`    const saved = await saveExportFile(job.projectId, job.fileName, result.blob)
    useRenderQueueStore.getState().markCompleted(job.id, {
      savedPath: saved.relPath,`,`    const saved = await saveExportFile(job.projectId,job.fileName,result.blob,subtitleSidecar?.content)
    useRenderQueueStore.getState().markCompleted(job.id, {
      savedPath: saved.relPath,
      subtitlePath: saved.subtitlePath,`],
])
patch('src/infrastructure/storage/workspace-fs/exports.ts', [
  ['  relPath: string\n}', '  relPath: string\n  subtitlePath?: string\n}'],
  ['  const safe = sanitizeWorkspaceFileName(fileName)\n  if (!(await exists(root, pathOf(safe)))) return safe',
    `  const safe = sanitizeWorkspaceFileName(fileName)
  const available = async (name:string) => !(await exists(root,pathOf(name))) &&
    (!/\\.(?:mp4|webm|mov|mkv)$/i.test(name) || !(await exists(root,pathOf(subtitleFileName(name)))))
  if (await available(safe)) return safe`],
  ['    if (!(await exists(root, pathOf(candidate)))) return candidate','    if (await available(candidate)) return candidate'],
  ['/**\n * Save a rendered blob',`const subtitleFileName = (name:string) => name.replace(/\\.[^.]+$/,'.srt')

/**
 * Save a rendered blob`],
  ['  data: Blob,\n): Promise<SavedExport>', '  data: Blob,\n  subtitle?: string,\n): Promise<SavedExport>'],
  [`  await writeBlob(root, pathOf(name), data)
  return { fileName: name, relPath: \`\${relBase}/\${name}\` }`,`  const srt = subtitle ? subtitleFileName(name) : undefined
  try {
    if (srt) await writeBlob(root,pathOf(srt),new Blob([subtitle!],{type:'application/x-subrip'}))
    await writeBlob(root,pathOf(name),data)
  } catch (error) {
    if (srt) await Promise.allSettled([removeEntry(root,pathOf(srt)),removeEntry(root,pathOf(name))])
    throw error
  }
  return {fileName:name,relPath:relBase + '/' + name,...(srt && {subtitlePath:relBase + '/' + srt})}`],
])
patch('src/features/export/stores/render-queue-store.ts', [
  ['  savedPath?: string','  savedPath?: string\n  subtitlePath?: string'],
  ['info: { savedPath: string; fileSize: number }','info: { savedPath: string; subtitlePath?: string; fileSize: number }'],
  ['              savedPath: undefined,','              savedPath: undefined,\n              subtitlePath: undefined,'],
  ['        savedPath: info.savedPath,','        savedPath: info.savedPath,\n        subtitlePath: info.subtitlePath,'],
])
patch('src/features/export/components/render-queue-panel.tsx', [
  ["          {job.status === 'failed' && job.error && (", "          {job.status === 'completed' && job.subtitlePath && (\n            <div className=\"mt-1 truncate text-xs text-muted-foreground\" title={job.subtitlePath}>\n              {t('export.renderQueue.savedTo', {path:job.subtitlePath})}\n            </div>\n          )}\n\n          {job.status === 'failed' && job.error && ("],
])
patch('src/components/ui/progress.tsx', [
  ['>(({ className, value, ...props }, ref) => (', '>(({ className, value, children, ...props }, ref) => ('],
  ['    ref={ref}', '    ref={ref}\n    value={value}'],
  ['      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}\n    />',
    '      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}\n    >{children}</ProgressPrimitive.Indicator>'],
])
patch('src/features/export/components/export-progress-view.tsx', [
  ["import { Progress } from '@/components/ui/progress'", "import { Progress } from '@/components/ui/progress'\nimport { WorkbenchGrid } from '@/workbenchGrid'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['            <Progress value={progress} className="h-2 w-full" />', `            <Progress value={progress} className="workbenchExportProgress h-2 w-full">
              {workbenchEmbedded && progress > 0 && <WorkbenchGrid className="workbenchProgressGrid" />}
            </Progress>
            {workbenchEmbedded && progress === 0 && <WorkbenchGrid className="workbenchPreparingGrid" />}`],
  ['          <div className="w-full overflow-hidden">', '          <div className="relative w-full overflow-hidden">'],
])
patch('src/features/export/components/export-dialog-heading.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ['            <Loader2 className="h-5 w-5 animate-spin text-primary" />',
    '            {!workbenchEmbedded && <Loader2 className="h-5 w-5 animate-spin text-primary" />}'],
])
patch('src/features/timeline/components/timeline-ruler-viewport-canvas.ts', [
  ['  context.lineWidth = 1 / devicePixelRatio', '  const styles = getComputedStyle(canvas)\n  context.lineWidth = 1 / devicePixelRatio'],
  ["  context.strokeStyle = 'rgba(255, 255, 255, 0.30)'", "  context.strokeStyle = styles.getPropertyValue('--workbench-ruler-major').trim() || 'rgba(255, 255, 255, 0.30)'"],
  ["    context.strokeStyle = 'rgba(255, 255, 255, 0.14)'", "    context.strokeStyle = styles.getPropertyValue('--workbench-ruler-minor').trim() || 'rgba(255, 255, 255, 0.14)'"],
  ["  context.fillStyle = 'rgba(255, 255, 255, 0.60)'\n  const styles = getComputedStyle(canvas)",
    "  context.fillStyle = canvas.ownerDocument.documentElement.hasAttribute('data-workbench-theme') ? styles.color : 'rgba(255, 255, 255, 0.60)'"],
])
patch('src/features/timeline/components/timeline-markers.tsx', [
  ['  const syncRulerScrollRef = useRef<(() => void) | null>(null)', `  const syncRulerScrollRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    const redraw = () => syncRulerScrollRef.current?.()
    window.addEventListener('deepoperation:appearance', redraw)
    return () => window.removeEventListener('deepoperation:appearance', redraw)
  }, [])`],
  ["background: 'oklch(0.22 0 0 / 0.22)'", "background: 'var(--workbench-ruler-bg, oklch(0.22 0 0 / 0.22))'"],
])
patch('src/features/preview/components/selectable-item.tsx', [
  ["'3px solid rgba(249, 115, 22, 0.4)'", "'3px solid color-mix(in srgb, var(--workbench-accent, #f97316) 40%, transparent)'"],
])
patch('src/features/preview/components/gizmo-handles.tsx', [
  ["'#f97316' // Orange for regular", "'var(--workbench-accent, #f97316)'"],
])
patch('src/components/ui/sonner.tsx', [
  ["import { Toaster as Sonner } from 'sonner'", "import { Toaster as Sonner } from 'sonner'\nimport { useEffect, useState } from 'react'"],
  ['const Toaster = ({ ...props }: ToasterProps) => {', `const Toaster = ({ ...props }: ToasterProps) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  useEffect(() => {
    const update = () => setTheme(document.documentElement.dataset.workbenchTheme === 'light' ? 'light' : 'dark')
    update()
    window.addEventListener('deepoperation:appearance', update)
    return () => window.removeEventListener('deepoperation:appearance', update)
  }, [])`],
  ['      theme="dark"', '      theme={theme}'],
])
patch('src/features/preview/components/preview-stage.tsx', [
  ["useTranslation } from 'react-i18next'", "useTranslation } from 'react-i18next'\nimport { WorkbenchGrid } from '@/workbenchGrid'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ["outline: '2px solid hsl(var(--border))'", "outline: '2px solid var(--border)'"],
  [`                  <p className="text-white text-sm">{t('preview.stage.loadingMedia')}</p>`,
    `                  {workbenchEmbedded && <WorkbenchGrid className="workbenchPreviewGrid" />}
                  <p className={workbenchEmbedded ? "workbenchPreviewLoading" : "text-white text-sm"} role="status">{t('preview.stage.loadingMedia')}</p>`],
])
patch('src/features/editor/components/properties-sidebar/canvas-panel/composition-controls-authoring-section.tsx', [
  ['        defaultValue: `Published controls (${controls.length})`,', '        count: controls.length,\n        defaultValue: "Published controls ({{count}})",'],
])
patch('src/features/editor/components/ai-panel.tsx', [
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { workbenchEmbedded } from '@/workbenchMode'"],
  ["useState(() => t('editor.aiPanel.defaultTtsPrompt'))", "useState(() => workbenchEmbedded ? '' : t('editor.aiPanel.defaultTtsPrompt'))"],
])
patch('src/features/preview/components/source-monitor.tsx', [
  ["  const kindLabel = kind === 'video' ? 'Video' : 'Audio'\n\n", ''],
  ['          aria-label={`Choose ${kindLabel.toLowerCase()} source patch destination`}', "          aria-label={kind === 'video' ? 'Choose video source patch destination' : 'Choose audio source patch destination'}"],
  ['          {kindLabel} destination', "          {kind === 'video' ? 'Video destination' : 'Audio destination'}"],
])
patch('src/features/timeline/components/composition-breadcrumbs.tsx', [
  ["import { memo } from 'react'", "import { memo } from 'react'\nimport { useTranslation } from 'react-i18next'"],
  ['export const CompositionBreadcrumbs = memo(function CompositionBreadcrumbs() {', 'export const CompositionBreadcrumbs = memo(function CompositionBreadcrumbs() {\n  const { t } = useTranslation()'],
  ['        const isLast = index === breadcrumbs.length - 1', "        const isLast = index === breadcrumbs.length - 1\n        const label = crumb.compositionId === null ? t('timeline.sequence.main', { defaultValue: 'Main Timeline' }) : crumb.label"],
  ['<span className="text-foreground font-medium">{crumb.label}</span>', '<span className="text-foreground font-medium">{label}</span>'],
  ['                {crumb.label}', '                {label}'],
])
patch('src/features/timeline/stores/actions/composition-actions.ts', [
  ['function nextSequenceName(): string {', `function nextSequenceName(): string {
  const label = (number: number) => i18n.t('timeline.sequence.defaultName', { number, defaultValue: 'Sequence {{number}}' })`],
  ['  let candidate = `Sequence ${n}`', '  let candidate = label(n)'],
  ['    candidate = `Sequence ${n}`', '    candidate = label(n)'],
  ["import { useSequencesStore } from '../sequences-store'", "import { useSequencesStore } from '../sequences-store'\nimport { i18n } from '@/i18n'"],
])
patch('src/features/timeline/stores/actions/export-snapshot.ts', [
  ["const MAIN_LABEL = 'Main Timeline'", "const mainLabel = () => i18n.t('timeline.sequence.main', { defaultValue: 'Main Timeline' })"],
  ['    { id: null, name: MAIN_LABEL },', '    { id: null, name: mainLabel() },'],
  ['name: MAIN_LABEL,', 'name: mainLabel(),'],
  ["import { useSequencesStore } from '../sequences-store'", "import { useSequencesStore } from '../sequences-store'\nimport { i18n } from '@/i18n'"],
  ['  const activeTabId = getActiveTabId(nav.breadcrumbs)\n', ''],
  ['  const isActiveTab = sequenceId === activeTabId\n', ''],
  ['const busAudioEq = activeTabId === null ? playback.busAudioEq : nav.mainHolder?.busAudioEq', 'const busAudioEq = holdsLiveRange ? playback.busAudioEq : nav.mainHolder?.busAudioEq'],
  ['busAudioEq: isActiveTab ? playback.busAudioEq : comp.busAudioEq,', 'busAudioEq: holdsLiveRange ? playback.busAudioEq : comp.busAudioEq,'],
])
patch('src/features/timeline/components/timeline-content.tsx', [
  ['      aria-label={`${section} track section scrollbar`}', "      aria-label={i18n.language === 'zh' ? (section === 'audio' ? '音频轨道滚动条' : '视频轨道滚动条') : `${section} track section scrollbar`}"],
  ["import { useTranslation } from 'react-i18next'", "import { useTranslation } from 'react-i18next'\nimport { i18n } from '@/i18n'"],
])
patch('vite.config.ts', [
  ['  lint: {', "  base: '/media-desk/freeCut/',\n  lint: {"],
  ["import { fileURLToPath } from 'node:url'", "import { fileURLToPath } from 'node:url'\nimport { localizeFreeCut } from './localizeFreeCut.mjs'"],
  ['[react(), tailwindcss(), serviceWorkerVersionPlugin()]', '[localizeFreeCut(), react(), tailwindcss(), serviceWorkerVersionPlugin()]'],
  ['    sourcemap: true,', '    sourcemap: false,'],
])

run('npm', ['run', 'build'])
const canvasSchema = resolve(canvas, 'packages/tools/canvas/src/runtime.ts')
const existingSchema = readFileSync(canvasSchema, 'utf8')
let exportSchema = existingSchema
for (const [old, replacement] of [
  ['const deliverySequenceId = z.string().regex(/^workbench-delivery-[a-f0-9-]{36}-[1-4]$/i);\nconst exportSequenceId = z.union([deliverySequenceId,z.literal("batch")]);',
    'const exportSequenceId = z.string().regex(/^[a-z0-9_-]{1,180}$/i);'],
  ['sequenceIds:z.array(exportSequenceId).min(1).max(4), exportOptions:timelineExportOptions',
    'sequenceIds:z.array(exportSequenceId).min(1).max(4), revision:z.string().min(1).max(256).optional(), exportOptions:timelineExportOptions'],
]) {
  if (exportSchema.includes(replacement)) continue
  if (exportSchema.split(old).length !== 2) throw new Error('FreeCut export schema did not match the Toonflow integration.')
  exportSchema = exportSchema.replace(old, () => replacement)
}
if (exportSchema !== existingSchema) writeFileSync(canvasSchema, exportSchema)
const built = resolve(source, 'dist')
cpSync(resolve(source, 'LICENSE'), resolve(built, 'LICENSE'))
const target = resolve(canvas, 'apps/web/public/freeCut')
const candidate = target + '.pending-' + Date.now()
cpSync(built, candidate, { recursive: true })
if (existsSync(target)) {
  const archive = resolve(source, 'previousBuilds')
  mkdirSync(archive, { recursive: true })
  renameSync(target, resolve(archive, String(Date.now())))
}
mkdirSync(dirname(target), { recursive: true })
renameSync(candidate, target)
const integrated=resolve(plugin,'media-desk/toonflow/freeCutDist')
const integratedCandidate=integrated+'.pending'
rmSync(integratedCandidate,{recursive:true,force:true})
cpSync(built,integratedCandidate,{recursive:true})
rmSync(integrated+'.previous',{recursive:true,force:true})
if(existsSync(integrated))renameSync(integrated,integrated+'.previous')
renameSync(integratedCandidate,integrated)
console.log('FreeCut bundled in ' + target)
