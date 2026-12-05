import { createHash } from 'node:crypto'
import type { Pool } from 'pg'
import { z } from 'zod'
import { ipRegion } from './client-address.js'
import type { RequestLog } from './admin-repository.js'

const installation = { id: z.string().uuid(), version: z.string().regex(/^[\da-zA-Z][\da-zA-Z.+_-]{0,63}$/) }
export const installationSchema = z.discriminatedUnion('kind', [
  z.object({ ...installation, kind: z.literal('plugin'), platform: z.enum(['windows','linux','macos']) }).strict(),
  z.object({ ...installation, kind: z.literal('app'), platform: z.enum(['android','ios','ohos']) }).strict(),
])
type Report = z.infer<typeof installationSchema>
type Device = Omit<Report,'id'> & {number:number;region:string;firstSeen:Date;lastSeen:Date}
type Traffic = {ip:string;requests:number;denied:number;limited:number;failed:number}
const PAGE_SIZE = 40
const WINDOW = 15 * 60_000
const unusual = (r:Traffic) => r.requests >= 600 || r.denied >= 10 || r.limited > 0 || r.failed > 0

export class InstallationStatistics {
  private devices = new Map<string, Device>()
  constructor(private pool?:Pool) {}
  async initialize() {
    await this.pool?.query(`
      CREATE TABLE IF NOT EXISTS deepoperation_installation (
        number bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, fingerprint char(64) UNIQUE NOT NULL,
        kind text NOT NULL, platform text NOT NULL, version text NOT NULL, region text NOT NULL,
        first_seen timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now()
      );
      ALTER TABLE deepoperation_relay_log ADD COLUMN IF NOT EXISTS ip inet;
      CREATE INDEX IF NOT EXISTS deepoperation_relay_log_ip_id ON deepoperation_relay_log(ip,id DESC) WHERE ip IS NOT NULL;
    `)
  }
  async report(input:Report, ip:string) {
    const key = createHash('sha256').update(input.kind + ':' + input.id.toLowerCase()).digest('hex')
    const region = ipRegion(ip)
    if (this.pool) {
      await this.pool.query(`INSERT INTO deepoperation_installation(fingerprint,kind,platform,version,region)
        VALUES($1,$2,$3,$4,$5) ON CONFLICT(fingerprint) DO UPDATE SET
        platform=excluded.platform,version=excluded.version,region=excluded.region,last_seen=excluded.last_seen
        WHERE excluded.last_seen>=deepoperation_installation.last_seen`,[key,input.kind,input.platform,input.version,region])
      return
    }
    const previous=this.devices.get(key), now=new Date()
    this.devices.set(key,{kind:input.kind,platform:input.platform,version:input.version,region,
      number:previous?.number ?? this.devices.size+1,firstSeen:previous?.firstSeen ?? now,lastSeen:now})
  }
  async snapshot(logs:RequestLog[], before?:number) {
    let devices:Device[], regions:{region:string;count:number}[], traffic:Traffic[], totals:{plugin:number;app:number;recent:number}
    if (this.pool) {
      const [counts,areas,items,signals] = await Promise.all([
        this.pool.query(`SELECT count(*) FILTER(WHERE kind='plugin')::int AS plugin,
          count(*) FILTER(WHERE kind='app')::int AS app,count(*) FILTER(WHERE first_seen>=now()-interval '7 days')::int AS recent
          FROM deepoperation_installation`),
        this.pool.query('SELECT region,count(*)::int AS count FROM deepoperation_installation GROUP BY region ORDER BY count DESC,region'),
        this.pool.query(`SELECT number,kind,platform,version,region,first_seen AS "firstSeen",last_seen AS "lastSeen"
          FROM deepoperation_installation WHERE ($1::bigint IS NULL OR number<$1) ORDER BY number DESC LIMIT $2`,[before??null,PAGE_SIZE+1]),
        this.pool.query(`SELECT host(ip) AS ip,count(*)::int AS requests,
          count(*) FILTER(WHERE status IN (401,403))::int AS denied,count(*) FILTER(WHERE status=429)::int AS limited,
          count(*) FILTER(WHERE status>=500)::int AS failed FROM deepoperation_relay_log
          WHERE at>=now()-interval '15 minutes' AND ip IS NOT NULL
          AND (route NOT IN ('/health','/ready') OR status>=400)
          GROUP BY ip HAVING count(*)>=600 OR count(*) FILTER(WHERE status IN (401,403))>=10
          OR bool_or(status=429 OR status>=500) ORDER BY requests DESC,ip LIMIT 50`)
      ])
      totals=counts.rows[0]; regions=areas.rows; devices=items.rows; traffic=signals.rows
    } else {
      const rows=[...this.devices.values()], now=Date.now(), counts=new Map<string,number>(), byIp=new Map<string,Traffic>()
      totals={plugin:0,app:0,recent:0}
      for(const d of rows) {
        totals[d.kind]++
        if(d.firstSeen.getTime()>=now-7*86400_000) totals.recent++
        counts.set(d.region,(counts.get(d.region)??0)+1)
      }
      regions=[...counts].map(([region,count])=>({region,count})).sort((a,b)=>b.count-a.count||a.region.localeCompare(b.region))
      devices=rows.reverse().filter(d=>!before||d.number<before).slice(0,PAGE_SIZE+1)
      for(const r of logs) {
        if(!r.ip || Date.parse(r.at)<now-WINDOW || (['/health','/ready'].includes(r.route)&&r.status<400)) continue
        const group=byIp.get(r.ip)??{ip:r.ip,requests:0,denied:0,limited:0,failed:0}
        group.requests++; if(r.status===401||r.status===403)group.denied++; if(r.status===429)group.limited++; if(r.status>=500)group.failed++
        byIp.set(r.ip,group)
      }
      traffic=[...byIp.values()].filter(unusual).sort((a,b)=>b.requests-a.requests||a.ip.localeCompare(b.ip)).slice(0,50)
    }
    const items=devices.slice(0,PAGE_SIZE)
    return {totals,regions,items,next:devices.length>PAGE_SIZE?items.at(-1)!.number:null,
      traffic:traffic.map(row=>({...row,region:ipRegion(row.ip)}))}
  }
}
