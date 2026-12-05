import type { IncomingMessage,ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import { NewApi } from './newapi.js'
import { ApiError,hash,secret,equal } from './store.js'
import { AdminRepository,configFields,reportsSchema,type RelayAdminConfig,type RequestLog } from './admin-repository.js'
import { ManagedSearch } from './managed-search.js'
import { ManagedTrends } from './managed-trends.js'

import { installationSchema } from './installation-statistics.js'
import { honeypotRequest } from './honeypot.js'
import { normalizeAddress } from './client-address.js'

type Session={access:string;csrf:string;expires:number;owner:string}
const write=(res:ServerResponse,status:number,value:unknown)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value))}
const token=(req:IncomingMessage)=>/^Bearer ([^\s]{1,8192})$/.exec(req.headers.authorization??'')?.[1]
const cookie=(req:IncomingMessage)=>/(?:^|;\s*)do_relay_admin=([A-Za-z0-9_-]{32,128})(?:;|$)/.exec(req.headers.cookie??'')?.[1]
async function input(req:IncomingMessage,max=65536){
  if(!req.headers['content-type']?.startsWith('application/json'))throw new ApiError('INVALID_MESSAGE',415)
  const chunks:Buffer[]=[];let length=0
  for await(const chunk of req){length+=chunk.length;if(length>max)throw new ApiError('FRAME_TOO_LARGE',413);chunks.push(chunk)}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw new ApiError('INVALID_MESSAGE')}
}
const patchSchema=z.object({revision:z.number().int().min(0),values:z.object(configFields).partial().strict(),clearSecrets:z.array(z.string()).max(20).default([])}).strict()
export class RelayAdministration {
  private search:ManagedSearch
  private trends=new ManagedTrends()
  private sessions=new Map<string,Session>()
  private rate=new Map<string,{count:number;until:number}>()
  private pending=new Set<Promise<unknown>>()
  private dropped=0
  private runtimeError?:string
  private pruning?:NodeJS.Timeout
  constructor(readonly repository:AdminRepository,private newApi:NewApi,private origin:string,private metrics:()=>{connections:number;connectedDevices:number;onlineDevices:{region:string}[]},private reload?:(value:RelayAdminConfig)=>Promise<void>,private pushStatus:()=>unknown=()=>({configured:false}),checkAccount:(owner:string)=>Promise<void>=async()=>{throw new ApiError('ACCOUNT_STATUS_UNAVAILABLE',503)}){this.search=new ManagedSearch(repository,newApi,origin,checkAccount)}
  async initialize(){await this.repository.initialize();this.pruning=setInterval(()=>{void this.repository.prune().catch(()=>{})},3600_000);this.pruning.unref();await this.repository.prune()}
  private limited(key:string,max=20){
    for(const [k,v]of this.rate)if(v.until<Date.now())this.rate.delete(k)
    let value=this.rate.get(key)
    if(!value){if(this.rate.size>=8192)throw new ApiError('SERVICE_BUSY',503);value={count:0,until:Date.now()+60_000};this.rate.set(key,value)}
    if(++value.count>max)throw new ApiError('RATE_LIMITED',429,Math.max(1,Math.ceil((value.until-Date.now())/1000)))
  }
  private setCookie(res:ServerResponse,raw:string,maxAge=1800){res.setHeader('Set-Cookie',`do_relay_admin=${raw}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${new URL(this.origin).protocol==='https:'?'; Secure':''}`)}
  private async createSession(access:string,res:ServerResponse){
    const user=await this.newApi.profile(access)
    if(user.role<10){await this.newApi.logoutDashboard(access).catch(()=>{});throw new ApiError('ADMIN_REQUIRED',403)}
    for(const [key,s]of this.sessions)if(s.expires<Date.now())this.sessions.delete(key)
    if(this.sessions.size>=128)throw new ApiError('RATE_LIMITED',429)
    const raw=secret(),session={access,csrf:secret(),expires:Date.now()+30*60_000,owner:user.owner}
    this.sessions.set(hash(raw),session);this.setCookie(res,raw)
    write(res,200,{user:{id:user.id,role:user.role,name:user.name},csrf:session.csrf})
  }
  private async authorize(req:IncomingMessage,res:ServerResponse){
    const key=cookie(req),session=key?this.sessions.get(hash(key)):undefined
    if(!session||session.expires<Date.now()){if(key)this.sessions.delete(hash(key));throw new ApiError('ADMIN_SESSION_EXPIRED',401)}
    if(!['GET','HEAD'].includes(req.method??'')){
      if(req.headers.origin!==this.origin||typeof req.headers['x-csrf-token']!=='string'||!equal(req.headers['x-csrf-token'],session.csrf))throw new ApiError('CSRF_REJECTED',403)
    }
    // New API is authoritative on every privileged request, including revocation/demotion.
    const user=await this.newApi.profile(session.access)
    if(user.owner!==session.owner||user.role<10){this.sessions.delete(hash(key!));throw new ApiError('ADMIN_REQUIRED',403)}
    return {session,user,key:hash(key!)}
  }
  log(value:RequestLog){
    if(this.pending.size>=256){this.dropped++;return}
    const p=this.repository.appendLog(value).catch(()=>{this.dropped++}).finally(()=>this.pending.delete(p))
    this.pending.add(p)
  }
  async route(req:IncomingMessage,res:ServerResponse,url:URL,address:string){
    const path=url.pathname,method=req.method??'GET'
    if(method==='GET'&&['/admin','/admin/','/admin/app.js','/admin/style.css'].includes(path)){
      const file=path.endsWith('app.js')?'app.js':path.endsWith('style.css')?'style.css':'index.html'
      const bytes=await readFile(new URL(`./admin/${file}`,import.meta.url))
      res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
      res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});res.end(bytes);return true
    }
    if(method==='POST'&&path==='/api/v1/usage/installations'){
      this.limited('installation:'+address,60)
      await this.repository.installations.report(installationSchema.parse(await input(req,1024)),address)
      write(res,200,{accepted:true});return true
    }
    if(method==='POST'&&path==='/api/v1/diagnostics/reports'){
      const access=token(req);if(!access)throw new ApiError('AUTH_INVALID',401)
      this.limited(`report-ip:${address}`,60)
      const account=await this.newApi.profile(access);this.limited(`report:${account.owner}`,10)
      const config=await this.repository.config()
      if(!config.value.errorSyncEnabled){write(res,200,{accepted:0,disabled:true});return true}
      write(res,200,await this.repository.ingest(account.owner,reportsSchema.parse(await input(req))));return true
    }
    if(method==='GET'&&path==='/api/v1/mobile/push-config'){
      const access=token(req);if(!access)throw new ApiError('AUTH_INVALID',401)
      await this.newApi.profile(access)
      const platform=z.enum(['android','ios']).parse(url.searchParams.get('platform'))
      const {value}=await this.repository.config()
      const appKey=platform==='android'?value.androidAppKey:value.iosAppKey,appSecret=platform==='android'?value.androidAppSecret:value.iosAppSecret
      const enabled=value.pushEnabled&&Boolean(appKey&&appSecret);write(res,200,{enabled,...(enabled?{appKey,appSecret}:{}),errorSyncEnabled:value.errorSyncEnabled});return true
    }
    if(method==='GET'&&path==='/api/v1/mobile/search-config'){
      this.limited(`search-config:${address}`,60)
      const access=token(req);if(!access)throw new ApiError('AUTH_INVALID',401)
      res.setHeader('Cache-Control','no-store')
      write(res,200,await this.search.configuration(access));return true
    }
    if(method==='GET'&&path==='/api/v1/workbench/trends'){
      this.limited(`workbench-trends:${address}`,60)
      const access=token(req);if(!access)throw new ApiError('AUTH_INVALID',401)
      await this.newApi.profile(access)
      const {revision,value}=await this.repository.config()
      if (req.headers.accept?.includes('application/x-ndjson')) {
        res.writeHead(200, {'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
        res.flushHeaders()
        await this.trends.list(revision,value,source => {
          if (!res.destroyed) res.write(JSON.stringify({source}) + '\n')
        })
        if (!res.destroyed) res.end('{"done":true}\n')
      } else {
        write(res,200,await this.trends.list(revision,value))
      }
      return true
    }
    const search=/^\/api\/v1\/mobile\/web\/(search|fetch)$/.exec(path)
    if(method==='POST'&&search){
      this.limited(`search-ip:${address}`,120)
      const access=token(req);if(!access)throw new ApiError('AUTH_INVALID',401)
      const stop=new AbortController(),abort=()=>{if(!res.writableEnded)stop.abort()}
      res.once('close',abort)
      try{const value=await this.search.request(access,search[1] as 'search'|'fetch',await input(req,16384),stop.signal);res.setHeader('Cache-Control','no-store');write(res,200,value)}
      finally{res.off('close',abort)}
      return true
    }
    if(!path.startsWith('/api/admin/v1/'))return false
    if(method==='POST'&&path==='/api/admin/v1/auth/login'){
      if(req.headers.origin!==this.origin)throw new ApiError('CSRF_REJECTED',403)
      const v=z.object({username:z.string().trim().min(1).max(254),password:z.string().min(1).max(1024)}).strict().parse(await input(req,16384))
      this.limited(`login:${address}:${hash(v.username.toLowerCase())}`)
      const auth=await this.newApi.login(v.username,v.password,address)
      if('requireVerification'in auth){write(res,200,auth);return true}
      await this.createSession(auth.access!,res);return true
    }
    if(method==='POST'&&path==='/api/admin/v1/auth/verify'){
      if(req.headers.origin!==this.origin)throw new ApiError('CSRF_REJECTED',403)
      const v=z.object({challengeId:z.string().min(16).max(128),code:z.string().regex(/^\d{6}$/)}).strict().parse(await input(req,16384))
      this.limited(`verify:${address}:${hash(v.challengeId)}`)
      const auth=await this.newApi.verify(v.challengeId,v.code,address);await this.createSession(auth.access,res);return true
    }
    const {session,user,key}=await this.authorize(req,res)
    if(method==='GET'&&path==='/api/admin/v1/honeypot'){
      res.setHeader('Cache-Control','no-store')
      write(res,200,await honeypotRequest('status'));return true
    }
    if(method==='POST'&&path==='/api/admin/v1/honeypot/start'){
      this.limited('honeypot-start:'+session.owner,5)
      res.setHeader('Cache-Control','no-store')
      write(res,200,await honeypotRequest('start'));return true
    }
    if(method==='GET'&&path==='/api/admin/v1/session'){write(res,200,{user:{id:user.id,role:user.role,name:user.name},csrf:session.csrf});return true}
    if(method==='POST'&&path==='/api/admin/v1/auth/logout'){this.sessions.delete(key);await this.newApi.logoutDashboard(session.access).catch(()=>{});write(res,200,{signedOut:true});return true}
    if(method==='GET'&&path==='/api/admin/v1/overview'){write(res,200,{...await this.repository.counts(),relay:this.metrics(),push:this.pushStatus(),droppedLogs:this.dropped,configurationError:this.runtimeError??null});return true}
    if(method==='GET'&&path==='/api/admin/v1/analytics'){
      const before=z.coerce.number().int().positive().optional().parse(url.searchParams.get('before')??undefined)
      const snapshot=await this.repository.analytics(before)
      const {connections,connectedDevices,onlineDevices}=this.metrics()
      const onlineByRegion:Record<string,number>={}
      for(const device of onlineDevices)onlineByRegion[device.region]=(onlineByRegion[device.region]??0)+1
      write(res,200,{...snapshot,connections,connectedDevices,onlineByRegion});return true
    }
    if(method==='GET'&&path==='/api/admin/v1/logs'){
      const before=z.coerce.number().int().positive().optional().parse(url.searchParams.get('before')??undefined)
      const status=z.coerce.number().int().min(100).max(599).optional().parse(url.searchParams.get('status')??undefined)
      const route=z.string().max(120).parse(url.searchParams.get('route')??'')
      const rawIp=url.searchParams.get('ip'), ip=normalizeAddress(rawIp)
      if(rawIp&&!ip)throw new ApiError('INVALID_MESSAGE')
      write(res,200,await this.repository.listLogs({before,status,route,ip:ip??undefined,errors:url.searchParams.get('errors')==='true'}));return true
    }
    if(method==='GET'&&path==='/api/admin/v1/errors'){write(res,200,await this.repository.listErrors(url.searchParams.get('unresolved')==='true',z.string().max(512).optional().parse(url.searchParams.get('cursor')??undefined)));return true}
    const error=/^\/api\/admin\/v1\/errors\/([a-f0-9]{64})$/.exec(path)
    if(error&&method==='GET'){write(res,200,await this.repository.errorDetails(error[1]));return true}
    if(error&&method==='PATCH'){const v=z.object({resolved:z.boolean()}).strict().parse(await input(req));await this.repository.resolve(error[1],v.resolved);write(res,200,{resolved:v.resolved});return true}
    if(method==='GET'&&path==='/api/admin/v1/config'){write(res,200,await this.repository.publicConfig());return true}
    if(method==='PUT'&&path==='/api/admin/v1/config'){
      const v=patchSchema.parse(await input(req));const saved=await this.repository.saveConfig(v.revision,v.values,v.clearSecrets)
      try{await this.reload?.((await this.repository.config()).value);this.runtimeError=undefined}catch{this.runtimeError='PUSH_RELOAD_FAILED'}
      write(res,200,{...saved,applied:!this.runtimeError});return true
    }
    throw new ApiError('METHOD_NOT_FOUND',404)
  }
  async close(){if(this.pruning)clearInterval(this.pruning);await Promise.allSettled([...this.pending]);this.sessions.clear();this.search.close();await this.repository.close()}
}

