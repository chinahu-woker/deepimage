当前 PC 源码以 `pc-source.json` 为准，使用本仓库的 `../dist/media-desk-integration`。开发工作台的启动方式见仓库根目录 README。Relay 已部署在 https://distance.aikna.cn。

2026-11-26：转发管理台位于 `https://distance.aikna.cn/admin/`，使用 New API 管理员账号登录，提供转发日志、App 报错和 EMAS 配置。原生 App 账号控制台、公告推送及部署配置见 [中文说明](docs/ADMIN-CONSOLE.md) / [English guide](docs/ADMIN-CONSOLE.en.md)。EMAS 默认关闭，离线送达需完成云端及手机厂商/APNs 配置。

The relay console at `https://distance.aikna.cn/admin/` uses New API administrator sign-in and provides request logs, App diagnostics and EMAS settings. See the guides above for native account management, encrypted configuration and push setup. EMAS remains disabled until provisioned.

# deepOperation 手机远程版 · 本地开发交付

本项目位于独立的 `mobile-remote/` 目录，包含多用户 Relay、电脑内置连接模块以及 Android / iOS App。当前 App 版本为 **0.1.8**，更新内容与分发限制见 [App 更新记录](docs/APP-RELEASES.md)。

App 0.1.8 shares the Android / iOS fixes described in the [release notes](docs/APP-RELEASES.md). Android updates are distributed through the website; iOS currently uses development signing for registered devices.

手机通过相同 New API 账号和电脑确认配对；电脑主动连出 WSS，Harness 仍只在本机监听。会话、模型调用、工具执行和审批以电脑为准。Relay 转发上游 Noise 密文，不保存密码、模型 API Key 或聊天正文。首版禁用 P2P/TURN。

## 交付物

`artifacts/` 内包含独立签名的 Android arm64 APK、通用 macOS/Windows 电脑插件包、对应校验清单和桌面界面验证截图。APK 的应用 ID 为 `app.deepoperation.mobile`，可与原版 DSH Go 共存。

