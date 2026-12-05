import assert from 'node:assert/strict'
import { test } from 'node:test'
import { relayConfigSchema } from '../src/admin-repository.js'
import { BUILTIN_TREND_SOURCES, MAX_TREND_SOURCES, ManagedTrends, readAppleChart, readChineseTrend, readGoogleTrends, readHackerNews, readSocialTrend } from '../src/managed-trends.js'

test('Hacker News keeps the upstream order and skips unusable entries', async () => {
  const source = {id:'hacker-news',label:'Hacker News 热榜',enabled:true,format:'hacker-news',
    url:'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=12'}
  assert.equal(relayConfigSchema.safeParse({trendSources:[{...source,token:'private-token'}]}).success,false)
  assert.equal(relayConfigSchema.safeParse({trendSources:[{...source,url:'https://example.com/feed'}]}).success,false)
  const config = relayConfigSchema.parse({trendSources:[source]})
  const collector = new ManagedTrends(async () => readHackerNews({hits:[
    {objectID:'123',title:'A story',points:24,created_at_i:1760000000}, null,
    {objectID:'124',title:'B story',points:100},
  ]}))
  const { sources } = await collector.list(1,config)
  assert.equal(sources[0].status,'ready')
  assert.deepEqual(sources[0].items[0],{title:'A story',url:'https://news.ycombinator.com/item?id=123',heat:'24 HN points',publishedAt:new Date(1760000000000).toISOString()})
  assert.equal(sources[0].items[1].title,'B story')
})

test('Apple originals keep the published chart position, artist details and regional links', () => {
  for (const [format,host] of [['apple-music-cn','music.apple.com'],['apple-podcasts-us','podcasts.apple.com']] as const) {
    const chart = readAppleChart(format,{feed:{results:[null,{id:'123',name:'节目',artistName:'创作者',url:`https://${host}/test`}]}})
    assert.deepEqual(chart.items,[{id:'123',title:'节目 · 创作者',url:`https://${host}/test`,heat:{text:'第 2 名'}}])
    assert.equal(relayConfigSchema.safeParse({trendSources:[{id:format,format,enabled:true,...BUILTIN_TREND_SOURCES[format],token:'hidden'}]}).success,false)
  }
  const games = readAppleChart('app-store-games-cn',{feed:{entry:[{'im:name':{label:'热门游戏'},id:{attributes:{'im:id':'123'}}}]}})
  assert.deepEqual(games.items,[{id:'123',title:'热门游戏',url:'https://apps.apple.com/cn/app/id123',heat:{text:'第 1 名'}}])
})

test('Google Trends keeps only the search headline, source traffic and valid publication date', () => {
  const rss = `<?xml version="1.0"?><rss xmlns:ht="https://trends.google.com/trending/rss"><channel><item>
    <title>電影 &amp; 文化</title><ht:approx_traffic>500+</ht:approx_traffic><pubDate>Sat, 28 Nov 2026 14:00:00 +0800</pubDate>
    <ht:news_item><title>Related story</title></ht:news_item></item></channel></rss>`
  const { items } = readGoogleTrends(rss)
  assert.equal(items[0].title,'電影 & 文化')
  assert.ok(items[0].url)
  assert.equal(new URL(items[0].url).searchParams.get('q'),'電影 & 文化')
  assert.equal(items[0].heat?.text,'500+ 次搜索')
  assert.equal(items[0].published_at,'2026-11-28T06:00:00.000Z')
  assert.throws(() => readGoogleTrends('<!DOCTYPE rss SYSTEM "https://example.com/dtd"><rss/>'), /document type/)
})

