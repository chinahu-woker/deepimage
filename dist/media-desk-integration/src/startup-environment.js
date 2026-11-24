import desktopRuntime from './desktop-runtime.cjs'
import accountBrowser from './cache-account-browser.cjs'

export function startEnvironmentCheck(profile, logger, {
  checkRuntime = desktopRuntime.prepare,
  checkBrowser = accountBrowser.prepare,
  schedule = setTimeout,
  cancel = clearTimeout,
} = {}) {
  let stopped = false
  let timer
  let delay = 60_000
  const reportRepair = name => { if (!stopped) logger.info('正在自动修复运行环境：' + name) }
  const components = [
    ['画布与媒体工具', () => checkRuntime(undefined, true, reportRepair)],
    ['内置浏览器', () => checkBrowser(profile, undefined, reportRepair)],
  ]
  async function check(pending) {
    const results = await Promise.allSettled(pending.map(([, prepare]) => Promise.resolve().then(prepare)))
    if (stopped) return
    const failed = pending.filter((component, i) => {
      if (results[i].status === 'fulfilled') return false
      const error = results[i].reason
      logger.warn(component[0] + '环境自检失败，将在 ' + delay / 1000 + ' 秒后重试：' + (error?.message || error))
      return true
    })
    if (!failed.length) return logger.info('桌面运行环境自检通过。')
    timer = schedule(() => { void check(failed) }, delay)
    timer?.unref?.()
    delay = Math.min(delay * 2, 15 * 60_000)
  }
  logger.info('正在检查桌面运行环境。')
  void check(components)
  return () => { stopped = true; cancel(timer) }
}
