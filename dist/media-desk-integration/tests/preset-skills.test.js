import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { Context } from '@deepseek-ai/cordis'
import { studioSkillRegistrations } from '../media-desk/src/studio/skills.js'
import { listAutomaticProjectSkills } from '../media-desk/src/creative-skills.js'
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
  assert.deepEqual(creative.map(row => row.name).sort(), [...studioNames, 'deepoperation-visual'].sort())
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
