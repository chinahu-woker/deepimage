import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../media-desk/src/store.js'
import { prepareProjectAssets } from '../media-desk/src/project-assets.js'
import { projectAssetRequest } from '../media-desk/src/project-asset-intent.js'
import { projectBoard } from '../media-desk/src/project-board.js'
import { Toonflow } from '../media-desk/src/toonflow.js'
import { applyOps } from '../media-desk/src/ops.js'

test('asset intent asks for plans and images first, and keeps shot requests and inquiries separate', () => {
  const request = projectAssetRequest('根据剧本生成人物素材、环境并存入资产，先不生成视频')
  assert.deepEqual(request, { cast:true, scenes:true, images:true, count:4 })
  assert.equal(projectAssetRequest('先写人物设定，不要生成图片').images,false)
  assert.equal(projectAssetRequest('如何设计人物设定？'),null)
  assert.equal(projectAssetRequest('请先不要生成人物素材和场景素材'),null)
  assert.equal(projectAssetRequest('把第三镜已生成的人物素材加入项目素材'),null)
  assert.equal(projectAssetRequest('生成第1镜的分镜图，沿用人物设定'),null)
  assert.deepEqual(projectAssetRequest('先生成资产图片，人物设定，分镜环境设计这些'),request)
})

test('saving an open materials dialog preserves assets generated after it opened', () => {
  const asset = filename => ({ kind:'image', src:'media-desk/files/' + filename })
  const use = asset('keep.png')
  const remove = asset('remove.png')
  const generated = asset('generated.png')
  const upload = asset('upload.png')
  const item = { id:'show', title:'雨夜', materials:[use, remove, generated] }
  const result = applyOps({ items:[item] }, [{
    op:'update_item', id:item.id, materials:[use, upload],
    originalMaterialSources:[use.src, remove.src],
  }])
  assert.deepEqual(result.errors,[])
  assert.deepEqual(item.materials.map(row=>row.src),[use.src, generated.src, upload.src])
})

