import { namedShots } from './storyboard-editor.js'

const qualifier = /^(?:请|帮我|然后|并且|并|但是|但|不过|让|把|将|现在|(?:当前|这份|分镜)草案(?:中)?|草案中|方案中|本批|本次)\s*/
const tail = /^(?:从|用|使用|接(?:上|着)?|以)\s*(上一(?:个)?镜(?:头)?|第\s*[\d一二两三四五六七八九十]+\s*(?:镜头|镜))的?(?:最后一帧|尾帧)(?:(?:作为|当作|做|为|作)首帧|开始|续拍|接着拍|继续(?:生成|拍摄|拍)?)?$/
const remove = /^(?:(?:取消|关闭|去掉|不用|不使用|不要(?:用|使用)?|别(?:用|使用)?)(?:上一镜的?)?尾帧(?:衔接|续拍)?|(?:分别|独立|单独)(?:生成|制作|拍摄))$/
const all = /^(?:(?:各|所有)(?:镜头|分镜|镜)|逐镜|每(?:个)?(?:镜头|分镜|镜)|后续(?:每个|每|所有)?镜(?:头)?|第\s*[\d一二两三四五六七八九十]+\s*(?:镜头|镜))\s*(?:的)?\s*/

export function continuityInstructions(message) {
  const directives = []
  const spans = []
  const remainder = message.replace(/[^，,。；;！!？?\n]+/g,(raw,index)=>{
    if (/[？?]/.test(message[index + raw.length] || '')) return raw
    let clause = raw.trim()
    while (qualifier.test(clause)) clause = clause.replace(qualifier,'')
    const selection = all.exec(clause)?.[0]
    const command = selection ? clause.slice(selection.length) : clause
    const source = selection && tail.exec(command)
    if (!source && (!remove.test(command) || !selection && !/尾帧/.test(command))) return raw
    const [number] = namedShots(selection || '')
    const [previous] = source ? namedShots(source[1]) : []
    directives.push({number,previous,enabled:Boolean(source)})
    spans.push([index,index + raw.length])
    return ' '.repeat(raw.length)
  })
  return {directives,remainder,spans}
}

export function continuityEdits(shots,directives) {
  const edits = shots.map(()=>({}))
  for (const {number,previous,enabled} of directives) {
    if (number != null && (!Number.isSafeInteger(number) || number < 2 || number > shots.length) ||
        previous != null && (number == null || previous !== number - 1)) {
      throw Object.assign(new Error('尾帧衔接请指定第 2 镜以后的镜头，并使用它紧邻的上一镜。'),{status:400})
    }
    if (enabled && shots.length < 2) throw Object.assign(new Error('尾帧衔接至少需要两镜。'),{status:400})
    for (let index = 1; index < shots.length; index++) {
      if (number == null || number === index + 1) edits[index] = {continueFromPrevious:enabled,continuityReason:undefined}
    }
  }
  return edits
}
