const readOnlyNodeTools = new Set(['node:getConfig', 'node:getGenerationStatus'])

export function isReadOnlyCanvasTool(name, args = {}) {
  return /^(?:get|find)(?=[A-Z])|Snapshot$/.test(name || '') ||
    ['fitCanvas', 'switchCanvas'].includes(name) ||
    name === 'nodeTools' && readOnlyNodeTools.has(args.name)
}
