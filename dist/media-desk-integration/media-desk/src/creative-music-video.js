import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { lstat } from 'node:fs/promises'
import { join } from 'node:path'
import { projectMaterialFile } from './creative-materials.js'
import { ffmpegPath, openFilmEnv, prepareMediaTools } from './openfilm-runtime.js'
import { MAX_STORYBOARD_SHOTS } from './settings.js'
import { soundtrackFileType } from '../../src/reference-limits.js'
import { alignLyricCaptions } from './music-video-lyric-timing.js'

const exec = promisify(execFile)
const invalid = message => Object.assign(new Error(message), { status:422 })
const roundTime = time => Math.round(time * 1000) / 1000
const sampleRate = 8000
const limit = 180
const lyricHeading = /(?:^|[\n。，；,;])\s*歌词\s*[:：]\s*/m
const lyricStamp = /\[(\d{1,3}):([0-5]\d)(?:[.:](\d{1,3}))?\]/g

export function musicVideoRequestText(message) {
  const heading = lyricHeading.exec(message)
  return heading ? message.slice(0,heading.index).trim() : message
}

export function musicVideoIntent(message) {
  const text = musicVideoRequestText(message).replace(/https?:\/\/\S+/gi,' ').trim()
  if (!/(?:音乐短片|音乐录影带|音乐视频|\bMV\b)/i.test(text) || /[?？]|^(?:请)?(?:怎么|如何|能否|能不能|为什么|解释|查看|比较)|(?:不要|先别|暂不|不需要)[^，。；,;\n]{0,8}(?:做|制作|生成)[^，。；,;\n]{0,12}(?:MV|音乐视频|音乐短片)/i.test(text)) return
  if (!/(?:做|制作|生成|策划|规划|改编|拍|设计|写|出).{0,20}(?:MV|音乐视频|音乐短片|音乐录影带)|(?:MV|音乐视频|音乐短片|音乐录影带).{0,20}(?:分镜|成片|策划)|(?:歌词|歌曲|歌曲片段).{0,25}(?:做成|转成|改编成)/i.test(text)) return
  if (/^(?:把|将|帮我)?(?:给|为|替).{0,35}(?:加字幕|加封面|写文案|换配乐)|(?:诊断|分析|修复|重试|审核|总结|导出).{0,15}(?:MV|音乐视频|音乐短片)/i.test(text)) return
  if (/(?:先不|暂不|不用|不要|不必|不)(?:急着|再|实际|立即)?(?:出片|生成(?:视频|成片|MV))/.test(text)) return 'draft'
  return /(?:分镜|草案|策划|规划|先不生成|只做方案)/.test(text) &&
    !/(?:并|然后|再)(?:生成|制作|输出).{0,8}(?:成片|视频|MV)|出片/.test(text) ? 'draft' : 'batch'
}

export function originalMusicVideoRequested(message) {
  return /(?:作曲|原创(?:器乐|配乐|音乐)|(?:用|写|生成|创作|采用|制作).{0,6}(?:纯音乐|器乐))/.test(message)
}

export function vocalMusicVideoRequested(message) {
  return message.split(/[，。；、,;\n]/).some(clause=>{
    const match = /(?:把|将|用|为).{0,18}歌词.{0,10}(?:唱出|唱成|演唱|歌唱|谱成(?:一首)?歌)|(?:有人声|带人声|带演唱|带唱词|演唱版|歌唱版)|(?:生成|新建|创作|制作)(?:一条|一段|新的|AI)?\s*演唱音轨|唱(?:出)?(?:这段|这首|以下|下面的)?歌词/.exec(clause)
    if (!match) return false
    const prefix = clause.slice(0,match.index)
    return !/(?:不要|不用|不需要|不做|不想要|不生成|先别|暂不|无需|不必|别)[^，。]{0,12}$/.test(prefix) &&
      !(/^(?:演唱版|歌唱版)$/.test(match[0]) && /(?:已有|上传|现有|保留|沿用|原唱|已经录制|引用|指定|选中).{0,8}$/.test(prefix))
  })
}

