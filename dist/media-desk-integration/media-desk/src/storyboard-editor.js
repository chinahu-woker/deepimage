import { createHash } from 'node:crypto'
import { VIDEO_PROMPT_LIMIT } from '../../src/h3-video-prompt.js'
import { getShotVideoTask } from './video-versions.js'

const fieldLimits = { shot: 120, visual: 1200, voice: 1200, prompt: VIDEO_PROMPT_LIMIT, seconds: 60 }
const editable = shot => Object.fromEntries(Object.keys(fieldLimits).map(key => [key, shot[key] ?? (key === 'seconds' ? null : '')]))
const conflict = message => Object.assign(new Error(message), { status: 409 })

export function ordinalNumber(token) {
  if (/^\d+$/.test(token)) return Number(token)
  const digits = '零一二三四五六七八九'
  const [tens, ones] = token.replaceAll('两', '二').split('十')
  return ones === undefined ? digits.indexOf(tens) : (tens ? digits.indexOf(tens) : 1) * 10 + digits.indexOf(ones)
}

export function namedShots(text) {
  // Normalize “第1镜到第3镜” and “第1、3、5镜” to the same ordinal expression.
  const ordinals = text.replace(/(?:分镜|镜头)\s*([\d一二两三四五六七八九十]+(?:\s*[至到、和与及～~—–-]\s*[\d一二两三四五六七八九十]+)*)/g, '第$1镜')
    .replace(/(?:分镜|镜头|镜)\s*([至到、和与及～~—–-])\s*(?:第\s*)?(?=[\d一二两三四五六七八九十])/g, '$1')
  const numbers = new Set()
  for (const match of ordinals.matchAll(/第\s*([\d一二两三四五六七八九十]+(?:\s*[至到、和与及～~—–-]\s*(?:第\s*)?[\d一二两三四五六七八九十]+)*)\s*(?:个)?(?:分镜|镜头|镜)/g)) {
    let last
    for (const part of match[1].matchAll(/([至到～~—–-])?\s*(?:第\s*)?([\d一二两三四五六七八九十]+)/g)) {
      const number = ordinalNumber(part[2])
      if (part[1] && last && number > last && number - last <= 60) {
        for (let n = last + 1; n < number; n++) numbers.add(n)
      }
      numbers.add(number)
      last = number
    }
  }
  for (const match of text.matchAll(/\bshot\s*#?([0-9]+)\b/gi)) numbers.add(Number(match[1]))
  return [...numbers]
}

// Read access to adjacent shots for continuity does not make them edit targets.
export function storyboardScope(message, selected = [], referenced = []) {
  const clauses = message.split(/[，,。！？；;!\n]/).map(part => part.trim()).filter(Boolean)
  const suggestions = /检查|评审|评价|分析|建议|看看|review|check|suggest|critique/i
  const edit = /改|编辑|设为|设成|调|缩短|拉长|延长|压缩|润色|重写|换成|替换|删去|去掉|补上|补充|加上|加快|放慢|edit|rewrite|update|change|shorten|revise|replace|set /i
  // Requests for advice can quote a proposed edit (“给我调整节奏的建议”).
  const asksForAdvice = /(?:给|提|有|想听|想要).{0,64}(?:建议|意见|方案)|(?:有何|有什么).*改进|(?:give|offer|suggest|recommend).{0,48}(?:advice|suggestions|changes|improvements)/i
  const edits = clauses.filter(clause => !asksForAdvice.test(clause) && !/^(?:不要|不用|先别|请勿|暂不|别|do not|don't)/i.test(clause)
    && !/如何|怎么|怎样|是否|要不要|能否|how (?:to|would|should)/i.test(clause)
    && edit.test(clause.replace(/(?:修改|改进|改写|调整|编辑|润色)(?:意见|建议|方案)|(?:修改|调整)前后|suggest(?:ed|ions?)? (?:edits|changes)/gi, '')))
  const onlyReview = clauses.some(clause => /(?:只|仅)(?:检查|评审|给.{0,4}建议)|review only/i.test(clause))
  const aboutShots = /分镜|镜头|第.{1,7}镜|景别|storyboard|\bshots?\b/i.test(message) || selected.length > 0 || referenced.length > 0
  const creates = clauses.some(clause => !/不要|不用|别|建议|如何|怎样|怎么|是否|how to|don't|do not/i.test(clause)
    && /生成|创建|重做|出图|制作|剪出|generate|create|render/i.test(clause))
  const review = aboutShots && (onlyReview || suggestions.test(message) && !edits.length && !creates)
  const targetText = edits.join(' ') || message
  const explicit = namedShots(targetText)
  const selectedScope = /选中|所选|selected/i.test(targetText)
  const referencedScope = /引用的?(?:这|那)?(?:镜|分镜|镜头)|referenced shots?/i.test(targetText)
  const deictic = /这(?:一|几|两|个|些)?(?:个)?(?:镜|分镜)|当前(?:镜头|这镜)|this shot|these shots/i.test(targetText)
  let numbers
  if (!explicit.length && (selectedScope || referencedScope || deictic)) {
    numbers = [...new Set([...(selectedScope || !referencedScope ? selected : []), ...(referencedScope || !selectedScope ? referenced : [])])]
  }
  // An explicit edit clause can name a different shot than the current selection.
  if (explicit.length && edits.length && !/其他|所有|全部|剩下|其余|后续|开始|起始|之前|之后|以[前后]|相邻|其后|其前/.test(targetText)) {
    numbers = [...new Set([...explicit, ...(selectedScope ? selected : []), ...(referencedScope ? referenced : [])])]
  }
  return { review, numbers, editing:edits.length > 0 }
}

export function checkStoryboardScope(scope, edits) {
  if (scope?.review) throw new Error('本轮只评审分镜，画布内容未修改。')
  if (scope?.numbers && (!Array.isArray(edits) || edits.some(edit => !scope.numbers.includes(edit?.number)))) {
    throw new Error('本次修改超出指定的镜头，请确认要编辑的镜号。')
  }
}

// A revision describes the editable storyboard and source timing. Media polling does not invalidate a read.
export function storyboardRevision(project) {
  return createHash('sha256').update(JSON.stringify([project?.ratio, project?.seconds, project?.style, project?.characters,
    (project?.shots || []).map(shot => [editable(shot), shot.referenceRange, ...(shot.soundEffects?.length ? [shot.soundEffects] : [])]),
    ...(project?.shots?.some(shot=>shot.storyboardKey) ? [project.shots.map(shot=>shot.storyboardKey)] : []),
    ...(project?.visualDesign ? [project.visualDesign, (project.shots || []).map(shot => shot.visualRefs)] : []),
    ...(project?.voiceDirections ? [project.voiceDirections] : []),
    ...(project?.musicVideo ? [project.musicVideo,project.musicVideoTrack?.src] : []),
    ...(project?.shots?.some(shot=>shot.continueFromPrevious) ? [project.shots.map(shot=>Boolean(shot.continueFromPrevious))] : []),
    ...(project?.shots?.some(shot=>shot.sourceClip) ? [project.shots.map(shot=>shot.sourceClip || null)] : []),
    ...(project?.shots?.some(shot=>Array.isArray(shot.referenceMaterials)) ?
      [project.shots.map(shot=>shot.referenceMaterials?.map(({kind,src})=>[kind,src]) ?? null)] : [])])).digest('hex').slice(0, 24)
}

export function projectStoryboard(item) {
  if (item?.videoProject?.shots?.length || !item?.production?.shots?.length) return item?.videoProject
  return { ...item.videoProject, characters: item.production.characters, shots: item.production.shots, source: 'production' }
}

function projectOf(state, itemId) {
  const project = projectStoryboard(state.items.find(row => row.id === itemId))
  if (!project?.shots?.length) throw new Error('当前项目还没有分镜。')
  return project
}

export function checkedStoryboardEdits(shots, edits) {
  if (!Array.isArray(edits) || !edits.length || edits.length > shots.length) throw new Error('请选择要编辑的镜头。')
  const seen = new Set()
  return edits.map(edit => {
    const { number, fields } = edit || {}
    const shot = Number.isInteger(number) && number > 0 && shots[number - 1]
    if (!shot || seen.has(number)) throw new Error('镜号不存在或重复。')
    seen.add(number)
    if (!fields || typeof fields !== 'object' || Array.isArray(fields) || !Object.keys(fields).length) throw new Error('没有收到可保存的分镜修改。')
    const changes = []
    for (const [field, value] of Object.entries(fields)) {
      if (!Object.hasOwn(fieldLimits, field)) throw new Error('无法修改此分镜字段。')
      if (field === 'seconds' ? !Number.isInteger(value) || value < 1 || value > 60
        : typeof value !== 'string' || value.trim().length > fieldLimits[field]) throw new Error('第 ' + number + ' 镜的字段格式或长度无效。')
      const before = shot[field] ?? (field === 'seconds' ? null : '')
      const after = typeof value === 'string' ? value.trim() : value
      if (before !== after) changes.push({ field, before, after })
    }
    return { number, changes }
  })
}

export async function patchStoryboard(store, itemId, revision, edits) {
  return store.mutate('编辑项目分镜', state => {
    const project = projectOf(state, itemId)
    if (storyboardRevision(project) !== revision) throw conflict('分镜已被修改。本次编辑未保存，请查看最新分镜后再试。')
    const patches = checkedStoryboardEdits(project.shots, edits)
    // Validate the complete batch before changing any of its shots.
    for (const { number } of patches) {
      const shot = project.shots[number - 1]
      if (project.source === 'production' && ['pending', 'running'].includes(shot.status)) throw conflict('第 ' + number + ' 镜画稿正在生成，请等任务结束后再编辑。')
      if (['queued', 'submitting', 'processing', 'waiting', 'unknown'].includes(getShotVideoTask(shot)?.status)) throw conflict('第 ' + number + ' 镜正在生成，请等任务结束后再编辑。')
    }
    for (const { number, changes } of patches) {
      const shot = project.shots[number - 1]
      if (shot.video?.status === 'ready' && !shot.video.visualPrompt && changes.some(row => ['visual', 'prompt'].includes(row.field))) {
        shot.video.visualPrompt = shot.prompt || shot.visual
      }
      for (const { field, after } of changes) shot[field] = after
    }
    return patches.filter(patch => patch.changes.length).map(patch => {
      const shot = project.shots[patch.number - 1]
      return { ...patch, imagePrompt: shot.visual || shot.prompt, videoPrompt: shot.prompt || shot.visual, seconds: shot.seconds }
    })
  }, { undoable: false })
}

export function storyboardEditor(store, itemId) {
  let readRevision
  const readNumbers = new Set()
  return {
    async read({ view = 'detail', numbers, start = 1, count = 5 }) {
      const project = projectOf(await store.read(), itemId)
      const total = project.shots.length
      if (view === 'outline') {
        return { total, ...(project.source && { source: project.source }), shots: project.shots.map((shot, index) => ({ number: index + 1, shot: shot.shot, seconds: shot.seconds,
          visual: (shot.visual || shot.prompt || '').slice(0, 120), voice: shot.voice?.slice(0, 100) })) }
      }
      if (view !== 'detail') throw new Error('请选择分镜总览或分镜详情。')
      if (numbers === undefined) {
        if (!Number.isInteger(start) || start < 1 || start > total || !Number.isInteger(count) || count < 1 || count > 12) throw new Error('请按实际镜号读取，每次最多 12 镜。')
        numbers = Array.from({ length: Math.min(count, total - start + 1) }, (_, index) => start + index)
      }
      if (!Array.isArray(numbers) || !numbers.length || numbers.length > 12 || numbers.some(n => !Number.isInteger(n) || n < 1 || n > total)) throw new Error('所选镜号超出当前分镜范围，每次最多读取 12 镜。')
      const revision = storyboardRevision(project)
      if (readRevision !== revision) readNumbers.clear()
      readRevision = revision
      const shots = [...new Set(numbers)].map(number => {
        readNumbers.add(number)
        const shot = project.shots[number - 1]
        return { number, ...editable(shot), referenceRange: shot.referenceRange, videoStatus: getShotVideoTask(shot)?.status || shot.video?.status }
      })
      return { revision, total, ...(project.source && { source: project.source }), shots }
    },
    async patch({ revision, edits }) {
      if (!readRevision || revision !== readRevision || !Array.isArray(edits) || edits.some(edit => !readNumbers.has(edit?.number))) throw conflict('请先读取本次要修改的每一镜，并使用返回的同一分镜版本。')
      return patchStoryboard(store, itemId, revision, edits)
    },
  }
}

export function shotReceipt({ number, changes }) {
  return { kind: 'workspace', target: 'shot:' + (number - 1), text: '查看第 ' + number + ' 镜', changes }
}