test('Chinese boards preserve original titles and order with canonical platform links', async () => {
  const formats = ['toutiao', 'bilibili', 'zhihu'] as const
  const config = relayConfigSchema.parse({trendSources:formats.map(format => ({
    id: format, format, enabled: true, ...BUILTIN_TREND_SOURCES[format],
  }))})
  const payloads = {
    toutiao: {status:'success',data:[
      {ClusterIdStr:'7713080906977886746',Title:'第一条头条热点',HotValue:'8088276',Url:'https://www.toutiao.com/?tracking=1'},
      {ClusterIdStr:'7713080906977886747',Title:'第二条头条热点'},
    ]},
    bilibili: {code:0,data:{list:[
      {bvid:'BV15Q1WzRENh',title:'热门视频',pubdate:1760000000,stat:{view:2504705}},
      {bvid:'bad',title:'无效条目'},
    ]}},
    zhihu: {data:[
      {target:{id:2110027159284863200,title:'大家在讨论什么？',url:'https://api.zhihu.com/questions/2110027159284863346'},
        detail_text:'810 万热度'},
      {target:{title:'其它站点',url:'https://example.com/questions/123'}},
    ]},
  }
  const trends = new ManagedTrends(async source => {
    const format = formats.find(format => format === source.format)!
    return readChineseTrend(format,payloads[format])
  })
  const {sources} = await trends.list(1,config)
  assert.deepEqual(sources.map(source => [source.id,source.status,source.items.length]),[
    ['toutiao','ready',2],['bilibili','ready',1],['zhihu','ready',1],
  ])
  assert.deepEqual(sources[0].items.map(item => item.title),['第一条头条热点','第二条头条热点'])
  assert.equal(sources[0].items[0].url,'https://www.toutiao.com/trending/7713080906977886746/')
  assert.equal(sources[1].items[0].url,'https://www.bilibili.com/video/BV15Q1WzRENh/')
  assert.equal(sources[1].items[0].publishedAt,new Date(1760000000000).toISOString())
  assert.equal(sources[2].items[0].url,'https://www.zhihu.com/question/2110027159284863346')
  assert.equal(sources[2].items[0].heat,'810 万热度')
  assert.throws(() => readChineseTrend('bilibili',{code:-1,data:{list:[]}}))
})

test('public social feeds preserve ranking, use platform search links, and normalize topic heat', () => {
  const formats = ['weibo', 'douyin', 'rednote'] as const
  const title = '旅行 & 拍照'
  const payload = {
    code:200,
    data:[
      {title,hot_value:120000,score:'947.5w',link:'https://example.com/redirect'},
      {title:'第二条',hot_value:-1,score:'unknown'},
      {title:'  '},
    ],
  }
  for (const format of formats) {
    const {items} = readSocialTrend(format,payload)
    assert.deepEqual(items.map(item=>item.title),[title,'第二条'])
    const [first,second] = items
    assert.equal(second.heat,null)
    const link = new URL(first.url!)
    if (format === 'weibo') {
      assert.equal(link.origin,'https://s.weibo.com')
      assert.equal(link.searchParams.get('q'),title)
    } else if (format === 'douyin') {
      assert.equal(link.origin,'https://www.douyin.com')
      assert.equal(decodeURIComponent(link.pathname),`/search/${title}`)
    } else {
      assert.equal(link.origin,'https://www.xiaohongshu.com')
      assert.equal(link.searchParams.get('keyword'),title)
      assert.equal(link.searchParams.get('type'),'51')
    }
    assert.deepEqual(first.heat,format === 'rednote' ? {text:'947.5万 热度'} : {value:120000,unit:'热度'})
    assert.throws(() => readSocialTrend(format,{code:429,data:payload.data}))
  }
  const builtins = Object.entries(BUILTIN_TREND_SOURCES).map(([format,source])=>({id:format,format,enabled:true,...source}))
  assert.equal(relayConfigSchema.safeParse({trendSources:builtins}).success,true)
  assert.equal(relayConfigSchema.safeParse({trendSources:Array.from({length:MAX_TREND_SOURCES + 1},(_,index)=>({
    id:`source-${index}`,label:'自定义来源',url:'https://example.com/trends',enabled:true,
  }))}).success,false)
})