export function musicVideoRange(message) {
  const range = /(?:从|取|截取)?\s*第?\s*(\d+(?:\.\d+)?)\s*(?:秒)?\s*(?:到|至|–|—|-)\s*第?\s*(\d+(?:\.\d+)?)\s*秒/.exec(message)
  const start = /(?:从|取|截取)\s*第?\s*(\d+(?:\.\d+)?)\s*秒\s*(?:开始|起)/.exec(message)
  const sourceStart = Number(range?.[1] || start?.[1] || 0)
  const text = message.replace(range?.[0] || start?.[0] || '', ' ')
  if (range) return {text,sourceStart,totalSeconds:roundTime(Number(range[2]) - sourceStart)}
  const total = text.replace(/每(?:一)?(?:镜|段)(?:约|为|时长)?\s*\d+\s*秒/g,' ')
  const duration = /(?:^|[^\d.])(\d+(?:\.\d+)?)\s*(秒|s\b|分钟)/i.exec(total)
  return {text,sourceStart,...(duration && {totalSeconds:Number(duration[1]) * (duration[2] === '分钟' ? 60 : 1)})}
}

export function musicVideoLyrics(message, documents, {usePlainDocument = false} = {}) {
  const heading = lyricHeading.exec(message)
  const request = heading ? message.slice(0,heading.index).trim() : message
  const explicit = /(?:用|根据|基于|照|参考|把|将|上传|引用|这份|这段|这首|以下).{0,8}歌词|歌词.{0,16}(?:做成|改编|制作|字幕)/s.test(request)
  const candidates = documents.filter(({title,text})=>text &&
    (/歌词|lyrics?|\.lrc$/i.test(title) || /^\s*(?:\[\d{1,3}:[0-5]\d|歌词\s*[:：])/m.test(text)))
  if (!heading && candidates.length > 1) throw invalid('请只引用一份歌词，或在消息末尾粘贴本次要用的歌词。')
  const text = heading ? message.slice(heading.index + heading[0].length)
    : (candidates[0] || ((explicit || usePlainDocument) && documents.length === 1 ? documents[0] : undefined))?.text
  const lines = []
  const vocalLines = []
  const clocks = []
  const offset = Number(/^\s*\[offset:([+-]?\d+)\]/im.exec(text || '')?.[1] || 0) / 1000
  for (const raw of (text || '').split(/\r?\n/)) {
    const line = raw.replace(/^(?:歌词\s*[:：]\s*|\s*[-*]\s+)/,'').trim()
    if (!line || /^\[[a-z]+:.*\]$/i.test(line)) continue
    if (/^\[(?:verse|pre chorus|chorus|bridge|intro|interlude|outro|主歌|副歌|间奏|尾奏)[^\]]*\]$/i.test(line)) {
      vocalLines.push(line)
      continue
    }
    const stamps = [...line.matchAll(lyricStamp)]
    const content = line.replace(lyricStamp,'').trim()
    if (content.length > 240) throw invalid('单行歌词超过 240 字，请按自然换行分行。')
    if (content && (!stamps.length || !lines.includes(content))) lines.push(content)
    if (content) vocalLines.push(content)
    for (const stamp of stamps) clocks.push({
      at:roundTime(Number(stamp[1]) * 60 + Number(stamp[2]) + Number(stamp[3] ? '0.' + stamp[3] : 0) + offset),
      text:content,
    })
  }
  if (lines.length > 100 || clocks.length > 180) throw invalid('歌词过长，请分段制作 MV。')
  const grouped = new Map()
  for (const {at,text} of clocks) {
    if (!grouped.has(at)) grouped.set(at,new Set())
    if (text) grouped.get(at).add(text)
  }
  const timeline = [...grouped].sort(([a],[b])=>a-b).map(([at,text])=>({at,text:[...text].join('\n')}))
  if (timeline.some(({text})=>text.length > 2000)) throw invalid('同一时间点的歌词太长，请分行错开时间。')
  return {request,lines,clocks:timeline,explicit,vocalText:vocalLines.join('\n')}
}