- 主插件源码位于 `../dist/media-desk-integration`，手机绑定已合并进此源码。源码版本以该目录的 `package.json` 为准。
- 手机连接能力已合并到主插件，无需安装第二个电脑插件。
- Android：官网 [下载中心](https://deepoperation.aikna.cn/downloads) 和应用内检查更新，使用 `app.deepoperation.mobile` 及原有签名，支持保留数据覆盖更新。当前版本的安装包和校验信息在仓库 `../output/DeepOperation-Android-0.1.8-<构建号>/`。
- iOS：开发签名包位于 `../output/DeepOperation-iOS-0.1.8-<构建号>/`，仅适用于描述文件已登记的设备；尚未开通 TestFlight 或公开安装渠道。
- 版本依据：`upstream-lock.json`；上游修改以 `overrides/` 明确保存，`upstream/` 是可再生成的本地检出。

## 本地启动

需要 Node.js 22+、Docker、Git、Corepack/pnpm 9.15.4。已有检出可执行 `npm ci && npm run build`。从项目源码重建上游使用：

```sh
node scripts/bootstrap.mjs
npm run check
npm test
```

创建本地 Compose 环境（密码只存在本机配置中）：

```sh
cp deploy/.env.example deploy/.env
# 填写 POSTGRES_PASSWORD、REMOTE_PUBLIC_URL=http://127.0.0.1:4188
# NEWAPI_BASE_URL 使用自己的 New API HTTPS 地址，例如 https://token.aikna.cn

docker compose --env-file deploy/.env -f deploy/compose.yml build
docker compose --env-file deploy/.env -f deploy/compose.yml up -d
curl -f http://127.0.0.1:4188/ready
```

本次已启动的隔离测试栈名为 `deepoperation-local-20261105`，配置在 `.cache/local.env`，Relay 地址为 `http://127.0.0.1:65341`。这是本机测试地址，未开放到公网。停止它可执行：

```sh
docker compose --env-file .cache/local.env -f deploy/compose.yml -p deepoperation-local-20261105 stop
```

PostgreSQL 使用独立数据卷和版本化 JSONB 授权状态，单实例通过数据库 advisory lock 约束。HTTP 写入在落盘后才成功响应；数据库不可用时拒绝认证和转发。不要横向扩容这个版本。

## 电脑与手机联调

1. 使用 Harness **0.2.1-rc.5**。在目标 profile 使用包含手机绑定的主插件开发版；桌面版通常是 `desktop`，Web 版通常是 `web`。
2. 在 deepOperation 中登录 New API。在「设置 → deepOperation → 手机绑定」填写本地 Relay 地址并启用。
3. 安装 APK。USB 调试时运行 `adb reverse tcp:65341 tcp:65341`，手机服务地址同样填写 `http://127.0.0.1:65341`。若使用默认的 4188 端口，两端改为 4188。
4. 手机登录相同 New API 账号，支持六位二次验证码。在「配对电脑」扫码或粘贴配对链接，并在电脑确认。
5. 选择已配对电脑，读取/继续会话、选择电脑上的模型、新建任务、审批、停止及查看附件。电脑离线时不能执行任务。
6. 撤销手机后连接应断开。重新配对需要新的二维码和本机确认。

以下为早期电脑插件 0.2.5 的本地联调示例，当前电脑插件版本以 `pc-source.json` 指向的源码为准，和 App 版本分别维护：

```sh
dsh plugin --profile web add /absolute/path/dsh-media-generation-0.2.5.tgz
```

已有安装、登录和技能接口保留 owner 限制，手机协议还移除了凭据写入、插件安装/更新及设置写入等权限。二维码只用于五分钟内配对，扫码确认的电脑公钥会固定到手机密钥存储中。

## 任务与媒体

沿用上游 `session/prompt.requestId` 和会话事件恢复机制，任务接受记录由电脑保存。断线先核对 inbox、`user/message` 和已有任务结果；不自动重放业务提交。图片沿用 `session/attachment`。

视频在电脑生成并落为附件；手机先发现 `deepOperationMedia/capabilities`，再按会话 ID、已提交结果事件序号及附件 ID 分块读取，在手机私有临时目录播放。每块 512 KiB、单文件最大 256 MiB，离开播放器会清理临时文件。接口不接受文件系统路径或媒体外链。下载失败只重读附件，不重新生成视频。

## Android 构建与源码

本次构建使用 Flutter 3.47.7 / Dart 3.13.5、Java 21、Android API 36、NDK 28.2.13676358。SDK 下载在 `.cache/` 中，未改动原有 Flutter 安装。Android 打开后进入登录页。登录成功后默认打开「手机对话」，可以切换到「连接电脑」配对或使用已有电脑。

```sh
# 仅为本地试用生成独立签名；已有正式签名时不要生成新密钥。
node scripts/init-dev-signing.mjs
DEEP_REMOTE_URL=https://your-relay.example scripts/build-android.sh
```

这套 Android 构建将 Harness 任务交给已配对电脑。手机对话使用 Relay 配置的云端模型，登录时申请云端聊天授权。

`signing/deepoperation-development.jks` 与 Android `key.properties` 必须自行备份，均不会进入 Git、源码包或插件包。生产发布请改用自己的正式签名并持续复用。App 默认连接 `https://distance.aikna.cn`，登录界面可填写其他自建服务。

AGPL 手机修改版提供对应源码，保留原始声明及第三方许可。原版受单独限制的品牌、桌宠和贴纸已替换或从交付中排除。电脑连接组件及服务器保留适用的 MIT 许可。参见 `licenses/` 和上游 `THIRD_PARTY_NOTICES.md`。

## 验证与后续部署

详细结果和未完成的人工验收见 `docs/VALIDATION.md`。Docker 多架构构建、反向代理、备份与回滚见 `docs/DEPLOYMENT.md`。

`docs/VALIDATION.md` 保留早期远程连接版的验收记录，不能代表当前 App 的完整覆盖范围。各版本实际执行的检查见更新记录与安装包旁的 `release.json`；编译和单测通过不等同于所有真机流程均已验证。EMAS 尚未开通，关闭 App 后即时推送仍需完成云端服务及厂商/APNs 配置。
