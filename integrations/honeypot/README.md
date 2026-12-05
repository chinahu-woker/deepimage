# deepOperation Honeypot & Per-IP Isolation System

面向 New API / 宝塔 OpenResty（`ngx_http_lua_module`）的**单 IP 限流隔离 + 高仿真欺骗蜜罐 + SHA-256 防篡改取证系统**。

## 核心特性

1. **严格按单 IP 隔离，绝不触发全局 429**
   - Nginx 层按 `$remote_addr` 独立计数与隔离，并将转发给上游的 `X-Forwarded-For` / `X-Real-IP` 强制覆写为 `$remote_addr`，防止伪造头绕过限流或牵连正常用户。
   - `/api/user/login`、`/api/user/login/verify`、`/api/user/register`：单 IP 60 秒超过 **60 次** → 静默隔离 30 分钟并透明牵引至蜜罐。
   - `/api/user/auth/refresh`：单 IP 60 秒超过 **45 次** → 仅对该 IP 返回 `429`；超过 **90 次** → 牵引至蜜罐。
   - 扫描诱饵路径（`/wp-login.php`、`/phpinfo.php`、`/backup.sql`、`/debug/pprof`、`/api/admin/export` 等）→ 命中即隔离并转入蜜罐。

2. **高仿真 New API 欺骗 + 金丝雀密钥跨 IP 关联**
   - 仅监听 `127.0.0.1:14099`，与真实数据库/Redis 完全隔离。
   - 签发可追踪假密钥 `sk-canary-<24位hex>`；若攻击者后续在非代理真实 IP 上使用该密钥，Nginx 立刻拦截并记录跨 IP 关联。
   - 所有蜜罐响应附带 `X-Robots-Tag: noindex, nofollow, noai, noimageai` 与合规取证告知。

3. **SHA-256 哈希链防篡改取证日志**
   - 落盘至 `/var/log/deepoperation-honeypot/evidence-YYYY-MM-DD.jsonl`（权限 `0600`），记录直连 TCP IP/端口、原始 `X-Forwarded-For`（自动标记伪造）、TLS 版本与套件、UA、尝试账号、密码哈希与掩码、跨 IP 关联和哈希链校验值。

## 部署与运维

```sh
# 在目标服务器一键部署（需要 root、Node.js >= 20、宝塔 Nginx Lua 模块）
sh install.sh

# 查看取证汇总并校验 SHA-256 证据链完整性
node /opt/deepoperation-honeypot/report.mjs

# 本地单元测试
npm test
```

## 回滚

```sh
rm -f /www/server/panel/vhost/nginx/0.honeypot_zones.conf /www/server/panel/vhost/nginx/extension/token.aikna.cn/honeypot.conf
nginx -t && nginx -s reload
systemctl disable --now deepoperation-honeypot.service
```

### 转发管理台

在安装蜜罐的同一台 Linux 主机上，将 `monitor.mjs` 安装到 root 专属的 `/usr/local/lib/deepoperation-honeypot-admin/`，并将同目录的 `deepoperation-honeypot-monitor.{socket,service}` 安装到 `/etc/systemd/system/`，文件归 root 所有。首次安装时执行 `groupadd --system --gid 59321 deepoperation-hp-admin` 创建专用组。执行 `systemctl daemon-reload` 和 `systemctl enable --now deepoperation-honeypot-monitor.socket`。管理套接字使用专用数字组 59321，线上 Compose 将该组和只读套接字目录提供给 relay。自建部署时应确认组号未被其他用户使用。

管理员可在转发后台「蜜罐监控」查看进程、探针和采集摘要，并在服务停止后启动。页面在前台每 15 秒更新。探针只检查采集进程，Nginx 引流规则单独生效。记录读取最近七个 UTC 日志文件的末尾，每个文件最多 256 KiB，按新到旧显示最多 50 条。只展示事件时间、来源 IP、已知请求路径、触发原因和关联标记；原始取证日志留在宿主机。