export function chooseMusicVideoTrack(lyrics, range, options, {existing,compose,vocal} = {}) {
  if (existing) return
  if (range.sourceStart || /(?:用|沿用|截取|保留|按).{0,12}(?:这首歌|原曲|原唱|我的歌|已上传的歌|这段音频)|这首歌曲|原歌曲|原音轨/.test(lyrics.request)) {
    throw invalid('请引用原歌曲音频，再使用指定的歌曲片段。')
  }
  if (!vocal && vocalMusicVideoRequested(lyrics.request)) {
    throw invalid('需要演唱版时，请先引用已经录制好人声的歌曲音频。')
  }
  if (/(?:不要|先别|不必|暂不|不需要|只写分镜.{0,4}不).{0,10}(?:作曲|制作音乐|生成.{0,8}(?:器乐|配乐|音频|音乐))/.test(lyrics.request)) {
    throw invalid('歌词 MV 需要一条可用于安排切点的音轨。可引用已有歌曲，或请求只写不带配乐的普通视频分镜。')
  }
  if ((lyrics.explicit || vocal) && !lyrics.lines.length) throw invalid('请引用歌词文档，或在消息末尾写「歌词：」并粘贴正文。')
  if (!lyrics.lines.length && !compose && !originalMusicVideoRequested(lyrics.request)) {
    throw invalid('请引用一首歌曲或一份歌词。也可在请求中注明使用原创器乐配乐。')
  }
  const minimum = Math.max(15,Math.ceil(lyrics.lines.length * 2.3),Math.ceil((lyrics.clocks.at(-1)?.at ?? 0) + 2),
    (options.requestedShotCount || 0) * (options.requestedShotSeconds || 4))
  const fixedSeconds = options.requestedShotCount && options.requestedShotSeconds
    ? options.requestedShotCount * options.requestedShotSeconds : undefined
  const duration = range.totalSeconds ?? fixedSeconds ?? minimum
  if (!Number.isFinite(duration) || duration < 2 || duration > limit) throw invalid('原创音乐 MV 支持 2 到 180 秒，请指定制作片段。')
  musicVideoLayout(duration,options)
  return duration
}

export function planVocalMusicVideo(duration,options) {
  const {count,renderSeconds} = musicVideoLayout(duration,options)
  const cuts = Array.from({length:count},(_,index)=>({
    from:roundTime(duration * index / count),to:roundTime(duration * (index + 1) / count),onBeat:false,
  }))
  return {duration,renderSeconds,cuts,sourceStart:0,title:'AI 演唱音轨',sourceKind:'vocal',pending:true}
}

export function musicVideoCaptions(lyrics, timing, {generated = false, enabled = true} = {}) {
  if (!enabled || !lyrics.lines.length) return
  const {sourceStart,duration,cuts} = timing
  let cues
  if (lyrics.clocks.length) {
    // Use the selected audio window when provided timestamps refer to an original recording.
    cues = lyrics.clocks.map(({at,text},index)=>({
      from:roundTime(Math.max(0,at - sourceStart)),
      to:roundTime(Math.min(duration,(lyrics.clocks[index + 1]?.at ?? (sourceStart + duration)) - sourceStart)),
      text,
    }))
  } else if (generated) {
    if (duration < lyrics.lines.length * 0.75) throw invalid('歌词太密，请延长成片时长或缩短歌词。')
    const weights = lyrics.lines.map(text=>Math.max(8,[...text].length))
    const total = weights.reduce((sum,value)=>sum + value,0)
    const remaining = duration - lyrics.lines.length * 0.75
    let at = 0
    cues = lyrics.lines.map((text,index)=>{
      const from = at
      at += 0.75 + remaining * weights[index] / total
      return {from:roundTime(from),to:roundTime(at),text}
    })
  } else return
  const captions = cues.filter(({from,to,text})=>text && to > from && from < duration)
  const result = {...timing,captions}
  if (cuts.some((_,index)=>musicVideoShotCaptions(result,index + 1).length > 12)) {
    throw invalid('一个镜头内歌词切换超过 12 次，请增加镜头数或缩短歌词片段。')
  }
  return captions.length ? captions : undefined
}

