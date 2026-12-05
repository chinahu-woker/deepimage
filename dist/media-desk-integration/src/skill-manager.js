import { STUDIO_SKILL_LABELS } from '../media-desk/src/studio/skill-labels.js'
import { Service } from '@deepseek-ai/cordis'
import { creativeSkillMetadata, installedSkills } from './skill-download.js'

export function isSkillName(name) {
  return typeof name === 'string' && name.length <= 128 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)
}

export const skillCodec = { mode: 'strict', typeSymbol: 'deepoperation#skill-request', create: () => ({ parse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['action', 'name'].includes(key)) || !['list', 'get'].includes(value.action)) throw new Error('无效的技能请求。')
  if (value.action === 'get' ? !isSkillName(value.name) : value.name !== undefined) throw new Error('无效的技能名称。')
  return value
} }) }
export const skillDescriptor = { id: 'deepoperation/skill-request', service: 'deepOperationSkills', namespace: 'deepOperationSkills', method: 'request', invocation: { kind: 'direct' }, parameters: [{ name: 'request', wire: 'request', source: 'json', codec: skillCodec }], result: { mode: 'strict', typeSymbol: 'deepoperation#skill-response', create: () => ({ parse: value => value }) } }

export async function listUserInvocableSkills(registry) {
  const [entries, local] = await Promise.all([registry?.list() ?? [], installedSkills()])
  const registered = new Set(entries.map(item => item.name))
  const installed = new Map(local.map(item => [item.name, item]))
  const result = entries.filter(item => item.invocation.userInvocable).map(({ name, description, source }) => {
    const match = source === 'user-dsh' ? installed.get(name) : undefined
    return { name, description, source: match?.source || source, ...(match?.preview && {preview:match.preview}), ...(match?.coverUrl ? { coverUrl: match.coverUrl } : {}), ...(STUDIO_SKILL_LABELS[name] ? {label:STUDIO_SKILL_LABELS[name]} : match?.label ? {label:match.label} : {}) }
  })
  for (const { name, description, source, coverUrl, preview, label } of local) {
    if (registered.has(name)) continue
    registered.add(name)
    result.push({ name, description, source, ...(preview && {preview}), ...(coverUrl ? { coverUrl } : {}), ...(label && {label}) })
  }
  return result
}

export async function getUserInvocableSkill(registry, name, maxContentLength = Infinity) {
  if (!isSkillName(name)) return null
  const skill = await registry?.get(name)
  if (!skill) return (await installedSkills()).find(item => item.name === name) ?? null
  if (!skill.invocation.userInvocable) return null
  if (skill.content.length > maxContentLength) throw new Error('技能内容过长，无法预览。')
  const metadata = /^creative-[a-f\d]{32}$/.test(name) && creativeSkillMetadata(skill.content)
  return { name: skill.name, description: skill.description, content: skill.content, source: skill.source, ...(STUDIO_SKILL_LABELS[name] ? {label:STUDIO_SKILL_LABELS[name]} : metadata?.label ? {label:metadata.label} : {}) }
}

export class DeepOperationSkills extends Service {
  constructor(ctx) {
    super(ctx, 'deepOperationSkills')
    this.typertRemote = Object.freeze({ service: this, serviceKey: this.name, namespace: this.name })
  }
  async request(input) {
    if (this.ctx.invocation?.peer?.principal?.kind !== 'owner') throw new Error('技能管理仅对本机所有者开放。')
    skillCodec.create().parse(input)
    if (input.action === 'list') return listUserInvocableSkills(this.ctx.skills)
    const skill = await getUserInvocableSkill(this.ctx.skills, input.name, 256 * 1024)
    if (!skill) throw new Error('该技能不存在或不可查看。')
    return skill
  }
}
