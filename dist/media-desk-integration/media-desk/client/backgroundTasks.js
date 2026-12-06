import React from 'react'
import {request,setDesk,taskNotice} from './desk.js'
import {t} from './i18n.js'

export function useBackgroundTasks(root,enabled) {
  const latest=React.useRef({active:[],notices:[]}),shown=React.useRef(''),sequence=React.useRef(0)
  React.useEffect(()=>{
    sequence.current++
    if(!enabled)return
    let stopped=false,visible=false,inflight=false,again=false,timer,debounce
    const controller=new AbortController()
    const open=()=>setDesk({backgroundTaskQueue:true})
    function publish(result,leaving=false) {
      latest.current=result
      const notices=result.notices.slice(0,100)
      if(notices.length) {
        const leavingMessage=leaving && result.active.length ? t('还有 {n} 项生成任务在后台执行，重新进入或登录时会恢复查询。',{n:result.active.length}) : ''
        const key=(leavingMessage?'leave:':'')+notices.map(row=>row.id).join('/')+':'+result.active.map(row=>row.id+'/'+row.status).join(',')
        if(shown.current===key)return
        shown.current=key
        const completed=notices.filter(row=>row.status!=='failed').length,failed=notices.length-completed
        taskNotice({title:t(leavingMessage?'任务继续在后台执行':'后台任务已更新'),message:[leavingMessage,completed && t('{n} 项生成已完成',{n:completed}),failed && t('{n} 项生成失败',{n:failed}),...notices.slice(0,3).map(row=>`${row.project}：${row.message}`)].filter(Boolean).join('\n'),
          action:{label:t('查看任务'),run:open},onDismiss:()=>request('chat/background-tasks/ack',{ids:notices.map(row=>row.id)})})
      } else if(result.active.length) {
        const key=(leaving?'leave:':'active:')+result.active.map(row=>row.id+'/'+row.status).join(',')
        if(shown.current===key)return
        shown.current=key
        const accountRequired=result.active.some(row=>row.accountRequired)
        taskNotice({title:t(leaving?'任务继续在后台执行':accountRequired?'后台任务等待原账号登录':'已恢复后台任务查询'),message:t('还有 {n} 项生成任务。可以离开插件，重新进入或登录时会查询原任务并恢复结果。',{n:result.active.length})+(accountRequired?'\n'+t('请登录提交任务时使用的模型服务账号后继续查询。'):''),action:{label:t('查看任务'),run:open}})
      } else {shown.current='';taskNotice(null)}
    }
    async function refresh() {
      if(stopped || !visible)return
      if(inflight){again=true;return}
      inflight=true
      const query=++sequence.current
      try {const result=await request('chat/background-tasks',undefined,{signal:controller.signal});if(!stopped && visible && query===sequence.current)publish(result)}
      catch(error){if(!stopped && !controller.signal.aborted)console.error('读取后台任务失败：',error.message)}
      finally{inflight=false;if(again){again=false;void refresh()}}
    }
    const leave=()=>{const query=++sequence.current;void request('chat/background-tasks').then(result=>{if(query===sequence.current)publish(result,true)}).catch(()=>{
      if(query===sequence.current && latest.current.active.length)publish(latest.current,true)
    })}
    function changed(next) {
      if(next===visible)return
      if(visible && !next)leave()
      visible=next
      if(visible){shown.current='';void refresh()}
    }
    let intersecting=false
    const visibility=()=>changed(intersecting && !document.hidden)
    const observer=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting;visibility()})
    if(root.current)observer.observe(root.current)
    const update=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,200)}
    window.addEventListener('studio:background-task-update',update)
    document.addEventListener('visibilitychange',visibility)
    timer=setInterval(refresh,15000)
    return()=>{if(visible)leave();stopped=true;controller.abort();observer.disconnect();clearInterval(timer);clearTimeout(debounce);window.removeEventListener('studio:background-task-update',update);document.removeEventListener('visibilitychange',visibility)}
  },[enabled,root])
}
