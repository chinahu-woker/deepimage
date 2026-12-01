import { createHash } from 'node:crypto'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { generateAgentAsset, recordGeneratedMaterial } from './agent-media.js'
import { storyboardRevision } from './storyboard-editor.js'

export const visualAssetKey = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,32)
export const visualAssetRouteKey = asset => asset && visualAssetKey([asset.provider,asset.accountId,asset.ratio,asset.sizeTier || '1K',asset.expectedImage])
const uncertain = message => Object.assign(new Error(message), { visualAssetPending:true })
const rejected = message => Object.assign(new Error(message), { definiteRejection:true })
const changedSeriesRoute = () => rejected('本剧共用参考图已按另一条生成线路确认，请刷新预览并核对已有参考图。')

function activeSubmission(record) {
  if (record.status !== 'submitting' || !Number.isInteger(record.pid) || record.pid <= 0 ||
      !(Date.now() - record.startedAt < 300_000)) return false
  try { process.kill(record.pid,0); return true }
  catch (error) { return error.code !== 'ESRCH' }
}

export function creativeVisualAssets(store, desk) {
  const pending = new Map()

  async function generatedFile(asset) {
    const base = 'visual-' + asset.id
    for (const ext of ['.png','.jpg','.jpeg','.webp','.gif']) {
      const name = base + ext
      const file = await stat(join(store.filesDir, name)).catch(error => {
        if (error.code !== 'ENOENT') throw error
      })
      if (file?.isFile() && file.size) return 'media-desk/files/' + name
    }
  }

  async function recover(itemId,asset,approval,guard) {
    const item = (await store.read()).items.find(row=>row.id === itemId)
    const prior = item?.creativeVisualAssets?.[asset.id]
    if (!prior) return
    if (asset.seriesKey && prior.routeKey && prior.routeKey !== visualAssetRouteKey(asset) && prior.status !== 'failed') throw changedSeriesRoute()
    const src = await generatedFile(asset)
    if (!src) return
    if (asset.recordInMaterials !== false) await recordGeneratedMaterial(store,itemId,{src,title:asset.title,kind:'image',guard})
    await store.mutate('恢复视觉参考图',state=>{
      const item = state.items.find(row=>row.id === itemId)
      if (!item) return
      const records = item.creativeVisualAssets ||= {}
      records[asset.id] = {approval:records[asset.id]?.approval || approval,status:'completed',
        ...(records[asset.id]?.routeKey && {routeKey:records[asset.id].routeKey})}
    },{undoable:false})
    return src
  }

  async function run(itemId, asset, approval, revision, {images,beforeGenerate} = {}) {
    const itemById = state => state.items.find(item => item.id === itemId)
    const checkAccount = () => {
      if (asset.accountId !== desk.activeCatalog?.()?.id) throw rejected('生图中转账户已切换，请重新预览。')
    }
    const guard = typeof revision === 'function' ? revision : item => storyboardRevision(item.videoProject) === revision
    checkAccount()
    let src = await recover(itemId,asset,approval,guard)
    if (src) return src
    const decision = await store.mutate('登记视觉参考图任务', state => {
      const item = itemById(state)
      if (!item || !guard(item,state)) throw rejected('视觉设定或分镜已更新，请重新预览。')
      const records = item.creativeVisualAssets ||= {}
      const prior = records[asset.id]
      if (prior && (prior.status !== 'failed' || prior.approval === approval)) {
        if (asset.seriesKey && prior.routeKey && prior.routeKey !== visualAssetRouteKey(asset)) throw changedSeriesRoute()
        return { prior }
      }
      if (!asset.expectedImage && !prior && state.items.some(other=>other.id !== itemId && other.creativeVisualAssets?.[asset.id])) {
        throw rejected('这张旧参考图属于其他项目，请更新当前项目的生成预览。')
      }
      records[asset.id] = { approval, status:'submitting',pid:process.pid,startedAt:Date.now(),
        ...(asset.seriesKey && {routeKey:visualAssetRouteKey(asset)}) }
      return {}
    },{ undoable:false })

    if (decision.prior) {
      const { status, error } = decision.prior
      if (status === 'failed') throw rejected(error)
      if (status === 'completed') throw rejected('已生成的视觉参考图文件不可读取，请恢复项目素材。')
      if (activeSubmission(decision.prior) && beforeGenerate) {
        throw Object.assign(new Error('共享参考图正在生成。'),{visualAssetInFlight:true})
      }
      throw uncertain(error || '视觉参考图的提交结果待核对，请查看中转站的生图任务。')
    }
    const settle = (status, error) => store.mutate('记录视觉参考图进度', state => {
      const record = itemById(state)?.creativeVisualAssets?.[asset.id]
      if (record?.approval === approval) Object.assign(record,{status,error})
    },{ undoable:false })
    try {
      checkAccount()
      const state = await store.read()
      const item = itemById(state)
      if (!item || !guard(item,state)) throw rejected('视觉设定已更新，请重新确认。')
      src = await generateAgentAsset(store,desk,{ id:itemId, kind:'image', provider:asset.provider,
        title:asset.title, prompt:asset.prompt, ratio:asset.ratio, sizeTier:asset.sizeTier, guard, fileId:'visual-' + asset.id,expectedImage:asset.expectedImage,
        images,beforeGenerate,recordInMaterials:asset.recordInMaterials })
    } catch (error) {
      const definite = error.definiteRejection || [400,401,403,404,413,415,422].includes(error.httpStatus || error.status) ||
        /选择可用的图片模型/.test(error.message)
      const message = (error.message || '参考图生成失败。').slice(0,400)
      if (error.paused) {
        await store.mutate('停止未提交的视觉参考图',state=>{
          const records = itemById(state)?.creativeVisualAssets
          if (records?.[asset.id]?.approval === approval && records[asset.id].status === 'submitting') delete records[asset.id]
        },{undoable:false})
        throw error
      }
      await settle(definite ? 'failed' : 'unknown', message)
      if (definite) throw rejected(`「${asset.title}」：${message}`)
      throw uncertain(`「${asset.title}」提交结果待核对。${message}`)
    }
    await settle('completed')
    return src
  }

  return {
    generatedFile,
    recover,
    async ensure(itemId, asset, approval, revision, options) {
      const key = itemId + '/' + asset.id
      const route = asset.seriesKey && visualAssetRouteKey(asset)
      if (!pending.has(key)) {
        const work = run(itemId,asset,approval,revision,options).finally(() => pending.delete(key))
        pending.set(key,{route,work})
      }
      const job = pending.get(key)
      if (route && job.route !== route) throw changedSeriesRoute()
      return job.work
    },
    async recoverable(item, assets) {
      for (const asset of (assets || []).filter(row => !row.file)) {
        const record = item.creativeVisualAssets?.[asset.id]
        if (record && record.status !== 'failed' && !await generatedFile(asset)) return false
      }
      return true
    },
  }
}
