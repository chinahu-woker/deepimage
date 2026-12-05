# 测试部署、备份与回滚

2026-12-02 已上线中转镜像 `deepoperation-remote:installation-statistics-20261202.1`。管理员从「设备与流量」查看自愿安装统计、在线地域、来源 IP 与异常请求。本次未发布客户端。升级前备份为 `/opt/deepoperation-remote/backups/installation-statistics-20261201T234239Z.dump`，上一镜像为 `deepoperation-remote:account-rates-20261201`。数据库变更为新增表、可空 IP 字段和索引。公网已核验页面与发布产物一致、匿名统计查询返回 401、真实测试请求的公网来源入库及健康状态。

2026-11-29 上线镜像 `deepoperation-remote:social-trends-20261129.1`，将微博热搜、抖音热点和小红书热门话题加入配置修订号 8。三个来源紧跟今日头条，取自 60s API 的公开榜单，最多可配置 12 个来源。部署前备份位于 `/opt/deepoperation-remote/backups/social-trends-20261129.1/`。回滚到上一个镜像前，先从管理台移除这三种新来源并将来源总数减至 8。此次升级无需数据库迁移。

2026-11-29 上线镜像 `deepoperation-remote:domestic-trends-20261129.2`，在配置修订号 7 中将今日头条热榜、B站热门排行榜、知乎热榜置于来源列表前面。单个来源的采集等待上限为 6 秒。部署前备份位于 `/opt/deepoperation-remote/backups/domestic-trends-20261129.1/`。回滚到 11 月 28 日的镜像前，先在新版管理台移除新增的三种来源，使旧镜像能读取热点配置。本次升级无需数据库迁移。

2026-11-28 上线镜像 `deepoperation-remote:managed-trends-20261128.3`，新增 Google 搜索、Apple Music 热歌、App Store 免费游戏和 Apple Podcasts 节目四个预设。后台配置修订号为 6，插件选题策划实测加载 5 个来源，并可逐个选择新增来源的热点。部署前镜像、加密配置及数据库备份保存在 `/opt/deepoperation-remote/backups/trends-categories-20261128.1/`。本次部署无需数据库迁移。回滚到 `.2` 前先恢复部署前的加密配置记录，使旧镜像可以读取热点源配置。

2026-11-28：创作工作台热点源管理已上线。镜像为 `deepoperation-remote:managed-trends-20261128.2`，默认启用 Hacker News 热榜，由 Algolia 提供首页索引。部署前的镜像信息、加密配置及数据库备份保存在 `/opt/deepoperation-remote/backups/trends-20261128.1/`。此次未更改数据库结构。若需回滚到尚不支持热点源的镜像，应还原升级前的后台配置记录，因为旧版无法读取新增的热点源字段。设备和配对表保留当前数据。

2026-11-26：服务概览的在线设备、双向转发流量和心跳 RTT 图表已部署至 `https://distance.aikna.cn/admin/`。镜像为 `deepoperation-remote:admin-monitoring-20261126T053704Z`，升级前镜像、环境配置和数据库备份保存在服务器 `/opt/deepoperation-remote/backups/admin-monitoring-20261126T053704Z/`。正式域名健康检查、静态文件校验与管理员接口鉴权检查通过，设备与配对数量保持一致。此版本不更改数据库结构；累计流量和最近一小时趋势从本次进程启动开始计算。

2026-11-26 已加入同域 `/admin/` 管理台。部署必须保留私有 `.env` 中的 `ADMIN_CONFIG_ENCRYPTION_KEY`；线上备份脚本会将该环境文件以权限 600 同时保存为 `<dump>.env`。管理台及推送配置见 [中文说明](ADMIN-CONSOLE.md) / [English guide](ADMIN-CONSOLE.en.md)。此次升级的数据库和配置备份在服务器 `/opt/deepoperation-remote/backups/admin-20261126T034332Z/`，当前加密主密钥另存于其中的 `active.env`。此次仅增加表并保留原配对状态，未恢复或清空数据库。

The console was added on 2026-11-26. Preserve `ADMIN_CONFIG_ENCRYPTION_KEY` with database backups; the online backup script now creates a private `<dump>.env` alongside each dump. This upgrade added tables and preserved pairing state without restoring or clearing the database. Configuration details are in the bilingual guides above.

2026-11-06 已在 `103.236.64.217` 启动 Relay 和专用 PostgreSQL。两个容器均为 healthy，服务器本机 `/ready` 和 Relay API 返回 HTTP 200，`/ws/v1/connect` 握手返回 HTTP 101。Relay 监听 `127.0.0.1:7777`，New API 入口为 `https://token.aikna.cn`。

用户自行配置 `https://distance.aikna.cn` 的 Nginx HTTPS 站点，反向代理到 `http://127.0.0.1:7777`。配置后访问 `https://distance.aikna.cn/ready`，再使用手机与电脑验收配对和会话。

