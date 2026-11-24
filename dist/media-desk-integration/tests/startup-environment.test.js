import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setImmediate as turn } from 'node:timers/promises'
import { startEnvironmentCheck } from '../src/startup-environment.js'

const logger = { info() {}, warn() {} }

test('startup immediately checks both components and retries only the failed one', async () => {
  const calls = []
  let attempts = 0
  let retry
  const stop = startEnvironmentCheck('/profile', logger, {
    checkRuntime: async (archive, verify) => { calls.push('runtime'); assert.equal(archive, undefined); assert.equal(verify, true) },
    checkBrowser: async profile => { calls.push(profile); if (++attempts === 1) throw new Error('offline') },
    schedule: (callback, ms) => { assert.equal(ms, 60000); retry = callback },
  })
  await turn()
  assert.deepEqual(calls, ['runtime', '/profile'])
  retry()
  await turn()
  assert.deepEqual(calls, ['runtime', '/profile', '/profile'])
  stop()
})

test('disposing a profile during a check does not schedule another background download', async () => {
  let rejectCheck
  let retries = 0
  const stop = startEnvironmentCheck('/profile', logger, {
    checkRuntime: () => new Promise((_, reject) => { rejectCheck = reject }),
    checkBrowser: async () => {},
    schedule: () => { retries++ },
  })
  await turn()
  stop()
  rejectCheck(new Error('offline'))
  await turn()
  assert.equal(retries, 0)
})
