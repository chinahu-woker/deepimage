# Relay administration and App announcement push

The console is served at `/admin/` on the relay origin. Sign in with an administrator account from `NEWAPI_BASE_URL`, including its two-factor verification when enabled. Each management request revalidates the account status and administrator role. Credentials stay in the server-side session memory and expire on logout, timeout or restart.

The console offers request metadata (status, duration, request ID and fixed route), grouped App errors with resolution state, and Alibaba Cloud Mobile Push configuration. Request logs expire after 7 days and error reports after 30 days. Reports contain an error type, stable code, App source locations, version and platform. Exception messages, conversations, files, user paths and API keys are excluded. Authenticated App uploads use a bounded offline queue and deduplicated retries.

## Configuration encryption

Set `ADMIN_CONFIG_ENCRYPTION_KEY` in the private deployment `.env` to a standard Base64 encoding of 32 random bytes. The installer generates it only when missing without printing it. Configuration is stored in PostgreSQL using AES-256-GCM. Keep this environment file with private database backups. Replacing the master key makes existing configuration unreadable. Secret fields show only whether a value exists; leaving a field empty preserves it. Clearing a secret requires an explicit selection and confirmation.

## Alibaba Cloud EMAS

Push is disabled by default. Code does not activate the paid service. Once activated, enter Android/iOS AppKey and AppSecret plus a RAM AccessKey authorized for Mobile Push, then enable push. RAM credentials remain server-side. Authenticated Apps fetch only their platform SDK configuration through `/api/v1/mobile/push-config`. Configuration changes are applied without restarting the relay.

The worker checks New API announcements every 10 seconds. Its first run establishes a baseline without broadcasting existing notices. New or edited announcements are delivered to a site-specific tag. Failed deliveries enter a persistent retry queue; removed or disabled notices are not delivered. Notification taps open the native announcement page. Production acceptance requires a real test notice covering foreground, background, terminated-App delivery and cold-start taps.

Reliable delivery to terminated Android Apps requires OEM channels configured in EMAS and build-time variables: `ALIYUN_PUSH_XIAOMI_APP_ID/APP_KEY`, `ALIYUN_PUSH_HUAWEI_APP_ID`, `ALIYUN_PUSH_HONOR_APP_ID`, `ALIYUN_PUSH_OPPO_APP_KEY/APP_SECRET`, `ALIYUN_PUSH_VIVO_APP_ID/APP_KEY`, `ALIYUN_PUSH_MEIZU_APP_ID/APP_KEY`. Unconfigured OEM metadata is omitted from the APK. The console can record OEM settings, but changing native OEM credentials requires rebuilding the App. Xiaomi notification channels and Huawei categories must match the approved cloud configuration.

iOS requires Push Notifications capability, APNs credentials in EMAS and updated provisioning profiles. Debug uses development APNs; Release/Profile use production. The console environment must match. Offline delivery is not verified until EMAS, OEM/APNs and system notification authorization are configured.

## Native New API administration

Signing into another New API account selects a separate local workspace, conversations and generated media; switching back restores the original account. Legacy phone data migrates only to its original owner. Custom model credentials and workspace preferences are also isolated. The local engine stops before a recoverable directory transaction activates the next account; original account data is retained.

The account center and phone model picker expose **Model group**. Options come from New API `/api/user/self/groups` and include only permitted groups. Selection updates the App-managed model token and synchronizes that group's catalog while preserving quota, expiry and IP restrictions. It does not change the user's membership group.

On iOS, switching accounts after the Linux tools kernel has started requires fully closing and reopening the App; the UI explains this restriction. Android switches after stopping its local engine.

The account center displays personal, administrator and root resources according to server roles and fine-grained permissions. Security-sensitive actions use New API verification. Payments and paid cloud deployments show their quote and ask for confirmation. Password encryption, two-factor authentication and Passkeys follow server capabilities.

Passkeys on real devices additionally require Android `/.well-known/assetlinks.json` with the real signing fingerprint and Apple `apple-app-site-association` with the developer team and Bundle ID. The repository does not generate association files with unknown developer identities.

## Security and privacy configuration (2026-11-26)