部署包 `artifacts/deepoperation-remote-7777.tar` 包含 amd64 镜像、专用 Compose、迁移、安装与备份/恢复脚本、Nginx 示例和校验清单。配置源码位于 `deploy/online-7777/`。已核对上传包的 SHA-256，并移动到服务器的 `/opt/deepoperation-remote/`。首次安装在该目录执行：

```sh
tar -xf deepoperation-remote-7777.tar
sh install-service.sh
curl -fsS http://127.0.0.1:7777/ready
```

安装脚本校验镜像归档、载入固定镜像，在服务器本地生成独立数据库密码（`.env` 权限 600），启动独立数据库，识别容器所见 Nginx 代理地址，再启动 Relay。不会应用 Nginx 配置或修改已有站点。使用 `nginx.conf.example` 配置 HTTPS 域名反代，须保留 WebSocket Upgrade 和 Origin。

## 固定版本与架构

- Harness：0.2.1-rc.5。
- App、Remote：0.1.0；电脑连接模块集成到 `/private/tmp/deepoperation-integrated` 的主插件 0.2.5 源码。DSH Go 与 Remote 基础提交见 `upstream-lock.json`。
- Node 基础镜像使用 Dockerfile 中的固定多架构 digest。
- 镜像构建命令：

```sh
docker build --platform linux/amd64 -f deploy/Dockerfile -t deepoperation-remote:0.1.0-amd64 .
docker build --platform linux/arm64 -f deploy/Dockerfile -t deepoperation-remote:0.1.0-arm64 .
# 有 registry 时可使用 buildx --platform linux/amd64,linux/arm64 --push 合并发布。
```

`deploy/compose.yml` 的默认端口仅绑定 `127.0.0.1`，数据库无宿主端口。将 `deploy/nginx.conf.example` 合入新子域名的现有 HTTPS 代理。证书由现有代理管理，保留 WebSocket Upgrade、关闭代理缓冲并给长连接足够超时。

填写 `.env` 的 New API 地址、公开 Relay origin、随机数据库密码和固定镜像版本。只支持 `http://127.0.0.1` 等回环测试地址；公网必须 HTTPS。`TRUSTED_PROXY_IP` 必须是容器实际看到的单一代理 IP，确认前留空，服务不会盲信任 X-Forwarded-For。

本版本复用当前 New API 的 `access_token` / `flow_token` 登录与二次验证接口。其他 New API 分支的 Cookie/验证码流程可能不同，应先用隔离测试账号核对协议。服务不直接访问 New API 数据库，不保存其密码。

## 备份、升级及回滚

在变更前保存镜像 ID、配置和数据库备份：

```sh
scripts/backup.sh /absolute/path/remote-before-upgrade.dump
docker image inspect deepoperation-remote:0.1.0 --format '{{.Id}}'
```

`backup.sh` 使用 `pg_dump -Fc`，文件权限为当前用户私有。`restore.sh /absolute/path/backup.dump` 会停止 Relay、恢复专用数据库并使全部设备令牌及配对授权失效，再启动 Relay。这是为了防止旧备份把已撤销授权重新恢复；恢复后所有电脑与手机都需重新登录/配对。

回滚时把 `REMOTE_IMAGE` 改回记录的固定镜像版本/ID，然后恢复升级前备份。不要给新版本数据库直接启动旧版本服务。数据库是独立卷，停止/重建 Relay 不会删除它；不要执行 `down -v` 来回滚。

## 运行观测

- `/health`、`/ready`：无凭据健康信号。
- `/api/v1/metrics`：短期账号令牌保护的 JSON 计数，包括在线连接、累计连接、重连、认证失败、错误、密文帧和转发字节数。重启后计数重新开始。
- 网关日志只含错误代码、连接元数据及受限设备标识，不记录令牌、密码、SDP、正文或密文内容。
- PostgreSQL 写失败会拒绝后续授权并关闭连接；需恢复数据库后重新启动服务。

生产发布前仍需两个真实测试账号、Android 蜂窝网络、macOS 与 Windows 主机、媒体任务与电脑重启的人工验收。不要将本地开发 APK 的签名标作生产签名。

### 手机的默认云端对话

升级 Relay 镜像后，手机通过同一域名的 `/api/v1/cloud/chat` 提交文本。服务端向账号站点的 `/v1/chat/completions` 请求模型。费用计入当前用户账号。运维可设置 `CLOUD_CHAT_MODEL` 选择该站点允许的对话模型，默认值是 `deepseek-v4.1-flash`。

服务优先复用当前用户在电脑插件中已启用的模型凭据。仅在用户明确授权云端且没有现有凭据时，才可在该用户账号下创建仅允许指定模型的手机凭据。手机设备的云端授权在服务内存中保留 24 小时。服务重启或授权到期后，从云端对话提示重新验证同一账号即可继续使用原有电脑配对。

云端对话的正文发送到中转服务和账号的模型服务。电脑会话继续通过加密中转。手机离线对话仅加载导入的 GGUF 对话模型并在手机 CPU 上运行。
