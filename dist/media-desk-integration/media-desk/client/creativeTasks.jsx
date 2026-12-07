import React from 'react'
import { getDesk, loadDesk, openProjectChat, request } from './desk.js'
import { t } from './i18n.js'
import { Dialog, Icon } from './ui.jsx'

const statusLabels = {
  active:'进行中', approval:'待确认', attention:'需要处理', completed:'已完成', paused:'已暂停', abandoned:'已放弃',
}
const kindLabels = {
  video:'分镜视频', workflow:'工作流批次', images:'组图', audio:'音频制作任务', batch:'视频方案批次',
  export:'成片导出', videoNode:'视频节点', imageNode:'图片节点', audioNode:'音频节点', workflowNode:'工作流节点',
  photoEdit:'图片修改', videoEdit:'剪辑片段修改',
}
const matchingStatus = (row,status) => !status || row.status === status || status === 'active' && row.active
const searchKey = value => value.trim().normalize('NFKC').toLowerCase()

function useTaskOrigin(itemId,beforeNavigate,onOpened) {
  const [navigationError,setNavigationError] = React.useState('')
  const [opening,setOpening] = React.useState(false)
  const mounted = React.useRef(false)
  const navigating = React.useRef(false)
  const origin = React.useRef({focusId:getDesk().focusId,view:getDesk().view})
  React.useEffect(()=>{
    mounted.current = true
    return ()=>{ mounted.current = false }
  },[])
  const currentScope = () => mounted.current && (itemId ? getDesk().focusId===itemId : getDesk().focusId===origin.current.focusId && getDesk().view===origin.current.view)
  async function openOrigin(destination) {
    if (navigating.current) return
    navigating.current = true
    setOpening(true)
    setNavigationError('')
    try {
      const exists = () => {
        const item = getDesk().state?.items.find(row=>row.id === destination.itemId && !row.archived)
        return item && (destination.threadId === 'main' || item.chatThreads?.some(row=>row.id === destination.threadId))
      }
      if (!exists()) await loadDesk()
      if (!currentScope()) return
      if (!exists()) throw new Error(t('原任务所在项目或对话暂不可用。'))
      await beforeNavigate?.(destination)
      if (!currentScope()) return
      if (!openProjectChat(destination.itemId,destination.threadId,destination)) throw new Error(t('原任务所在项目或对话暂不可用。'))
      onOpened?.(false)
    } catch (error) {
      if (mounted.current) setNavigationError(error.message)
    } finally {
      navigating.current = false
      if (mounted.current) setOpening(false)
    }
  }

  return {opening,navigationError,openOrigin}
}

const laneLabels = {storyboard:'分镜策划',visuals:'视觉素材',shots:'镜头生成',audio:'配音与音轨',
  review:'成片复核',editing:'FreeCut 剪辑组',delivery:'成片与交付包'}

