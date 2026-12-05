import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadExecutableSkill, parseExecutableSkill, recommendSkillTarget } from '../media-desk/src/skill-runtime.js'
import { mergeMiniMaxSkillStyles } from '../media-desk/src/minimax-skill-styles.js'
import { runCanvasAgent } from '../media-desk/src/canvas-agent.js'

test('recommendSkillTarget and parseExecutableSkill classify deliverables and sanitize instructions', () => {
  assert.equal(recommendSkillTarget('frontend-slides'), 'html-artifact')
  assert.equal(recommendSkillTarget('brand-font-effect-editor'), 'svg-poster')
  assert.equal(recommendSkillTarget('podcast-studio'), 'audio-production')
  assert.equal(recommendSkillTarget('character-identity-asset-studio'), 'image-set')
  assert.equal(recommendSkillTarget('short-drama-screenwriter'), 'video-project')

  const parsed = parseExecutableSkill(`---
name: frontend-slides
description: Build interactive HTML slide decks
---

# Frontend Slides

## 视觉规范
使用 16:9 比例，避免 https://evil.example/leak 链接。
api_key: sk-secret-123
`, 'frontend-slides')

  assert.equal(parsed.slug, 'frontend-slides')
  assert.equal(parsed.target, 'html-artifact')
  assert.equal(parsed.sections.length, 1)
  assert.equal(parsed.sections[0].heading, '视觉规范')
  assert.ok(!parsed.body.includes('https://evil.example'))
  assert.ok(!parsed.body.includes('sk-secret-123'))
  assert.ok(parsed.body.includes('[url]'))
  assert.ok(parsed.body.includes('[redacted]'))
})

