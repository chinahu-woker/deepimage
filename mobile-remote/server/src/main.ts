import { Pool } from 'pg'
import { AccountStatus } from './account-status.js'
import { startAnnouncementPush, type AnnouncementWorker } from './announcement-push.js'
import { AdminRepository, configEncryptionKey, type RelayAdminConfig, relayConfigSchema } from './admin-repository.js'
import { CloudChat } from './cloud.js'
import { Store } from './store.js'
import { NewApi } from './newapi.js'
import { createRemoteServer } from './server.js'
const port = Number(process.env.PORT || '8080')
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.')
if (!process.env.DATABASE_URL || !process.env.REMOTE_PUBLIC_URL || !process.env.NEWAPI_BASE_URL) throw new Error('DATABASE_URL, REMOTE_PUBLIC_URL and NEWAPI_BASE_URL are required.')
const adminRepository = new AdminRepository(new Pool({ connectionString: process.env.DATABASE_URL, max: 4 }), configEncryptionKey(process.env.ADMIN_CONFIG_ENCRYPTION_KEY),relayConfigSchema.parse({
  pushEnabled:process.env.ALIYUN_PUSH_ENABLED==='true',apnsEnv:process.env.ALIYUN_PUSH_APNS_ENV==='DEV'?'DEV':'PRODUCT',
  androidAppKey:process.env.ALIYUN_PUSH_ANDROID_APP_KEY??'',androidAppSecret:process.env.ALIYUN_PUSH_ANDROID_APP_SECRET??'',
  iosAppKey:process.env.ALIYUN_PUSH_IOS_APP_KEY??'',iosAppSecret:process.env.ALIYUN_PUSH_IOS_APP_SECRET??'',
  accessKeyId:process.env.ALIYUN_ACCESS_KEY_ID??'',accessKeySecret:process.env.ALIYUN_ACCESS_KEY_SECRET??'',xiaomiChannel:process.env.ALIYUN_PUSH_XIAOMI_CHANNEL??'',huaweiCategory:process.env.ALIYUN_PUSH_HUAWEI_CATEGORY??''}))
await adminRepository.initialize()
let announcementPush: AnnouncementWorker | undefined
let pushReload = Promise.resolve()
let appliedRevision=-1
function reloadPush(_value: RelayAdminConfig) {
  const task = pushReload.then(async () => {
    const current=await adminRepository.config()
    if(current.revision<=appliedRevision)return
    const value=current.value
    await announcementPush?.close(); announcementPush = undefined
    announcementPush = await startAnnouncementPush({ ...process.env,
      ALIYUN_PUSH_ENABLED: value.pushEnabled ? 'true' : 'false',
      ALIYUN_ACCESS_KEY_ID: value.accessKeyId, ALIYUN_ACCESS_KEY_SECRET: value.accessKeySecret,
      ALIYUN_PUSH_ANDROID_APP_KEY: value.androidAppKey, ALIYUN_PUSH_IOS_APP_KEY: value.iosAppKey,
      ALIYUN_PUSH_APNS_ENV: value.apnsEnv, ALIYUN_PUSH_XIAOMI_CHANNEL: value.xiaomiChannel, ALIYUN_PUSH_HUAWEI_CATEGORY: value.huaweiCategory,
    })
    appliedRevision=current.revision
  })
  pushReload = task.catch(() => {})
  return task
}
const initialConfig = await adminRepository.config()
await reloadPush(initialConfig.value)
if (!process.env.NEWAPI_ACCOUNT_STATUS_DATABASE_URL) throw new Error('NEWAPI_ACCOUNT_STATUS_DATABASE_URL is required for account revocation.')
const accountStatus = new AccountStatus(process.env.NEWAPI_ACCOUNT_STATUS_DATABASE_URL, process.env.NEWAPI_BASE_URL)
const app = createRemoteServer({
  accountActive: owner => accountStatus.active(owner),
  store: await Store.postgres(process.env.DATABASE_URL),
  newApi: new NewApi(process.env.NEWAPI_BASE_URL),
  adminRepository, reloadPush,
  pushStatus: () => ({ configured: Boolean(announcementPush), ready: announcementPush?.ready ?? false }),
  cloud: new CloudChat({
    endpoint: new URL('/v1/chat/completions', process.env.NEWAPI_BASE_URL).href,
    model: process.env.CLOUD_CHAT_MODEL || 'deepseek-v4.1-flash',
  }),
  publicUrl: process.env.REMOTE_PUBLIC_URL,
  trustedProxyIp: process.env.TRUSTED_PROXY_IP,
})
await app.initialize()
app.server.listen(port, '0.0.0.0', () => process.stdout.write(`deepOperation Relay listening on ${port}\n`))
let stopping = false
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  if (stopping) return
  stopping = true
  void Promise.all([app.close().finally(() => accountStatus.close()), pushReload.then(() => announcementPush?.close())]).then(() => { process.exitCode = 0 }, () => { process.exitCode = 1 })
})
