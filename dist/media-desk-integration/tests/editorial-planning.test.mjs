import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { readTrendBoards } from '../src/trend-stream.js'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import MediaDesk from '../media-desk/src/host.js'
import { currentTopicRecommendation } from '../media-desk/src/editorial-profile.js'
import { importPosts } from '../media-desk/src/monid.js'
import { PublishingInsights } from '../media-desk/src/publishing-insights.js'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { Store } from '../media-desk/src/store.js'

test('planning routes reuse the selected account and keep generated candidates separate from saved ideas', async t => {
  const home = await mkdtemp(join(tmpdir(), 'editorial-planning-'))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = home
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    await rm(home, { recursive: true, force: true })
  })

  const store = new Store(),workspace=new WorkspaceStore(store.root)
  store.useWorkspace(workspace)
  t.after(()=>workspace.close())
  await store.mutate('existing account', state => {
    state.accounts.push({ id: 'linked', handle: '周末手作', platform: '小红书', description: '零基础纸艺教程' },
      { id: 'posts-only', handle: '周末手作', platform: '小红书' })
    for (const [id, accountId, title, status, sample, likes] of [
      ['paper-1', 'linked', '纸艺教程一', 'published', false, 14],
      ['paper-2', 'linked', '纸艺教程二', 'published', false, 27],
      ['coffee', 'posts-only', '手冲咖啡教程', 'published', false, 99],
      ['draft-post', 'linked', '未发布文稿', 'draft', false, 80],
      ['sample-post', 'linked', '示例作品', 'published', true, 1000],
      ['unlinked', undefined, '归属未知的旧内容', 'published', false, 150],
    ]) {
      state.items.push({ id, title, body: `${title}的正文`, platform: '小红书', source: '周末手作', reviewAccountId: accountId, status, sample })
      state.metrics.push({ itemId: id, likes, sample })
    }
    state.metrics.push({ itemId: 'paper-1', likes: 900, sample: true })
  })
  const prompts = []
  const publicationSlots = ['first-slot', 'second-slot'].map(id => ({ id, name: '周末手作', platform: 'xiaohongshu' }))
  const publisher = { publishingAccounts: () => publicationSlots }
  let answer = { identity: '模型不能覆盖的原字段', audience: '想在家做纸艺的初学者' }
  const services = {
    connection: { requestRejection() {}, admit: ({ headers }) => ({ peer: { principal: { kind: headers['test-principal'] } } }) },
    agentDefaultModel: { currentSelection: () => ({ provider: 'fixture', model: 'fixture' }) },
    llm: {
      async prepareCall() {
        return { async *stream(request) {
          prompts.push(JSON.parse(request.messages[0].content[0].text))
          yield { type: 'text-delta', text: JSON.stringify(answer) }
        } }
      },
    },
  }
  let route
  const host = { get: name => services[name], webServer: { register: spec => { route = spec.handler } },
    effect: (fn, label) => { if (label.includes('routes')) fn() },
    inject([name], apply) {
      if (name === 'webServer') apply(host)
      if (name === 'xiaohongshuPublisher') apply({ get: name => name === 'xiaohongshuPublisher' ? publisher : { dir: home }, effect() {} })
    } }
  const fast = { id: 'industry', label: '行业热点', status: 'ready', fetchedAt: '2026-11-28T05:00:00Z', items: [{ title: '旧纸再利用', heat: '500 阅读' }] }
  const slow = { id: 'slow', label: '稍慢来源', status: 'error', items: [] }
  const gate = Promise.withResolvers()
  MediaDesk.apply(host, {
    editorialTrends: async (_owner, emit) => {
      if (!emit) return { sources: [fast] }
      emit(fast)
      await gate.promise
      emit(slow)
      return { sources: [fast, slow] }
    },
  })
  async function post(path, input, principal = 'owner') {
    const req = Object.assign(Readable.from(input === undefined ? [] : [Buffer.from(JSON.stringify(input))]), {
      url: '/media-desk/' + path, method: input === undefined ? 'GET' : 'POST', headers: { 'test-principal': principal },
    })
    let body
    const res = { setHeader() {}, end(value) { body = JSON.parse(value) } }
    await route(req, res)
    return { status: res.statusCode, body }
  }

  const input = { accountId: 'linked', profile: { identity: '用家中常见纸张做手工' }, notes: '手边已有彩纸和剪刀' }
  assert.equal((await post('planning/profile', input, 'guest')).status, 403)
  assert.equal((await post('planning/trends', undefined, 'guest')).status, 403)
  const trends = await post('planning/trends')
  assert.equal(trends.body.sources[0].items[0].title, '旧纸再利用')
  assert.equal(prompts.length, 0)
  const server = createServer((req, res) => { void route(req, res) })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => { gate.resolve(); server.closeAllConnections(); server.close() })
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/media-desk/planning/trends', {
    headers: { Accept: 'application/x-ndjson', 'test-principal': 'owner' }, signal: AbortSignal.timeout(5000),
  })
  const firstBoard = Promise.withResolvers()
  const seen = []
  const finished = readTrendBoards(response, board => {
    seen.push(board.id)
    firstBoard.resolve(board)
  })
  assert.equal((await firstBoard.promise).items[0].title, fast.items[0].title)
  assert.deepEqual(seen, ['industry'])
  gate.resolve()
  assert.deepEqual((await finished).sources.map(source => source.id), ['industry', 'slow'])
  const drafted = await post('planning/profile', input)
  assert.equal(drafted.status, 200)
  assert.equal(drafted.body.profile.identity, input.profile.identity)
  assert.equal(drafted.body.profile.audience, answer.audience)
  assert.equal(drafted.body.reviewedPosts, 2)
  assert.equal(prompts[0].account.bio, '零基础纸艺教程')
  assert.deepEqual(prompts[0].review.comparableMetrics, ['likes'])
  assert.deepEqual(prompts[0].review.posts.map(post => [post.title, post.excerpt, post.metrics.likes]), [
    ['纸艺教程二', '纸艺教程二的正文', 27], ['纸艺教程一', '纸艺教程一的正文', 14],
  ])
  assert.equal((await store.read()).accounts.find(row => row.id === 'linked').planningProfile, undefined)

  const contentDraft = await post('planning/profile', { accountId: 'posts-only' })
  assert.equal(contentDraft.status, 200)
  assert.equal(contentDraft.body.reviewedPosts, 1)
  assert.deepEqual(prompts.at(-1).review.posts.map(post => post.title), ['手冲咖啡教程'])

  const profile = { ...drafted.body.profile, preferences: '避免使用美工刀' }
  assert.equal((await post('planning/profile/save', { accountId: 'linked', profile })).status, 200)
  assert.equal((await post('planning/profile/save', input)).status, 409)
  assert.equal((await new Store().useWorkspace(workspace).read()).accounts.find(row => row.id === 'linked').planningProfile.preferences, '避免使用美工刀')
  const newAccount = { handle: '咖啡时间', platform: '抖音', profile: { identity: '家庭咖啡' }, creationRequestId: 'c'.repeat(32) }
  const created = await post('planning/profile/save', newAccount)
  assert.equal(created.status, 200)
  assert.equal((await post('planning/profile/save', newAccount)).body.account.id, created.body.account.id)
  assert.equal((await post('planning/topics', { accountId: 'seed_ac_1' })).status, 404)
  const before = (await store.read()).items.length

  const beforeConflict = prompts.length
  assert.equal((await post('planning/topics', { accountId: 'linked', expectedProfile: input.profile })).status, 409)
  assert.equal(prompts.length, beforeConflict)
  assert.equal((await post('planning/topics', { accountId: 'linked' })).status, 502)
  answer = { topics: ['折纸灯罩', '旧报纸信封', '彩纸书签'].map(title => ({
    title, angle: '用普通材料完成', format: '图文步骤', reason: '符合纸艺入门定位', firstStep: '列出纸张和工具',
    sourceRefs: [1, 1, 3, 2, 'coffee'], scores: { fit: 9, effort: 7, traffic: 10 },
  })) }
  const trend = { ...trends.body.sources[0].items[0], source: trends.body.sources[0].label, fetchedAt: trends.body.sources[0].fetchedAt }
  const planned = await post('planning/topics', { accountId: 'linked', brief: '周末的一小时项目', expectedProfile: profile, trend })
  assert.equal(planned.status, 200)
  assert.equal(planned.body.topics.length, 3)
  assert.equal(planned.body.topics[0].scores.traffic, null)
  assert.equal(planned.body.topics[0].score, 84)
  assert.deepEqual(planned.body.topics[0].evidence, [{ id: 'paper-2', title: '纸艺教程二' }, { id: 'paper-1', title: '纸艺教程一' }])
  assert.match(planned.body.topics[0].requestId, /^[a-f0-9]{32}$/)
  assert.equal(planned.body.reviewedPosts, 2)
  assert.equal(prompts.at(-1).profile.preferences, '避免使用美工刀')
  assert.equal(prompts.at(-1).brief, '周末的一小时项目')
  assert.equal(prompts.at(-1).account.platform, '小红书')
  assert.deepEqual(prompts.at(-1).trend, trend)
  assert.equal((await store.read()).items.length, before)
  const accounts = (await new Store().useWorkspace(workspace).read()).accounts
  assert.deepEqual(accounts.find(row => row.id === 'linked').planningRecommendation.topics, planned.body.topics)
  const stored = accounts.find(row => row.id === 'linked')
  assert.equal(currentTopicRecommendation(stored), stored.planningRecommendation)
  assert.equal(currentTopicRecommendation({ ...stored, planningRevision: 'a-different-profile-revision' }), null)
  assert.equal(accounts.find(row => row.id === 'posts-only').planningRecommendation, undefined)
  assert.equal((await post('planning/profile/save', { accountId: 'linked', profile: { ...profile, identity: '新定位' }, expectedProfile: profile })).status, 200)
  assert.equal((await new Store().useWorkspace(workspace).read()).accounts.find(row => row.id === 'linked').planningRecommendation, undefined)

  assert.equal((await post('planning/publishing-accounts', undefined, 'guest')).status, 403)
  const entries = (await post('planning/publishing-accounts')).body.accounts
  assert.deepEqual(entries.map(row => [row.id, row.account.handle, row.account.id]), [
    ['first-slot', '周末手作', undefined], ['second-slot', '周末手作', undefined],
  ])
  const first = { publishingAccount: publicationSlots[0], profile: { identity: '旧纸改造' } }
  const second = { publishingAccount: publicationSlots[1], profile: { identity: '周末咖啡' } }
  const firstSaved = await post('planning/profile/save', first)
  const secondSaved = await post('planning/profile/save', second)
  assert.equal(firstSaved.status, 200)
  assert.equal(secondSaved.status, 200)
  assert.notEqual(firstSaved.body.account.id, secondSaved.body.account.id)
  assert.equal((await post('planning/profile/save', first)).body.account.id, firstSaved.body.account.id)
  assert.equal((await post('planning/profile/save', { ...first, publishingAccount: { id: 'missing', platform: 'xiaohongshu' } })).status, 404)
  assert.equal((await post('planning/profile/save', { ...second, accountId: firstSaved.body.account.id })).status, 409)

  const sync = new PublishingInsights(store, publisher, home)
  await store.mutate('sync selected publisher', state => importPosts(state, {
    account: { platform: '小红书', id: 'paper-creator' }, sessionKey: sync.key(publicationSlots[0]),
    profile: { nickname: '纸艺创作者', avatar: 'https://sns-avatar.xhscdn.com/sample.png' }, posts: [{ id: 'paper-post', title: '纸盒教程' }],
  }))
  const linked = (await post('planning/publishing-accounts')).body.accounts
  assert.equal(linked[0].account.id, firstSaved.body.account.id)
  assert.equal(linked[0].account.planningProfile.identity, '旧纸改造')
  assert.equal(linked[0].account.avatar, 'https://sns-avatar.xhscdn.com/sample.png')
  assert.equal(linked[0].reviewCount, 1)
  assert.equal(linked[1].account.planningProfile.identity, '周末咖啡')

  publisher.accountProfile = async () => ({ profile: {
    userBasicInfo: { userId: 'paper-creator', nickname: '纸艺创作者' }, interactions: [], feeds: [],
  } })
  for (const slot of publicationSlots) await sync.collect(slot, sync.key(slot), { confirmed: true })
  const aliases = (await post('planning/publishing-accounts')).body.accounts
  assert.equal(aliases[0].account.id, aliases[1].account.id)
  assert.deepEqual(aliases[0].account.planningProfile, aliases[1].account.planningProfile)
  assert.equal((await post('planning/profile/save', { publishingAccount: publicationSlots[0], accountId: aliases[0].account.id,
    expectedProfile: aliases[0].account.planningProfile, profile: { identity: '新的纸艺方向' } })).status, 200)
  const updatedAliases = (await post('planning/publishing-accounts')).body.accounts
  assert.deepEqual(updatedAliases.map(row => row.account.planningProfile.identity), ['新的纸艺方向', '新的纸艺方向'])
})
