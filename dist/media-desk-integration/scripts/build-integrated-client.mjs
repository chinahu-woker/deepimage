import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const canvasSource = process.env.DEEP_OPERATION_TOONFLOW_ROOT || fileURLToPath(new URL('../../toonflow-integration', import.meta.url))
const deskBuild = await build({
  entryPoints: [fileURLToPath(new URL('../media-desk/client/index.jsx', import.meta.url))],
  bundle: true, write: false, format: 'cjs', platform: 'browser', target: 'chrome120',
  jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  external: ['react', '@deepseek-ai/dsh-client-ui-primitives'], loader: { '.css': 'text', '.png': 'dataurl' }, minify: true, legalComments: 'none',
  alias: { '@toonflow/node-shared/promptTemplates': resolve(canvasSource, 'packages/nodeShared/src/promptTemplates.ts') },
})
const deskFactory = `function createMediaDeskClient(require) { const module = { exports: {} }; const exports = module.exports;\n${deskBuild.outputFiles[0].text}\nreturn module.exports; }`
const media = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const social = await readFile(new URL('../xiaohongshu-plugin/client.js', import.meta.url), 'utf8')
const start = "window.__ModuleLoader__.load({\n  id: 'dsh-xiaohongshu-workspace',\n  factory(require) {"
const end = '\n  },\n})\n'
if (!social.startsWith(start) || !social.endsWith(end)) throw new Error('创作工作台客户端格式已变化，请更新整合脚本。')
const socialFactory = `function createSocialClient(require, shared = {}) {${social.slice(start.length, -end.length)}\n}`
const marker = '  factory(require) {'
const applyMarker = "      apply(ctx) {\n        const form = ctx.configForms.get('tool-media-generation')"
const sectionMarker = '        }, MediaSettings))'
if (!media.includes(marker) || !media.includes(applyMarker) || !media.includes(sectionMarker)) throw new Error('媒体客户端格式已变化，请更新整合脚本。')
const art = 'media-desk/operation-assets/'
const posters = JSON.stringify({ mobile: art + 'mobile-binding-cover.webp', gateway: art + 'gateway.jpg', workspace: art + 'workspace.jpg' })
const platformImages = JSON.stringify({ xiaohongshu: art + 'platform-xiaohongshu.jpg', douyin: art + 'platform-douyin.jpg' })
const combined = media.replace(marker, () => `${marker}\n    ${socialFactory}\n    ${deskFactory}\n`).replace(applyMarker, `      apply(ctx) {\n        const platformImages = ${platformImages}\n        const socialClient = createSocialClient(require, { embedded: true, platformImages, notifyError: notifyOperationError })\n        const deskClient = createMediaDeskClient(require)\n        videoInputTypes = deskClient.relayVideoInputs\n        deskClient.connectErrorNotices(notifyOperationError)\n        const socialForm = ctx.configForms.get('xiaohongshu-workspace')\n        const IntegratedHome = createIntegratedHome(${posters})\n        const DeskSkillManager = createDeskSkillManager(${posters}, platformImages)\n        const PublishWorkspace = props => h(socialClient.Workspace, { ...props, form: socialForm })\n        const PlatformPost = props => h(socialClient.PlatformWorkspace, { ...props, form: socialForm, initialTab: 'posts', managed: true })\n        const OperationTools = props => h(IntegratedHome, { ...props, form: ctx.configForms.get('tool-media-generation'), modelForm: ctx.configForms.get('llm-pi-ai'), credentials: ctx.remote.credentials })\n        deskClient.apply(ctx, { DefaultModels: DeskModelDefaults, PublishWorkspace, PlatformPost, OperationTools, SkillManager: DeskSkillManager, publishing: { form: socialForm, request: socialClient.request, removePlatformPost: socialClient.removePlatformPost, isRemovablePlatformPost: socialClient.isRemovablePlatformPost } })\n        ctx.inject(['layout'], child => {\n          openPluginGateway = () => { child.layout.selectPanel('deepoperation'); deskClient.openGateway() }\n          return () => { openPluginGateway = undefined }\n        })\n        socialClient.apply(ctx)\n        const form = ctx.configForms.get('tool-media-generation')`).replace(sectionMarker, '        }, IntegratedHome))')
await writeFile(new URL('../client.integrated.js', import.meta.url), combined)
