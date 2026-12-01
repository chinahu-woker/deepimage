export function pcm16WaveBuffer(samples, sampleRate, channels) {
  const frameBytes = channels * 2
  const contentBytes = samples * frameBytes
  const out = Buffer.alloc(44 + contentBytes)
  out.write('RIFF')
  out.writeUInt32LE(out.length - 8,4)
  out.write('WAVEfmt ',8)
  out.writeUInt32LE(16,16)
  out.writeUInt16LE(1,20)
  out.writeUInt16LE(channels,22)
  out.writeUInt32LE(sampleRate,24)
  out.writeUInt32LE(sampleRate * frameBytes,28)
  out.writeUInt16LE(frameBytes,32)
  out.writeUInt16LE(16,34)
  out.write('data',36)
  out.writeUInt32LE(contentBytes,40)
  return out
}
