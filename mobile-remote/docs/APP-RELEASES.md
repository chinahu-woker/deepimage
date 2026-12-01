# App 更新记录 / App release notes

## 0.1.9 · 2026-12-01

Android arm64 使用构建号 `12012110`。账号续期遇到 HTTP 429 时保留登录状态和两步验证进度，按服务端的 `Retry-After` 等待。中转系统分别计算已登录账号的续期和敏感操作额度，同一网络下的其他账号可继续使用。

官网和应用内更新均提供 Android 安装包。签名验证和 SHA-256 见 Android 输出目录。

Android arm64 build `12012110` retains account and two-factor verification state during rate limiting and respects the server's retry interval. Authenticated rate limits are scoped to the account. The signed APK is distributed through the website and the in-app feed.

## 0.1.8 · 2026-11-27

- 修复退出登录后无法使用其他账号的问题。对话、素材、工作区与模型凭据按账号分别保存，切回原账号后恢复；阻止账号切换期间沿用上一账号的模型授权。
- 支持选择 New API 当前账号允许使用的模型分组，同步对应的模型列表与调用授权；刷新模型时保留列表搜索和滚动位置。
- 将初次启动、进入首页及对话初始化时重叠的加载提示统一为全屏手写 `Do.`。保留纸卡聚合过渡、侧边栏和原有页面风格；连接失败或引擎停止时恢复操作入口。
- 汇总此前图片库、视频封面与图文预览、语音模型自动配置、当前品牌图标及删除对话交互修复。
- 包含安全与隐私修复：使用统计、错误报告分别选择开启，默认关闭；加强退出账号时的凭据与缓存隔离。

Android 使用原签名，通过官网与应用内更新分发；安装不会主动删除本地数据。iOS 共用上述 Dart 修复，原生工作区隔离也已实现；当前为已登记设备开发签名，不提供 TestFlight 或公开 OTA。若 iOS 本地 Linux 引擎已运行，切换工作区可能要求彻底关闭 App 后重新打开。EMAS 尚未开通，离线即时推送暂不可用。

版本名称统一保存在 `upstream/dsh-go/app/pubspec.yaml` 和 `upstream-lock.json`；构建号由 `tooling/build_number.py` 按北京时间生成。每个安装包旁的 `release.json` 和 `SHA256SUMS` 记录实际构建、签名与校验结果。Android 更新清单位于 <https://deepoperation.aikna.cn/api/packages/android/arm64>。

本次回归：129 项 Flutter 测试通过（6 项其他运行模式跳过）、20 项 Android 原生测试通过；26 个相关 Dart 文件静态检查、中英文文案检查及 iOS 工作区恢复测试通过。

分发验证：Android `0.1.8+11270931` 已发布，官网页面、更新清单、服务端完整 SHA-256 与 HTTPS 分段下载匹配。iOS 同构建号已保留数据覆盖安装到已登记 iPhone，成功启动；安装前后 110 个工作区文件保留，启动后的 66 条对话记录比对一致。此轮未覆盖安装 Android 真机，按用户选择通过线上更新交付。

### English

- Fixed signing in with another account after logout. Conversations, media, workspaces and model credentials are stored per account and restored when switching back; stale grants cannot cross account boundaries.
- Added selection of model groups permitted by the current New API account, with matching model catalogs and authorization. Catalog refresh preserves search and scroll position.
- Consolidated overlapping startup, home and initial conversation indicators into one full-screen handwritten `Do.` loader. Existing paper transitions, sidebar and page styles remain; connection and engine failures expose recovery actions.
- Includes earlier gallery, video cover and media preview, automatic voice model configuration, branding and conversation deletion fixes.
- Includes privacy and security fixes, with usage reporting and diagnostics independently opt-in and disabled by default, plus stronger credential and cache isolation.

Android retains its existing signing identity and is distributed through the website and in-app updater. iOS includes the shared fixes and native workspace isolation, but currently uses development provisioning for registered devices; there is no TestFlight or public OTA channel. An already-running iOS Linux engine may require fully closing and reopening the App before switching workspaces. EMAS has not been provisioned, so immediate delivery while the App is closed is unavailable.

Version names are maintained in the App pubspec and `upstream-lock.json`; build numbers use the existing Beijing-time generator. Artifact-side `release.json` and `SHA256SUMS` record actual verification results.

Release regression: 129 Flutter tests passed (6 tests for other modes skipped), 20 Android native tests passed, and analysis of 26 affected Dart files, localization checks and iOS workspace recovery passed.

Distribution verification: Android 0.1.8+11270931 is published; the website, update feed, server-side SHA-256 and HTTPS range downloads match. The same iOS build was installed in place on the registered iPhone and launched successfully; 110 workspace files were retained and all 66 conversation records matched after launch. No Android device installation was performed in this release, as delivery is through the online updater.
