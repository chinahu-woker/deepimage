import { lookup } from 'node:dns/promises'
import { get } from 'node:https'
import { BlockList, isIP } from 'node:net'
import { checkServerIdentity } from 'node:tls'
import { SaxesParser } from 'saxes'
import { z } from 'zod'
import type { RelayAdminConfig } from './admin-repository.js'

export const MAX_TREND_SOURCES = 12
const COLLECTOR_TIMEOUT_MS = 6000
export const BUILTIN_TREND_SOURCES = {
  toutiao: { label: '今日头条热榜', url: 'https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc' },
  bilibili: { label: 'B站热门排行榜', url: 'https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all' },
  zhihu: { label: '知乎热榜', url: 'https://api.zhihu.com/topstory/hot-list?limit=12' },
  weibo: { label: '微博热搜', url: 'https://60s.viki.moe/v2/weibo' },
  douyin: { label: '抖音热点', url: 'https://60s.viki.moe/v2/douyin' },
  rednote: { label: '小红书热门话题', url: 'https://60s.viki.moe/v2/rednote' },
  'hacker-news': { label: 'Hacker News 热榜', url: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=12' },
  'google-trends-tw': { label: 'Google 搜索热榜 · 台湾', url: 'https://trends.google.com/trending/rss?geo=TW' },
  'apple-music-cn': { label: 'Apple Music 热歌榜 · 中国区', url: 'https://rss.marketingtools.apple.com/api/v2/cn/music/most-played/25/songs.json' },
  'app-store-games-cn': { label: 'App Store 免费游戏榜 · 中国区', url: 'https://itunes.apple.com/cn/rss/topfreeapplications/limit=25/genre=6014/json' },
  'apple-podcasts-us': { label: 'Apple Podcasts 热门节目榜 · 美国区', url: 'https://rss.marketingtools.apple.com/api/v2/us/podcasts/top/25/podcasts.json' },
} as const
type BuiltInFormat = keyof typeof BUILTIN_TREND_SOURCES
const builtInFormats = Object.keys(BUILTIN_TREND_SOURCES) as BuiltInFormat[]
const LEGACY_HACKER_NEWS_URL = 'https://hacker-news.firebaseio.com/v0/topstories.json'

function collectorUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.port && !url.username && !url.password && !url.hash &&
      !isIP(url.hostname.replace(/^\[|\]$/g, '')) && url.hostname.includes('.') && !/\.(?:localhost|local|internal)\.?$/.test(url.hostname)
  } catch { return false }
}

export const trendSourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().max(2048).refine(collectorUrl),
  enabled: z.boolean(),
  format: z.enum(['easel-v1', ...builtInFormats]).optional(),
  token: z.string().trim().max(1024).regex(/^[\x21-\x7e]*$/).nullable().optional(),
}).strict().refine(source => {
  if (!source.format || source.format === 'easel-v1') return true
  return !source.token && (source.url === BUILTIN_TREND_SOURCES[source.format].url ||
    (source.format === 'hacker-news' && source.url === LEGACY_HACKER_NEWS_URL))
})
export const trendSourcesSchema = z.array(trendSourceSchema).max(MAX_TREND_SOURCES)
  .refine(rows => new Set(rows.map(row => row.id)).size === rows.length)
export type TrendSource = z.infer<typeof trendSourceSchema>

