import assert from 'node:assert/strict'
import test from 'node:test'
import { Producer } from '../media-desk/src/produce.js'
import { reviewGroundedVideoPost } from '../media-desk/src/video-evidence.js'
import { compatibleVideoReviewModels, isConversationVideoPost, latestConversationUserMessage, reviewConversationVideoStream, reviewWithCompatibleModels } from '../src/conversation-video-review.js'

test('local video posts revise unsupported titles, cover text and opening before saving', async () => {
  const item = { id: 'video', title: '原片', status: 'idea' }
  const state = { items: [item], angles: [], people: [], styles: [] }
  const source = { basis: 'local-video', visual: '13.8 秒，底部字幕显示收纳更方便。' }
  const requests = []
  const responses = [
    JSON.stringify({ title: '半小时看完好房', coverText: '只剩半小时', cover: '客厅', outline: ['开场'] }),
    '看房只剩半小时。\n\n## 收纳\n13.8 秒，底部字幕显示收纳更方便。主持人走向衣柜。',
    'PASS',
    'REVISE\n# 看房时怎么核对收纳\nCOVER: 收纳更方便\n\n13.8 秒，底部字幕显示收纳更方便。',
    'PASS',
  ]
  const store = {
    read: async () => state,
    mutate: async (_label, apply) => apply(state),
  }
  const producer = new Producer({
    store,
    settings: { read: async () => ({ imageCount: 0, shotCount: 6, shotCountMode: 'auto', image: { managed: true, ready: false } }) },
    callText: async request => {
      requests.push(request)
      if (requests.length >= 3) {
        assert.equal(item.production.title, '原片')
        assert.equal(item.production.article, '')
      }
      return { text: responses.shift(), model: 'test' }
    },
  })

  await producer.start('video', undefined, { mode: 'post', sources: [source] })
  while (producer.isRunning('video')) await new Promise(resolve => setTimeout(resolve, 5))
  assert.equal(item.production.status, 'done', item.production.error)
  assert.equal(responses.length, 0)
  const firstReview = JSON.parse(requests[2].user)
  assert.deepEqual(firstReview.原片证据, [source])
  assert.match(firstReview.待审核.article, /看房只剩半小时/)
  assert.match(requests[3].system, /本次必须改写/)
  assert.equal(item.production.title, '看房时怎么核对收纳')
  assert.equal(item.production.coverText, '收纳更方便')
  assert.equal(item.production.article, '13.8 秒，底部字幕显示收纳更方便。')
  assert.equal(item.production.aiArticle, item.production.article)
})

test('ordinary chat holds back drafts and delivers only the reviewed rewrite', async () => {
  const reasoning = { type: 'reasoning-delta', index: 0, text: '核对素材' }
  const finish = { type: 'finish', reason: { kind: 'stop' }, replayState: { cursor: 'unreviewed' } }
  const draft = '# 半小时看完好房\n\n看房只剩半小时，主持人接到中介催促电话。\n\n13.8 秒，字幕显示收纳更方便。'
  const evidence = [{ basis: 'local-video', screenText: [{ seconds: 13.8, lines: ['收纳更方便'] }] }]
  const getSources = async () => evidence
  const reviewed = []
  const callText = async ({ user }) => {
    const request = JSON.parse(user)
    assert.deepEqual(request.原片证据, evidence)
    reviewed.push(request.待审核)
    return { text: reviewed.length === 1 ? 'REVISE\n# 看房时怎么核对收纳\nCOVER: 收纳更方便\n\n13.8 秒，字幕显示收纳更方便。' : 'PASS' }
  }
  const reviewPost = (sources, draft, signal) => reviewGroundedVideoPost(sources, draft, callText, signal)

  const text = { type: 'text-delta', index: 1, text: draft }
  const tool = { type: 'tool-call-delta', index: 2, id: 'analyze', name: 'analyze_uploaded_video', argumentsDelta: '{}' }
  const intermediate = await Array.fromAsync(reviewConversationVideoStream([text, tool, { ...finish, reason: { kind: 'tool-calls' } }], { getSources, reviewPost }))
  assert.deepEqual(intermediate, [tool, { type: 'finish', reason: { kind: 'tool-calls' } }])
  assert.equal(reviewed.length, 0)

  const result = await Array.fromAsync(reviewConversationVideoStream([reasoning, text, finish], { getSources, reviewPost }))
  assert.equal(result[0], reasoning)
  assert.match(reviewed[0].title, /半小时/)
  assert.match(reviewed[0].article, /中介催促电话/)
  assert.equal(reviewed[1].title, '看房时怎么核对收纳')
  assert.equal(result.find(chunk => chunk.type === 'text-delta').text, '# 看房时怎么核对收纳\n\n13.8 秒，字幕显示收纳更方便。')
  assert.deepEqual(result.at(-1), { type: 'finish', reason: { kind: 'stop' } })

  const failed = await Array.fromAsync(reviewConversationVideoStream([text, finish], {
    getSources: async () => { throw new Error('missing video') }, reviewPost,
  }))
  assert.match(failed.find(chunk => chunk.type === 'text-delta').text, /未通过原片证据复核/)
  assert.doesNotMatch(JSON.stringify(failed), /半小时|中介催促/)

  const truncated = await Array.fromAsync(reviewConversationVideoStream([text, { ...finish, reason: { kind: 'max-tokens' } }], { getSources, reviewPost }))
  assert.deepEqual(truncated, [{ type: 'finish', reason: { kind: 'max-tokens' } }])
})

