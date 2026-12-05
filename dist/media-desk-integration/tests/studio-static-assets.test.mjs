import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { studioStaticRoot } from '../media-desk/src/studio/static-assets.js'

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'studio-ui-assets-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const canvasAssets = join(root, 'ui/studio-canvas'), freeCutAssets = join(root, 'ui/freeCut')
  await mkdir(canvasAssets, { recursive: true }); await mkdir(freeCutAssets, { recursive: true })
  await writeFile(join(canvasAssets, 'canvas.js'), 'canvas')
  await writeFile(join(freeCutAssets, 'index.html'), 'freecut')
  return { root, canvasAssets, freeCutAssets }
}

test('source checkout uses local assets without provisioning runtime', async t => {
  const f = await fixture(t)
  const runtime = { packaged: true, prepare() { assert.fail('local assets must not download or provision') } }
  assert.equal(await studioStaticRoot('canvas', { root: f.canvasAssets, runtime }), f.canvasAssets)
  assert.equal(await studioStaticRoot('canvas', { root: f.canvasAssets + '/', runtime }), f.canvasAssets)
  assert.equal(await studioStaticRoot('freecut', { root: f.freeCutAssets, runtime }), f.freeCutAssets)
})

test('signed package resolves canvas and FreeCut from its verified runtime generation', async t => {
  const f = await fixture(t)
  let calls = 0
  const runtime = { packaged: true, async prepare() { calls++; return f } }
  assert.equal(await studioStaticRoot('canvas', { root: join(f.root, 'not-in-package'), runtime }), f.canvasAssets)
  assert.equal(await studioStaticRoot('freecut', { root: join(f.root, 'not-in-package'), runtime }), f.freeCutAssets)
  assert.equal(calls, 2)
})

test('missing or failed runtime assets remain an explicit unavailable state', async t => {
  const f = await fixture(t)
  const root = join(f.root, 'missing')
  await assert.rejects(studioStaticRoot('canvas', { root, runtime: { packaged: false } }), /尚未就绪/)
  await assert.rejects(studioStaticRoot('freecut', { root, runtime: { packaged: true, prepare: async () => ({}) } }), /尚未就绪/)
  await assert.rejects(studioStaticRoot('freecut', { root, runtime: { packaged: true, prepare: async () => { throw new Error('校验失败') } } }), /校验失败/)
  await assert.rejects(studioStaticRoot('../outside'), /无效/)
})