const publicLink = z.string().max(2048).refine(value => {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password }
  catch { return false }
})
const collectorResponse = z.object({
  version: z.literal(1),
  fetched_at: z.iso.datetime({ offset: true }),
  items: z.array(z.object({
    id: z.string().trim().min(1).max(180).optional(),
    title: z.string().trim().min(1).max(1000),
    url: z.union([publicLink, z.literal(''), z.null()]).optional(),
    published_at: z.iso.datetime({ offset: true }).nullish(),
    heat: z.object({ value: z.number().nullish(), text: z.string().max(120).optional(), unit: z.string().max(40).optional() }).nullish(),
  })).max(500),
})
const hnStory = z.object({
  objectID: z.string().regex(/^[1-9]\d{0,15}$/), title: z.string().trim().min(1).max(1000),
  points: z.number().int().nonnegative().nullish(), created_at_i: z.number().int().min(0).max(4_102_444_800).nullish(),
})
const appleMediaRow = z.object({
  id: z.string().regex(/^\d{1,20}$/), name: z.string().trim().min(1).max(450),
  artistName: z.string().max(160).optional(), url: publicLink,
})
const appleGameRow = z.object({
  'im:name': z.object({ label: z.string().trim().min(1).max(450) }),
  id: z.object({ attributes: z.object({ 'im:id': z.string().regex(/^\d{1,20}$/) }) }),
})
const trendTitle = z.string().trim().min(1).max(1000)
const toutiaoRow = z.object({
  ClusterIdStr: z.string().regex(/^[1-9]\d{0,24}$/),
  Title: trendTitle,
  HotValue: z.string().regex(/^\d{1,18}$/).optional(),
})
const bilibiliRow = z.object({
  bvid: z.string().regex(/^BV[A-Za-z0-9]{10}$/),
  title: trendTitle,
  pubdate: z.number().int().min(0).max(4_102_444_800).optional(),
  stat: z.object({ view: z.number().int().nonnegative().optional() }).optional(),
})
const zhihuRow = z.object({
  target: z.object({ title: trendTitle, url: z.string().regex(/^https:\/\/api\.zhihu\.com\/questions\/[1-9]\d{0,24}\/?$/) }),
  detail_text: z.string().trim().max(120).optional(),
})
type ChineseTrendFormat = 'toutiao' | 'bilibili' | 'zhihu'
type SocialTrendFormat = 'weibo' | 'douyin' | 'rednote'
const socialTrendResponse = z.object({ code: z.literal(200), data: z.array(z.unknown()).max(200) })
const socialTrendRow = z.object({ title: trendTitle.max(180), hot_value: z.unknown().optional(), score: z.unknown().optional() })
const socialHotValue = z.number().int().nonnegative()
const rednoteScore = z.union([socialHotValue, z.string().trim().regex(/^\d{1,12}(?:\.\d{1,4})?[wW万]?$/)])

