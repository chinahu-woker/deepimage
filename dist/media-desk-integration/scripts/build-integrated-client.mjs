import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createDoHandwriting } from '../shared/do-handwriting.js'
import { chatCompactionPolicy } from '../shared/chat-compaction-policy.js'
import { responsesProfile } from '../shared/responses-protocol.js'

const canvasSource = process.env.DEEP_OPERATION_TOONFLOW_ROOT || fileURLToPath(new URL('../../toonflow-integration', import.meta.url))
const deskBuild = await build({
  entryPoints: [fileURLToPath(new URL('../media-desk/client/index.jsx', import.meta.url))],
  bundle: true, write: false, format: 'cjs', platform: 'browser', target: 'chrome120',
  jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  external: ['react', '@deepseek-ai/dsh-client-ui-primitives'], loader: { '.css': 'text', '.png': 'dataurl', '.svg': 'dataurl' }, minify: true, legalComments: 'none',
  alias: { '@toonflow/node-shared/promptTemplates': resolve(canvasSource, 'packages/nodeShared/src/promptTemplates.ts') },
})
const deskFactory = `function createMediaDeskClient(require) { const module = { exports: {} }; const exports = module.exports;\n${deskBuild.outputFiles[0].text}\nreturn module.exports; }`
const media = (await readFile(new URL('../client.js', import.meta.url), 'utf8'))
  .replace('/* @do-handwriting-factory */', createDoHandwriting.toString())
  .replace('/* @chat-compaction-policy */', chatCompactionPolicy.toString())
  .replace('/* @responses-protocol */',responsesProfile.toString())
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
const posters = JSON.stringify({ mobile: art + 'mobile-binding-cover.webp', gateway: art + 'gateway.jpg', workspace: art + 'workspace.jpg', toolGateway: art + 'tool-model-engine.jpg', toolMobile: art + 'tool-mobile-sync.jpg' })
const platformImages = JSON.stringify({ xiaohongshu: art + 'platform-xiaohongshu.jpg', douyin: art + 'platform-douyin.jpg' })
const combined = media.replace(marker, () => `${marker}\n    ${socialFactory}\n    ${deskFactory}\n`).replace(applyMarker, `      apply(ctx) {\n        const platformImages = ${platformImages}\n        const socialClient = createSocialClient(require, { embedded: true, platformImages, notifyError: notifyOperationError, DoHandwriting })\n        const deskClient = createMediaDeskClient(require)\n        videoInputTypes = deskClient.relayVideoInputs\n        videoReferencePolicy = deskClient.syncedVideoReferenceLimits\n        deskClient.connectErrorNotices(notifyOperationError)\n        deskClient.connectTaskNotices(notice => setOperationNotice('tasks', notice && { ...notice, action: notice.action && { ...notice.action, run: () => { openTaskWorkspace?.(); notice.action.run() } } }))\n        const socialForm = ctx.configForms.get('xiaohongshu-workspace')\n        const IntegratedHome = createIntegratedHome(${posters})\n        const DeskSkillManager = createDeskSkillManager(${posters}, platformImages)\n        const PublishWorkspace = props => h(socialClient.Workspace, { ...props, form: socialForm })\n        const PlatformPost = props => h(socialClient.PlatformWorkspace, { ...props, form: socialForm, initialTab: 'posts', managed: true })\n        const modelProps = () => ({ form: ctx.configForms.get('tool-media-generation'), modelForm: ctx.configForms.get('llm-pi-ai'), credentials: ctx.remote.credentials })\n        const OperationTools = props => h(IntegratedHome, { ...props, ...modelProps() })\n        const OperationLogin = props => h(MediaSettings, { ...modelProps(), ...props, loginOnly: true, showManagement: false })\n        deskClient.apply(ctx, { DefaultModels: DeskModelDefaults, PublishWorkspace, PlatformPost, OperationTools, OperationLogin, SkillManager: DeskSkillManager, mediaForm: ctx.configForms.get('tool-media-generation'), publishing: { form: socialForm, request: socialClient.request, removePlatformPost: socialClient.removePlatformPost, isRemovablePlatformPost: socialClient.isRemovablePlatformPost } })\n        ctx.inject(['layout'], child => {\n          openTaskWorkspace = () => child.layout.selectPanel('deepoperation')\n          openPluginGateway = options => { dismissLoginNotice(); child.layout.selectPanel('deepoperation'); deskClient.openGateway(options) }\n          openPluginUpdates = () => { child.layout.selectPanel('deepoperation'); deskClient.openPluginUpdates() }\n          return () => { openPluginGateway = undefined; openPluginUpdates = undefined; openTaskWorkspace = undefined }\n        })\n        socialClient.apply(ctx)\n        const form = ctx.configForms.get('tool-media-generation')`).replace(sectionMarker, '        }, IntegratedHome))')
await writeFile(new URL('../client.integrated.js', import.meta.url), combined)

// Pre-render the same component for the host boot screen, before React/plugins load.
const element = (tag, props, ...children) => ({ tag, props: props || {}, children: children.flat().filter(child => child != null && child !== false) })
const tree = createDoHandwriting({ createElement: element, useId: () => 'boot' })({})
const svg = tree.children.find(child => child.tag === 'svg')
svg.props.xmlns = 'http://www.w3.org/2000/svg'
svg.children.unshift(tree.children.find(child => child.tag === 'style'))
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const attributes = { className: 'class', clipRule: 'clip-rule', clipPath: 'clip-path', strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin' }
const render = node => typeof node !== 'object' ? escape(node) : `<${node.tag}${Object.entries(node.props).map(([key, value]) => ` ${attributes[key] || key}="${escape(value)}"`).join('')}>${node.children.map(render).join('')}</${node.tag}>`
await writeFile(new URL('../assets/operation/do-loading.svg', import.meta.url), render(svg))
