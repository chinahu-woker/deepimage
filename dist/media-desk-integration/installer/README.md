# deepOperation 整合版安装器

macOS（Apple 芯片）和 Windows x64 的安装器均为插件离线包。每份 ZIP 包含签名插件、Chromium、视频画布、FFmpeg、FFprobe、Monid，以及插件的依赖，不包含 DeepSeek Harness 安装包。请先安装并启动一次官方 DeepSeek Harness，再用 ZIP 离线安装插件。

1. 完整解压对应平台的 ZIP。macOS 打开「安装 deepOperation.app」，Windows 运行「Install deepOperation.cmd」。
2. 如果电脑尚未安装 DeepSeek Harness，请先单独安装官方桌面版。按提示完成首次启动，完全退出 Harness 后继续。
3. 安装器会核对发布签名和组件校验值，从本地解包并使用离线模式向 Harness 注册插件。安装完成后重新打开 Harness，在「设置 → deepOperation」使用插件。账号登录和在线模型生成需要网络。

macOS 随附预编译的视频分析工具。语音转写可用的语言取决于 macOS 版本及系统语音资源。已安装插件的在线更新仍使用官网和下载 CDN。

从 0.2.28 起，可以在「手机绑定 → 微信同步」选择已导出的 JSON 聊天记录或其他微信文件，再到已配对手机的「本地知识库 → 微信同步」导入。

安装器不会删除账号或草稿。如果已单独安装旧创作工作台，安装器会停止以防重复加载；请先备份 profile，按照项目 README 的旧版迁移说明处理。插件包保存在用户目录，供 Harness 管理。

macOS 安装器尚未使用 Apple 开发者证书签名或公证，Gatekeeper 可能阻止打开。可在系统设置「隐私与安全性」中查看并按系统提示允许打开；无法保证双击即可绕过。Windows 安装器未签名，系统或企业策略可能提示或阻止运行。Windows 版本尚需真机验证。

## 构建

0.2.5 起必须使用受保护的签名构建，普通 `npm pack` 会拒绝运行。私钥应存放在仓库之外，仅属主可读写；公钥保存在 `security/trusted-release-keys.json`。

首次初始化时指定 `DEEPOPERATION_SIGNING_KEY_FILE` 和 `DEEPOPERATION_SIGNING_KEY_ID`，运行 `node scripts/init-release-key.mjs`。每次发布还需设置单调递增的 `DEEPOPERATION_RELEASE_SEQUENCE`，然后在 macOS 运行 `sh installer/build-macos.sh`。可通过 `DEEPOPERATION_OUTPUT_DIR` 指定输出目录；复用已验证构建时设置 `DEEPOPERATION_PROTECTED_RELEASE_DIR`。构建机负责获取依赖。可用 `DEEPOPERATION_BUILD_HARNESS_APP` 指定构建机已安装的官方桌面版，用 `DEEPOPERATION_XHS_BROWSER_ARCHIVE_DIR` 提供浏览器包，用 `DEEPOPERATION_RUNTIME_ASSET_DIR` 提供媒体工具。构建按目标平台准备插件和画布的依赖，断网重放插件和画布的依赖安装后才输出 ZIP、签名插件、runtime 目录和 SHA-256 校验文件。

构建会压缩并混淆插件代码，移除原始客户端、测试、构建脚本、调试映射和上游重复源码，保留第三方许可证。画布与 FreeCut 静态资源只在运行资源包中保存一份，其 SHA-256 由签名插件清单固定；离线安装器随附资源包，运行时从已验证的本地版本目录读取。浏览器执行的自动化回调仅压缩以保持兼容。`private-debug` 是构建私有目录，不得上传到官网；当前保存的是混淆前压缩步骤的映射，不能直接用于最终混淆代码定位。

插件包内的 Ed25519 签名清单覆盖版本、发布序号和每个文件的路径、大小、权限及 SHA-256。新版安装器和整合版更新器在安装前强制校验，拒绝无签名、篡改、额外文件及降级；旧客户端首次升级仍依赖原下载渠道的可信性。此签名不能代替 Apple 公证或 Windows Authenticode，也无法阻止本机所有者修改验证代码。

0.2.35 起，正式包在加载插件实现前再次验证签名及核心代码摘要。创作 Agent、角色策略和导演提示词使用独立的字符串编码与混淆配置，工具字段及模型配置契约保持原样。需要被浏览器序列化执行的截图、排版和导出回调单独保留兼容处理。源码开发环境不经过此发布入口。

这些措施用于增加逆向和二次打包成本，不是许可证系统，也不能保证客户端逻辑或运行中的提示词永远无法提取。签名私钥、原始源码和私有调试映射均不得随下载包发布。

New API 刷新会话和抖音自有会话备份使用 AES-256-GCM，密钥由 macOS 钥匙串或 Windows 当前用户 DPAPI 保护。旧会话在成功刷新或保存时迁移，密钥不可用时保留原数据。为兼容其他插件，共用 API Key 仍由 Harness 凭据服务管理；浏览器原生资料和小红书上游会话不属于此次加密覆盖范围。客户端混淆只能增加分析成本，核心服务端迁移和授权服务仍是独立后续阶段。

签名私钥必须做离线加密备份，禁止提交或随安装包分发。轮换时先通过当前可信签名发布包含新公钥的客户端，再切换签名密钥；不得直接替换既有 key ID。验证命令：`npm run test:security`、源码与发布包功能回归、`tests/windows-installer.test.ps1`。可在 Apple 芯片 Mac 上运行 `sh tests/offline-installer-macos.sh /安装包路径/deepOperation-installer-macOS.zip`，从空白配置验证整个 ZIP 的断网安装。Windows 真机安装及 DPAPI 集成需在 Windows 环境额外验证。

### 官网发布

下载中心分别发布 macOS 和 Windows 的普通 ZIP 安装器，以及供插件内更新器读取的签名 TGZ。同步发布构建输出 runtime 目录中按摘要命名的画布文件到官网 /plugin-runtime/，用于已有插件在线升级后的首次环境准备。用户直接解压并运行对应安装器。官网更新、官方账号登录和模型网关请求经 HTTPS 传输。手机通过 WSS 连接正式中继，配对后的会话数据还使用 Noise IK 端到端加密。

每次发布须先把插件 TGZ、两个平台安装器和画布运行包同步到 CDN 的 `/deepoperation-releases/<版本>/`，核对完整下载的大小、SHA-256 以及安装器内插件摘要，再更新官网下载记录。CDN 的 OSS 回源条件覆盖整个 `/deepoperation-releases/*`，不要仅配置某一旧版本；当前策略记录在 `website/deploy/cdn-release-policy.json`。插件更新接口在 CDN 上按文件名中的版本转向对应目录，官网原地址保留已校验的插件作为回退。

清理历史版本前，先验证新版两个平台下载入口及旧客户端检查更新均可用。备份数据库和旧文件后，删除旧版桌面插件与安装器记录、移出公开源站目录，删除对应 CDN 源存储对象并刷新旧 URL 缓存。保留旧客户端依赖的按摘要命名的画布运行包；安卓包及其他产品按各自发布周期管理。发布凭据、私钥和回滚备份不得公开或提交。