const blocked = new BlockList()
for (const [address, bits] of [
  ['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],
  ['192.0.0.0',24],['192.0.2.0',24],['192.88.99.0',24],['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],['203.0.113.0',24],['224.0.0.0',3],
] as const) blocked.addSubnet(address,bits,'ipv4')

async function readCollector(source: TrendSource): Promise<unknown> {
  if (source.format && source.format !== 'easel-v1') {
    const format = source.format
    const rss = format === 'google-trends-tw'
    const response = await fetch(BUILTIN_TREND_SOURCES[format].url, {
      redirect: 'error', signal: AbortSignal.timeout(COLLECTOR_TIMEOUT_MS),
      headers: { Accept: rss ? 'application/rss+xml, application/xml, text/xml' : 'application/json' },
    })
    if (!response.ok || !response.body) {
      await response.body?.cancel()
      throw new Error('Built-in source returned no data')
    }
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let bytes = 0
    try {
      while (true) {
        const {value,done} = await reader.read()
        if (done) break
        bytes += value.length
        if (bytes > 1024 * 1024) throw new Error('Built-in source response too large')
        chunks.push(value)
      }
      const body = Buffer.concat(chunks).toString('utf8')
      if (rss) return readGoogleTrends(body)
      const result: unknown = JSON.parse(body)
      switch (format) {
        case 'toutiao':
        case 'bilibili':
        case 'zhihu':
          return readChineseTrend(format, result)
        case 'weibo':
        case 'douyin':
        case 'rednote':
          return readSocialTrend(format, result)
        case 'hacker-news':
          return readHackerNews(result)
        default:
          return readAppleChart(format, result)
      }
    } finally { await reader.cancel().catch(() => {}); reader.releaseLock() }
  }
  const url = new URL(source.url)
  const host = url.hostname
  const signal = AbortSignal.timeout(COLLECTOR_TIMEOUT_MS)
  // Resolve and connect to the same address, while validating TLS against the configured hostname.
  // An IPv4 collector with a private or mixed DNS answer is never contacted.
  const addresses = await new Promise<Awaited<ReturnType<typeof resolveV4>>>((resolve, reject) => {
    const abort = () => reject(signal.reason)
    signal.addEventListener('abort', abort, {once:true})
    void resolveV4(host).then(resolve, reject).finally(() => signal.removeEventListener('abort', abort))
  })
  signal.throwIfAborted()
  if (!addresses.length || addresses.some(({address}) => blocked.check(address,'ipv4'))) throw new Error('Non-public collector')
  const readJson = (path: string): Promise<unknown> => new Promise((resolve, reject) => {
    const request = get({ hostname: addresses[0].address, family: 4, servername: host,
      path, signal, agent: false,
      checkServerIdentity: (_name, cert) => checkServerIdentity(host,cert),
      headers: { Host: host, Accept: 'application/json',
        ...(source.token ? { Authorization: `Bearer ${source.token}` } : {}),
      },
    }, response => {
      response.on('error',reject)
      if (response.statusCode !== 200) { response.destroy(); reject(new Error('Collector rejected the request')); return }
      const chunks: Buffer[] = []
      let length = 0
      response.on('data', (chunk: Buffer) => {
        length += chunk.length
        if (length > 1024 * 1024) { response.destroy(new Error('Collector response too large')); return }
        chunks.push(chunk)
      })
      response.on('end', () => {
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch (error) { reject(error) }
      })
    })
    request.on('error',reject)
  })
  return readJson(url.pathname + url.search)
}

export function readChineseTrend(format: ChineseTrendFormat, result: unknown) {
  const list = z.array(z.unknown()).max(200)
  const rows = format === 'bilibili'
    ? z.object({ code: z.literal(0), data: z.object({ list }) }).parse(result).data.list
    : format === 'toutiao'
      ? z.object({ status: z.literal('success'), data: list }).parse(result).data
      : z.object({ data: list }).parse(result).data
  const items = rows.flatMap((raw): z.infer<typeof collectorResponse>['items'] => {
    // Generate canonical platform links from the string IDs rather than
    // forwarding redirect URLs or advertising parameters from a feed.
    if (format === 'toutiao') {
      const row = toutiaoRow.safeParse(raw)
      if (!row.success) return []
      const { ClusterIdStr: id, Title: title, HotValue: heat } = row.data
      return [{ id, title, url: `https://www.toutiao.com/trending/${id}/`, heat: heat ? { text: `${heat} 热度` } : null }]
    }
    if (format === 'bilibili') {
      const row = bilibiliRow.safeParse(raw)
      if (!row.success) return []
      const { bvid: id, title, pubdate, stat } = row.data
      return [{ id, title, url: `https://www.bilibili.com/video/${id}/`,
        published_at: pubdate ? new Date(pubdate * 1000).toISOString() : null,
        heat: stat?.view == null ? null : { value: stat.view, unit: '播放' } }]
    }
    const row = zhihuRow.safeParse(raw)
    if (!row.success) return []
    const { target, detail_text: heat } = row.data
    const id = new URL(target.url).pathname.split('/').filter(Boolean).at(-1)!
    return [{ id, title: target.title, url: `https://www.zhihu.com/question/${id}`, heat: heat ? { text: heat } : null }]
  })
  if (!items.length) throw new Error('No usable topics')
  return { version: 1, fetched_at: new Date().toISOString(), items }
}

export function readSocialTrend(format: SocialTrendFormat, result: unknown) {
  const { data } = socialTrendResponse.parse(result)
  const items = data.flatMap((raw): z.infer<typeof collectorResponse>['items'] => {
    const row = socialTrendRow.safeParse(raw)
    if (!row.success) return []
    const { title, hot_value, score } = row.data
    if (format === 'rednote') {
      const heat = rednoteScore.safeParse(score)
      const parameters = new URLSearchParams({ keyword: title, type: '51' })
      return [{ title, url: `https://www.xiaohongshu.com/search_result?${parameters}`,
        heat: heat.success ? { text: `${String(heat.data).replace(/w$/i, '万')} 热度` } : null }]
    }
    const query = new URLSearchParams({ q: title })
    const url = format === 'weibo'
      ? `https://s.weibo.com/weibo?${query}`
      : `https://www.douyin.com/search/${query.toString().slice(2).replace(/\+/g, '%20')}`
    const heat = socialHotValue.safeParse(hot_value)
    return [{ title, url, heat: heat.success ? { value: heat.data, unit: '热度' } : null }]
  })
  if (!items.length) throw new Error('No usable topics')
  return { version: 1, fetched_at: new Date().toISOString(), items }
}

export function readHackerNews(result: unknown) {
  const {hits} = z.object({hits:z.array(z.unknown()).min(1).max(50)}).parse(result)
  const items = hits.flatMap(row => {
    const parsed = hnStory.safeParse(row)
    if (!parsed.success) return []
    const story = parsed.data
    return [{ id: story.objectID, title: story.title, url: `https://news.ycombinator.com/item?id=${story.objectID}`,
      published_at: story.created_at_i ? new Date(story.created_at_i * 1000).toISOString() : null,
      heat: story.points == null ? null : { value: story.points, unit: 'HN points' },
    }]
  })
  if (!items.length) throw new Error('No stories available')
  return { version: 1, fetched_at: new Date().toISOString(), items }
}

export function readAppleChart(format: 'apple-music-cn' | 'apple-podcasts-us' | 'app-store-games-cn', result: unknown) {
  const rows = format === 'app-store-games-cn'
    ? z.object({ feed: z.object({ entry: z.array(z.unknown()).max(100) }) }).parse(result).feed.entry
    : z.object({ feed: z.object({ results: z.array(z.unknown()).max(100) }) }).parse(result).feed.results
  const items = rows.flatMap((raw, index) => {
    const heat = { text: `第 ${index + 1} 名` }
    if (format === 'app-store-games-cn') {
      const row = appleGameRow.safeParse(raw)
      if (!row.success) return []
      const id = row.data.id.attributes['im:id']
      return [{ id, title: row.data['im:name'].label, url: `https://apps.apple.com/cn/app/id${id}`, heat }]
    }
    const row = appleMediaRow.safeParse(raw)
    const host = format === 'apple-music-cn' ? 'music.apple.com' : 'podcasts.apple.com'
    if (!row.success || new URL(row.data.url).hostname !== host) return []
    const {id,name,artistName,url} = row.data
    return [{ id, title: [name,artistName].filter(Boolean).join(' · '), url, heat }]
  })
  if (!items.length) throw new Error('No ranked entries available')
  return { version: 1, fetched_at: new Date().toISOString(), items }
}

export function readGoogleTrends(xml: string) {
  const parser = new SaxesParser({ xmlns: true })
  const trafficNamespace = 'https://trends.google.com/trending/rss'
  let depth = 0
  let itemDepth = 0
  let item: Record<string,string> = {}
  let field = ''
  const items: z.infer<typeof collectorResponse>['items'] = []
  parser.on('doctype', () => { throw new Error('Unexpected RSS document type') })
  parser.on('opentag', tag => {
    depth++
    if (depth > 32) throw new Error('RSS nesting too deep')
    if (!itemDepth && tag.local === 'item' && !tag.uri) { itemDepth = depth; item = {}; return }
    if (!itemDepth || depth !== itemDepth + 1) return
    if ((!tag.uri && ['title','pubDate'].includes(tag.local)) || (tag.uri === trafficNamespace && tag.local === 'approx_traffic')) field = tag.local
  })
  const append = (text: string) => {
    if (field && depth === itemDepth + 1) item[field] = ((item[field] ?? '') + text).slice(0,1000)
  }
  parser.on('text', append)
  parser.on('cdata', append)
  parser.on('closetag', () => {
    if (depth === itemDepth + 1) field = ''
    if (depth === itemDepth) {
      const title = item.title?.trim().slice(0,240)
      if (title && items.length < 12) {
        const date = Date.parse(item.pubDate || '')
        const url = new URL('https://trends.google.com/trending?geo=TW')
        url.searchParams.set('q',title)
        const traffic = item.approx_traffic?.trim().slice(0,120)
        items.push({ title, url: url.href, published_at: Number.isFinite(date) ? new Date(date).toISOString() : null,
          heat: traffic ? { text: `${traffic.slice(0,110)} 次搜索` } : null,
        })
      }
      itemDepth = 0
    }
    depth--
  })
  parser.write(xml).close()
  return { version: 1, fetched_at: new Date().toISOString(), items }
}

function resolveV4(host: string) { return lookup(host, {all:true,family:4}) }

async function collect(source: TrendSource, read: (source: TrendSource) => Promise<unknown>) {
  const base = { id: source.id, label: source.label }
  try {
    const feed = collectorResponse.parse(await read(source))
    const sampledAt = Date.parse(feed.fetched_at)
    if (sampledAt > Date.now() + 300_000) throw new Error('Invalid collection time')
    const seen = new Set<string>()
    const items = []
    for (const row of feed.items) {
      const key = row.id || row.url || row.title
      if (seen.has(key)) continue
      seen.add(key)
      items.push({ title: row.title.slice(0,240), url: row.url || null, publishedAt: row.published_at || null,
        heat: row.heat?.text || (row.heat?.value == null ? null : `${row.heat.value}${row.heat.unit ? ` ${row.heat.unit}` : ''}`) })
      if (items.length >= 12) break
    }
    if (sampledAt < Date.now() - 24 * 3600_000) return { ...base, status: 'stale', fetchedAt: feed.fetched_at, items: [] }
    return { ...base, status: 'ready', fetchedAt: feed.fetched_at, items }
  } catch (error) {
    if (source.format && source.format !== 'easel-v1') {
      const code = error instanceof Error && error.name === 'TimeoutError' ? 'TIMEOUT' : 'UNAVAILABLE'
      console.warn(`Trend source ${source.format}: ${code}`)
    }
    return { ...base, status: 'error', fetchedAt: null, items: [] }
  }
}

type TrendBoard = Awaited<ReturnType<typeof collect>>
type TrendListener = (board: TrendBoard) => void

export class ManagedTrends {
  private cache?: ReturnType<ManagedTrends['start']>

  constructor(private read: (source: TrendSource) => Promise<unknown> = readCollector) {}

  private start(revision: number, sources: TrendSource[]) {
    const received: TrendBoard[] = []
    const listeners = new Set<TrendListener>()
    const batch = {
      revision, expires: Infinity, received, listeners,
      complete: Promise.all(sources.map(async source => {
        const board = await collect(source, this.read)
        received.push(board)
        for (const listener of listeners) listener(board)
        return board
      })).then(boards => {
        batch.expires = Date.now() + (boards.some(board => board.status !== 'ready') ? 30_000 : 300_000)
        return boards
      }),
    }
    return batch
  }

  async list(revision: number, { trendSources }: RelayAdminConfig, onSource?: TrendListener) {
    if (!this.cache || this.cache.revision !== revision || this.cache.expires <= Date.now()) {
      this.cache = this.start(revision, trendSources.filter(source => source.enabled))
    }
    const batch = this.cache
    if (onSource) {
      for (const board of batch.received) onSource(board)
      batch.listeners.add(onSource)
    }
    try {
      return { sources: await batch.complete }
    } finally {
      if (onSource) batch.listeners.delete(onSource)
    }
  }
}
