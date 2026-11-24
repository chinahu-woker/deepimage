import { randomBytes } from 'node:crypto'
import { existsSync, writeFileSync, chmodSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
const store = resolve('signing/deepoperation-development.jks')
const properties = resolve('upstream/dsh-go/app/android/key.properties')
if (existsSync(store) || existsSync(properties)) { console.log('Keeping the existing signing configuration.'); process.exit(0) }
const password = randomBytes(32).toString('base64url')
execFileSync(`${process.env.JAVA_HOME || '/Applications/Android Studio.app/Contents/jbr/Contents/Home'}/bin/keytool`, ['-genkeypair','-keystore',store,'-alias','deepoperation-development','-storepass:env','DEEP_OPERATION_KEY_PASSWORD','-keypass:env','DEEP_OPERATION_KEY_PASSWORD','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=deepOperation Local Development'], { env: { ...process.env, DEEP_OPERATION_KEY_PASSWORD: password }, stdio: ['ignore','ignore','inherit'] })
chmodSync(store, 0o600)
writeFileSync(properties, `storeFile=${store}\nkeyAlias=deepoperation-development\nstorePassword=${password}\nkeyPassword=${password}\n`, { mode: 0o600 })
console.log('Created an independent local development signing key; keep it private and backed up.')