test('asset planning works without a live canvas, stores designs first and reuses existing images', async t => {
  const dir = await mkdtemp(join(tmpdir(),'project-assets-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store = new Store(dir)
  await store.mutate('',state=>{state.items=[{ id:'show',title:'雨夜',body:'独立简报',drafts:{script:{text:'江彻进入隔离舱。'}},
    materials:[{ kind:'image',title:'人物资产 · 江彻',src:'media-desk/files/cast.png' }] }]})
  const item = (await store.read()).items[0]
  const receipts = [],steps = [],imageCalls = []
  const desk = { settings:{read:async()=>({image:{ready:true,managed:true,levels:{'1K':{'16:9':'1280x720'}}}})},
    imageAdapter:{generate:async (_,prompt,{size})=>{
      const stored = (await store.read()).items[0]
      assert.deepEqual(stored.materials.filter(row=>row.kind==='text').map(row=>row.title), ['人物设定','分镜环境设计'])
      imageCalls.push([prompt,size])
      return { ext:'.png',buffer:Buffer.from('fixture') }
    }},video:{start:()=>assert.fail('an asset request must not generate video')} }
  const result = await prepareProjectAssets({},store,desk,{
    item,request:projectAssetRequest('生成人物素材、环境并存入资产'),message:'生成人物素材和环境图',receipts,onProgress:m=>steps.push(m),
  }, async (_,{user})=>{
    assert.equal(JSON.parse(user).script,'江彻进入隔离舱。')
    return {model:'fixture',text:JSON.stringify({mode:'assets', characters:'## 江彻\n深灰外套。',environments:'## 隔离舱\n冷白顶光。',
      images:[{type:'character',name:'江彻',prompt:'重复人物应复用'},{type:'environment',name:'隔离舱',prompt:'空置舱室的宽幅图'}]})}
  })
  assert.deepEqual(imageCalls,[['空置舱室的宽幅图','1280x720']])
  assert.match(result.reply,/新增 1 张资产图/)
  assert.equal(steps.length,2)
  const saved = (await store.read()).items[0]
  assert.equal(saved.drafts.script.text,'江彻进入隔离舱。')
  assert.equal(saved.materials.length,4)
  const board = projectBoard(saved,{ directory:dir,canvasId:'board' })
  for(const receipt of receipts) assert(board.targets[receipt.card])
  for(const row of saved.materials.filter(row=>row.kind==='text')) {
    assert.equal(await readFile(join(store.filesDir,row.src.split('/').at(-1)),'utf8'),row.text)
  }
})

test('canvas node commands can reconnect to the original board without picking another canvas',async ()=>{
  const bridge = new Toonflow('/tmp')
  let calls = 0
  bridge.ready = {}
  bridge.call = async () => ({
    workspaceRoot:'/tmp/projects',
    connections:++calls===1 ? [] : [{id:'new-connection',state:{directory:'/tmp/projects/it',canvasId:'expected'}}],
  })
  assert.deepEqual(await bridge.canvasTarget('it','expected'),{connectionId:'new-connection',directory:'/tmp/projects/it',canvasId:'expected'})
  await assert.rejects(bridge.canvasTarget('it','another'),/画布已切换/)
})

test('existing storyboard artwork connects to video input once without a duplicate image generator', async t => {
  const root = await mkdtemp(join(tmpdir(), 'draft-video-input-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = new Store(root)
  const src = 'media-desk/files/frame.png'
  const graph = { directory: join(root, 'project'), canvasId: 'main', textNode: 'brief', textInitialized: true,
    shots: {}, initialized: {}, imageNodes: { [src]: 'drawing' }, mediaReady: { [src]: 'drawing' } }
  await store.mutate('', state => { state.items = [{ id: 'project', title: '原稿', body: '原简报',
    production: { status: 'done', article: '原稿正文', shots: [{ src, visual: '已有画稿' }] },
    videoProject: { ratio: '9:16', seconds: 5, toonflow: graph, shots: [{ src, visual: '已有画稿', prompt: '保留原镜头', seconds: 5 }] } }] })
  await writeFile(join(store.filesDir, 'frame.png'), 'local fixture')
  const nodes = new Map([['brief', 'text'], ['drawing', 'image']])
  const edges = []
  const added = []
  const bridge = new Toonflow(root, { store })
  let modelUnavailable = true
  let configured = 0
  bridge.call = async (tool, args) => {
    if (tool === 'getAppState') return { workspaceRoot: root, connections: [{ id: 'tab', state: { directory: graph.directory, canvasId: 'main' } }] }
    if (tool === 'getCanvas') return { details: { availableNodeTypes: ['remote-textNode', 'remote-videoGenerationNode'].map(type => ({ type })), viewport: { x: 20, y: 20, zoom: 2 } } }
    if (tool === 'findCanvasNodes') return { details: { nodes: [...nodes.keys()].map(id => ({ id })) } }
    if (tool === 'getCanvasEdges') return { details: { edges: edges.filter(edge => args.nodeIds.some(id => args.direction === 'outgoing' ? edge.source === id : edge.target === id)) } }
    if (tool === 'addNode') { assert.equal(args.type, 'remote-videoGenerationNode'); added.push(args); nodes.set('video', 'video'); return { details: { node: { id: 'video' } } } }
    if (tool === 'getNodeTools') return { details: { nodeTools: args.names.map(name => ({ name })) } }
    if (tool === 'nodeTools') {
      if (args.name === 'node:getConfig') return { details: { config: { providerId: 'deepoperation', modelId: 'default' }, models: [{ providerId: 'deepoperation', modelId: 'default', ...(modelUnavailable && { unavailableReason: '请先选择视频模型' }) }] } }
      assert.ok(['node:setPrompt', 'node:setConfig', 'node:setText'].includes(args.name), 'preparing existing artwork must not generate media')
      if (args.name === 'node:setConfig') { assert.equal(modelUnavailable, false); configured++ }
      return { details: {} }
    }
    if (tool === 'getCanvasNodes') return { details: { nodes: args.nodeIds.map(id => ({ id, ports: nodes.get(id) === 'video'
      ? [{ id: 'in', type: 'target', dataType: ['STRING', 'IMAGE'] }]
      : [{ id: nodes.get(id), type: 'source', dataType: nodes.get(id) === 'image' ? 'IMAGE' : 'STRING' }] })) } }
    if (tool === 'connectNodes') { edges.push(...args.connections); return { details: {} } }
    assert.fail('unexpected canvas operation ' + tool)
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await bridge.importStoryboard(store, 'project', { connectionId: 'tab' })
    assert.equal(result.graph.shotImages[0], 'drawing')
    if (modelUnavailable) { assert.match(result.warnings[0], /请先选择视频模型/); assert.equal(configured, 0) }
    else assert.equal(configured, 1, 'configure once when the model becomes available')
    const item = (await store.read()).items[0]
    const board = projectBoard(item, result.graph)
    assert.ok(!board.cards.some(card => card.key === 'shot-image-0'), 'use the existing native image instead of creating a blank generator')
    assert.equal(new Set(board.cards.map(card => card.id)).size, board.cards.length)
    modelUnavailable = false
  }
  assert.equal(added.length, 1)
  assert.equal(edges.filter(edge => edge.source === 'drawing' && edge.target === 'video').length, 1)
  assert.equal(edges.filter(edge => edge.source === 'brief' && edge.target === 'video').length, 1)
})
