const assert = require('node:assert/strict')
const test = require('node:test')

test('native admission sends a small skill catalog and does not invalidate an admitted tool batch', async () => {
  const { Context } = await import('@deepseek-ai/cordis')
  const { default: Tools, defineTool } = await import('@deepseek-ai/dsh-tools')
  const { registerToolSkills } = await import('../src/tool-skills.js')
  const ctx = new Context()
  ctx.provide('systemPrompt', { tools() {} })
  const tools = new Tools(ctx)
  const register = registerToolSkills(ctx, 'read_test_skill', {
    image: { label: '图片', guide: '详细图片用法。'.repeat(1000) },
    video: { label: '视频', guide: '详细视频用法。'.repeat(1000) },
  })
  for (const group of ['image', 'video']) for (let i = 0; i < 8; i++) {
    register(group, defineTool({ name: group + i, description: '完整工具说明。'.repeat(300),
      parameters: {}, output: { schema: { type: 'string' }, render: (_, text) => [{ type: 'text', text }] },
      execute: () => '完成',
    }))
  }
  const events = [], agent = { session: { get seq() { return events.length }, snapshotEvents: from => events.slice(from) } }
  const resolve = actor => tools.resolve({ agent: actor, signal: new AbortController().signal, modelSelection: { provider: 'test', model: 'test' } })
  const first = await resolve(agent)
  assert.deepEqual(tools.definitions(agent, first).map(tool => tool.name), ['read_test_skill'])
  const firstBytes = Buffer.byteLength(JSON.stringify(tools.schemas(agent, first)))
  const allBytes = Buffer.byteLength(JSON.stringify(tools.schemas(agent)))
  assert.ok(firstBytes < allBytes / 20, `${firstBytes} bytes versus ${allBytes} bytes`)
  const reader = tools.get('read_test_skill', agent, first)
  assert.doesNotMatch(reader.description, /详细图片用法/)
  assert.match(await reader.execute({ skill: 'image' }, { agent }), /详细图片用法/)
  const admitted = await resolve(agent)
  assert.equal(tools.definitions(agent, admitted).filter(tool => tool.name.startsWith('image')).length, 8)
  assert.ok(!tools.definitions(agent, admitted).some(tool => tool.name.startsWith('video')))
  const other = { session: agent.session }
  const isolated = await resolve(other)
  assert.deepEqual(tools.definitions(other, isolated).map(tool => tool.name), ['read_test_skill'])
  events.push({ type: 'turn/end' })
  const next = await resolve(agent)
  assert.deepEqual(tools.definitions(agent, next).map(tool => tool.name), ['read_test_skill'])
  assert.equal(tools.executable('image0', agent, admitted)?.name, 'image0', 'a running batch retains its original admission')
  for (const set of [first, admitted, isolated, next]) set.dispose()
})

test('Harness only advertises plugin skills until the current agent reads one', async () => {
  const { apply } = await import('../src/index.js')
  const registered = new Map()
  const tools = {
    register(definition, options) { registered.set(definition.name, { definition, when: options?.when }) },
    get(name, agent) { return agent.restrict ? undefined : agent.shadow === name ? {name} : registered.get(name)?.definition },
  }
  apply({ tools, on() {}, inject() {} }, {})
  const events = []
  const makeAgent = () => ({ session: { get seq() { return events.length }, snapshotEvents: from => events.slice(from) } })
  const agent = makeAgent(), other = makeAgent()
  const visible = actor => [...registered].filter(([, tool]) => !tool.when || tool.when({agent:actor})).map(([name]) => name)
  assert.deepEqual(visible(agent), ['read_media_skill'])
  const reader = registered.get('read_media_skill').definition
  assert.doesNotMatch(reader.description, /subject_definitions|SVG, vector graphics/)
  const guide = await reader.execute({skill:'image'}, {agent})
  assert.match(guide, /SVG, vector graphics/)
  assert.ok(visible(agent).includes('generate_image'))
  assert.ok(!visible(agent).includes('generate_video'))
  assert.deepEqual(visible(other), ['read_media_skill'])
  const ref = {attachmentId:'image-1',mediaType:'image/png',bytes:100,width:10,height:10}
  const result = registered.get('generate_image').definition.output.render({}, {message:'图片已生成',attachment:ref})
  assert.ok(result.some(block => block.type === 'text' && block.text.includes(JSON.stringify(ref))))
  assert.equal(result.filter(block => block.type === 'image').length, 1)
  events.push({type:'tool/result',data:{}})
  assert.ok(visible(agent).includes('generate_image'))
  assert.match(await reader.execute({skill:'video'}, {agent}), /automatically monitors/)
  assert.ok(visible(agent).includes('check_video_task'))
  const restricted = Object.assign(makeAgent(), {restrict:true})
  await assert.rejects(() => reader.execute({skill:'image'}, {agent:restricted}), /没有可用/)
  const shadowed = Object.assign(makeAgent(), {shadow:'generate_image'})
  assert.doesNotMatch(await reader.execute({skill:'image'}, {agent:shadowed}), /generate_image|SVG, vector graphics/)
  events.push({type:'turn/end',data:{}})
  assert.deepEqual(visible(agent), ['read_media_skill'])
})