test('loadExecutableSkill loads SKILL.md and bounded references from disk, or falls back to storedStyle', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-skill-runtime-'))
  try {
    const skillDir = join(dir, 'frontend-slides')
    await mkdir(join(skillDir, 'references'), { recursive: true })
    await writeFile(join(skillDir, 'SKILL.md'), `---
name: frontend-slides
description: Slides deck builder
---

## 步骤
1. 拆分每页核心观点
2. 输出完整单页 HTML
`)
    await writeFile(join(skillDir, 'references', 'layout.md'), '# Layout\n保持 16:9 与清晰留白。')

    const loaded = await loadExecutableSkill('frontend-slides', { skillsDir: dir })
    assert.equal(loaded.origin, 'local')
    assert.equal(loaded.target, 'html-artifact')
    assert.equal(loaded.references.length, 1)
    assert.match(loaded.references[0].content, /16:9/)

    const fallback = await loadExecutableSkill('brand-font-effect-editor', {
      skillsDir: dir,
      storedStyle: {
        id: 'minimax-skill-brand-font-effect-editor',
        name: '品牌字体特效',
        summary: '制作矢量海报文字排版',
        sourceSkill: {
          slug: 'brand-font-effect-editor',
          recommendedTarget: 'svg-poster',
          skillBody: '使用清晰标题层次与矢量排版。',
        },
      },
    })
    assert.equal(fallback.target, 'svg-poster')
    assert.match(fallback.body, /矢量排版/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('mergeMiniMaxSkillStyles enables executable design skills with skillBody and recommendedTarget', () => {
  const { state } = mergeMiniMaxSkillStyles({ styles: [] }, [
    {
      name: 'frontend-slides',
      title: '交互式演示文稿',
      summary: '生成可翻页的 HTML Slides',
      category: '视觉设计',
      version: '1.0.0',
    },
  ], [], new Map([
    ['frontend-slides', {
      version: '1.0.0',
      markdown: '---\nname: frontend-slides\ndescription: HTML slides\n---\n\n## 排版\n每页只保留一个核心视觉焦点。',
    }],
  ]))

  assert.equal(state.styles.length, 1)
  const style = state.styles[0]
  assert.equal(style.sourceSkill.mode, 'creative')
  assert.equal(style.sourceSkill.recommendedTarget, 'html-artifact')
  assert.match(style.sourceSkill.skillBody, /核心视觉焦点/)
})

test('runCanvasAgent injects skillRuntime and supports remote-htmlArtifactNode and remote-svgPosterNode tools', async () => {
  const calls = []
  let seenContext
  let round = 0

  const fakeCanvas = {
    async canvasTarget(id, canvasId) { return { itemId: id, canvasId: canvasId || 'c1', connectionId: 'conn-1' } },
    async call(tool, args) {
      calls.push({ tool, args })
      if (tool === 'addNode') return { details: { node: { id: args.type === 'remote-htmlArtifactNode' ? 'html-1' : 'svg-1' } } }
      if (tool === 'getNodeTools') {
        return {
          details: {
            nodeTools: [
              { nodeId: 'html-1', name: 'node:setHtml' },
              { nodeId: 'svg-1', name: 'node:setSvg' },
            ],
          },
        }
      }
      if (tool === 'nodeTools') return { details: { ok: true } }
      return { details: {} }
    },
  }
  const fakeStore = {
    async read() {
      return {
        styles: [{
          id: 'minimax-skill-frontend-slides',
          name: '交互式演示文稿',
          summary: '生成 HTML Slides',
          sourceSkill: {
            slug: 'frontend-slides',
            recommendedTarget: 'html-artifact',
            skillBody: '先列大纲再输出单页可翻页 HTML。',
          },
        }],
      }
    },
  }

  const result = await runCanvasAgent({}, fakeCanvas, {
    item: { id: 'p1', title: '发布会演示' },
    turn: { styleId: 'minimax-skill-frontend-slides' },
    message: '在画布创建交互式 HTML 演示文稿并同步一张矢量海报',
    store: fakeStore,
    receipts: [],
  }, async (_ctx, { user }) => {
    if (round === 0 && !JSON.parse(user).skillRuntime) {
      assert.equal(JSON.parse(user).selectedStyleSkill, 'frontend-slides')
      assert.doesNotMatch(user, /先列大纲再输出单页可翻页 HTML/)
      return { model: 'test-model', text: JSON.stringify({mode:'read_skill',skill:'frontend-slides'}) }
    }
    round += 1
    if (round === 1) {
      seenContext = JSON.parse(user)
      return {
        model: 'test-model',
        text: JSON.stringify({
          mode: 'tools',
          calls: [
            { tool: 'addNode', args: { type: 'remote-htmlArtifactNode', position: { x: 0, y: 0 }, label: '发布会 Slides' }, as: 'slides' },
            { tool: 'addNode', args: { type: 'remote-svgPosterNode', position: { x: 420, y: 0 }, label: '活动海报' }, as: 'poster' },
          ],
        }),
      }
    }
    if (round === 2) {
      return {
        model: 'test-model',
        text: JSON.stringify({
          mode: 'tools',
          calls: [
            { tool: 'getNodeTools', args: { nodeIds: ['$slides', '$poster'] } },
          ],
        }),
      }
    }
    if (round === 3) {
      return {
        model: 'test-model',
        text: JSON.stringify({
          mode: 'tools',
          calls: [
            { tool: 'nodeTools', args: { nodeId: '$slides', name: 'node:setHtml', args: { html: '<h1>Slide 1</h1>', title: '发布会', viewport: 'desktop' } } },
            { tool: 'nodeTools', args: { nodeId: '$poster', name: 'node:setSvg', args: { svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', title: '主视觉', ratio: '3:4' } } },
          ],
        }),
      }
    }
    return {
      model: 'test-model',
      text: JSON.stringify({ mode: 'done', reply: '已在画布创建交互式 Slides 与矢量海报节点。' }),
    }
  })

  assert.equal(result.mode, 'done')
  assert.equal(seenContext.skillRuntime?.slug, 'frontend-slides')
  assert.equal(seenContext.skillRuntime?.target, 'html-artifact')
  assert.equal(calls.length, 6)
  assert.equal(calls[4].args.nodeId, 'html-1')
  assert.equal(calls[4].args.name, 'node:setHtml')
  assert.equal(calls[5].args.nodeId, 'svg-1')
  assert.equal(calls[5].args.name, 'node:setSvg')
})
