const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const source = fs.readFileSync(path.join(__dirname, '../client.js'), 'utf8')
const start = source.indexOf('    function help(')
const end = source.indexOf('    function DeskModelDefaults(', start)
assert.ok(start >= 0 && end > start)
const nodes = node => node && typeof node === 'object' ? [node, ...(node.children || []).flatMap(nodes)] : []

function harness(api, existing = true, account, extra = {}) {
  let cursor = 0
  const state = [], calls = []
  const newApiBase = 'https://token.aikna.cn'
  const provider = { displayName: 'Example', baseURL: account ? newApiBase + '/v1' : 'https://example.com/v1', apiKeyEnv: 'EXAMPLE_KEY', models: [{ id: 'example-model' }], ...(api === undefined ? {} : { api }),...extra }
  const providers = existing ? { example: provider } : {}
  const React = { useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value }] } }
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat().filter(Boolean) })
  const scope = { React, h, URL, Set, newApiBase, hostSupportsGoogle: () => false, chatRoutes: ['openai-completions', 'openai-responses', 'anthropic-messages'].map(api => ({ api })), Tooltip: 'tooltip', Menu: 'menu', MenuItemButton: 'menu-item' }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../shared/responses-protocol.js'),'utf8').replace('export function','function'),scope)
  vm.runInNewContext(source.slice(start, end) + '\nglobalThis.TextModelSettings = TextModelSettings', scope)
  const props = { account, modelForm: { async mutate(ops) { calls.push(ops); return true } }, modelSnapshot: { status: 'ready', writable: true, revision: 1, value: { providers } }, credentials: {} }
  const render = () => { cursor = 0; return scope.TextModelSettings(props) }
  return { render, calls }
}

test('editing preserves the configured protocol, including other native protocols', async () => {
  for (const api of ['openai-responses', 'anthropic-messages']) {
    const ui = harness(api)
    nodes(ui.render()).find(node => node.type === 'button' && node.children.includes('编辑')).props.onClick()
    const form = ui.render()
    const select = nodes(form).find(node => node.type === 'select')
    assert.equal(select.props.value, api)
    assert.ok(select.children.some(option => option.props.value === api))
    await form.props.onSubmit({ preventDefault() {} })
    assert.equal(ui.calls[0][0].value.api, api)
  }
})

test('a provider without an override saves an explicit Responses protocol', async () => {
  const ui = harness(undefined)
  nodes(ui.render()).find(node => node.type === 'button' && node.children.includes('编辑')).props.onClick()
  const form = ui.render()
  assert.equal(nodes(form).find(node => node.type === 'select').props.value, 'openai-responses')
  await form.props.onSubmit({ preventDefault() {} })
  assert.equal(ui.calls[0][0].value.api, 'openai-responses')
})

test('editing a relay chat provider rejects specialized models before saving and accepts vision chat', async () => {
  const ui = harness('openai-completions', true, { id: 42, modelDetails: { 'embed-x': { category: 'embedding' }, 'vision-x': { category: 'chat' } } })
  nodes(ui.render()).find(node => node.type === 'button' && node.children.includes('编辑')).props.onClick()
  const changeModels = value => nodes(ui.render()).find(node => node.type === 'textarea').props.onChange({ target: { value } })
  changeModels('vision-x\nembed-x')
  await ui.render().props.onSubmit({ preventDefault() {} })
  assert.equal(ui.calls.length, 0)
  assert.match(nodes(ui.render()).find(node => node.props.role === 'alert').children[0], /embed-x/)
  changeModels('vision-x')
  await ui.render().props.onSubmit({ preventDefault() {} })
  assert.deepEqual(Array.from(ui.calls[0][0].value.models, model => model.id), ['vision-x'])
})

test('new providers default to Responses and cannot fall back to native Chat Completions', async () => {
  const fresh = harness(undefined, false)
  nodes(fresh.render()).find(node => node.type === 'button' && node.children.includes('+ 添加服务商')).props.onClick()
  assert.equal(nodes(fresh.render()).find(node => node.type === 'select').props.value, 'openai-responses')
  const ui = harness('openai-responses')
  nodes(ui.render()).find(node => node.type === 'button' && node.children.includes('编辑')).props.onClick()
  nodes(ui.render()).find(node => node.type === 'select').props.onChange({ target: { value: '' } })
  await ui.render().props.onSubmit({ preventDefault() {} })
  assert.equal(ui.calls[0][0].value.api, 'openai-responses')
})

 test('existing Chat Completions providers are edited and saved as Responses',async()=>{
  const ui=harness('openai-completions')
  nodes(ui.render()).find(node=>node.type==='button' && node.children.includes('编辑')).props.onClick()
  const select=nodes(ui.render()).find(node=>node.type==='select')
  assert.equal(select.props.value,'openai-responses')
  assert.equal(select.children.some(node=>node.props.value==='openai-completions'),false)
  await ui.render().props.onSubmit({preventDefault(){}})
  assert.equal(ui.calls[0][0].value.api,'openai-responses')
 })

test('saving a former Chat provider removes incompatible compat without losing model metadata',async()=>{
  const ui=harness('openai-completions',true,undefined,{compat:{supportsStore:false,supportsStrictMode:false},models:[{id:'example-model',input:['text','image'],maxTokens:8192,compat:{thinkingFormat:'deepseek',supportsDeveloperRole:false}}],modelOverrides:{'example-model':{compat:{requiresToolResultName:true}}}})
  nodes(ui.render()).find(node=>node.type==='button'&&node.children.includes('编辑')).props.onClick()
  await ui.render().props.onSubmit({preventDefault(){}})
  const profile=ui.calls[0][0].value
  assert.equal(profile.api,'openai-responses')
  assert.equal(profile.compat.supportsStore,undefined)
  assert.equal(profile.compat.supportsStrictMode,false)
  assert.equal(profile.models[0].compat.thinkingFormat,undefined)
  assert.equal(profile.models[0].compat.supportsDeveloperRole,false)
  assert.equal(profile.models[0].maxTokens,8192)
  assert.deepEqual(Array.from(profile.models[0].input),['text','image'])
  assert.equal(Object.keys(profile.modelOverrides['example-model'].compat).length,0)
})
