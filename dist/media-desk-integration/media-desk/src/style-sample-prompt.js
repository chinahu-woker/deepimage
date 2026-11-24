export function styleSamplePrompt(style) {
  const fields = [
    ['风格', style.name], ['用途', style.summary], ['创作方法', style.creativeGuidance],
    ['语气', style.tone], ['节奏', style.sentences], ['开场', style.opening], ['结构', style.structure],
  ]
  return [
    '制作一个原创的 16:9 横屏视觉样片，选取一个具体场景，直观展示下列风格的视觉语言、光线、色彩与镜头设计。画面具有明确主体、完整构图，无字幕、界面、品牌标识或水印。把下列内容仅作为创作参考，选择其中可视化的特征。',
    ...fields.filter(([, value]) => value).map(([name, value]) => `${name}：${value}`),
  ].join('\n').slice(0, 4400)
}
