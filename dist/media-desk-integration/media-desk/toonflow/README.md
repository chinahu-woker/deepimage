# Toonflow 本地集成

本地开发基线是 Toonflow `6086cdffceb704a632eca143dd16cd461a78cdac`，许可见 `LICENSE.toonflow`。工作台通过受保护的本机 Web 服务和 MCP 接入画布，不直接改写画布文件。视频任务使用 deepOperation 已配置的视频服务商，任务编号持久化，恢复时只查询同一任务。

本机开发目录为本集成目录同级的 `toonflow-integration`，Bun 1.4.3 位于同级 `toonflow-runtime/node_modules/.bin/bun`。可以分别设置 `DEEP_OPERATION_TOONFLOW_ROOT` 和 `DEEP_OPERATION_BUN` 指定本机位置。首次准备 Toonflow 时安装依赖，运行 `bun run dev:plugins` 和 `bun run --filter '@toonflow/web' build`；这是开发资源构建，不是安装包构建。工作台客户端变更运行 `npm run build:client`。

工作台中的分镜按钮通过 MCP 调用 Toonflow 原生视频节点，本地供应商桥接到 deepOperation 默认视频模型。供应商的本地凭证仅用于本机桥接；真实模型密钥留在 Harness 主进程。画布中可显示本地参考图片，但当前视频请求不会传递参考图片。视频生成完成后回到工作台和画布。尚未提供音频、自动剪辑或发布。

正式安装器内置画布资源，自动准备 Bun 和锁定的服务端依赖。插件内更新也可按签名清单中的摘要取得同一份画布资源。
