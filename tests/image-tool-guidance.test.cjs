const assert = require('node:assert/strict')

;(async () => {
  const { apply } = await import('../src/index.js')
  const registered = new Map()
  let guidance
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
    inject(dependencies, callback) {
      if (dependencies.includes('systemPrompt')) callback({ tools, systemPrompt: { section(value) { guidance = value } } })
    },
  }
  apply(ctx, {})
  assert.ok(registered.get('generate_image'))
  const ref = { attachmentId: 'image-1', mediaType: 'image/png', bytes: 100, width: 10, height: 10 }
  const blocks = registered.get('generate_image').output.render({}, { message: '图片已生成', attachment: ref })
  assert.ok(blocks.some(block => block.type === 'text' && block.text.includes(JSON.stringify(ref))), 'standard conversation tools need a usable image reference')
  assert.equal(blocks.filter(block => block.type === 'image').length, 1)
  assert.ok(guidance)
  const text = guidance.text({ scope: 'native-or-ptc' })
  assert.match(text, /generate_image/)
  assert.match(text, /SVG, vector graphics, diagrams, or code-based drawing/)
  assert.match(text, /PTC mode/)
  assert.match(text, /unavailable or fails/)
  assert.equal(guidance.text({ scope: 'restricted' }), '')
  assert.equal(guidance.text({ scope: 'overridden' }), '')
  console.log('Image tool guidance checks passed: available, restricted, overridden and PTC scopes.')
})().catch(error => { console.error(error); process.exitCode = 1 })