function TaskRow({row,onOpen,opening,onAbandon,targeted}) {
  const [confirming,setConfirming]=React.useState(null)
  const [saving,setSaving]=React.useState(false)
  const [error,setError]=React.useState('')
  const submitting=React.useRef(false)
  const element=React.useRef(null)
  React.useEffect(()=>{if(targeted){element.current?.scrollIntoView({block:'nearest'});element.current?.focus({preventScroll:true})}},[targeted])
  async function abandon(){
    if(submitting.current)return
    submitting.current=true;setSaving(true);setError('')
    try{await onAbandon(row,confirming === 'notAccepted');setConfirming(null)}
    catch(failure){setError(failure.message)}
    finally{submitting.current=false;setSaving(false)}
  }
  const kind = t(kindLabels[row.kind])
  const label = row.status === 'active' && row.waitingForCanvas ? '等待原画布连接' : statusLabels[row.status]
  const meta = [row.project,row.title && kind,t(label),!row.lanes?.length && row.total > 1 && t('{ready}/{total} 已完成',{ready:row.done,total:row.total}),
    row.status !== 'active' && row.active && t('还有步骤在后台运行'),
    !row.title && row.at > 0 && new Date(row.at).toLocaleString()].filter(Boolean).join(' · ')
  return <li ref={element} tabIndex={targeted ? -1 : undefined} className={targeted ? 'md-task-target' : undefined}>
    <div className="md-delivery-summary md-creative-task-summary">
      <strong>{row.title || kind}</strong>
      <small className="md-muted">{meta}</small>
      {row.taskId && <small className="md-muted">{[row.canvasId?.replace(/\.json$/i,''),row.model,row.canLocate===false && t('原节点不可定位')].filter(Boolean).join(' · ')}</small>}
      {row.taskId && row.at>0 && <small className="md-muted">{new Date(row.at).toLocaleString()}{row.autoAbandoned && ' · '+t('失败后自动放弃')}</small>}
      {row.error && <small className="md-msg-error">{row.error}</small>}
      {Boolean(row.lanes?.length) && <dl className="md-task-lanes" aria-label={t('创作环节')}>
        {row.lanes.map(lane=><div key={lane.kind} className={lane.status === 'attention' ? 'needs-attention' : undefined}>
          <dt>{t(laneLabels[lane.kind])}</dt>
          <dd>{lane.total > 1 && t('{ready}/{total} 已完成',{ready:lane.done,total:lane.total}) + ' · '}{t(statusLabels[lane.status])}
            {lane.error && lane.error !== row.error && <small>{lane.error}</small>}</dd>
        </div>)}
      </dl>}
    </div>
    <div className="md-task-actions">
      {onAbandon && confirming && <>
        <small>{t(confirming === 'notAccepted' ? '请先在服务商核对原请求，确认未接单且未扣费。此操作只允许重新生成，不会提交新请求。' : '放弃后停止本地等待，保留已有素材。服务商可能已接单或扣费。')}</small>
        <button type="button" className="md-btn is-small" disabled={saving} onClick={()=>setConfirming(null)}>{t('返回')}</button>
        <button type="button" className="md-btn is-small" disabled={saving} onClick={abandon}>{t(saving ? '正在确认…' : confirming === 'notAccepted' ? '确认未受理' : '确认放弃')}</button>
      </>}
      {!confirming && onAbandon && row.canConfirmNotAccepted && <button type="button" className="md-btn is-small" onClick={()=>{setError('');setConfirming('notAccepted')}}>{t('核对后允许重试')}</button>}
      {!confirming && onAbandon && row.canAbandon && <button type="button" className="md-btn is-small" onClick={()=>{setError('');setConfirming('abandon')}}>{t('放弃任务')}</button>}
      {row.canLocate!==false && !confirming && <button type="button" className="md-btn is-small" disabled={opening} onClick={()=>onOpen(row.destination)}>{t(row.taskId ? '定位节点' : '查看原任务')}</button>}
      {error && <small className="md-msg-error" role="alert">{error}</small>}
    </div>
  </li>
}

const progressLabels = {workbench:'工作台任务进度',project:'本项目任务进度',conversation:'本对话任务进度',canvas:'本画布任务进度'}

export function CreativeTaskProgress({message,beforeNavigate}) {
  const {opening,navigationError,openOrigin} = useTaskOrigin(message.itemId,beforeNavigate)
  const {area,filter,capturedAt,total,rows} = message.creativeTaskProgress
  return <section className="md-task-progress" aria-label={t(progressLabels[area])}>
    <strong>{t(progressLabels[area])}</strong>
    <p className="md-muted">{t('截至 {time}',{time:new Date(capturedAt).toLocaleString()})}
      {filter && ' · ' + t(filter === 'unfinished' ? '未完成' : statusLabels[filter])}</p>
    {navigationError && <p className="md-msg-error" role="alert">{navigationError}</p>}
    {rows.length ? <div className="md-delivery-results"><ul>{rows.map(row=><TaskRow key={row.id} row={row} opening={opening} onOpen={openOrigin} />)}</ul></div>
      : <p className="md-muted">{t('没有符合条件的创作任务。')}</p>}
    {total > rows.length && <p className="md-muted">{t('共 {total} 项，当前显示 {shown} 项',{total,shown:rows.length})}</p>}
  </section>
}

