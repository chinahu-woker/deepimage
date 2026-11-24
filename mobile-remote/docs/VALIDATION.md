# 本地验证记录

时间：2026-11-05。线上服务器只读查看后，按用户要求停止部署工作。

| 项目 | 结果 | 范围 |
| --- | --- | --- |
| 原版 Remote server 测试 | 40 项通过 | 固定基础版本、原认证及 Relay 基础行为 |
| 新后端/电脑组件测试 | 12 项通过 | 模拟 New API、真实 Noise/WS、同账号配对、跨账号隔离、撤销、重放拒绝、PG 重启/单实例锁、DB 故障、视频分块 |
| 0.2.5 主插件现有测试 | 39 项通过 | New API 会话、账号切换、图片与视频任务恢复等 |
| 手机任务/连接测试 | 146 项通过 | send_controller、stop_reconnect、hosts_state、relay_backend、relay_login_lifecycle |
| Dart 远程库测试 | 367 项通过，4 项依上游条件跳过 | 含新扫码固定公钥、不同服务拒绝、远程设置写入拒绝；条件跳过不计通过 |
| TypeScript / Dart 静态分析 | 通过 | 最终构建版本 |
| Harness rc.5 桌面插件 | 已加载并验证页面 | 使用独立 DSH_HOME，未改现有用户 profile；截图在 artifacts |
| Android APK | 已构建且验证签名 | arm64、独立应用 ID、独立本地开发密钥 |
| Docker Compose | 迁移、就绪检查通过 | 单独数据库卷、仅回环端口 |

本地鉴权测试以 HTTP New API fixture 为基础；模型与媒体生成原插件测试使用受控 provider 响应。没有在本次验证中产生实际模型费用，也没有将真实账号密码写入交付文件。

尚待人工验收：

- 两个真实 New API 账号与当前部署的二次验证/会话过期流程。
- Android 真机扫码、相机权限、后台断线、蜂窝网络重连与视频播放。
- Windows x64 真实 Harness 主机及 macOS 真机交叉连通。
- 真实图片/视频任务：电脑执行、两端读结果；提交时断网、执行中断网及电脑重启不重复生成。
- 公网 HTTPS 子域名、证书、WebSocket 代理和最终生产签名。

这些项目未被模拟测试、页面截图或构建成功替代。

最新 PC 基线为 `/private/tmp/deepoperation-integrated` 的 0.2.5。已在其原有两张宫格卡片下添加手机绑定，未修改原发布目录或安装器。真实 Harness 预览验证了单一插件入口、卡片封面、返回导航、手机绑定状态接口及默认 distance.aikna.cn；独立审查未发现新的高置信回归，并验证离开手机页面清除轮询。
