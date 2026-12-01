import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { planPrompts } from '../media-desk/src/ai.js'
import { normalizePlan, Producer } from '../media-desk/src/produce.js'
import { Settings } from '../media-desk/src/settings.js'
import { createVideoStoryboard } from '../media-desk/src/video-storyboard.js'
import { applyOps } from '../media-desk/src/ops.js'
import { seedPresets } from '../media-desk/src/style-presets.js'

const item = { id: 'idea', title: '一个故事', body: '根据内容设计镜头', status: 'idea' }
const state = { items: [item], angles: [], people: [], skills: [], styles: [] }
const settings = { shotCountMode: 'auto', shotCount: 6, imageCount: 0, image: { managed: true, ready: false } }
const shots = count => Array.from({ length: count }, (_, index) => ({ visual: `画面 ${index + 1}`, prompt: `Scene ${index + 1}` }))

test('automatic planning preserves the model’s variable number of shots', async () => {
  for (const count of [2, 9, 18]) {
    const modelPlan = { title: '视频', shots: shots(count) }
    assert.equal(normalizePlan(modelPlan, settings, item.title).shots.length, count)
    const result = await createVideoStoryboard({ state, item, settings, options: { seconds: 5, ratio: '9:16' }, callText: async ({ system }) => {
      assert.match(system, /数量由内容/)
      return { text: JSON.stringify(modelPlan), model: 'test' }
    } })
    assert.equal(result.shots.length, count)
  }
})

test('original storyboards bind only supplied references and propose continuity only between eligible shots', async () => {
  const joinPrevious = {type:'continuous',reason:'接续壶嘴倾斜时尚未落下的水流'}
  const payload = {narrationAdvice:{reason:'旁白交代片尾营业时间'},visualDesign:{direction:'暖色',assets:[
    {key:'owner',kind:'character',name:'店主',description:'穿深蓝围裙',referenceKey:'图1'},
    {key:'shop',kind:'scene',name:'茶店',description:'木窗',referenceKey:'视频1'},
  ]},shots:[
    {visual:'桌上拿起茶壶',prompt:'拿起茶壶',joinPrevious,visualRefs:['owner'],referenceKeys:['图1','音频1']},
    {visual:'接着倒茶',prompt:'接着倒茶',joinPrevious,visualRefs:['owner','shop'],audioReferenceKeys:['音频1','未知','音频1','图1']},
    {visual:'切到店外招牌',prompt:'拍店外招牌',voice:'营业时间是下午两点。',audioReferenceKeys:[]},
  ]}
  const args = {state,item,settings,options:{seconds:5},media:{sources:[
    {key:'图1',kind:'image',title:'店主照片',id:'image-id'},
    {key:'视频1',kind:'video',title:'视频参考',id:'video-id'},
    {key:'音频1',kind:'audio',title:'倒茶声',duration:2,id:'audio-id'},
  ]},callText:async ({user,system})=>{
    assert.match(user,/<audioReferenceCatalog>.*倒茶声/)
    assert.doesNotMatch(user,/audio-id/)
    assert.match(system,/referenceKey（如「图2」）/)
    return {text:JSON.stringify(payload)}
  }}
  const plan = await createVideoStoryboard(args)
  assert.deepEqual(plan.visualBindings,{owner:'image-id'})
  assert.deepEqual(plan.materialBindings,{1:['image-id'],2:[],3:[]})
  assert.deepEqual(plan.audioBindings,{1:[],2:['audio-id'],3:[]})
  assert.deepEqual(plan.shots.map(row=>row.continueFromPrevious),[undefined,true,undefined])
  assert.equal(plan.shots[1].continuityReason,joinPrevious.reason)
  assert.equal(plan.narrationReason,payload.narrationAdvice.reason)
  for (const update of [{options:{seconds:5,direction:'每镜独立生成'}},{existingStoryboard:plan}]) {
    const revised = await createVideoStoryboard({...args,...update})
    assert.ok(revised.shots.every(shot=>!shot.continueFromPrevious))
  }
  const muted = await createVideoStoryboard({...args,callText:async()=>({text:JSON.stringify({
    ...payload,shots:payload.shots.map(({voice,...shot})=>shot),
  })})})
  assert.equal(muted.narrationReason,undefined)
})

test('one-click production does not pad or truncate automatically planned shots', async () => {
  for (const count of [2, 9]) {
    const data = structuredClone(state)
    data.items[0].production = { status: 'running', stage: 'brief', images: [], shots: [] }
    const store = { read: async () => structuredClone(data), mutate: async (_label, fn) => fn(data) }
    let calls = 0
    const producer = new Producer({ store, settings: { read: async () => settings }, callText: async () => ++calls === 1
      ? { text: JSON.stringify({ title: item.title, shots: shots(count) }) }
      : { text: '# 标题\n\n正文', model: 'test' } })
    await producer.run(item.id, { stage: 'brief', text: '', planText: '', controller: new AbortController() })
    assert.equal(data.items[0].production.status, 'done')
    assert.equal(data.items[0].production.shots.length, count)
  }
})

