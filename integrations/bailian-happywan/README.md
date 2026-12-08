# HappyWan 标准版接入记录

2026-12-08 已通过管理后台上传并激活百炼自定义任务插件 v1.4.3。
`base-1.4.2.js` 保留更新前基线，线上版本历史也保留 v1.4.2，可回滚。
上线前通过后台源码差异核对，本次仅增加 HappyWan 分支，不重启服务。

## 模型与价格

- 模型：`happywan`，沿用渠道 #27「阿里Image」及已有分组。
- 资料：Alibaba、视频生成标签、完全匹配。
- 原生端点：`POST /ali/api/v1/services/aigc/video-generation/video-synthesis`。
- 标准 OpenAI 视频协议也由适配器注册；没有增加 `happywan-prime`。
- CNY 基础秒价：480P 0.30、720P 0.60、1080P 1.20，无额外请求费。
- `seconds` = 输入视频实际秒数 + 输出视频实际秒数。标准版两项单价相同。
- 上游 `usage.duration` 已包含输入与输出，不再额外加一次输入。
- 保留站点已有货币换算与分组倍率，表达式由 CNY 可视化表单生成。
- 提交时按显式输出时长预留；自动时长或含参考视频暂按 45 秒预估，成功后使用上游实际总秒数结算。输入视频较长时，预留不是最终金额。

## 验证

运行：`/opt/homebrew/opt/node@24/bin/node --test integrations/bailian-happywan/plugin.test.mjs`

7 项本地测试通过，包含 45 秒上限、70 份参考素材、尾帧、编辑/延长约束、实际用量及已有模型提交/查询/回填行为比对。

线上插件沙盒（不发送供应商请求）通过：

- `buildSubmitRequest`：HappyWan 480P 5 秒文生视频，异步百炼接口。
- `extractUsageOnComplete`：输入 10 秒、输出 5 秒、总时长 15 秒，得到 `{seconds:15,resolution:"720P"}`。
- 价格表试算：480P 5 秒 ¥1.50；720P 15 秒 ¥9；1080P 5 秒 ¥6。未乘分组倍率。

未提交真实付费生成；渠道上游权限、成功出片尚未实测。

官方依据：

- https://platform.qianwenai.com/docs/models/happywan
- https://platform.qianwenai.com/docs/api-reference/video-generation/happywan-video/create-task
- https://platform.qianwenai.com/docs/api-reference/video-generation/happywan-video/query-result
