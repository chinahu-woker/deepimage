'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const stages = new Set(['waiting-exit', 'verifying', 'backing-up', 'installing', 'relaunching', 'succeeded', 'failed'])

function stateFile(plan) {
  if (!plan.home || !/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(plan.name)) throw new Error('更新配置名称无效。')
  return path.join(path.resolve(plan.home), 'deepoperation-updates', plan.name, 'state.json')
}
async function readUpdateState(plan) {
  try {
    const state = JSON.parse(await fs.readFile(stateFile(plan), 'utf8'))
    return typeof state.id === 'string' && /^\d+\.\d+\.\d+$/.test(state.version) && stages.has(state.stage) && typeof state.message === 'string' ? state : null
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return null
    throw error
  }
}
async function writeUpdateState(plan, stage, message) {
  const file = stateFile(plan)
  const state = { id: plan.id ||= randomUUID(), version: plan.version, stage, message, updatedAt: Date.now(), helperPid: process.pid, ...(plan.logPath ? { logPath: plan.logPath } : {}) }
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const temporary = file + '.' + randomUUID() + '.tmp'
  try {
    await fs.writeFile(temporary, JSON.stringify(state), { mode: 0o600, flag: 'wx' })
    await fs.rename(temporary, file)
  } finally { await fs.rm(temporary, { force: true }).catch(() => {}) }
  return state
}
module.exports = { readUpdateState, writeUpdateState }
