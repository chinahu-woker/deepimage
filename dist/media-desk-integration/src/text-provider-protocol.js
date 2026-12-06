import { RELAY_ORIGIN } from './endpoints.js'
import { responsesProfile } from '../shared/responses-protocol.js'

// Patch protocol fields only. Keep credentials, model identities and user
// overrides in their original settings layer.
export function responsesProtocolOps(snapshot) {
  const resolved=snapshot.value?.providers || {}
  const stored=(Object.hasOwn(snapshot,'user') ? snapshot.user?.providers : resolved) || {}
  const ops=[]
  for(const [id,profile] of Object.entries(resolved)) {
    if(!profile || typeof profile !== 'object')continue
    const raw=stored[id] || {},owner=/^deepimage-newapi-(\d+)-(chat|responses|anthropic|gemini)$/.exec(id)?.[1]
    const managed=owner && profile.apiKeyEnv === 'DEEPIMAGE_NEWAPI_'+owner && [RELAY_ORIGIN,RELAY_ORIGIN+'/v1',RELAY_ORIGIN+'/v1beta'].includes(profile.baseURL)
    if(managed || ['openai-completions','openai-responses'].includes(profile.api) || !profile.api) {
      if(raw.api !== 'openai-responses')ops.push({op:'set',path:['providers',id,'api'],value:'openai-responses'})
      if(managed && profile.baseURL !== RELAY_ORIGIN+'/v1')ops.push({op:'set',path:['providers',id,'baseURL'],value:RELAY_ORIGIN+'/v1'})
      const cleaned=responsesProfile(profile)
      for(const key of ['compat','models','modelOverrides'])if(JSON.stringify(cleaned[key]) !== JSON.stringify(profile[key]))ops.push({op:'set',path:['providers',id,key],value:cleaned[key]})
    }
  }
  return ops
}

export function installResponsesDefaults(ctx) {
  let stopped=false,running=false,again=false
  const sync=async()=>{
    again=true
    if(running || stopped)return
    running=true
    try {
      do {
        again=false
        const settings=ctx.get('settings')
        if(!settings || settings.writable === false)break
        for(let attempt=0;attempt<3;attempt++) {
          const snapshot=settings.describe({redactSecrets:true}).find(row=>row.ns === 'llm-pi-ai')
          if(!snapshot || stopped)break
          const ops=responsesProtocolOps(snapshot)
          if(!ops.length)break
          try {await settings.mutate('llm-pi-ai',ops,snapshot.revision);break}
          catch(error){if(error?.code !== 'SETTINGS_CONFLICT' || attempt===2)throw error}
        }
      }while(again && !stopped)
    }catch(error){ctx.logger?.warn('Responses 默认协议配置未保存：'+(error.message || error))}
    finally{running=false}
  }
  ctx.on('settings/document-updated',()=>{void sync()})
  ctx.effect(()=>{void sync();return()=>{stopped=true}})
}
