# 测试部署、备份与回滚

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
