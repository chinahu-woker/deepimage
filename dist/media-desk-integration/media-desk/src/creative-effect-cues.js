export const soundEffectKinds = Object.freeze({
  ceramic: '瓷器轻碰',
  footsteps: '脚步声',
  rain: '细雨',
  whoosh: '转场掠过',
  impact: '低频撞击',
  chime: '清脆提示音',
})

export const maxShotSoundEffects = 4
export const soundEffectGuide = `可用音效：${Object.entries(soundEffectKinds).map(([id,label])=>`${id}（${label}）`).join('、')}。每镜最多 ${maxShotSoundEffects} 条，格式为 {"kind":"ceramic","at":1.2,"duration":0.5,"gain":-12}。at 为相对镜头开始的秒数，duration 为 0.1–6 秒，gain 为 -36 至 0 dB。音效必须落在本镜内，不适合时留空。优先贴合画面动作和转场，不遮挡对白。`

export function wantsSoundEffects(message) {
  return message.split(/[，,。；;\n]/).some(part=>
    /音效|拟音|脚步声|环境音|转场声/.test(part) &&
    /添加|加上?|搭配|加入|安排|设计|生成|配上|带上?|需要|录入/.test(part) &&
    !/(?:不要|不用|别|无需|不需要|去掉|取消|怎么|如何|是否|能否).{0,20}(?:音效|拟音|脚步声|环境音|转场声)|(?:音效|拟音|环境音).{0,10}(?:不要|不用|去掉|取消)/.test(part))
}

export function normalizeSoundEffects(value, seconds, {strict = false} = {}) {
  const reject = () => Object.assign(new Error('音效参数无效。每镜最多 4 条，开始时间和时长须落在镜头内。'),{status:400})
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > maxShotSoundEffects && strict) {
    if (strict) throw reject()
    return []
  }
  return value.slice(0,maxShotSoundEffects).flatMap(row=>{
    const {kind,at,duration,gain} = row || {}
    const start = Number.isFinite(at) ? Math.round(at * 100) / 100 : NaN
    const length = Number.isFinite(duration) ? Math.round(duration * 100) / 100 : NaN
    if (typeof kind !== 'string' || !Object.hasOwn(soundEffectKinds,kind) || !(start >= 0 && start < seconds) ||
        !(length >= 0.1 && length <= 6) || !Number.isFinite(gain) || gain < -36 || gain > 0 ||
        strict && Math.round((start + length) * 100) > seconds * 100) {
      if (strict) throw reject()
      return []
    }
    const fitted = Math.min(length,Math.round((seconds - start) * 100) / 100)
    return fitted >= 0.1 ? [{kind,at:start,duration:fitted,gain:Math.round(gain)}] : []
  })
}