test('ordinary chat retries a failed review with the same source and draft on a configured text model', async () => {
  const current = { provider: 'gateway', model: 'current' }
  const fallback = { provider: 'gateway', model: 'fallback' }
  const imageOnly = { provider: 'gateway', model: 'image-only' }
  const smaller = { provider: 'gateway', model: 'smaller' }
  const larger = { provider: 'gateway', model: 'larger' }
  const alternate = { provider: 'secondary', model: 'alternate' }
  const llm = {
    listProviders: () => [{ id: 'secondary' }, { id: 'gateway' }],
    listModels: async provider => (provider === 'gateway' ? [current, imageOnly, smaller, larger, fallback] : [alternate]).map(route => ({ id: route.model })),
    resolveModelInfo: async (_provider, model) => ({
      inputModalities: model === imageOnly.model ? ['image'] : ['text'],
      context: { contextWindow: model === larger.model ? 262144 : 32768 },
    }),
  }
  const alternatives = () => compatibleVideoReviewModels(llm, current, [current, { provider: 'missing', model: 'missing' }, imageOnly, fallback])
  assert.deepEqual(await Array.fromAsync(alternatives()), [fallback, larger, smaller, alternate])

  const sources = [{ basis: 'local-video', transcript: '收纳更方便' }]
  const draft = { title: '半小时看完好房', coverText: '', article: '中介催促。' }
  const outcomes = []
  const rewritten = { title: '看房时核对收纳', coverText: '收纳更方便', article: '原片提到收纳更方便。' }
  let fallbackAttempts = 0
  const approved = await reviewWithCompatibleModels(sources, draft, {
    current, alternatives,
    async callText(route, request) {
      const submitted = JSON.parse(request.user)
      assert.deepEqual(submitted.原片证据, sources)
      if (route === current) return { text: 'Unstructured reviewer output' }
      assert.equal(route, fallback)
      assert.deepEqual(submitted.待审核, fallbackAttempts ? rewritten : draft)
      return { text: fallbackAttempts++ ? 'PASS' : `REVISE\n# ${rewritten.title}\nCOVER: ${rewritten.coverText}\n\n${rewritten.article}` }
    },
    onFailure: (route, reason) => outcomes.push([route, reason]),
    onApproved: (route, revised) => outcomes.push([route, revised]),
  })
  assert.deepEqual(approved, rewritten)
  assert.deepEqual(outcomes, [[current, 'INVALID_REVIEW_FORMAT'], [fallback, true]])
})

test('a cancelled review does not try other configured models', async () => {
  const controller = new AbortController()
  let attemptedFallback = false
  await assert.rejects(reviewWithCompatibleModels([], { title: 'title', article: 'text' }, {
    current: { provider: 'gateway', model: 'current' },
    async *alternatives() { attemptedFallback = true },
    async callText() {
      controller.abort()
      throw new Error('model cancelled')
    },
  }, controller.signal), { name: 'AbortError' })
  assert.equal(attemptedFallback, false)
})

test('review request errors and unapproved rewrites move to the next configured model', async () => {
  const current = { provider: 'gateway', model: 'current' }
  const alternatives = [{ provider: 'gateway', model: 'fallback' }, { provider: 'second', model: 'verified' }]
  const draft = { title: '看房', coverText: '', article: '原片提到收纳。' }
  const calls = []
  const failures = []
  const approved = await reviewWithCompatibleModels([{ transcript: '收纳' }], draft, {
    current, alternatives: () => alternatives,
    async callText(route) {
      calls.push(route.model)
      if (route === current) throw Object.assign(new Error('review exceeded output limit'), { code: 'REVIEW_OUTPUT_TRUNCATED' })
      if (route === alternatives[0]) return { text: 'REVISE\n# 看房\nCOVER: 收纳\n\n收纳。' }
      return { text: 'PASS' }
    },
    onFailure: (_route, reason) => failures.push(reason),
  })
  assert.equal(approved, draft)
  assert.deepEqual(calls, ['current', 'fallback', 'fallback', 'fallback', 'verified'])
  assert.deepEqual(failures, ['REVIEW_OUTPUT_TRUNCATED', 'REVIEW_NOT_APPROVED'])
})

test('ordinary chat review is scoped to a video post and its edits', () => {
  const events = []
  const agent = { session: { snapshotEvents: () => events } }
  const ask = (text, ...parts) => {
    events.push({ seq: events.length + 1, type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text }, ...parts] } })
    events.push({ seq: events.length + 1, type: 'user/message', data: { source: { kind: 'runtime-context' }, content: [] } })
    return isConversationVideoPost(agent, latestConversationUserMessage(agent))
  }
  assert.equal(ask('帮我写一篇图文帖', { type: 'file', attachment: { name: '原片.mp4' } }), true)
  assert.equal(ask('把开场改短一些'), true)
  assert.equal(ask('把标题换一下'), true)
  assert.equal(ask('请问视频里几点提到了收纳？'), false)
  assert.equal(ask('把标题换一下'), false)
  assert.equal(ask('写一篇早餐图文帖', { type: 'file', attachment: { name: '食谱.txt' } }), false)
})
