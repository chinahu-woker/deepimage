import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pcm16WaveBuffer } from './creative-wave.js'
import { transcribeAudioFile } from './video-material.js'

const eastAsian = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}]'
const lexical = new RegExp(eastAsian + '|(?:(?!' + eastAsian + ')[\\p{L}\\p{N}\\p{M}])+', 'gu')
const lyricTokens = text => text.normalize('NFKC').toLowerCase().replace(/['’]/g,'').match(lexical) || []

function lyricLocale(lines) {
  const text = lines.join(' ')
  if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) return 'ja-JP'
  if (/\p{Script=Hangul}/u.test(text)) return 'ko-KR'
  if (/\p{Script=Han}/u.test(text)) return 'zh-CN'
  return 'en-US'
}

// Match the author's text to recognized spans. Uncertain words and long gaps
// break a match so later subtitles never inherit those timings.
export function matchTimedLyrics(lines, spans, duration) {
  let lastEnd = 0
  const observed = spans.map(({startMs,endMs,text})=>{
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs ||
        startMs < lastEnd || endMs / 1000 > duration + 0.1) return null
    lastEnd = endMs
    if (typeof text !== 'string') return null
    const tokens = lyricTokens(text)
    return tokens.length ? {from:startMs / 1000,to:endMs / 1000,tokens} : null
  })
  const lyrics = lines.map(text=>({text,tokens:lyricTokens(text)})).filter(row=>row.tokens.length)
  const endsMatch = (words,start) => {
    let matched = 0
    for (let index = start; index < observed.length; index++) {
      const span = observed[index]
      if (!span || index > start && span.from - observed[index - 1].to > 1.25) return 0
      for (const token of span.tokens) {
        if (token !== words[matched++]) return 0
      }
      if (matched === words.length) return index + 1
    }
    return 0
  }

  // Maximize ordered matches so a missed refrain cannot claim a later
  // occurrence at the expense of the lines in between.
  const scores = Array.from({length:lyrics.length + 1},()=>new Uint16Array(observed.length + 1))
  for (let line = lyrics.length - 1; line >= 0; line--) {
    for (let span = observed.length - 1; span >= 0; span--) {
      const end = endsMatch(lyrics[line].tokens,span)
      scores[line][span] = Math.max(scores[line + 1][span],scores[line][span + 1],end ? 1 + scores[line + 1][end] : 0)
    }
  }
  const captions = []
  let line = 0
  let span = 0
  while (scores[line][span]) {
    const end = endsMatch(lyrics[line].tokens,span)
    if (end && scores[line][span] === 1 + scores[line + 1][end]) {
      captions.push({text:lyrics[line].text,from:observed[span].from,to:Math.min(duration,observed[end - 1].to)})
      line++
      span = end
    } else if (scores[line][span] === scores[line + 1][span]) line++
    else span++
  }
  return captions
}

async function transcribePcm(pcm,rate,language,signal) {
  if (process.platform !== 'darwin') throw new Error('Local speech recognition is unavailable')
  const directory = await mkdtemp(join(tmpdir(),'deepoperation-lyrics-'))
  try {
    const audio = join(directory,'song.wav')
    const wave = pcm16WaveBuffer(pcm.length / 2,rate,1)
    pcm.copy(wave,44)
    await writeFile(audio,wave,{mode:0o600,signal})
    return await transcribeAudioFile(audio,directory,signal,language,{timed:true})
  } finally {
    await rm(directory,{recursive:true,force:true})
  }
}

export async function alignLyricCaptions(lines, {pcm,rate,duration,transcribe = transcribePcm}, signal) {
  const matchable = lines.filter(line=>lyricTokens(line).length)
  if (!matchable.length) return {}
  const lyricAlignment = {matched:0,total:matchable.length}
  try {
    const budget = AbortSignal.any([signal,AbortSignal.timeout(90_000)].filter(Boolean))
    const spans = await transcribe(pcm,rate,lyricLocale(matchable),budget)
    signal?.throwIfAborted()
    const captions = matchTimedLyrics(matchable,spans,duration)
    lyricAlignment.matched = captions.length
    return {...(captions.length && {captions}),lyricAlignment}
  } catch {
    signal?.throwIfAborted()
    return {lyricAlignment:{...lyricAlignment,unavailable:true}}
  }
}
