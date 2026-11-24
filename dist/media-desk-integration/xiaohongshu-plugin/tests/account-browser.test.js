import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { installedBrowser, installAccountBrowser } from '../src/account-browser.js'

test('an existing Windows account browser, installed Edge, or explicitly selected browser works offline', async t => {
  const profile = await mkdtemp(path.join(tmpdir(), 'account-browser-'))
  t.after(() => rm(profile, { recursive: true, force: true }))
  async function put(file) {
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, 'fixture', { mode: 0o755 })
    return file
  }
  const options = { platform: 'win32', env: { 'PROGRAMFILES(X86)': profile } }
  const edge = await put(path.join(profile, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
  assert.equal(await installedBrowser(profile, options), edge)
  const cached = await put(path.join(profile, 'xiaohongshu-mcp', 'runtime', 'xiaohongshu-mcp', 'browser', '148.0', 'chrome-win64', 'chrome.exe'))
  assert.equal(await installedBrowser(profile, options), cached)
  options.env.DEEPOPERATION_BROWSER_PATH = edge
  assert.equal(await installedBrowser(profile, options), edge)
  options.env.DEEPOPERATION_BROWSER_PATH = profile
  await assert.rejects(installedBrowser(profile, options), /可执行文件/)
})

test('a failed domestic mirror falls back to the official source and an explicit registry keeps its proxy', async () => {
  const proxy = 'http://127.0.0.1:1234'
  async function hosts(env) {
    const seen = []
    await assert.rejects(installAccountBrowser({ HTTPS_PROXY: proxy, ...env }, async childEnv => {
      assert.equal(childEnv.HTTPS_PROXY, proxy)
      seen.push(childEnv.PLAYWRIGHT_DOWNLOAD_HOST)
      throw new Error('offline fixture')
    }), /浏览器下载失败/)
    return seen
  }
  assert.deepEqual(await hosts({}), ['https://registry.npmmirror.com/-/binary/playwright', undefined])
  assert.deepEqual(await hosts({ PLAYWRIGHT_DOWNLOAD_HOST: 'https://mirror.example.org' }), ['https://mirror.example.org'])
})
