import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { z } from 'zod'
import { ApiError } from './store.js'
import { BUILTIN_TREND_SOURCES, MAX_TREND_SOURCES, trendSourcesSchema } from './managed-trends.js'

import { InstallationStatistics } from './installation-statistics.js'

export const configFields = {
  pushEnabled: z.boolean().default(false), apnsEnv: z.enum(['DEV','PRODUCT']).default('PRODUCT'),
  androidAppKey: z.string().regex(/^\d*$/).max(32).default(''), androidAppSecret: z.string().max(256).default(''),
  iosAppKey: z.string().regex(/^\d*$/).max(32).default(''), iosAppSecret: z.string().max(256).default(''),
  accessKeyId: z.string().max(256).default(''), accessKeySecret: z.string().max(256).default(''),
  xiaomiAppId: z.string().max(256).default(''), xiaomiAppKey: z.string().max(256).default(''), xiaomiChannel: z.string().max(128).default(''),
  huaweiAppId: z.string().max(256).default(''), huaweiCategory: z.string().max(128).default(''), honorAppId: z.string().max(256).default(''),
  oppoAppKey: z.string().max(256).default(''), oppoAppSecret: z.string().max(256).default(''), vivoAppId: z.string().max(256).default(''), vivoAppKey: z.string().max(256).default(''),
  meizuAppId: z.string().max(256).default(''), meizuAppKey: z.string().max(256).default(''),
  errorSyncEnabled: z.boolean().default(true),
  searchEnabled: z.boolean().default(false),
  deepseekSearchApiKey: z.string().trim().max(1024).default(''),
  searchResultCount: z.number().int().min(1).max(50).default(10),
  trendSources: trendSourcesSchema.default([]),
}
export const relayConfigSchema = z.object(configFields).strict()
export type RelayAdminConfig = z.infer<typeof relayConfigSchema>
export const secretConfigFields = new Set(['androidAppSecret','iosAppSecret','accessKeyId','accessKeySecret','xiaomiAppKey','oppoAppKey','oppoAppSecret','vivoAppKey','meizuAppKey','deepseekSearchApiKey'])
const digest = (s: string) => createHash('sha256').update(s).digest('hex')
export function configEncryptionKey(raw?: string) {
  if (!raw) return undefined
  const value = Buffer.from(raw,'base64')
  if (value.length !== 32 || value.toString('base64') !== raw) throw new Error('ADMIN_CONFIG_ENCRYPTION_KEY must be a canonical base64 32-byte key.')
  return value
}
export function sealConfig(value: RelayAdminConfig, key: Buffer) {
  const nonce = randomBytes(12), cipher = createCipheriv('aes-256-gcm',key,nonce)
  cipher.setAAD(Buffer.from('deepoperation-relay-config:v1'))
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()])
  return ['v1',nonce.toString('base64'),cipher.getAuthTag().toString('base64'),encrypted.toString('base64')].join('.')
}
export function openConfig(raw: string, key: Buffer): RelayAdminConfig {
  const [version,nonce,tag,data] = raw.split('.')
  if(version!=='v1') throw new ApiError('CONFIGURATION_LOCKED',503)
  try {
    const cipher=createDecipheriv('aes-256-gcm',key,Buffer.from(nonce,'base64')); cipher.setAAD(Buffer.from('deepoperation-relay-config:v1'));cipher.setAuthTag(Buffer.from(tag,'base64'))
    return relayConfigSchema.parse(JSON.parse(Buffer.concat([cipher.update(Buffer.from(data,'base64')),cipher.final()]).toString('utf8')))
  } catch {throw new ApiError('CONFIGURATION_LOCKED',503)}
}
export type RequestLog={requestId:string; at:string; method:string; route:string; status:number; code:string; durationMs:number; ip?:string|null}
export const reportSchema=z.object({
  id:z.string().uuid(),at:z.string().datetime(),source:z.enum(['flutter','platform','session']),errorType:z.string().regex(/^[A-Za-z][A-Za-z0-9]{0,63}$/),code:z.string().regex(/^[A-Z][A-Z0-9_]{0,79}$/),
  stack:z.string().max(4096).refine(v=>v.split('\n').length<=12&&v.split('\n').every(line=>/^package:(?:dsh_app|flutter)\/[A-Za-z0-9_/.\-]{1,160}\.dart:\d{1,7}:\d{1,7}$/.test(line)||line==='')),
  version:z.string().regex(/^[0-9A-Za-z.+_-]{1,64}$/),platform:z.enum(['android','ios','ohos','macos','windows','linux']),
}).strict()
export const reportsSchema=z.object({installId:z.string().uuid(),reports:z.array(reportSchema).min(1).max(8)}).strict()
export type AppReport=z.infer<typeof reportSchema>&{owner:string;install:string;fingerprint:string;receivedAt:string;resolved:boolean}
export type LogQuery={before?:number;status?:number;errors?:boolean;ip?:string;route?:string}