export function musicVideoShotCaptions(timing, number) {
  const cut = timing?.cuts[number - 1]
  if (!cut || !timing.captions?.length) return []
  return timing.captions.flatMap(cue=>{
    const from = Math.max(cue.from,cut.from)
    const to = Math.min(cue.to,cut.to)
    return to > from ? [{offset:roundTime(from - cut.from),limit:roundTime(to - from),text:cue.text}] : []
  })
}

export async function analyzeMusicVideo(store, track, { sourceStart = 0, totalSeconds, requestedShotCount, requestedShotSeconds, seconds, shotLimits,
  lyricLines, transcribe, onCaptionProgress }, signal) {
  const path = track && soundtrackFileType(track.src) && projectMaterialFile(store, track.src)
  if (!path) throw invalid('请在消息中上传并引用一首本地歌曲，再制作音乐视频。')
  const file = join(path.root, path.name)
  const before = await lstat(file).catch(() => null)
  if (!before?.isFile()) throw invalid('所选歌曲文件已移动，请重新上传。')
  await prepareMediaTools()
  const requested = totalSeconds ?? limit
  if (!Number.isFinite(requested) || requested < 2 || requested > limit || !Number.isFinite(sourceStart) || sourceStart < 0 || sourceStart > 86_400) {
    throw invalid('音乐视频片段支持 2 到 180 秒，请核对歌曲的起止时间。')
  }
  const rate = lyricLines?.length ? 16000 : sampleRate
  const options = {encoding:'buffer',maxBuffer:(limit + 1) * rate * 2 + 65536,timeout:25000,windowsHide:true,env:openFilmEnv(),signal}
  let pcm
  try {
    const {stdout} = await exec(ffmpegPath,['-v','error','-nostdin','-protocol_whitelist','file',
      '-format_whitelist','mp3,wav,mov,aac,ogg,flac','-ss',String(sourceStart),'-i',file,'-map','0:a:0','-vn','-sn','-dn',
      '-ac','1','-ar',String(rate),'-t',String(totalSeconds ?? limit + 0.5),'-f','s16le','pipe:1'],options)
    pcm = stdout
  } catch {
    signal?.throwIfAborted()
    throw invalid('无法解码所选歌曲，请上传可播放的音频文件。')
  }
  const duration = roundTime(pcm.length / 2 / rate)
  if (duration < 2) throw invalid('所选歌曲片段至少需要 2 秒。')
  if (!totalSeconds && duration > limit) throw invalid('歌曲超过 180 秒，请在请求里指定要制作的片段时长。')
  if (totalSeconds && duration + 0.02 < totalSeconds) throw invalid(`歌曲只有 ${duration.toFixed(2)} 秒，请缩短视频时长。`)

  const timed = timeMusicVideoPcm(pcm,{rate,channels:1,duration,requestedShotCount,requestedShotSeconds,seconds,shotLimits})
  if (lyricLines?.length) onCaptionProgress?.()
  const lyrics = lyricLines?.length ? await alignLyricCaptions(lyricLines,{pcm,rate,duration,transcribe},signal) : {}
  const after = await lstat(file).catch(() => null)
  if (!after?.isFile() || after.ino !== before.ino || after.size !== before.size || after.mtimeMs !== before.mtimeMs) {
    throw invalid('分析时歌曲文件已变化，请重新选择。')
  }
  return {title:track.title,sourceId:track.id,bytes:before.size,modifiedAt:before.mtimeMs,sourceStart,...timed,...lyrics}
}

function musicVideoLayout(duration,{requestedShotCount,requestedShotSeconds,seconds}) {
  const usual = requestedShotSeconds || seconds || 5
  const count = requestedShotCount || Math.max(1, Math.ceil(duration / Math.max(1, usual - (requestedShotSeconds ? 0 : 0.5))))
  const renderSeconds = requestedShotSeconds || Math.min(60,Math.max(usual, Math.ceil(duration / count + 0.65)))
  if (count > MAX_STORYBOARD_SHOTS || duration < count || duration > count * renderSeconds) {
    throw invalid('镜头数量或单镜时长无法覆盖该歌曲片段。请调整镜头数量或片段时长。')
  }
  return {count,renderSeconds}
}

