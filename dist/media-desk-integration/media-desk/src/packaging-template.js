export function drawPackagingOverlay(canvas, {width,height,template,cues}, seconds) {
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  const unit = Math.min(width,height) / 720
  const pad = 36 * unit
  const font = [template.font,'PingFang SC','Microsoft YaHei','sans-serif'].filter(Boolean).map(name => name === 'sans-serif' ? name : '"' + name + '"').join(',')
  function lines(text,size,limit) {
    context.font = '600 ' + size + 'px ' + font
    return text.split('\n').flatMap(source => {
      const rows = []
      let line = ''
      for (const character of source) {
        if (line && context.measureText(line + character).width > limit) { rows.push(line); line = '' }
        line += character
      }
      rows.push(line)
      return rows
    }).slice(0,4)
  }
  function label(text,y,size,alpha,accent) {
    if (!text) return
    const rows = lines(text,size,width - pad * 3)
    const boxWidth = Math.max(...rows.map(row => context.measureText(row).width)) + pad
    const lineHeight = size * 1.28
    const boxHeight = lineHeight * rows.length + pad
    context.globalAlpha = alpha
    context.fillStyle = template.kind === 'ui' ? '#131923' : 'rgba(10,14,22,.82)'
    context.fillRect(pad,y,boxWidth,boxHeight)
    if (accent) {
      context.fillStyle = template.color
      context.fillRect(pad,y,Math.max(2,boxWidth * accent),4*unit)
    }
    context.fillStyle = '#fff'
    context.textBaseline = 'top'
    rows.forEach((row,index) => context.fillText(row,pad * 1.5,y + pad/2 + index * lineHeight))
    context.globalAlpha = 1
  }
  const fraction = Math.min(1,Math.max(0,seconds * 5))
  const active = template.title && seconds < template.titleSeconds
  if (active) {
    const progress = template.kind === 'ui' ? Math.min(1,seconds/template.titleSeconds) : 1
    label(template.title,template.kind === 'lowerThird' ? height * .67 : height * .12 + (1-fraction)*18*unit,
      (template.kind === 'title' ? 56 : 31) * unit,fraction,progress)
  }
  const cue = cues.find(row => seconds >= row.start && seconds < row.end)
  if (cue) label(cue.text,height * .77,30 * unit,Math.min(1,(seconds - cue.start) * 12 + .25),0)
}
