# deepOperation 整合版安装器

本分支安装器携带构建时的整合版插件，包含模型能力和创作工作台，不会连接旧 deepImage 更新渠道。macOS Apple Silicon 和 Windows x64 安装器分别附带对应的小红书浏览器包，安装时按上游固定 SHA-256 校验后保存到当前桌面 profile。安装器使用官方 DeepSeek Harness 自带的命令；首次安装时会联网准备运行依赖。安装器自带定制视频画布并在用户目录配置 Bun 1.4.3、FFmpeg 和 FFprobe 9.1、Monid 命令行，解开并缓存浏览器。macOS 随附预编译的视频分析工具，语音转写依赖 macOS 26 支持的语言和系统语音资源。模型、平台和 Monid 账号由用户本人登录或授权。从 0.2.19 起，Harness 加载插件时会在后台自检画布、媒体工具和内置浏览器，缺少组件时自动修复。优先使用已校验的浏览器离线包，下载失败会在当前会话中自动重试。安装器本身不会自动下载后续插件版本，请获取新版整合包后更新。

1. 首次安装请联网。若电脑没有 DeepSeek Harness，可直接在安装器里选择下载官方桌面版。安装器会验证发布者签名。按提示完成 Harness 首次启动，再完全退出应用。
2. macOS：解压 `deepOperation-installer-macOS.zip`，打开「安装 deepOperation.app」。Windows：解压 `deepOperation-installer-Windows.zip`，运行 `Install deepOperation.cmd`。
3. 安装完成后重新打开 Harness，在「设置 → deepOperation」中选择代理网关或创作工作台。

从 0.2.26 起，两种安装器还携带对应平台的 Bun、FFmpeg、FFprobe 和 Monid 原始组件包，放在 `runtime-assets` 目录。安装时会校验固定 SHA-256 并缓存到用户目录，后续缺少媒体工具时可从缓存恢复。完整解压安装包后再启动安装器。缺少本地组件包时会尝试官网镜像及原始来源。首次安装的画布和插件依赖仍需联网下载。

在线安装器在安装时下载并校验画布、媒体工具和浏览器。Windows 在线安装器优先通过官网下载 CDN 获取固定版本的签名插件，失败时回退官网源站，并校验 SHA-256 和发布签名。构建在线版时设置 `DEEPOPERATION_ONLINE_INSTALLER=1`。完整安装器仍可随包附带这些组件。

从 0.2.30 起，插件更新器和 Windows 在线安装器优先使用下载 CDN，保留 SHA-256 和发布签名校验。更新结果跨重启保存；Windows 插件内更新会等待 Harness 从系统托盘完全退出，完成后显示结果。旧版更新失败时请重新下载本版安装器更新，原账号和草稿会保留。

从 0.2.28 起，可以在「手机绑定 → 微信同步」选择已导出的 JSON 聊天记录或其他微信文件，再到已配对手机的「本地知识库 → 微信同步」导入。

安装器不会删除账号或草稿。如果已单独安装旧创作工作台，安装器会停止以防重复加载；请先备份 profile，按照项目 README 的旧版迁移说明处理。插件包保存在用户目录，供 Harness 管理。

macOS 安装器尚未使用 Apple 开发者证书签名或公证，Gatekeeper 可能阻止打开。可在系统设置「隐私与安全性」中查看并按系统提示允许打开；无法保证双击即可绕过。Windows 安装器未签名，系统或企业策略可能提示或阻止运行。Windows 版本尚需真机验证。

## 构建

0.2.5 起必须使用受保护的签名构建，普通 `npm pack` 会拒绝运行。私钥应存放在仓库之外，仅属主可读写；公钥保存在 `security/trusted-release-keys.json`。

首次初始化时指定 `DEEPOPERATION_SIGNING_KEY_FILE` 和 `DEEPOPERATION_SIGNING_KEY_ID`，运行 `node scripts/init-release-key.mjs`。每次发布还需设置单调递增的 `DEEPOPERATION_RELEASE_SEQUENCE`，然后在 macOS 运行 `sh installer/build-macos.sh`。可通过 `DEEPOPERATION_OUTPUT_DIR` 指定输出目录；复用已验证构建时设置 `DEEPOPERATION_PROTECTED_RELEASE_DIR`。构建默认下载固定版本的小红书浏览器。离线构建时，设置 `DEEPOPERATION_XHS_BROWSER_ARCHIVE_DIR` 指向含 `macos-arm64.dmg` 和 `windows-x64.zip` 的目录。脚本生成插件包、两种安装器 ZIP、runtime 目录和 SHA-256 校验文件，不覆盖同名文件，也不自动发布。

构建会压缩并混淆插件代码，移除原始客户端、测试、构建脚本、调试映射和上游重复源码，保留第三方许可证。浏览器执行的自动化回调仅压缩以保持兼容。`private-debug` 是构建私有目录，不得上传到官网；当前保存的是混淆前压缩步骤的映射，不能直接用于最终混淆代码定位。

插件包内的 Ed25519 签名清单覆盖版本、发布序号和每个文件的路径、大小、权限及 SHA-256。新版安装器和整合版更新器在安装前强制校验，拒绝无签名、篡改、额外文件及降级；旧客户端首次升级仍依赖原下载渠道的可信性。此签名不能代替 Apple 公证或 Windows Authenticode，也无法阻止本机所有者修改验证代码。

New API 刷新会话和抖音自有会话备份使用 AES-256-GCM，密钥由 macOS 钥匙串或 Windows 当前用户 DPAPI 保护。旧会话在成功刷新或保存时迁移，密钥不可用时保留原数据。为兼容其他插件，共用 API Key 仍由 Harness 凭据服务管理；浏览器原生资料和小红书上游会话不属于此次加密覆盖范围。客户端混淆只能增加分析成本，核心服务端迁移和授权服务仍是独立后续阶段。

签名私钥必须做离线加密备份，禁止提交或随安装包分发。轮换时先通过当前可信签名发布包含新公钥的客户端，再切换签名密钥；不得直接替换既有 key ID。验证命令：`npm run test:security`、源码与发布包功能回归、`tests/windows-installer.test.ps1`。Windows 真机安装及 DPAPI 集成需在 Windows 环境额外验证。

### 官网发布

下载中心分别发布 macOS 和 Windows 的普通 ZIP 安装器，以及供插件内更新器读取的签名 TGZ。同步发布构建输出 runtime 目录中按摘要命名的画布文件到官网 /plugin-runtime/，用于已有插件在线升级后的首次环境准备。用户直接解压并运行对应安装器。官网更新、官方账号登录和模型网关请求经 HTTPS 传输。手机通过 WSS 连接正式中继，配对后的会话数据还使用 Noise IK 端到端加密。
