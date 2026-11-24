import { Store } from './store.js'
import { NewApi } from './newapi.js'
import { createRemoteServer } from './server.js'
const port = Number(process.env.PORT || '8080')
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.')
if (!process.env.DATABASE_URL || !process.env.REMOTE_PUBLIC_URL || !process.env.NEWAPI_BASE_URL) throw new Error('DATABASE_URL, REMOTE_PUBLIC_URL and NEWAPI_BASE_URL are required.')
const app = createRemoteServer({
  store: await Store.postgres(process.env.DATABASE_URL),
  newApi: new NewApi(process.env.NEWAPI_BASE_URL),
  publicUrl: process.env.REMOTE_PUBLIC_URL,
  trustedProxyIp: process.env.TRUSTED_PROXY_IP,
})
app.server.listen(port, '0.0.0.0', () => process.stdout.write(`deepOperation Relay listening on ${port}\n`))
let stopping = false
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { if (stopping) return; stopping = true; void app.close().then(() => { process.exitCode = 0 }, () => { process.exitCode = 1 }) })
