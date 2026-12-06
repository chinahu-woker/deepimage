const test = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const { requestQuit, relaunch, validateRestart } = require('../src/update-restart.cjs')

const plan = { home: '/profile', pids: [24001, 24002], restart: {
  platform: 'darwin', desktopPid: 24001, executable: '/Applications/Test Harness.app/Contents/MacOS/Harness', args: [],
} }

test('macOS quit targets only the expected running application and never forces termination', async () => {
  await requestQuit(plan, { run: async (command, args) => {
    assert.equal(command, '/usr/bin/osascript')
    assert.deepEqual(args.slice(-2), ['24001', plan.restart.executable])
    assert.match(args[3], /executableURL\.path/)
    assert.match(args[3], /target\.terminate/)
    assert.doesNotMatch(args[3], /forceTerminate/)
  } })
})

test('Windows registers exact process identities and requests a non-forced application shutdown', async () => {
  const windows = { ...plan, restart: { ...plan.restart, platform: 'win32', executable: 'C:\\Apps\\Harness.exe' } }
  await requestQuit(windows, { run: async (_command, args) => {
    const script = Buffer.from(args.at(-1), 'base64').toString('utf16le')
    const encodedInput = script.match(/FromBase64String\('([^']+)'\)/)[1]
    const input = JSON.parse(Buffer.from(encodedInput, 'base64').toString('utf8'))
    assert.deepEqual(input.targets, [windows.restart.desktopPid], 'the desktop must own graceful Host shutdown')
    assert.match(script, /ProcessStartTime/)
    assert.match(script, /process\.MainModule\.FileName/)
    assert.match(script, /RmShutdown\(session, 0, IntPtr.Zero\)/)
    assert.doesNotMatch(script, /TerminateProcess|Stop-Process|taskkill|shutdown\.exe/i)
  } })
})

test('relaunch uses the same desktop executable without inheriting Node-only execution mode', async () => {
  await relaunch(plan, { spawn: (file, args, options) => {
    assert.equal(file, plan.restart.executable)
    assert.deepEqual(args, [])
    assert.equal(options.env.DSH_HOME, plan.home)
    assert.equal(options.env.ELECTRON_RUN_AS_NODE, undefined)
    assert.equal(options.env.NODE_OPTIONS, undefined)
    const child = new EventEmitter()
    child.unref = () => {}
    queueMicrotask(() => child.emit('spawn'))
    return child
  } })
  assert.throws(() => validateRestart({ ...plan, restart: { ...plan.restart, desktopPid: 999 } }), /进程信息无效/)
})