export function timeMusicVideoPcm(pcm, {rate,channels,duration,...options}) {
  const {count,renderSeconds} = musicVideoLayout(duration,options)
  const lengths = Array.from({length:count},(_,index)=>options.shotLimits?.[index] ?? renderSeconds)
  if (lengths.some(seconds=>!Number.isFinite(seconds) || seconds < 1) ||
      roundTime(lengths.reduce((sum,seconds)=>sum + seconds,0)) < duration) {
    throw invalid('已确认的镜头时长无法覆盖演唱音轨。请用已生成的音轨重新策划。')
  }
  // Find audible attacks in 10 ms windows for the cut sheet. Steady audio does
  // not create a beat; each cut still has a feasible time even without an attack.
  const hop = Math.round(rate / 100)
  const bytesPerSample = channels * 2
  const levels = []
  let peakLevel = 0
  for (let offset = 0; offset + hop * bytesPerSample <= pcm.length; offset += hop * bytesPerSample) {
    let energy = 0
    for (let index = 0; index < hop * channels; index++) energy += (pcm.readInt16LE(offset + 2 * index) / 32768) ** 2
    const level = Math.sqrt(energy / (hop * channels))
    levels.push(level)
    peakLevel = Math.max(peakLevel, level)
  }
  if (peakLevel < 0.001) throw invalid('所选歌曲片段没有可听见的声音。')
  const rise = levels.map((value,index)=>index < 3 ? 0 :
    Math.max(0, value - 1.17 * (levels[index - 1] + levels[index - 2] + levels[index - 3]) / 3))
  const ranked = [...rise].sort((a,b)=>a-b)
  const gate = Math.max(0.003, ranked[Math.floor(ranked.length * 0.85)] * 2.5)
  const attacks = []
  for (let index = 3; index < rise.length; index++) {
    if (rise[index] < gate) continue
    let strongest = index
    for (let later = index + 1; later < Math.min(index + 10, rise.length); later++) {
      if (rise[later] > rise[strongest]) strongest = later
    }
    attacks.push(roundTime(strongest * hop / rate))
    index = strongest + 17
  }
  const cuts = []
  let from = 0
  for (let index = 0; index < count; index++) {
    const remaining = count - index - 1
    const ideal = duration * (index + 1) / count
    const remainingCapacity = lengths.slice(index + 1).reduce((sum,seconds)=>sum + seconds,0)
    const low = roundTime(Math.max(from + 1, duration - remainingCapacity))
    const high = roundTime(Math.min(from + lengths[index], duration - remaining))
    const onBeat = remaining ? attacks.filter(time=>time >= low && time <= high && Math.abs(time - ideal) <= 0.7)
      .sort((a,b)=>Math.abs(a - ideal) - Math.abs(b - ideal))[0] : undefined
    const to = remaining ? roundTime(onBeat ?? Math.max(low,Math.min(high,ideal))) : duration
    const segment = levels.slice(Math.floor(from * 100),Math.ceil(to * 100))
    const level = segment.reduce((sum,n)=>sum + n,0) / Math.max(1,segment.length)
    cuts.push({from,to,onBeat:onBeat !== undefined,energy:level < peakLevel * 0.09 ? '较轻' : level > peakLevel * 0.25 ? '较强' : '中等'})
    from = to
  }
  const energyWindows = []
  for (let index = 0; index < levels.length; index += 100) {
    const window = levels.slice(index, index + 100)
    energyWindows.push({start:roundTime(index / 100),end:roundTime(Math.min(duration,(index + window.length) / 100)),rms:Math.round(window.reduce((sum,n)=>sum+n,0)/Math.max(1,window.length)*100000)/100000})
  }
  return {duration,renderSeconds,cuts,anchors:attacks.map(time=>({time,type:'audible_onset'})),energyWindows,
    timingEvidence:'local_pcm_energy_and_onsets',timingLimitations:['起音不是可靠拍点，未推断 BPM、拍号或乐段语义。']}
}
