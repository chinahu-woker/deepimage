import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { Context } from '@deepseek-ai/cordis'
import { studioSkillRegistrations } from '../media-desk/src/studio/skills.js'
import { listAutomaticProjectSkills, loadProjectCreativeSkill, resolveProjectSkillChoice } from '../media-desk/src/creative-skills.js'
import { listUserInvocableSkills } from '../src/skill-manager.js'
import { buildSeed } from '../media-desk/src/seed.js'
import { migratePresets, seedPresets } from '../media-desk/src/style-presets.js'
import { isRetiredCreativeStyle } from '../media-desk/src/studio/skill-labels.js'
import { presetSkills, registerPresetSkills } from '../src/preset-skills.js'

// Exercise the registry shipped with the same Harness version used for development.
const requireFromHarness = createRequire(realpathSync(new URL('../node_modules/@deepseek-ai/dsh/package.json', import.meta.url)))
const { SkillRegistry } = await import(requireFromHarness.resolve('@deepseek-ai/dsh-skill'))

test('预设技能可由模型和用户发现、加载，并在插件卸载时移除', async () => {
  const ctx = new Context()
  ctx.plugin(SkillRegistry)
  const plugin = ctx.plugin(child => { child.inject(['skills'], scope => registerPresetSkills(scope.skills)) })
  for (let i = 0; i < 20 && (!ctx.skills || !(await ctx.skills.list()).length); i++) await new Promise(resolve => setImmediate(resolve))
  const entries = await ctx.skills.list()
  const studioNames = studioSkillRegistrations.map(row => row.name)
  assert.deepEqual(entries.map(item => item.name).sort(), [...studioNames, ...presetSkills.map(row => row.name)].sort())
  const creative = await listAutomaticProjectSkills(ctx.skills)
  assert.deepEqual(creative.map(row => row.name).sort(), studioNames.sort())
  const varg = (await listUserInvocableSkills(ctx.skills)).filter(item => item.name.startsWith('deepoperation-director-varg-'))
  assert.ok(varg.some(item => item.label === 'Varg 电影短片导演'))
  for (const item of varg) assert.match((await loadProjectCreativeSkill(ctx.skills, item.name)).body, /(?:改编自|来自) \[Varg AI\]/)
  const product = await loadProjectCreativeSkill(ctx.skills, 'deepoperation-director-product-packaging-gift')
  assert.match(product.body,/独立工艺层/)
  assert.equal((await loadProjectCreativeSkill(ctx.skills, 'deepoperation-create-drama')).name, 'deepoperation-director-varg-cinematic')
  assert.equal(await loadProjectCreativeSkill(ctx.skills, 'deepoperation-create-poster'), undefined)
  assert.deepEqual(await resolveProjectSkillChoice({kind:'skill',id:'deepoperation-create-poster'}, null,
    item => loadProjectCreativeSkill(ctx.skills,item.creativeSkillName)), {})
  for (const item of entries) {
    assert.deepEqual(item.invocation, { modelInvocable: true, userInvocable: true })
    assert.ok((await ctx.skills.get(item.name)).content.length > 100)
  }
  await plugin.dispose()
  assert.deepEqual(await ctx.skills.list(), [])
})

test('创作技能使用真实工具并对发布和不确定结果设置边界', () => {
  const skill = name => presetSkills.find(item => item.name === name).content
  assert.match(skill('deepoperation-xiaohongshu'), /save_xiaohongshu_draft/)
  assert.match(skill('deepoperation-douyin'), /save_douyin_draft/)
  assert.match(skill('deepoperation-visual'), /check_video_task/)
  for (const name of ['deepoperation-xiaohongshu', 'deepoperation-douyin', 'deepoperation-content-plan']) {
    assert.match(skill(name), /明确要求发布/)
    assert.match(skill(name), /不要自动重试/)
  }
})

test('retiring defaults clears the old global style without breaking historical project bindings', () => {
  const state = buildSeed(new Date('2026-01-01T12:00:00Z'), 'zh')
  assert.equal(state.styles.length, 0)
  const historical = {id:'minimax-skill-product-dynamic-poster-video',source:'MiniMax Design',sourceSkill:{mode:'creative'}}
  const custom = {id:'custom-writing-style',name:'我的写作风格'}
  state.presetVersion = 2
  state.styles = [historical, custom]
  state.activeStyleId = historical.id
  state.items[0].styleId = historical.id
  const updated = migratePresets(state)
  assert.equal(updated.activeStyleId, null)
  assert.deepEqual(updated.styles, [historical, custom])
  assert.equal(updated.items[0].styleId, historical.id)
  const untouched = seedPresets()[0]
  const edited = {...seedPresets()[1],name:'用户修改过的镜头风格'}
  const editedStore = migratePresets({presetVersion:2,styles:[untouched, edited],activeStyleId:edited.id})
  assert.equal(editedStore.activeStyleId,edited.id)
  assert.equal(isRetiredCreativeStyle(untouched),true)
  assert.equal(isRetiredCreativeStyle(edited),false)
})
