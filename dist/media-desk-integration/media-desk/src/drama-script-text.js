export function formatDramaScriptText(script) {
  if (!script || typeof script !== 'object') return ''
  if (typeof script.scriptText === 'string' && script.scriptText.trim()) return script.scriptText.trim()
  const header = [
    script.title && `# ${script.title}`,
    script.logline && `核心冲突：${script.logline}`,
    [script.ratio && `画幅：${script.ratio}`, script.totalSeconds && `总时长：约 ${script.totalSeconds} 秒`, script.pacing && `节奏：${script.pacing}`].filter(Boolean).join(' · '),
  ].filter(Boolean).join('\n')
  const acts = Array.isArray(script.acts) && script.acts.length
    ? script.acts.map((act, idx) => {
      const actTitle = `## 第 ${act?.act ?? idx + 1} 幕${act?.title ? ' · ' + act.title : ''}${act?.goal ? '（' + act.goal + '）' : ''}`
      const scenes = (Array.isArray(act?.scenes) ? act.scenes : []).map((scene, sIdx) => [
        `### 场次 ${sIdx + 1}：${scene?.scene || '未命名场景'}${scene?.seconds ? `（${scene.seconds}s）` : ''}`,
        Array.isArray(scene?.characters) && scene.characters.length ? `出场：${scene.characters.join('、')}` : '',
        scene?.beat ? `动作与转折：${scene.beat}` : '',
        ...(Array.isArray(scene?.dialogue) ? scene.dialogue.filter(Boolean).map(d => `${d.speaker || '对白'}：${d.line || ''}`) : []),
      ].filter(Boolean).join('\n')).join('\n\n')
      return [actTitle, scenes].filter(Boolean).join('\n\n')
    }).join('\n\n')
    : (Array.isArray(script.scenes) ? script.scenes : []).map((scene, sIdx) => [
      `### 场次 ${sIdx + 1}：${scene?.scene || '未命名场景'}${scene?.seconds ? `（${scene.seconds}s）` : ''}`,
      scene?.beat ? `动作与转折：${scene.beat}` : '',
      ...(Array.isArray(scene?.dialogue) ? scene.dialogue.filter(Boolean).map(d => `${d.speaker || '对白'}：${d.line || ''}`) : []),
    ].filter(Boolean).join('\n')).join('\n\n')
  return [header, acts].filter(Boolean).join('\n\n').trim()
}
