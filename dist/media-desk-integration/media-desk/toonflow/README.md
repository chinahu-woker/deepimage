# Toonflow 本地集成

本地开发基线是 Toonflow `6086cdffceb704a632eca143dd16cd461a78cdac`，许可见 `LICENSE.toonflow`。工作台通过受保护的本机 Web 服务和 MCP 接入画布，不直接改写画布文件。视频任务使用 deepOperation 已配置的视频服务商，任务编号持久化，恢复时只查询同一任务。

本机开发目录为本集成目录同级的 `toonflow-integration`，Bun 1.4.3 位于同级 `toonflow-runtime/node_modules/.bin/bun`。可以分别设置 `DEEP_OPERATION_TOONFLOW_ROOT` 和 `DEEP_OPERATION_BUN` 指定本机位置。首次准备 Toonflow 时安装依赖，运行 `bun run dev:plugins` 和 `bun run --filter '@toonflow/web' build`；这是开发资源构建，不是安装包构建。工作台客户端变更运行 `npm run build:client`。

工作台中的分镜按钮通过 MCP 调用 Toonflow 原生视频节点，本地供应商桥接到 deepOperation 默认视频模型。供应商的本地凭证仅用于本机桥接；真实模型密钥留在 Harness 主进程。画布中可显示本地参考图片，但当前视频请求不会传递参考图片。视频生成完成后回到工作台和画布。尚未提供音频、自动剪辑或发布。

正式安装器内置画布资源，自动准备 Bun 和锁定的服务端依赖。插件内更新也可按签名清单中的摘要取得同一份画布资源。

## FreeCut 剪辑

「剪辑此组」在画布内打开 FreeCut。首次打开分组时，组内素材和已有入出点会导入原生时间线。再次打开时，新加入的素材会导入素材库，已剪辑的时间线会继续保留。草稿保存在当前项目工作区的 `assets/freecut/`，原浏览器中已有的草稿会在首次打开对应分组时迁入。离开剪辑页或项目时会先保存。FreeCut 支持多轨、字幕、音频、转场和原生渲染。导出 MP4 后可下载，100 MB 以内的成片也可添加到画布。

构建画布 Web 前，在仓库根目录运行 `npm --prefix dist/media-desk-integration run build:freecut`。脚本按锁定的提交和 npm 锁文件构建 FreeCut，并把前端资源和 MIT 许可证放入 Toonflow 的 Web 静态目录。使用 `DEEP_OPERATION_TOONFLOW_ROOT` 可指定 Toonflow 源码目录。安装包使用同一份构建，无需另行启动剪辑服务。
