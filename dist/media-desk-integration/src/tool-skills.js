import { defineTool } from '@deepseek-ai/dsh-tools'

// Keep admission in the host registry so native schemas and the PTC SDK agree.
// A reader only activates this agent's tools until the next user/turn boundary.
export function registerToolSkills(ctx, name, skills) {
  const active = new WeakMap()
  const registrations = new Map()
  function current(agent) {
    const entry = active.get(agent)
    if (!entry) return
    const session = agent.session
    if (entry.cursor !== session.seq) {
      const boundary = session.snapshotEvents(entry.cursor).some(event =>
        event.type === 'turn/start' || event.type === 'turn/end' ||
        (event.type === 'user/message' && event.data.source?.kind === 'user'))
      if (boundary) { active.delete(agent); return }
      entry.cursor = session.seq
    }
    return entry
  }
  ctx.tools.register(defineTool({
    name,
    description: '按需读取 deepOperation 功能用法，下一步可调用该组工具。' +
      Object.entries(skills).map(([key, skill]) => key + '：' + skill.label).join('；'),
    parameters: { skill: { type: 'string', required: true, enum: Object.keys(skills) } },
    output: { schema: { type: 'string' }, render: (_, text) => [{ type: 'text', text }] },
    execute({ skill }, { agent, signal }) {
      signal?.throwIfAborted()
      if (!agent?.session || !Object.hasOwn(skills, skill)) throw new Error('请选择当前会话的功能。')
      const tools = [...registrations.values()].filter(row =>
        row.groups.includes(skill) && ctx.tools.get(row.definition.name, agent) === row.definition)
      if (!tools.length) throw new Error('当前会话没有可用的相关工具。')
      const entry = current(agent) || { cursor: agent.session.seq, groups: new Set() }
      entry.groups.add(skill)
      active.set(agent, entry)
      const names = tools.map(({ definition }) => definition.name)
      const { guide, primary } = skills[skill]
      return [(!primary || names.includes(primary)) && guide, '本轮可调用：' + names.join('、')].filter(Boolean).join('\n')
    },
  }))
  return function register(groups, definition, owner = ctx) {
    groups = Array.isArray(groups) ? groups : [groups]
    if (!groups.length || groups.some(key => !Object.hasOwn(skills, key))) throw new Error('未知工具技能分组：' + groups)
    registrations.set(definition.name, { groups, definition })
    return owner.tools.register(definition, { when: ({ agent }) => {
      const entry = current(agent)
      return !!entry && groups.some(group => entry.groups.has(group))
    } })
  }
}
