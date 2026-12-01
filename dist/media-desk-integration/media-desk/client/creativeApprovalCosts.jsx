import React from 'react'
import { t } from './i18n.js'

const cny = new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:6})
const credits = new Intl.NumberFormat('zh-CN')
const unknownNames = {
  video:'视频 {n} 镜', reference:'参考图 {n} 张', keyframe:'分镜首帧 {n} 张', voice:'配音 {n} 段',
  singing:'演唱 {n} 项', music:'原创配乐 {n} 项', poster:'海报 {n} 张', image:'组图 {n} 张',
  review:'画面复核 {n} 次', cutReview:'衔接复核 {n} 次',
}

function priceRange({unit,low,high}) {
  const show = unit === 'cny' ? value=>'¥' + cny.format(value / 1_000_000) : value=>credits.format(value)
  const range = low === high ? show(low) : show(low) + '–' + show(high)
  return unit === 'cny' ? range : t('{cost} 站点积分',{cost:range})
}

export function CreativeApprovalCosts({costs}) {
  if (!costs) return null
  const {totals,unknown,free} = costs
  const unpriced = Object.entries(unknown).filter(([kind])=>Object.hasOwn(unknownNames,kind))
  if (!totals.length && !free && !unpriced.length) return null
  const known = totals.map(priceRange).join(' · ')
  const details = unpriced.map(([kind,n])=>t(unknownNames[kind],{n})).join(t('、'))
  return <section aria-label={t('生成费用预估')}>
    {known && <p><strong>{t(unpriced.length ? '已估算费用' : '本次费用预估')}</strong> · {known}</p>}
    {!known && !unpriced.length && <p><strong>{t('本次生成无需费用')}</strong></p>}
    {!!unpriced.length && <p className="md-muted">{t('{tasks}暂无估价，按实际用量结算。',{tasks:details})}</p>}
  </section>
}