const loggedRoutes=new Set(['/api/admin/v1/honeypot','/api/admin/v1/honeypot/start','/api/v1/usage/installations','/api/admin/v1/analytics','/health','/ready','/admin','/admin/','/admin/app.js','/admin/style.css',
'/api/v1/mobile/search-config','/api/v1/mobile/web/search','/api/v1/mobile/web/fetch','/api/v1/workbench/trends',
'/api/v1/auth/oauth/providers','/api/v1/auth/login','/api/v1/auth/newapi/login','/api/v1/auth/newapi/verify','/api/v1/auth/newapi/exchange','/api/v1/auth/me','/api/v1/auth/refresh','/api/v1/cloud/authorize','/api/v1/cloud/chat','/api/v1/devices','/api/v1/devices/register','/api/v1/pairings','/api/v1/pairings/claim','/api/v1/metrics','/api/v1/diagnostics/reports','/api/v1/mobile/push-config',
'/api/admin/v1/auth/login','/api/admin/v1/auth/verify','/api/admin/v1/auth/logout','/api/admin/v1/session','/api/admin/v1/overview','/api/admin/v1/logs','/api/admin/v1/errors','/api/admin/v1/config']);
export function safeLogRoute(raw:string){
  const path=raw.split('?')[0]
  if(loggedRoutes.has(path))return path
  if(/^\/api\/v1\/devices\/[^/]+\/name$/.test(path))return '/api/v1/devices/:id/name'
  if(/^\/api\/v1\/devices\/[^/]+(?:\/status)?$/.test(path))return '/api/v1/devices/:id'
  if(/^\/api\/v1\/pairings\/[^/]+\/decision$/.test(path))return '/api/v1/pairings/:id/decision'
  if(/^\/api\/v1\/paired-clients\/[^/]+$/.test(path))return '/api/v1/paired-clients/:id'
  if(/^\/api\/admin\/v1\/errors\/[a-f0-9]{64}$/.test(path))return '/api/admin/v1/errors/:fingerprint'
  return '/unknown'
}
