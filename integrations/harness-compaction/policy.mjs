import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chatCompactionPolicy } from '../../dist/media-desk-integration/shared/chat-compaction-policy.js'

// This produces compaction settings only. It does not edit a running profile,
// change a model's real contextWindow, or send a request to a provider.
export function compactionConfig({ provider, model = 'qwen3.8-max', contextWindow = 1_000_000, config = {} }) {
  if (typeof provider !== 'string' || !provider.trim() || /[\x00-\x1f]/.test(provider)) throw new Error('请填写客户端的服务商 ID。它不是中转渠道编号或账号编号。')
  if (typeof model !== 'string' || !model.trim()) throw new Error('模型 ID 不能为空。')
  provider = provider.trim()
  model = model.trim()
  if (!Number.isSafeInteger(contextWindow) || contextWindow < 8192) throw new Error('请填写模型真实的上下文窗口，至少为 8192 token。')
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('现有压缩配置必须是 JSON 对象。')
  const result = structuredClone(config)
  const policies = result.modelPolicies ?? []
  if (!Array.isArray(policies)) throw new Error('modelPolicies 必须是数组。')
  const matches = policies.filter(row => row.provider === provider && row.model === model)
  if (matches.length > 1) throw new Error('现有配置含重复的服务商和模型策略，请先合并。')
  const policy = {
    ...matches[0], provider, model,
    ...chatCompactionPolicy(contextWindow),
  }
  // Harness rejects simultaneous ratio and fixed-token retention.
  delete policy.retainRatio
  result.auto = true
  result.modelPolicies = [...policies.filter(row => row.provider !== provider || row.model !== model), policy]
  return result
}

async function main(args) {
  const options = {}
  for (let i = 0; i < args.length; i += 2) {
    if (!['--provider','--model','--context-window','--config','--out'].includes(args[i]) || !args[i + 1] || args[i + 1].startsWith('--')) {
      throw new Error('用法：node policy.mjs --provider 服务商ID [--model qwen3.8-max] [--context-window 1000000] [--config 现有压缩配置.json] [--out 新配置.json]')
    }
    if (options[args[i]] !== undefined) throw new Error('参数重复：' + args[i])
    options[args[i]] = args[i + 1]
  }
  const result = compactionConfig({ provider: options['--provider'], model: options['--model'],
    contextWindow: options['--context-window'] === undefined ? undefined : Number(options['--context-window']),
    config: options['--config'] ? JSON.parse(await readFile(options['--config'], 'utf8')) : {},
  })
  const text = JSON.stringify(result, null, 2) + '\n'
  if (options['--out']) await writeFile(options['--out'], text, { flag: 'wx', mode: 0o600 })
  else process.stdout.write(text)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { process.stderr.write(error.message + '\n'); process.exitCode = 1 })
}
