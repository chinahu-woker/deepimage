import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { resolvePublicUrl } from './harvest.js'
import { bilibiliVideoUrl, isBilibiliPlaybackUrl, isBilibiliShortLink } from './video-source-url.js'
import { douyinVideoUrl, isDouyinShortLink } from './douyin-video-url.js'

function invalid(message, status = 400) { return Object.assign(new Error(message), { status }) }

function publicRequest(url, records, headers, signal) {
  const request = url.protocol === 'https:' ? httpsRequest : httpRequest
  return new Promise((resolve, reject) => {
    // Connect to the address checked by resolvePublicUrl, including on every redirect.
    const req = request(url, { agent: false, headers, signal, lookup(_host, options, callback) {
      if (options.all) callback(null, records)
      else callback(null, records[0].address, records[0].family)
    } }, resolve).once('error', reject)
    req.setTimeout(15_000, () => req.destroy(invalid('视频服务在 15 秒内没有响应。', 504)))
    req.end()
  })
}

export async function responseFor(input, headers, signal, validate) {
  for (let hop = 0; hop < 5; hop++) {
    signal.throwIfAborted()
    if (validate && !validate(input)) throw invalid('参考视频跳转到了不受支持的播放地址。', 422)
    const { url, records } = await resolvePublicUrl(input)
    if (url.username || url.password || (url.port && !(validate === isBilibiliPlaybackUrl && validate(url)))) throw invalid('请使用不带账号、密码或端口的公开链接。')
    const response = await publicRequest(url, records, headers, signal)
    const next = response.headers.location
    if (response.statusCode >= 300 && response.statusCode < 400 && next) {
      response.destroy()
      input = new URL(next, url).href
    } else if (response.statusCode === 200) return { url, response }
    else {
      response.destroy()
      throw Object.assign(invalid('视频服务返回 HTTP ' + response.statusCode + '。', 422), { upstreamStatus: response.statusCode })
    }
  }
  throw invalid('链接跳转次数过多，请上传本地视频。', 422)
}

async function redirectLocation(raw, signal) {
  const { url, records } = await resolvePublicUrl(raw)
  const response = await publicRequest(url, records, { 'user-agent': 'Mozilla/5.0' }, signal)
  response.destroy()
  if (response.statusCode >= 300 && response.statusCode < 400) return response.headers.location
}

export async function resolveVideoShare(raw, parentSignal, location = redirectLocation) {
  const bili = isBilibiliShortLink(raw)
  if (!bili && !isDouyinShortLink(raw)) return raw
  const signal = AbortSignal.any([parentSignal, AbortSignal.timeout(12_000)].filter(Boolean))
  let current = raw
  for (let i = 0; i < 4; i++) {
    signal.throwIfAborted()
    const next = await location(current, signal)
    if (!next) break
    current = new URL(next, current).href
    if (bili ? isBilibiliShortLink(current) : isDouyinShortLink(current)) continue
    if (bili) return bilibiliVideoUrl(current).url
    const video = douyinVideoUrl(current)
    if (video) return video.url
    break
  }
  throw invalid('短链接没有指向该平台的公开单条视频，请提供完整作品地址。', 422)
}