/** Database contains ciphertext for configuration and content-free diagnostics only. */
export class AdminRepository {
  private logs: (RequestLog&{id:number})[]=[]
  private reports: AppReport[]=[]
  private settings?:{revision:number;encrypted:string}
  private serial=0
  readonly installations:InstallationStatistics
  analytics(before?:number){return this.installations.snapshot(this.logs,before)}
  constructor(private pool?:Pool,private key?:Buffer,private defaults:RelayAdminConfig=relayConfigSchema.parse({})){this.installations=new InstallationStatistics(pool)}
  static memory(key?:Buffer){return new AdminRepository(undefined,key)}
  async initialize(){if(this.pool)await this.pool.query(`
    CREATE TABLE IF NOT EXISTS deepoperation_admin_config(id integer PRIMARY KEY CHECK(id=1),revision bigint NOT NULL,ciphertext text NOT NULL);
    CREATE TABLE IF NOT EXISTS deepoperation_relay_log(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,request_id uuid UNIQUE NOT NULL,at timestamptz NOT NULL,method varchar(12) NOT NULL,route varchar(160) NOT NULL,status integer NOT NULL,code varchar(80) NOT NULL,duration_ms integer NOT NULL);
    CREATE INDEX IF NOT EXISTS deepoperation_relay_log_at ON deepoperation_relay_log(at DESC);
    CREATE TABLE IF NOT EXISTS deepoperation_app_error(id uuid PRIMARY KEY,owner text NOT NULL,install text NOT NULL,fingerprint varchar(64) NOT NULL,at timestamptz NOT NULL,received_at timestamptz NOT NULL,source varchar(16) NOT NULL,error_type varchar(64) NOT NULL,code varchar(80) NOT NULL,stack text NOT NULL,version varchar(64) NOT NULL,platform varchar(16) NOT NULL,resolved boolean NOT NULL DEFAULT false);
    CREATE INDEX IF NOT EXISTS deepoperation_app_error_fingerprint ON deepoperation_app_error(fingerprint,received_at DESC);
    CREATE INDEX IF NOT EXISTS deepoperation_app_error_received ON deepoperation_app_error(received_at DESC);`);await this.installations.initialize()}
  get editable(){return Boolean(this.key)}
  async config(){
    const row=this.pool?(await this.pool.query('SELECT revision,ciphertext FROM deepoperation_admin_config WHERE id=1')).rows[0]:this.settings&&{revision:this.settings.revision,ciphertext:this.settings.encrypted}
    if(!row)return {revision:0,value:this.defaults}
    if(!this.key)throw new ApiError('CONFIGURATION_LOCKED',503)
    return {revision:Number(row.revision),value:openConfig(row.ciphertext,this.key)}
  }
  async publicConfig(){
    const {revision,value}=await this.config()
    const {trendSources,...fields}=value
    const values={...Object.fromEntries(Object.entries(fields).filter(([k])=>!secretConfigFields.has(k))),
      trendSources:trendSources.map(({token,...source})=>({...source,hasToken:Boolean(token)}))}
    return {revision,editable:this.editable,values,trendProviders:BUILTIN_TREND_SOURCES,maxTrendSources:MAX_TREND_SOURCES,
      secrets:Object.fromEntries([...secretConfigFields].map(k=>[k,Boolean(value[k as keyof RelayAdminConfig])]))}
  }
  async saveConfig(revision:number,patch:Record<string,unknown>,clear:string[]=[]){
    if(!this.key)throw new ApiError('CONFIGURATION_KEY_REQUIRED',503)
    const current=await this.config()
    if(current.revision!==revision)throw new ApiError('CONFIGURATION_CONFLICT',409)
    for(const key of clear)if(!secretConfigFields.has(key))throw new ApiError('INVALID_MESSAGE')
    const changes={...patch};for(const key of secretConfigFields)if(changes[key]==='')delete changes[key]
    for(const key of clear)changes[key]=''
    if(changes.trendSources!==undefined){
      const existing=new Map(current.value.trendSources.map(source=>[source.id,source]))
      changes.trendSources=trendSourcesSchema.parse(changes.trendSources).map(({token,...source})=>{
        const prior=existing.get(source.id)
        const retain=(!source.format||source.format==='easel-v1')&&prior&&new URL(prior.url).origin===new URL(source.url).origin
        return {...source,token:token===null?'':token||(retain?prior.token:'')||''}
      })
    }
    const value=relayConfigSchema.parse({...current.value,...changes})
    if(value.searchEnabled&&!value.deepseekSearchApiKey)throw new ApiError('SEARCH_CONFIGURATION_REQUIRED')
    if(value.pushEnabled&&(!value.accessKeyId||!value.accessKeySecret||!((value.androidAppKey&&value.androidAppSecret)||(value.iosAppKey&&value.iosAppSecret))))throw new ApiError('PUSH_CONFIGURATION_REQUIRED')
    const encrypted=sealConfig(value,this.key)
    if(this.pool){
      const result=revision===0?await this.pool.query('INSERT INTO deepoperation_admin_config(id,revision,ciphertext) VALUES(1,1,$1) ON CONFLICT DO NOTHING RETURNING revision',[encrypted]):await this.pool.query('UPDATE deepoperation_admin_config SET revision=revision+1,ciphertext=$1 WHERE id=1 AND revision=$2 RETURNING revision',[encrypted,revision])
      if(!result.rowCount)throw new ApiError('CONFIGURATION_CONFLICT',409)
    }else{if((this.settings?.revision??0)!==revision)throw new ApiError('CONFIGURATION_CONFLICT',409);this.settings={revision:revision+1,encrypted}}
    return this.publicConfig()
  }
  async appendLog(log:RequestLog){
    if(this.pool)await this.pool.query('INSERT INTO deepoperation_relay_log(request_id,at,method,route,status,code,duration_ms,ip) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[log.requestId,log.at,log.method,log.route,log.status,log.code,log.durationMs,log.ip??null])
    else{this.logs.unshift({...log,id:++this.serial});this.logs.length=Math.min(this.logs.length,2000)}
  }
  async listLogs(query:LogQuery={}){
    if(!this.pool)return {items:this.logs.filter(r=>(!query.ip||r.ip===query.ip)&&(!query.before||r.id<query.before)&&(!query.status||r.status===query.status)&&(!query.errors||r.status>=400)&&(!query.route||r.route.includes(query.route))).slice(0,50)}
    const {rows}=await this.pool.query(`SELECT host(ip) AS ip,id,request_id AS "requestId",at,method,route,status,code,duration_ms AS "durationMs" FROM deepoperation_relay_log WHERE ($1::bigint IS NULL OR id<$1) AND ($2::int IS NULL OR status=$2) AND (NOT $3::boolean OR status>=400) AND ($4='' OR route LIKE '%'||$4||'%') AND ($5::inet IS NULL OR ip=$5::inet) ORDER BY id DESC LIMIT 50`,[query.before??null,query.status??null,query.errors??false,query.route??'',query.ip??null])
    return {items:rows}
  }
  async ingest(owner:string,input:z.infer<typeof reportsSchema>){
    const install=digest(`${owner}:${input.installId}`),receivedAt=new Date().toISOString()
    let count=0
    for(const value of input.reports){
      // Device clock errors cannot alter retention or create unbounded future buckets.
      const at=Math.abs(new Date(value.at).getTime()-Date.now())>7*86400_000?receivedAt:value.at
      const fingerprint=digest(`${value.platform}\n${value.source}\n${value.errorType}\n${value.code}\n${value.stack}`)
      if(this.pool){const r=await this.pool.query('INSERT INTO deepoperation_app_error(id,owner,install,fingerprint,at,received_at,source,error_type,code,stack,version,platform) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT DO NOTHING',[value.id,owner,install,fingerprint,at,receivedAt,value.source,value.errorType,value.code,value.stack,value.version,value.platform]);count+=r.rowCount??0}
      else if(!this.reports.some(r=>r.id===value.id)){this.reports.unshift({...value,at,owner,install,fingerprint,receivedAt,resolved:false});this.reports.length=Math.min(this.reports.length,2000);count++}
    }
    return {accepted:count}
  }
  async listErrors(unresolved=false,cursor?:string){
    let before:{at:string;fingerprint:string}|undefined
    if(cursor){try{before=z.object({at:z.string().datetime(),fingerprint:z.string().regex(/^[a-f0-9]{64}$/)}).strict().parse(JSON.parse(Buffer.from(cursor,'base64url').toString('utf8')))}catch{throw new ApiError('INVALID_MESSAGE')}}
    let items:any[]
    if(this.pool){const {rows}=await this.pool.query(`SELECT fingerprint,count(*)::int AS count,count(DISTINCT install)::int AS devices,max(received_at) AS "lastSeen",min(error_type) AS "errorType",min(code) AS code,min(platform) AS platform,bool_and(resolved) AS resolved FROM deepoperation_app_error WHERE NOT $1::boolean OR NOT resolved GROUP BY fingerprint HAVING $2::timestamptz IS NULL OR (max(received_at),fingerprint)<($2::timestamptz,$3::text) ORDER BY max(received_at) DESC,fingerprint DESC LIMIT 51`,[unresolved,before?.at??null,before?.fingerprint??null]);items=rows}
    else {
      const grouped=new Map<string,any>()
      for(const row of this.reports){if(unresolved&&row.resolved)continue;const prev=grouped.get(row.fingerprint)??{fingerprint:row.fingerprint,count:0,devices:new Set(),lastSeen:row.receivedAt,errorType:row.errorType,code:row.code,platform:row.platform,resolved:true};prev.count++;prev.devices.add(row.install);prev.resolved&&=row.resolved;prev.lastSeen=prev.lastSeen>row.receivedAt?prev.lastSeen:row.receivedAt;grouped.set(row.fingerprint,prev)}
      items=[...grouped.values()].map(r=>({...r,devices:r.devices.size})).sort((a,b)=>b.lastSeen.localeCompare(a.lastSeen)||b.fingerprint.localeCompare(a.fingerprint)).filter(r=>!before||r.lastSeen<before.at||r.lastSeen===before.at&&r.fingerprint<before.fingerprint).slice(0,51)
    }
    const more=items.length>50;items=items.slice(0,50);const last=items.at(-1)
    return {items,nextCursor:more&&last?Buffer.from(JSON.stringify({at:new Date(last.lastSeen).toISOString(),fingerprint:last.fingerprint})).toString('base64url'):null}
  }
  async errorDetails(fingerprint:string){
    if(this.pool){const {rows}=await this.pool.query('SELECT id,owner,at,received_at AS "receivedAt",source,error_type AS "errorType",code,stack,version,platform,resolved FROM deepoperation_app_error WHERE fingerprint=$1 ORDER BY received_at DESC LIMIT 50',[fingerprint]);return {items:rows}}
    return {items:this.reports.filter(r=>r.fingerprint===fingerprint).slice(0,50).map(({install,...row})=>row)}
  }
  async resolve(fingerprint:string,resolved:boolean){if(this.pool)await this.pool.query('UPDATE deepoperation_app_error SET resolved=$1 WHERE fingerprint=$2',[resolved,fingerprint]);else for(const row of this.reports)if(row.fingerprint===fingerprint)row.resolved=resolved}
  async counts(){
    if(this.pool){const {rows}=await this.pool.query(`SELECT (SELECT count(*)::int FROM deepoperation_relay_log WHERE at>now()-interval '24 hours') AS requests,(SELECT count(*)::int FROM deepoperation_relay_log WHERE status>=400 AND at>now()-interval '24 hours') AS failures,(SELECT count(*)::int FROM deepoperation_app_error WHERE NOT resolved) AS "appErrors"`);return rows[0]}
    return {requests:this.logs.length,failures:this.logs.filter(r=>r.status>=400).length,appErrors:this.reports.filter(r=>!r.resolved).length}
  }
  async prune(){if(this.pool){await this.pool.query("DELETE FROM deepoperation_relay_log WHERE at<now()-interval '7 days'");await this.pool.query("DELETE FROM deepoperation_app_error WHERE received_at<now()-interval '30 days'")}}
  async close(){await this.pool?.end()}
}
