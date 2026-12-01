const speakerPattern = /^\p{L}[\p{L}\p{N}· ._-]{0,29}$/u
const defaultSpeakers = ['中低音，平稳清楚，语速略慢', '清亮偏高，节奏自然，发音干净', '温暖柔和的中音，语速适中', '略带沙哑的低音，停顿明确',
  '明亮的中高音，速度稍快，句尾利落', '沉静的中音，语速舒缓，单词间隔清晰']

export function dialogueLines(voice) {
  if (typeof voice !== 'string' || !voice.trim()) return []
  const rows = voice.trim().split(/\n+/).map(row => row.trim()).filter(Boolean)
  const lines = []
  for (const row of rows) {
    const named = /^([^：:]+)[：:]\s*(.+)$/u.exec(row)
    if (named && speakerPattern.test(named[1].trim())) lines.push({ speaker:named[1].trim(), text:named[2] })
    else if (lines.length) lines.at(-1).text += '\n' + row
    else lines.push({speaker:'旁白',text:row})
  }
  if (lines.length === 1 && lines[0].speaker === '旁白' && rows[0] === lines[0].text.split('\n')[0]) return [{ text:voice.trim() }]
  return lines
}

export function dialogueVoices(shots, proposed) {
  const names = [...new Set(shots.flatMap(shot => dialogueLines(shot.voice).map(line => line.speaker)).filter(Boolean))]
  return names.map((name,index) => {
    const description = Array.isArray(proposed) && proposed.find(row => row?.name === name)?.description
    return { name, description:typeof description === 'string' && description.trim()
      ? description.trim().slice(0,240) : defaultSpeakers[index % defaultSpeakers.length] }
  })
}

export function dialogueSlots(shot) {
  const lines = dialogueLines(shot.voice)
  if (lines.length <= 1 && !lines[0]?.speaker) return lines
  const weight = line => Math.max(1, [...line.text.replace(/\s+/g,'')].length)
  const total = lines.reduce((sum,line) => sum + weight(line),0)
  let consumed = 0
  return lines.map((line,index) => {
    const offset = consumed * shot.seconds / total
    consumed += weight(line)
    const end = consumed * shot.seconds / total
    return { ...line, line:index + 1, offset, limit:end - offset }
  })
}

export const voiceJobKey = ({ number, line }) => number + '/' + (line || 0)
