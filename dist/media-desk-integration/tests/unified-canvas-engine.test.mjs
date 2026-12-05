import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { CanvasEngine } from '../media-desk/src/engine/canvas-engine.js'

test('WorkspaceStore + CanvasEngine: SQLite CRUD, alias edges, undo/redo, autoLayout, asset resolution, and SSE events', async () => {
  const root = await mkdtemp(join(tmpdir(), 'unified-canvas-engine-'))
  let store
  try {
    store = new WorkspaceStore(root)
    const engine = new CanvasEngine(store)

    const project = engine.createProject({ title: 'deepOperation 产品视频', brief: '30 秒宣传片' })
    assert.equal(project.folders.length, 6)

    const events = []
    const unsub = store.subscribeProject(project.id, ev => events.push(ev.type))

    // Add nodes with aliases and connect them in one atomic op batch
    const applied = engine.applyOps(project.id, [
      { op: 'add_node', as: 'script', type: 'text', label: '开场脚本', folderPath: '01-剧本与分镜', data: { text: '0-5s 展示主界面' } },
      { op: 'add_node', as: 'shot1', type: 'videoGen', label: '第 1 镜', folderPath: '01-剧本与分镜', data: { prompt: '产品 UI 特写推进', seconds: 5 } },
      { op: 'connect', sourceNodeId: '$script', targetNodeId: '$shot1', kind: 'reference' },
    ], { label: '搭建分镜' })

    assert.equal(applied.graph.nodes.length, 2)
    assert.equal(applied.graph.edges.length, 1)
    assert.equal(applied.graph.edges[0].sourceNodeId, applied.aliases.script)
    assert.equal(applied.graph.edges[0].targetNodeId, applied.aliases.shot1)
    assert.equal(applied.graph.canUndo, true)
    assert.ok(events.includes('graph.changed'))

    // Undo & Redo
    const undone = store.undo(project.id)
    assert.equal(undone.ok, true)
    assert.equal(undone.graph.nodes.length, 0)
    assert.equal(undone.graph.canRedo, true)

    const redone = store.redo(project.id)
    assert.equal(redone.ok, true)
    assert.equal(redone.graph.nodes.length, 2)
    assert.equal(redone.graph.edges.length, 1)

    // Auto-layout
    const moves = engine.autoLayout(project.id)
    assert.equal(moves.length, 2)
    assert.ok(moves[1].x > moves[0].x)

    // Asset resolution (spaces, @mention, alias, single-video fallback)
    await writeFile(join(store.filesDir, 'f_demo123.mov'), 'dummy-bytes')
    const asset = store.addAsset(project.id, {
      kind: 'video',
      title: '录屏2026-11-29 12.52.36.mov',
      filePath: 'media-desk/files/f_demo123.mov',
      bytes: 11,
    })
    assert.equal(store.resolveProjectAsset(project.id, '@录屏2026-11-29 12.52.36.mov')?.id, asset.id)
    assert.equal(store.resolveProjectAsset(project.id, '录屏2026-11-29 12.52.36.mov')?.id, asset.id)
    assert.equal(store.resolveProjectAsset(project.id, 'deepoperation/f_demo123.mov')?.id, asset.id)
    assert.equal(store.resolveProjectAsset(project.id, '随便一个视频名')?.id, asset.id)

    // FreeCut session preparation
    const session = await engine.prepareFreeCutSession(project.id, { title: '产品粗剪' })
    assert.equal(session.clips.length, 1)
    assert.equal(session.clips[0].src, 'media-desk/files/f_demo123.mov')

    unsub()
  } finally {
    store?.close()
    await rm(root, { recursive: true, force: true })
  }
})

test('CanvasEngine runs single-node image generation and persists asset + version history in SQLite', async () => {
  const root = await mkdtemp(join(tmpdir(), 'unified-canvas-gen-'))
  let store
  try {
    store = new WorkspaceStore(root)
    const desk = {
      settings: { readRaw: async () => ({ modelDefaults: { image: 'img-pro' } }) },
      imageAdapter: {
        list: async () => [{ id: 'img-pro', label: 'Image Pro' }],
        generate: async ({ prompt }) => {
          assert.match(prompt, /赛博朋克/)
          return { buffer: Buffer.from('fake-png'), ext: '.png' }
        },
      },
    }
    const engine = new CanvasEngine(store, desk)
    const project = engine.createProject({ title: '视觉测试' })
    const { aliases } = engine.applyOps(project.id, [
      { op: 'add_node', as: 'img', type: 'imageGen', label: '主视觉', data: { prompt: '赛博朋克霓虹城市' } },
    ])

    const res = await engine.runNodeGeneration(project.id, aliases.img)
    assert.equal(res.job.status, 'completed')
    assert.match(res.asset.filePath, /^media-desk\/files\/f_.*\.png$/)
    assert.equal(res.node.data.status, 'completed')
    assert.equal(res.node.data.versions.length, 1)
  } finally {
    store?.close()
    await rm(root, { recursive: true, force: true })
  }
})
