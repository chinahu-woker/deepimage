<p align="center"><img src="docs/poster/deepoperation-hero.png" alt="deepOperation — AI 创作与运营工作台" width="100%"></p>
<h1 align="center">deepOperation</h1>
<p align="center"><strong>一个插件，连接模型、生成素材、管理内容。</strong></p>
<p align="center">面向 DeepSeek Harness 的 AI 创作与运营工作台</p>
<p align="center"><a href="#功能">功能</a> · <a href="#安装">安装</a> · <a href="#使用">使用</a> · <a href="#开发与测试">开发与测试</a> · <a href="LICENSE">MIT</a></p>

> 这是 `deepoperation-integrated` 整合版分支：一次安装即可使用模型生成和创作工作台。原 `newapi-login` 封装版继续独立维护，开源版仍在 `main` 分支。

## 功能

| 从想法到内容 | deepOperation 可以做的事 |
| --- | --- |
| **连接模型** | 登录 AIKNA New API，自动同步账号可用的兼容对话、图片与视频模型。平台明确提供的上下文窗口、输出长度和图片输入能力也会同步；缺失字段保留已有配置。 |
| **生成素材** | 在对话中生成图片和视频。图片展示估算进度，视频可查询任务状态。 |
| **管理草稿** | 结合生成的素材与文案创建草稿，在工作台继续编辑。 |
| **运营账号** | 管理小红书和抖音的多个账号，查看平台返回的作品及互动数据。 |
| **安排发布** | 支持立即发布和本机定时任务。平台提交结果无法确认时，先到创作者中心核对再决定是否重试。 |

抖音功能目前为开发预览，图文、视频发布和 Windows 真机使用尚需进一步端到端验证。账号详情展示作品及平台返回的数据，暂不支持插件内视频播放。平台网页或登录规则变化可能影响功能。

## 安装

需要 DeepSeek Harness、Node.js 和 pnpm；本分支基于 Harness `0.2.1-rc.5` 开发。在插件源码目录 `dist/media-desk-integration` 下执行：

```sh
# YOUR_PROFILE 替换为你实际使用的 profile 名称
dsh plugin --profile YOUR_PROFILE add .
dsh --profile YOUR_PROFILE
```

签名打包与安装器的使用方法见 [安装说明](installer/README.md)。

**只需安装一次整合包**，无需再单独安装 `xiaohongshu-plugin`。安装到正在运行的 profile 后请重启该 profile。包内包含小红书服务程序，支持 macOS Apple Silicon 和 Windows x64。平台安装器附带小红书扫码所需的浏览器组件。抖音优先使用已有浏览器，缺少时从国内镜像下载 Chromium，失败时尝试官方源。抖音登录时会打开浏览器窗口完成验证，之后使用后台会话。

已有用户请先备份 Harness profile 并完全退出 Harness。整合包沿用媒体插件的包标识及账号凭据引用；如果该 profile 已单独安装创作工作台，不要同时启用两份工作台。安装器检测到独立工作台时会停止，请先按以下步骤手动迁移：在该 profile 的 `cordis.patch.yml` 中找到 `id: xiaohongshu-workspace`，保留其 `config` 里的账号和草稿，只将 `name` 从 `dsh-xiaohongshu-workspace` 改为 `dsh-media-generation/workspace`；然后移除独立工作台依赖，安装整合包：

```sh
dsh plugin --profile YOUR_PROFILE remove dsh-xiaohongshu-workspace
```

重新启动前请确认配置仍在。以上旧版迁移步骤尚未在所有安装方式下验证；建议先用备份或新 profile 测试。

## 使用

1. 在 **设置 → deepOperation → 代理网关** 登录 AIKNA，选择默认图片模型。
2. 在 **设置 → deepOperation → 创作工作台 → 账号管理** 添加账号，选择小红书或抖音后完成登录；账号和草稿均可按平台筛选。
3. 在对话中描述需求，例如：

   > 为我的账号写一篇咖啡店探店笔记，生成配图并保存草稿。

4. 在工作台检查和编辑内容；明确要求发布时才执行发布。定时任务由本机执行，需保持 Harness 运行并联网。多个账号时，请明确指定目标账号。

首次连接 New API 会创建或复用名为 `deepImage` 的密钥，以兼容已有账户配置。图片生成百分比是基于等待时间的估算；请求超时也不代表远端任务已停止。账号会话由平台管理，失效时需重新登录。

## 版本与更新

整合版在「设置 → deepOperation → 插件管理」检查官网版本、查看更新说明并主动安装更新，也可管理卸载。更新前会验证 HTTPS 来源、文件大小及 SHA-256；原封装版和开源版仍使用各自的更新通道。已安装的 0.2.1 及更早整合版尚未配置官网更新源，需要先手动安装一次新版整合包。

发布新版时，先修改 `package.json` 中的版本号并构建插件包；在官网下载后台上传文件 `deepoperation-integrated-版本号.tgz`，名称填写“deepOperation 整合版插件包”，文件类型选择“插件包”，版本类型和适用平台均选择“通用”，填写相同版本号与更新说明并勾选“公开下载”。官网自动计算 SHA-256。更新器按语义版本选择最新的符合条件的插件包，不会把安装器或其他版本作为更新包。

也可以通过运行 Harness 的环境变量 `DEEPOPERATION_UPDATE_MANIFEST_URL` 指定自托管 HTTPS 更新清单。清单和安装包必须来自同一 HTTPS 域名，格式如下：

```json
{
  "edition": "integrated",
  "version": "0.2.2",
  "archive": "/downloads/deepoperation-integrated-0.2.2.tgz",
  "size": 24300000,
  "sha256": "替换为安装包的 64 位小写 SHA-256",
  "notes": "版本更新说明",
  "releaseUrl": "/releases/0.2.2"
}
```

发布时必须将 `size` 和 `sha256` 替换为实际包的字节数和摘要；版本须高于已安装版本。插件会检查来源、版本、文件大小和摘要，更新涉及整个整合包，不会单独替换工作台。

平台功能通过浏览器操作创作者中心，并非平台官方发布 API。页面变化或账号权限可能导致功能不可用；详情见 [创作工作台说明](xiaohongshu-plugin/README.md)。图像与视频配置见 [配置文档](README.zh.md)。

## 开发与测试

```sh
# 更新两个客户端源码后，重新生成整合客户端
npm run build:client

# 使用已配置的发布签名构建整合包
npm run pack:plugin

# 检查媒体功能和创作工作台
node --test tests/*.test.cjs
cd xiaohongshu-plugin && npm test
```

## 许可证与致谢

项目原创部分采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。创作工作台使用和参考的开源项目及其许可证见 [`xiaohongshu-plugin/third_party/`](xiaohongshu-plugin/third_party/)。
