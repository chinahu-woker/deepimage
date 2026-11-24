# deepOperation 整合版 — 图像与视频配置

此文介绍整合包的模型和媒体配置。安装整合包后，创作工作台已包含在内，无需单独安装；账号和内容功能见 [创作工作台说明](xiaohongshu-plugin/README.md)。

## 自媒体工作台

侧栏中的「自媒体工作台」包含灵感、内容、排期、复盘和风格页面，可记录灵感、生成和编辑稿件及分镜、排期、整理数据与写作风格。工作台使用独立的数据目录 `~/.dsh/media-desk/`（设置了 `DSH_HOME` 时使用其下的 `media-desk/`），兼容原版工作台数据。首次打开时会显示可清除的示例数据。

工作台设置可以分别保存文字、图片、视频和音频默认模型。文字和图片生成使用工作台指定的模型；未指定时分别跟随 Harness 对话模型和 deepOperation 默认绘图服务商。视频、音频默认选择会保存，但工作台暂不支持相应生成流程。设置中可打开「配置模型与工具」，管理同一份服务商配置。导入公开账号数据需自备第三方 Monid 服务，具体费用以服务商为准。工作台数据与现有小红书、抖音发布模块分别管理；导出的内容可交由现有发布工作台使用。

工作台直接使用 deepOperation 的绘图配置与凭据，不需要在工作台重复填写密钥。旧工作台的配置文件保留以兼容已有数据。