- Usage reporting is off by default. A build must explicitly configure its own `DSH_USAGE_ENDPOINT` before users can opt in; unconfigured releases do not contact the upstream project's statistics service. Opt-out clears both normal and Android daily ledgers, identifiers and pending data, and cancels active uploads. Legacy implicit consent is reset.
- Privacy settings provide a separate, default-off **Sync error reports** switch. Reports contain error types/codes, app version and code locations, associated with the current New API account. Opt-out cancels uploads and clears all local account outboxes and the installation identifier. Raw errors, conversations and files are excluded. Server retention remains configurable, defaulting to 30 days.
- Relay requires `NEWAPI_ACCOUNT_STATUS_DATABASE_URL`. Use a dedicated PostgreSQL role that can SELECT only `public.relay_account_status(id, active)`, defined as `SELECT id, (status = 1 AND deleted_at IS NULL) AS active FROM public.users`. Set the role to read-only transactions with a 3-second statement timeout. Do not grant it database administration or access to the user table.
- Connect through a private Docker network (production: `deepoperation-account-status`, database alias `newapi-status-database`) or certificate-verified database TLS. The standard Compose passes the variable but requires the operator to connect the database private network. The production Compose references a pre-created external private network.
- HTTP sessions, refresh and WebSocket hello check account status. Connected owners are rechecked every 15 seconds. Confirmed bans/deletions revoke Relay credentials and pairings and close active links. Re-enabling requires fresh login and pairing. Temporary status-source outages fail closed while retaining credentials for recovery.
- New API port 3000 and PostgreSQL port 35432 bind only to loopback. Containers use private service names. SSH, panel and HTTPS access remain available.
- New API Nginx access logs omit query strings and Referer. Errors pass through a local UNIX-socket redactor before disk storage. See `deploy/privacy/newapi-private-logs.service`. Historical access/error logs for this domain have also been redacted.
- Langfuse OSS `events/` and `media/` have a 72-hour retention target. A 3-day lifecycle rule is supplemented by `langfuse-object-expiry.timer`, which removes expired copies hourly because provider lifecycle execution is asynchronous. Existing historical objects must be privately backed up with AES256 encryption and verified before enabling cleanup. Verified `archive/verified-v2/` backups retain the 30-day policy; App gallery originals are outside this scope. Expiry can lag the target by up to one hourly check interval.


## Account entries, payments and managed search (2026-11-27)

App settings group account administration, wallet top-ups, subscription plans and model groups. The conversation overview and quick panel expose the same expandable account actions. Data is scoped to the current New API identity; switching accounts discards the old account's displayed results.

Top-ups and subscriptions use payment methods configured in New API, including Alipay and WeChat. After amount confirmation, the App creates an order and parses either signed EPay fields or a hosted HTTPS checkout URL, then opens the browser/payment app. Returning refreshes server balances and subscriptions; it never marks an order paid. New API and the payment gateway retain merchant secrets, signatures and callbacks. Actual wallet handoff still requires verification on devices with Alipay/WeChat installed.

Use **Service configuration → DeepSeek web search** in the relay console to set the API key, enabled state and result limit (1–50). The upstream is fixed to `https://api.deepseek.com/v1/tools`. The API key uses the existing encrypted configuration store and is never sent to the App. Signed-in clients fetch `/api/v1/mobile/search-config` automatically, every ten minutes and on network recovery, configuring only the current account's local phone engine, not a connected computer.

The configuration issues a one-hour credential scoped exclusively to `/api/v1/mobile/web/search` and `/fetch`. Neither the upstream key nor the New API management credential enters engine configuration. Every search revalidates the account. Only the search query is sent by default, without the complete triggering question; relay logs exclude queries, fetched content and credentials. Limits are 60 requests/minute/account, three concurrent requests/account, 32 globally, a 30-second upstream deadline and a 2 MiB response cap. Disabling the service immediately blocks proxy calls; the next client sync clears its local search credential. Relay restarts clear in-memory grants, restored by the next client sync.

Search and push share the encrypted configuration record. Before rolling back to a version that does not understand search fields, restore the matching old ciphertext backup while retaining the original encryption master key.
