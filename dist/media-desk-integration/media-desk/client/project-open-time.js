import { t } from './i18n.js'

const storageKey=id=>'deepoperation.project-opened.'+id

export function rememberProjectOpen(id) {
  try { localStorage.setItem(storageKey(id),String(Date.now())) } catch {}
}

export function projectOpenedAt(item) {
  let saved
  try { saved=Number(localStorage.getItem(storageKey(item.id))) } catch {}
  return [saved,item.lastOpenedAt,item.updatedAt,item.createdAt]
    .map(value=>typeof value === 'number' ? value : Date.parse(value))
    .find(value=>Number.isFinite(value) && value>0)
}

export function projectOpenLabel(at,now=Date.now()) {
  if(!Number.isFinite(at))return t('尚未打开')
  const minutes=Math.max(0,Math.floor((now-at)/60000))
  if(minutes<1)return t('刚刚打开')
  if(minutes<60)return t('{n}分钟前打开',{n:minutes})
  if(minutes<1440)return t('{n}小时前打开',{n:Math.floor(minutes/60)})
  return t('{n}天前打开',{n:Math.floor(minutes/1440)})
}
