<p align="center">
  <img src="docs/poster/deepoperation-hero.png" alt="deepOperation — AI 创作与运营工作台" width="100%">
</p>

<h1 align="center">deepOperation</h1>

<p align="center"><strong>把灵感、创作与发布，串成一条自然的工作流。</strong></p>
<p align="center">面向 DeepSeek Harness 的 AI 创作与运营工具，连接模型、生成素材，并管理社交平台内容。</p>
<p align="center">
  <a href="#快速开始">快速开始</a> · <a href="#功能">功能</a> · <a href="#创作工作台">创作工作台</a> · <a href="README.zh.md">配置文档</a> · <a href="LICENSE">MIT</a>
</p>

> 本页面介绍 `newapi-login` 分支的 **deepOperation 封装版**。原开源版仍以 [deepImage](https://github.com/chinahu-woker/deepimage/tree/main) 名称维护；本次更名保留现有插件标识、New API 密钥名称和更新通道，以兼容已有配置。

## 从一句话，到可管理的内容

在对话中描述想法，让 AI 调用图片或视频模型，再把内容整理到创作工作台。登录 AIKNA 后，兼容模型可自动同步；连接平台账号后，可以继续管理草稿、安排发布并查看作品数据。

## 功能

| 能力 | 可以做什么 |
| --- | --- |
| **模型连接** | 登录 AIKNA New API，同步账号可用的兼容对话、图片和视频模型。支持同步明确提供的上下文窗口、最大输出长度和图片输入能力；缺失字段保留已有配置。 |
| **图片与视频** | 在对话中调用绘图与视频工具；图片生成期间显示估算进度，视频任务可查询状态。 |
| **内容创作** | 通过对话生成文案、配图并保存草稿，在工作台继续编辑。 |
| **平台与账号** | 管理小红书和抖音账号及独立会话，查看账号作品与平台返回的互动数据。 |
| **发布计划** | 支持立即发布和本机定时任务；提交后如平台结果无法确认，需先核对再决定是否重试。 |

创作工作台目前是**单独安装的插件**，位于 [`xiaohongshu-plugin/`](xiaohongshu-plugin/)。抖音功能为开发预览，图文、视频发布与 Windows 环境仍需进一步端到端验证；账号详情目前展示作品和数据，暂不支持在插件内播放视频。平台页面、登录验证或账号权限变化也可能影响功能。

## 快速开始

需要 DeepSeek Harness、Node.js 和 pnpm。此分支使用 Harness `0.2.1-rc.5` 开发；其他版本的插件接口可能不同。

### 1. 安装 deepOperation

在仓库根目录执行，`YOUR_PROFILE` 替换为实际使用的 Harness profile：

```sh
dsh plugin --profile YOUR_PROFILE add .
dsh --profile YOUR_PROFILE
```

打开 **设置 → deepOperation**，使用 AIKNA 账号登录，选择默认绘图模型，然后在对话中试试：

> 画一张雨后霓虹街道的电影感插画。

### 2. 安装创作工作台

需要社交平台功能时，在仓库根目录继续执行：

```sh
dsh plugin --profile YOUR_PROFILE add ./xiaohongshu-plugin
```

重启对应 profile 后，打开 **设置 → 创作工作台**，添加并登录账号。可以在对话中说：

> 为我的账号写一篇咖啡店探店笔记，生成配图并保存草稿。

定时任务由本机执行，需要保持 Harness 运行并联网。多账号使用时请明确指定目标账号。详细步骤、支持范围和平台限制见 [创作工作台说明](xiaohongshu-plugin/README.md)。

## 桌面安装器

现有安装器提供图像与视频插件的开源版及封装版，运行时下载并校验所选版本的最新已发布插件：

- [macOS 安装器](https://github.com/chinahu-woker/deepimage/releases/download/newapi-v0.1.9/deepImage-installer-macOS.zip)
- [Windows 安装器](https://github.com/chinahu-woker/deepimage/releases/download/newapi-v0.1.9/deepImage-installer-Windows.zip)

安装器和历史发布包仍使用 `deepImage` 文件名，**不包含单独的创作工作台插件**。安装前先打开一次 DeepSeek Harness，再完全退出。macOS 安装器尚未经过 Apple 公证；Windows 安装器尚未签名且未在 Windows 真机验证。详见 [安装器说明](installer/README.md)。现有 Release 不一定包含本分支最新更名与功能。

## 配置与更新

- 登录后可在设置中管理图片、视频服务商及各 API 的超时；未单独设置时，默认等待上限为 5 分钟。超时不代表远程任务已停止。
- 图片进度是基于等待时间的估算，完成或失败以服务商返回结果为准。
- New API 首次连接会创建或复用名为 `deepImage` 的密钥，以保持兼容；密钥保存在 Harness 凭据服务中。
- 管理员可使用既有 `deepimage.context_window`、`deepimage.max_output_tokens` 和 `deepimage.input` 标签补充模型能力；有效结构化字段优先。同步不会根据模型名称猜测能力。
- 在 **设置 → deepOperation → 设置** 中检查更新、查看对应 Release 说明或打开插件管理器卸载。源码链接安装不会被自动覆盖；现有发布通道和安装包名称仍沿用 `newapi` / `deepimage`。

更多服务商配置、调试及打包说明见 [详细文档](README.zh.md)。

## 开发与发布

```sh
# 图像与视频插件
npm run pack:plugin

# 创作工作台测试与打包
cd xiaohongshu-plugin
npm test
npm run pack:plugin
```

封装版仍在 `newapi-login` 分支维护，历史 Release 标签以 `newapi-v` 开头；开源版标签以 `v` 开头。发布时需分别检查插件内容与对应版本，避免将独立插件误认为同一个安装包。

## 许可证与致谢

项目采用 [MIT 许可证](LICENSE)。创作工作台集成或参考的开源项目及其许可证见 [`xiaohongshu-plugin/third_party/`](xiaohongshu-plugin/third_party/)。