test('enabled collectors share a cache, redact configuration, and return source-specific status', async () => {
  const sampled = new Date().toISOString()
  const calls: string[] = []
  const trends = new ManagedTrends(async source => {
    calls.push(source.id)
    if (source.id === 'broken') throw new Error(source.token ?? '')
    return { version: 1, fetched_at: source.id === 'old' ? '2020-01-01T00:00:00Z' : sampled, items: [
      { id: 'p1', title: '本周行业话题', heat: { value: 100, unit: '阅读' }, url: 'https://news.example.com/story' },
      { id: 'p1', title: '重复内容' },
    ] }
  })
  const config = relayConfigSchema.parse({ trendSources: ['industry','old','broken','disabled'].map(id => ({
    id, label: id, url: 'https://collector.example.com/private-path', enabled: id !== 'disabled', token: 'fixture-token',
  })) })
  const [first, second] = await Promise.all([trends.list(1,config),trends.list(1,config)])
  assert.deepEqual(first,second)
  assert.deepEqual(calls,['industry','old','broken'])
  assert.deepEqual(first.sources.map(source => source.status),['ready','stale','error'])
  assert.deepEqual(first.sources[0].items,[{title:'本周行业话题',heat:'100 阅读',url:'https://news.example.com/story',publishedAt:null}])
  assert.match(JSON.stringify(first), /本周行业话题/)
  assert.doesNotMatch(JSON.stringify(first), /fixture-token|private-path/)
  const current = relayConfigSchema.parse({trendSources:[config.trendSources[0]]})
  assert.equal((await trends.list(2,current)).sources.length,1)
  assert.equal(calls.length,4)
})

test('HTTP streams collectors in completion order and shares the batch with late and JSON readers', async t => {
  const {createServer} = await import('node:http')
  const {RelayAdministration} = await import('../src/administration.js')
  const config = relayConfigSchema.parse({trendSources:['slow','fast'].map(id => ({
    id,label:id,enabled:true,url:'https://example.com/board',
  }))})
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  const calls: string[] = []
  const trends = new ManagedTrends(async source => {
    calls.push(source.id)
    if (source.id === 'slow') await gate
    return {version:1,fetched_at:new Date().toISOString(),items:[{id:'one',title:source.id}]}
  })
  const relay = new RelayAdministration(
    {config: async () => ({revision:5,value:config})} as never,
    {profile: async () => ({owner:'fixture'})} as never,
    'http://localhost', () => ({connections:0,connectedDevices:0,onlineDevices:[]}),
  )
  Object.assign(relay,{trends})
  const http = createServer((req,res) => {
    void relay.route(req,res,new URL(req.url!, 'http://localhost'),'127.0.0.1').catch(() => res.destroy())
  })
  await new Promise<void>(resolve => http.listen(0,'127.0.0.1',resolve))
  t.after(() => { release(); http.closeAllConnections(); http.close() })
  const address = http.address()
  assert.ok(address && typeof address !== 'string')
  const get = (accept:string) => fetch('http://127.0.0.1:'+address.port+'/api/v1/workbench/trends',{
    headers:{Accept:accept,Authorization:'Bearer fixture'}, signal:AbortSignal.timeout(4000),
  })
  const first = await get('application/x-ndjson')
  const reader = first.body!.getReader()
  assert.equal(first.headers.get('x-accel-buffering'),'no')
  assert.equal(JSON.parse(new TextDecoder().decode((await reader.read()).value)).source.id,'fast')
  const late = await get('application/x-ndjson')
  const legacy = get('application/json')
  release()
  const records = (await late.text()).trim().split('\n').map(line => JSON.parse(line))
  assert.deepEqual(records.map(r => r.source?.id ?? r.done), ['fast','slow',true])
  assert.deepEqual((await (await legacy).json()).sources.map((s:{id:string}) => s.id),['slow','fast'])
  assert.deepEqual(calls,['slow','fast'])
  await reader.cancel()
})
