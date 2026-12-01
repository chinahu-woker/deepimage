import { createHash, randomUUID } from 'node:crypto'
import { rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pcm16WaveBuffer } from './creative-wave.js'

const sampleRate = 24000
const tau = 2 * Math.PI
const ring = (t, frequency, decay) => Math.sin(tau * t * frequency) * Math.exp(-t * decay)

function renderEffect(kind, frames, seed) {
  const wave = pcm16WaveBuffer(frames,sampleRate,1)
  let low = 0, texture = 0
  for (let frame = 0; frame < frames; frame++) {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
    const noise = seed / 0x80000000 - 1
    low += 0.04 * (noise - low)
    texture += 0.31 * (noise - texture)
    const t = frame / sampleRate
    const progress = frame / frames
    const fade = Math.min(1, t / 0.008, (frames - frame) / (0.035 * sampleRate))
    let sample
    switch (kind) {
      case 'ceramic': sample = 0.43 * ring(t,1750,24) + 0.26 * ring(t,2940,31) + 0.20 * texture * Math.exp(-90 * t); break
      case 'footsteps': {
        const step = t % 0.46
        sample = (1.8 * low + 0.20 * texture + 0.30 * Math.sin(tau * 58 * step)) * Math.exp(-29 * step) * Math.min(1,step / 0.012)
        break
      }
      case 'rain': sample = 0.26 * (noise - low) + 0.70 * texture * Math.abs(noise ** 5); break
      case 'whoosh': sample = (2.3 * low + 0.44 * (texture - low)) * Math.sin(Math.PI * progress) ** 2; break
      case 'impact': sample = 0.55 * Math.sin(tau * (44 * t + 1.15 * (1 - Math.exp(-16 * t)))) * Math.exp(-8 * t) + texture * Math.exp(-36 * t); break
      case 'chime': sample = 0.55 * ring(t,1046.5,6) + 0.25 * ring(t,1568,10) + 0.12 * ring(t,2093,15); break
    }
    wave.writeInt16LE(Math.round(Math.tanh(sample || 0) * fade * 30000),44 + frame * 2)
  }
  return wave
}

export async function prepareCreativeEffect(store, cue) {
  const samples = Math.round(cue.duration * sampleRate)
  const hash = createHash('sha256').update(JSON.stringify([1,cue.kind,samples])).digest('hex')
  const name = 'effect-' + hash.slice(0,32) + '.wav'
  const path = join(store.filesDir,name)
  const info = await stat(path).catch(error=>{ if (error.code !== 'ENOENT') throw error })
  if (!info?.isFile() || info.size !== 44 + samples * 2) {
    const stage = path + '.' + randomUUID() + '.part'
    try {
      await writeFile(stage,renderEffect(cue.kind,samples,Number.parseInt(hash.slice(0,8),16)),{flag:'wx',mode:0o600})
      await rename(stage,path)
    } finally { await rm(stage,{force:true}) }
  }
  return `media-desk/files/${name}`
}
