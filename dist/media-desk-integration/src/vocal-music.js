import { RELAY_ORIGIN } from './endpoints.js'

export const singingModel = id => /^(?:MiniMaxAI\/)?MiniMax-Music3$/i.test(id || '')
const relayEndpoint = `${RELAY_ORIGIN}/v1/audio/speech`
const limit = 50 * 1024 * 1024
const rejected = message => Object.assign(new Error(message),{definiteRejection:true})

export function vocalMusicRoute(account) {
  if (!account?.id) return
  const id = Object.keys(account.modelDetails || {}).find(model=>singingModel(model) &&
    account.modelDetails[model]?.endpoints?.includes('audio-speech'))
  if (id) return {model:id,accountId:account.id,protocol:'minimax-music3-speech'}
}

export async function openVocalMusic(route,{lyrics,direction,seconds},{activeRoute,key,beforeDispatch,providerError,fetcher = fetch} = {}) {
  if (!route || !singingModel(route.model) || JSON.stringify(route) !== JSON.stringify(activeRoute?.())) {
    throw rejected('中转站账号或演唱模型线路已变化，请同步原账号后再提交。')
  }
  if (typeof lyrics !== 'string' || !lyrics.trim() || [...lyrics].length > 3500) throw rejected('演唱歌词需要 1 至 3500 字。')
  if (!Number.isFinite(seconds) || seconds < 2 || seconds > 180) throw rejected('演唱音轨需要 2 至 180 秒。')
  const token = await key(route.accountId)
  if (!token) throw rejected('当前中转账号的模型令牌不可用。')
  if (JSON.stringify(route) !== JSON.stringify(activeRoute?.())) throw rejected('中转站账户已切换。')
  await beforeDispatch?.()
  if (JSON.stringify(route) !== JSON.stringify(activeRoute?.())) throw rejected('中转站账户已切换。')
  const signal = AbortSignal.timeout(12 * 60 * 1000)
  const response = await fetcher(relayEndpoint,{
    method:'POST',redirect:'error',signal,headers:{'content-type':'application/json',accept:'audio/wav',authorization:'Bearer ' + token},
    body:JSON.stringify({model:route.model,input:lyrics,
      instructions:`创作约 ${seconds} 秒的短歌，开头尽快进入演唱，使用输入的歌词。${direction ? '\n' + direction : ''}`,
      response_format:'wav',max_new_tokens:Math.ceil((seconds + 1) * 25),stream:false}),
  })
  if (!response.ok) {
    const detail = await providerError?.(response,token) || ''
    const message = `演唱模型返回 HTTP ${response.status}。${detail}`
    throw response.status >= 400 && response.status < 500 && ![408,409].includes(response.status) ? rejected(message) : new Error(message)
  }
  if (!response.body || !/^(?:audio\/(?:wav|x-wav|wave)|application\/octet-stream)(?:\s*;|$)/i.test(response.headers.get('content-type') || '')) {
    throw new Error('演唱模型未返回 WAV 音轨。请先核对中转站记录。')
  }
  async function* audio() {
    let size = 0, header = Buffer.alloc(0)
    for await (const chunk of response.body) {
      size += chunk.length
      if (size > limit) throw new Error('演唱音轨超过 50 MB。')
      if (header.length < 12) {
        const combined = Buffer.concat([header,chunk])
        if (combined.length < 12) { header = combined; continue }
        if (combined.toString('ascii',0,4) !== 'RIFF' || combined.toString('ascii',8,12) !== 'WAVE') {
          throw new Error('演唱模型返回的文件不是 WAV。')
        }
        header = combined.subarray(0,12)
        yield combined
      } else yield chunk
    }
    if (size <= 44) throw new Error('演唱模型返回的音轨为空。')
  }
  return {data:audio(),signal}
}
