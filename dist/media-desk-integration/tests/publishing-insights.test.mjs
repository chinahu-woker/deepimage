import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { computeInsights } from '../media-desk/src/learn.js'
import { importPosts, normalizePosts } from '../media-desk/src/monid.js'
import { PublishingInsights, publishingSnapshot } from '../media-desk/src/publishing-insights.js'
import { Store } from '../media-desk/src/store.js'
import { XiaohongshuService } from '../xiaohongshu-plugin/src/publisher.js'

const empty = () => ({ items: [], metrics: [], accounts: [], skills: [] })
const account = { platform: 'xiaohongshu', name: '笔记账号', id: 'slot' }
const noteId = '0123456789abcdef01234567'
function profile(likes, followers = '0') {
  return { userBasicInfo: { nickname: '笔记' }, interactions: [{ type: 'fans', count: followers }],
    feeds: [{ id: noteId, noteCard: { displayTitle: '笔记', user: { userId: 'author' }, interactInfo: { likedCount: likes } } }] }
}
function record(state, data, at) {
  importPosts(state, { ...publishingSnapshot(account, data, 'session'), now: at, observe: true, sessionKey: 'session' })
}
async function until(predicate) {
  for (let i = 0; i < 150; i++) {
    if (await predicate()) return
    await delay(10)
  }
  assert.fail('Timed out waiting for sync')
}

test('同步保留编辑，忽略缺失的计数，基线后的净变化按天记录', () => {
  const state = empty()
  record(state, profile('10'), '2026-11-20T03:00:00Z')
  const id = state.items[0].id
  state.items[0].title = '手动编辑'
  let view = computeInsights(state)
  assert.equal(view.top[0].likes, 10)
  assert.equal(view.top[0].saves, undefined)
  assert.equal(view.hasFollowers, true)
  assert.deepEqual(view.daily, [])
  const later = '2026-11-21T03:00:00Z'
  record(state, profile('14'), later)
  record(state, profile('14'), later)
  const missing = normalizePosts('小红书', { code: 0, data: { notes: [{ id: noteId }] } })
  importPosts(state, { account: { platform: '小红书', id: 'author' }, profile: {}, posts: missing, now: '2026-11-21T04:00:00Z' })
  assert.equal(state.metrics[0].likes, 14)
  record(state, profile('0'), '2026-11-22T03:00:00Z')
  view = computeInsights(state)
  assert.equal(view.top[0].likes, 0)
  assert.deepEqual(view.daily.map(row => row.engaged), [4, -14])
  assert.deepEqual(state.items.map(item => [item.id, item.title]), [[id, '手动编辑']])
  assert.equal(state.accounts.length, 1)
  assert.equal(state.metrics.length, 1)
})

test('主页范围、缺失指标、真实零作品和跨平台排行', () => {
  const state = empty()
  const snap = publishingSnapshot(account, profile('--'), 'session')
  assert.equal(snap.partial, true)
  record(state, profile('--'), '2026-11-21T03:00:00Z')
  assert.equal(state.items.length, 1)
  assert.equal(state.metrics.length, 0)
  state.metrics.push({ sample: true, likes: 900 })
  state.reviewSync = { session: { count: 0 } }
  assert.equal(computeInsights(state).metricCount, 0)
  record(state, profile('1,000'), '2026-11-22T03:00:00Z')
  const video = publishingSnapshot({ platform: 'douyin', id: 'slot', name: '作品账号' }, {
    complete: true, owner: { id: 'author', followers: 5 }, works: [{ platformId: '7654321098765432109', title: '视频', metrics: [{ name: '播放', value: '1' }, { name: '点赞', value: '0' }] }]
  }, 'douyin-slot')
  importPosts(state, { ...video, observe: true, sessionKey: 'douyin-slot' })
  const view = computeInsights(state)
  assert.equal(view.metricCount, 2)
  assert.equal(view.followers, 5)
  assert.equal(view.rankBy, 'engaged')
  assert.deepEqual(view.top.map(row => row.title), ['笔记', '视频'])
  assert.deepEqual(view.platforms.map(row=>row.platform), ['小红书', '抖音'])
})

test('主页身份解析后合并已导入的同一账号', () => {
  const state = empty()
  const save = (id, sessionKey, followers, day) => importPosts(state, { account: { platform: '抖音', id }, sessionKey,
    profile: { nickname: id, followers }, posts: [], now: '2026-11-' + day + 'T01:00:00Z' })
  save('slot', 'slot', 14, 20)
  save('real', undefined, 15, 21)
  save('real', 'slot', undefined, 22)
  assert.deepEqual(state.accounts.map(row=>[row.externalId,row.followers,row.sessionKey]), [['抖音:real',15,'slot']])
  save('slot', 'slot', 0, 23)
  assert.equal(state.accounts[0].externalId, '抖音:real')
  assert.equal(state.accounts[0].followers, 0)
})