export function CreativeTasks({itemId,targetId,onClose,beforeNavigate}) {
  const [tasks,setTasks] = React.useState(null)
  const [query,setQuery] = React.useState('')
  const [status,setStatus] = React.useState('')
  const [refresh,setRefresh] = React.useState(0)
  const [notice,setNotice]=React.useState('')
  const sequence=React.useRef(0)
  const [readError,setReadError] = React.useState('')
  const {opening,navigationError,openOrigin} = useTaskOrigin(itemId,beforeNavigate,onClose)
  React.useEffect(()=>{
    let live = true
    let timer
    async function read() {
      try {
        const epoch=sequence.current
        const result = await request('chat/tasks'+(itemId ? '?itemId='+encodeURIComponent(itemId) : ''))
        if (live && epoch===sequence.current) { setTasks(result.tasks); setReadError('');if(itemId && result.tasks.some(row=>row.waitingForNode && !row.abandoned))window.dispatchEvent(new CustomEvent('studio:recover-generations',{detail:{projectId:itemId}})) }
      } catch (error) {
        if (live) setReadError(error.message)
        if (error.status === 403) return
      }
      if (live) timer = setTimeout(read,4000)
    }
    read()
    return ()=>{ live = false; clearTimeout(timer) }
  },[itemId,refresh])

  async function abandon(row,confirmedNotAccepted) {
    const receipt=await request('chat/tasks/abandon',{itemId:row.destination.itemId,taskId:row.taskId,confirmedNotAccepted})
    sequence.current++
    setTasks(rows=>rows.map(task=>task.id===row.id ? {...task,status:'abandoned',active:false,canAbandon:false,abandoned:true,
      canConfirmNotAccepted:!receipt.retryAllowed && task.canConfirmNotAccepted,error:!receipt.retryAllowed && task.canConfirmNotAccepted ? task.error : ''} : task))
    setNotice(t(receipt.retryAllowed ? '「{name}」可以重新生成' : '已放弃「{name}」',{name:row.title || t(kindLabels[row.kind])}))
    window.dispatchEvent(new CustomEvent('studio:task-abandoned',{detail:receipt}))
    setRefresh(value=>value+1)
  }
  React.useEffect(()=>{if(targetId){setQuery('');setStatus('')}},[targetId])

  const search = searchKey(query)
  const shown = (tasks || []).filter(row=>matchingStatus(row,status) && (!search ||
    searchKey([row.title,row.project,t(kindLabels[row.kind])].filter(Boolean).join(' ')).includes(search)))
  const initialLoading = tasks === null && !readError
  return <Dialog title={t(itemId?'任务队列':'创作任务')} onClose={onClose} width={680} sectioned>
    <div className="md-delivery-filters">
      <input type="search" aria-label={t('搜索任务或项目')} placeholder={t('搜索任务或项目')} value={query} onChange={event=>setQuery(event.target.value)} />
      <select aria-label={t('任务状态')} value={status} onChange={event=>setStatus(event.target.value)}>
        <option value="">{t('全部状态')}</option>
        {Object.entries(statusLabels).map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}
      </select>
      {readError && <button type="button" className="md-btn is-small" onClick={()=>setRefresh(value=>value+1)}>{t('重试')}</button>}
    </div>
    <div className="md-delivery-results" aria-busy={initialLoading}>
      {notice && <p role="status">{notice}</p>}
      {initialLoading && <p className="md-muted" role="status">{t('正在读取创作任务…')}</p>}
      {readError && <p className="md-msg-error" role="alert">{t('创作任务更新失败（{error}）',{error:readError})}</p>}
      {navigationError && <p className="md-msg-error" role="alert">{navigationError}</p>}
      {tasks && !shown.length && <p className="md-muted" role="status">{t(tasks.length ? '没有符合条件的创作任务。' : '暂无创作任务。')}</p>}
      {[['当前任务',shown.filter(row=>!['completed','paused','abandoned'].includes(row.status))],['历史记录',shown.filter(row=>['completed','paused','abandoned'].includes(row.status))]].map(([label,rows])=>rows.length>0 && <section key={label} aria-label={t(label)}><h3 className="md-muted">{t(label)} · {rows.length}</h3><ul>{rows.map(row=><TaskRow key={row.id} row={row} opening={opening} onOpen={openOrigin} onAbandon={abandon} targeted={Boolean(targetId && row.taskId===targetId)} />)}</ul></section>)}
    </div>
  </Dialog>
}

export function useCreativeTasks(active,itemId) {
  const [open,setOpen] = React.useState(false)
  const trigger = React.useRef(null)
  const [targetId,setTargetId]=React.useState(null)
  React.useEffect(()=>{
    if(!active || !itemId)return
    const show=event=>{if(event.detail?.projectId===itemId){setTargetId(event.detail.taskId);setOpen(true)}}
    window.addEventListener('studio:open-task-queue',show)
    return ()=>window.removeEventListener('studio:open-task-queue',show)
  },[itemId,active])
  React.useEffect(()=>{ if (!active) setOpen(false) },[active])
  const launch = event => { trigger.current = event.currentTarget; setTargetId(null); setOpen(true) }
  function close(restoreFocus) {
    setOpen(false)
    if (restoreFocus !== false) queueMicrotask(()=>trigger.current?.focus())
  }
  return {open:active && open,launch,close,targetId}
}

export function CreativeTasksButton({compact,open,onClick}) {
  const label=t(compact?'任务队列':'创作任务')
  return <button type="button" className={'md-btn md-creative-tasks-trigger'+(compact?' is-small':'')} aria-haspopup="dialog" aria-expanded={open} aria-label={label} title={label} onClick={onClick}>
      <Icon name="clock" size={16} /><span>{label}</span>
    </button>
}