test('explicit fixed counts remain available, including projects over the old limit', async () => {
  const fixed = { ...settings, shotCountMode: 'fixed', shotCount: 18 }
  assert.match(planPrompts(state, item, fixed).system, /shots 正好 18 个/)
  const result = await createVideoStoryboard({ state, item, settings: fixed, options: { seconds: 5 }, callText: async () => ({ text: JSON.stringify({ shots: shots(20) }), model: 'test' }) })
  assert.equal(result.shots.length, 18)
})

test('existing settings retain their number while defaulting to automatic mode', async () => {
  const root = await mkdtemp(join(tmpdir(), 'storyboard-settings-'))
  await writeFile(join(root, 'settings.json'), JSON.stringify({ shotCount: 8 }))
  const prefs = new Settings(root)
  assert.equal((await prefs.read()).shotCountMode, 'auto')
  assert.equal((await prefs.read()).shotCount, 8)
  await prefs.update({ shotCountMode: 'fixed', shotCount: 18 })
  assert.equal((await prefs.read()).shotCountMode, 'fixed')
  assert.equal((await prefs.read()).shotCount, 18)
})

test('a project uses its narrative style and can reuse shots from older drafts', async () => {
  const data = structuredClone(state)
  data.styles = seedPresets()
  data.activeStyleId = 'preset_ai_tech'
  const original = data.items[0]
  const change = applyOps(data, [{ op: 'update_item', id: original.id, styleId: 'preset_drama_mystery' }])
  assert.deepEqual(change.errors, [])
  assert.equal(data.activeStyleId, 'preset_ai_tech')

  const prompt = 'Low angle close-up of a sealed envelope. Slowly push in as a gloved hand stops. End on a crack in the red wax.'
  const result = await createVideoStoryboard({
    state: data, item: { ...original, cameraPreset: 'cinematic' }, settings, options: { seconds: 5, ratio: '9:16' },
    callText: async ({ system }) => {
      assert.match(system, /第二条线索推翻解释/)
      assert.doesNotMatch(system, /电影级镜头设计/)
      return { text: JSON.stringify({ shots: [{ visual: '手停在封口前', prompt }] }), model: 'test' }
    },
  })
  assert.equal(result.cameraPreset, undefined)
  assert.equal(result.shots[0].prompt, prompt)

  const reused = await createVideoStoryboard({
    state: data, item: { ...original, production: { cameraPreset: 'cinematic', shots: result.shots } }, settings,
    options: { seconds: 5, source: 'production' },
    callText: () => assert.fail('reusing draft shots must not call the model'),
  })
  assert.equal(reused.cameraPreset, undefined)
  assert.equal(reused.shots[0].prompt, prompt)
})

test('reusing saved artwork preserves its files, edited text and per-shot timing without inference', async () => {
  const source = [{ visual: '已编辑画面'.repeat(80), voice: '原口播', seconds: 4, prompt: 'motion '.repeat(300), src: 'media-desk/files/first.png' },
    { visual: '第二镜', voice: '结束语', seconds: 9, prompt: 'closing', src: 'media-desk/files/second.png' }]
  const reused = await createVideoStoryboard({ state, item: { ...item, production: { article: '已完成稿件', shots: source } }, settings,
    options: { source: 'production', ratio: '9:16', seconds: 5, preserveTiming: true }, callText: () => assert.fail('saved shots must be reused') })
  assert.deepEqual(reused.shots.map(shot => [shot.seconds, shot.src]), source.map(shot => [shot.seconds, shot.src]))
  assert.equal(reused.shots[0].visual, source[0].visual)
  assert.equal(reused.shots[0].prompt, source[0].prompt)
})


test('reference windows cover the entire five-minute video and bounded samples include the end of long recordings', async () => {
  const { referenceWindows } = await import('../media-desk/src/openfilm-reference.js')
  for (const duration of [5, 180, 180.01, 319.1, 540]) {
    const ranges = referenceWindows(duration)
    assert.equal(ranges[0].from, 0)
    assert.equal(ranges.at(-1).to, duration)
    for (const [index, range] of ranges.entries()) {
      assert.ok(range.to > range.from && range.to - range.from <= 180.001)
      if (index) assert.equal(range.from, ranges[index - 1].to)
    }
  }
  const ranges = referenceWindows(1200)
  assert.deepEqual(ranges, [{ from: 0, to: 180 }, { from: 510, to: 690 }, { from: 1020, to: 1200 }])
})

test('an incomplete storyboard is retried before saving; repeated invalid JSON gets a readable error', async () => {
  const input = { state, item, settings, options: { seconds: 5 } }
  let calls = 0
  const result = await createVideoStoryboard({ ...input, callText: async () => ({ text: ++calls === 1 ? '{"shots":[{' : JSON.stringify({ shots: shots(3) }) }) })
  assert.equal(calls, 2)
  assert.equal(result.shots.length, 3)
  await assert.rejects(createVideoStoryboard({ ...input, callText: async () => ({ text: '{"shots": [}' }) }), /本次分镜未保存/)
})
