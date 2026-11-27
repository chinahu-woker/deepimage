const assert = require('node:assert/strict')

;(async () => {
  const { apply } = await import('../src/index.js')
  const registered = new Map()
  const guidance = new Map()
  const tools = {
    register: tool => registered.set(tool.name, tool),
    get(name, scope) {
      if (scope === 'restricted') return undefined
      if (scope === 'overridden') return { name }
      return registered.get(name)
    },
  }
  const ctx = {
    tools,
    on() {},
    inject(dependencies, callback) {
      if (dependencies.includes('systemPrompt')) callback({ tools, systemPrompt: { section(value) { guidance.set(value.name, value) } } })
    },
  }
  apply(ctx, {})
  assert.ok(registered.get('generate_image'))
  const ref = { attachmentId: 'image-1', mediaType: 'image/png', bytes: 100, width: 10, height: 10 }
  const blocks = registered.get('generate_image').output.render({}, { message: '图片已生成', attachment: ref })
  assert.ok(blocks.some(block => block.type === 'text' && block.text.includes(JSON.stringify(ref))), 'standard conversation tools need a usable image reference')
  assert.equal(blocks.filter(block => block.type === 'image').length, 1)
  assert.ok(guidance.get('deepimage:image-generation'))
  const section = guidance.get('deepimage:image-generation')
  const text = section.text({ scope: 'native-or-ptc' })
  assert.match(text, /generate_image/)
  assert.match(text, /SVG, vector graphics, diagrams, or code-based drawing/)
  assert.match(text, /PTC mode/)
  assert.match(text, /unavailable or fails/)
  assert.equal(section.text({ scope: 'restricted' }), '')
  assert.equal(section.text({ scope: 'overridden' }), '')
  const video = guidance.get('deepimage:video-generation')
  assert.match(video.text({ scope: 'native-or-ptc' }), /resolution or quality and duration/)
  assert.match(video.text({ scope: 'native-or-ptc' }), /automatically monitors/)
  assert.equal(video.text({ scope: 'restricted' }), '')
  console.log('Image tool guidance checks passed: available, restricted, overridden and PTC scopes.')
})().catch(error => { console.error(error); process.exitCode = 1 })