test('启动、连登、并行请求和退出后的快速重新登录不会重复采集或写入旧任务', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'publishing-insights-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store = new Store(dir)
  await store.mutate('清空示例', draft=>Object.assign(draft,empty()), { undoable:false })
  let online = false
  let fail = false
  let calls = 0
  let release
  let pause = false
  const publisher = { publishingAccounts:()=>[account], loginListeners:new Set(),
    async accountStatus() { return { authState: online ? 'online' : 'offline' } },
    async accountProfile(id, platform, options) {
      assert.deepEqual([id,platform,options],['slot','xiaohongshu',{analytics:true}])
      calls++
      if (pause) { pause=false; return new Promise((_ok,reject)=>{release=()=>reject(new Error('旧会话'))}) }
      if (fail) throw new Error('读取超时')
      return { profile:profile(String(calls)) }
    } }
  const sync = new PublishingInsights(store,publisher,dir)
  const stop = sync.start()
  t.after(stop)
  const status = async()=>sync.status(await store.read())[0].status
  await until(async()=>await status()==='offline')
  assert.equal(calls,0)
  const notify = (...opts)=>[...publisher.loginListeners][0](account.platform,account.id,...opts)
  online = true
  notify(true)
  await until(async()=>await status()==='ready')
  await sync.sync({ confirmed:true })
  assert.equal(calls,1)
  pause = true
  notify(true)
  await until(()=>release)
  await Promise.all([sync.sync({force:true}),sync.sync({force:true})])
  assert.equal(calls,2)
  notify(false,true)
  notify(true)
  await until(()=>[...sync.jobs.values()][0]?.repeat)
  release()
  await until(async()=>calls===3 && await status()==='ready')
  assert.equal((await store.read()).metrics[0].likes,3)
  fail=true
  await sync.sync({ force:true })
  await until(async()=>await status()==='error')
  await sync.sync({ confirmed:true })
  assert.equal(calls,4)
  assert.equal((await store.read()).metrics[0].likes,3)
  stop()
  const resumed = new PublishingInsights(store,publisher,dir)
  await resumed.sync()
  assert.equal(resumed.jobs.size,0)
})

test('采集使用账号时定时发布保持排队', async () => {
  const service = Object.create(XiaohongshuService.prototype)
  const post = {id:'post',accountId:'slot',status:'scheduled',scheduledAt:'2026-01-01T00:00:00Z'}
  service.descriptor = ()=>({value:{posts:[post],douyinPosts:[post]}})
  service.activeAccounts = new Set(['slot'])
  service.douyinActive = new Set(['slot'])
  const calls = []
  service.publish = async()=>calls.push('小红书')
  service.publishDouyin = async()=>calls.push('抖音')
  await service.tick()
  assert.deepEqual(calls,[])
  service.activeAccounts.clear()
  service.douyinActive.clear()
  await service.tick()
  assert.deepEqual(calls,['小红书','抖音'])
})

test('只读设置可枚举发布账号和读取会话状态', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'review-account-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const service = Object.create(XiaohongshuService.prototype)
  service.ctx = { settings: { writable:false, describe:()=>[{ns:'xiaohongshu-workspace',value:{accounts:[{id:'slot',name:'笔记账号'}]}}] }, get:()=>({dir}) }
  service.activeAccounts = new Set()
  service.forgetting = new Set()
  service.upstream = { starting:new Set() }
  assert.deepEqual(service.publishingAccounts(),[account])
  assert.equal((await service.accountStatus('slot','xiaohongshu')).authState,'offline')
  assert.throws(()=>service.descriptor(), /不可写/)
})

test('扫码完成触发一次立即同步，普通在线状态检查仍受刷新间隔约束', async () => {
  const service = Object.create(XiaohongshuService.prototype)
  const events = []
  service.awaitingLogin = new Set()
  service.loginListeners = new Set([(...event)=>events.push(event)])
  const report = (result, login=false)=>service.observedLogin('xiaohongshu','slot',Promise.resolve(result),login)
  await report({loggedIn:false},true)
  await report({authState:'online'})
  await report({authState:'online'})
  assert.deepEqual(events.map(e=>e.slice(2)), [[false,true],[true],[false]])
})