工作台基于 [dsh-media-desk](https://github.com/woniuniuniu/dsh-media-desk) 2.6.1 集成，依其 MIT 许可证保留作者版权和许可声明。

## 对话预设技能

安装整合包后，Harness 的技能服务会注册以下技能。可以直接描述需求，让模型选择合适的技能；也可以在对话中输入对应的 `/技能名`：

- `/deepoperation-xiaohongshu`：创作小红书图文、生成配图并保存草稿。
- `/deepoperation-douyin`：准备抖音图文或视频草稿。
- `/deepoperation-visual`：生成图片、封面或视频并查询视频任务。
- `/deepoperation-content-plan`：策划选题和内容计划。

技能调用依赖 Harness 的技能服务和技能工具，以及相应的媒体服务商或平台账号。实际发布和定时发布需要在对话中明确提出；定时任务需要保持 Harness 运行。技能随插件加载，不会覆盖用户已有的技能文件。

在 deepOperation 首页打开「技能管理」，可以查看预设和本地用户技能，并在「技能广场」浏览和下载官网公开的技能。官网管理员可从 SkillHub 同步技能，并控制是否公开；隐藏的技能不会出现在插件目录。下载时会校验文件哈希并写入当前 Harness 用户技能目录，已安装技能支持更新，本地修改过的同名技能不会被覆盖。新开对话后可通过“/技能名”查找，部分技能需要另行配置依赖或凭据。项目工作区专属技能以当前对话的技能目录为准。

deepOperation 封装版的图像与视频插件是一个 DeepSeek Harness bundle，提供 `list_media_providers`、`generate_image`、`generate_video` 和 `check_video_task` 工具。服务商列表由插件配置决定；每个 provider 有独立 ID、端点、模型和 API Key 引用。工具参数只接受已配置的 provider ID，不接受模型临时传入的 API URL。

## API Key

配置使用 `apiKeyEnv` 保存凭据引用，不把明文 Key 写入 `cordis.patch.yml`。可以在启动 DSH 的进程环境中设置引用对应的环境变量，例如：

```sh
export OPENAI_API_KEY='你的绘图服务商密钥'
export ARK_API_KEY='你的视频服务商密钥'
```

也可接入 DSH 凭据存储。DeepSeek API Key 用于 DeepSeek 模型请求；绘图/视频服务通常需要各自的服务商 Key。

插件通过 `ctx.credentials.resolve()` 在每次请求前读取当前密钥。Key 不会写入模型工具输出或普通日志。请求不跟随 HTTP 重定向；非本机服务默认要求 HTTPS。仅需临时调试时，可在该服务商的高级设置中明确开启 `allowInsecureHttp`；HTTP 会明文传输密钥，请在调试结束后关闭。

## 添加服务商

在 deepOperation 的「代理网关」中可以分别配置文本、图片、视频和音频服务商，也可以使用已同步的网关模型。文本服务商支持 OpenAI Chat Completions 和 Responses 兼容接口；文本模型在新对话中选择。音频配置用于兼容 OpenAI `/audio/speech` 的文字转语音接口，`generate_audio` 会将结果保存为附件。各服务商的密钥使用 Harness 凭据引用保存，不写入工作台内容。


在 Harness 的「设置 → deepOperation」页面添加、编辑或删除服务商，也可以在 `cordis.patch.yml` 的 `imageProviders` / `videoProviders` 中配置。页面输入的 API Key 通过 Harness 凭据服务保存，留空则使用对应的已有凭据引用。服务商的 REST API 形状并不统一，因此自定义服务商通过 `requestBody` 和响应字段路径适配，不运行用户提供的代码。

在绘图服务商列表中选择「设为默认」后，可以直接在对话中说“画一张……”；模型可自动调用绘图工具并使用默认服务商。只有一个绘图服务商时，也会自动使用它；多个服务商且没有默认值时，需要先选择默认服务商。模型对具体请求的工具选择仍可能受其能力和上下文影响。

`requestBody` 中可使用 `{{model}}`、`{{prompt}}`、`{{size}}`、`{{quality}}`、`{{count}}`、`{{duration}}`、`{{ratio}}` 和 `{{resolution}}` 占位符。若占位符独占一个值，插件保留原有 JSON 类型；否则替换为字符串。

图片服务商响应支持配置 `imageUrlPath` 或 `imageBase64Path`。多张图片会以主图和缩略图展示，可切换预览。base64 图片会通过 DSH 的 `ctx.attachments` 校验并保存为持久附件；URL 形式会返回服务商链接，链接的有效期由服务商决定。

视频服务商需提供创建任务端点、包含 `{taskId}` 的查询端点模板，以及响应路径：`taskIdPath`、`statusPath`、`videoUrlPath`。`generate_video` 提交后会自动轮询同一个任务，完成后在对话中展示视频预览。若自动查询超时或中断，可用返回的 provider 和任务 ID 调用 `check_video_task` 继续查询，无需重复提交。画质与时长优先使用用户要求；不明确时对话会先询问，用户没有偏好时由模型按服务商支持情况选择。

每个图片或视频服务商都可设置独立的请求超时时间。设置页以秒为单位；配置文件中使用该服务商的 `timeoutMs`（毫秒）。留空时沿用已有全局 `timeoutMs`，全局未设置时默认 300 秒（5 分钟）。请求超时不代表远程任务失败；视频可使用原任务 ID 再次查询。

旧版本的全局默认值 60 秒会按 5 分钟处理；如需 60 秒，可在服务商编辑页面单独设置。

## 安装与运行

在本目录执行：

```sh
dsh plugin --profile media-dev add .
dsh --profile media-dev --dump-config
dsh --profile media-dev
```

profile 中的配置层需要将该 bundle 加入 agent 实际使用的工具组合。安装 bundle 后重启 profile。若使用当前 Harness 源码仓库开发，按照官方“第一个插件”和“打包与安装插件”教程加载/安装此 bundle。

本仓库的开发依赖使用 Harness `0.2.1-rc.5`，与当前桌面应用版本一致。pnpm 将 `dsh-otel` 使用的 `@opentelemetry/api` 限定为 `1.9.1`，以满足相关依赖的兼容范围。

在开发工作区根目录执行以下命令，可使用隔离的调试目录启动：

```sh
pnpm install
export DSH_HOME="$PWD/.dsh-dev"
pnpm exec dsh --profile media-dev --from-default-profile web --dump-config
pnpm exec dsh plugin --profile media-dev add ./dist/media-desk-integration
pnpm exec dsh --profile media-dev
```

创建 profile 和安装 bundle 只需执行一次。页面中的媒体设置保存在该 profile，调试目录不应提交到版本库。改动 Host 代码后重启 DSH。

## 当前适配方式

- 图片：通用 JSON 图片生成接口，默认请求形状兼容 OpenAI Images；响应 URL 或 base64 路径可配置。
- 视频：通用异步 JSON 任务接口，默认请求形状兼容 Ark Seedance；创建请求、任务查询和响应路径可配置。
- 不同服务商仍需按其官方 API 文档配置请求体、认证头和响应路径。添加凭据不能自动让不兼容的 API 变成兼容接口。

DeepSeek Harness 处于 developer preview，发布前应在目标 DSH 版本上验证配置与 API 行为，并收窄 `engines.dsh` 范围。

## 插件更新

整合版尚未配置独立更新通道，请通过本分支重新打包安装；不会使用旧封装版的自动更新包。

点击“卸载插件”可进入 Harness 插件详情，在那里确认卸载；账户凭据和已同步的对话模型不会主动删除。

## 同步对话模型

封装版登录后会按 New API 标记的接口类型和密钥可用范围同步 Chat Completions 和 Responses 模型。可在 Harness 对话输入框的模型选择器中选择 AIKNA 模型；点击账户卡片的刷新图标可更新模型列表。未提供模型容量的路由按 32768 上下文及 4096 输出 token 配置，可在 Harness 模型设置中调整。同步不会修改其他提供商，退出账号会移除该账号自动配置的对话路由。仅支持其他接口类型或未声明对话接口的模型不会自动导入。
