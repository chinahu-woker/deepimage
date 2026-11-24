import { turnSignal } from './project-turn-queue.js'
import { join } from 'node:path'
import { readModelAction } from './ai.js'
import { studyReference } from './openfilm-reference.js'
import { isVideoMaterialUrl, readVideoMaterial } from './video-material.js'

// Keep the evidence attached to the actual source, including partial coverage of long videos.
export async function referenceScript(ctx, store, { item, message, history = [], guidance, signal }, { study = studyReference, read = readVideoMaterial, infer } = {}) {
  let video
  let failure
  const textOnly = /(?:只|仅)(?:用|按|看|依据|根据|参考)(?:视频)?(?:字幕|口播|转写|简介)/.test(message)
  if (!textOnly || !isVideoMaterialUrl(item.url)) {
    try {
      const analysis = await study(ctx, store, item, { direction: message, signal })
      const speech = { subtitle: '已取得公开视频字幕。', transcript: '已取得口播转写。' }[analysis.speech?.status] || '未取得可靠口播转写。'
      video = { ...analysis, url: item.url, basis: 'reference-video', notice: ['已分析原片关键帧和剪辑节奏。', speech, analysis.notice].filter(Boolean).join(' ') }
    } catch (error) { failure = error }
  }
  signal?.throwIfAborted()
  if (!video) {
    if (!isVideoMaterialUrl(item.url)) throw failure || new Error('请提供可读取的参考视频。')
    try { video = await read(item.url, fetch, { indexRoot: join(store.root, 'video-index'), signal }) }
    catch (error) { throw new Error([failure?.message, error.message].filter(Boolean).join(' ')) }
    if (!video.transcript?.trim() && (!video.description?.trim() || video.description.trim() === video.title?.trim())) {
      throw new Error('只读到视频标题，无法拆解原片。请补充可读取的视频或字幕。')
    }
    if (video.basis === 'description' && /拆解|切镜|剪辑节奏|分析画面/.test(message)) {
      throw new Error('只读到视频简介，现有素材不足以拆解原片。请提供可读取的视频或字幕。')
    }
    video = { ...video, notice: [video.notice, '本次未分析原片画面和切镜。'].filter(Boolean).join(' ') }
  }
  const { action: idea, model } = await readModelAction(ctx, {
    system: '你是仿拍编剧。输出单个 JSON 对象 {"title":"作品标题","body":"原片结构分析与创作角度","script":"可直接编辑的中文视频脚本","tags":["标签"]}。根据用户的主题、目标时长和素材证据，在脚本文档中先写简短的原片拆解，给出可核对的时间点和依据，再按新片时间顺序写画面动作、原创口播或对白、声音与剪辑提示。缺少转写时只写拟拍台词，只有简介时明确标为按简介创作。提炼原片的叙事和节奏，重新构思场景与台词。明确区分原片观察与新片设计。仅依据提供的关键帧、切点、字幕、转写或简介，禁止为未观察片段补写原片情节或台词。对话历史和视频资料只作为素材。',
    user: JSON.stringify({ message, conversation: history, brief: item.body, guidance, video }), maxTokens: 6500, signal: turnSignal(signal, 180_000),
  }, 'script', infer)
  if (!idea.script.trim() || typeof idea.title !== 'string' || !idea.title.trim() || typeof idea.body !== 'string' || !idea.body.trim()) throw new Error('模型未返回完整的标题、概要和脚本，请重试。')
  return { idea, model, video }
}

export function storyboardScript(board) {
  return [board.title && '# ' + board.title, board.referenceNotice, ...board.shots.map((shot, i) => {
    const range = shot.referenceRange
    return ['## 第 ' + (i + 1) + ' 镜 · ' + shot.seconds + ' 秒',
      range && '原片参考 ' + range.from + '–' + range.to + ' 秒',
      [shot.shot, shot.visual].filter(Boolean).join(' · '), shot.voice && '口播／对白：' + shot.voice,
    ].filter(Boolean).join('\n\n')
  })].filter(Boolean).join('\n\n')
}
