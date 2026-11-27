import RecordHome from './record/RecordHome'

export default function ProductHome() {
  const audioUrl = process.env.DEEPOPERATION_HOME_AUDIO_URL ?? '/audio/i-do.m4a'
  const audioTrack = process.env.DEEPOPERATION_HOME_AUDIO_TRACK || '莫文蔚 · I Do'

  return <RecordHome audioUrl={audioUrl} audioTrack={audioTrack} />
}
