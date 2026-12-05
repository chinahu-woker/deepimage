# Seed Audio 1.5 中转接入

插件使用现有的 `POST /v1/audio/speech` 生成配音。中转将台词、音色、语速和输出格式转为方舟请求，使用调用者的中转凭证完成鉴权与结算，再从方舟签名地址取回音频。原生调用使用 `POST /api/v3/contents/generations`，响应保留音轨、视频和字幕地址。

## 中转配置

- 将 `plugin.js` 注册为 New API 任务插件 `seed-audio`。使用专门的任务插件渠道绑定它，填写方舟北京地址、现有方舟密钥以及模型 `doubao-seed-audio-1-5-261128`，沿用原渠道的授权分组。
- 在模型管理启用该模型。端点类型 `audio-speech` 对应 `POST /v1/audio/speech`，`ark-audio-generation` 对应原生接口。
- 将 `nginx.conf` 纳入中转站站点配置，`speech.lua` 放在配置中指定的路径。站点使用现有的 `newapi_capture_gateway` 和本机 New API 服务。
- 计费模式为 `tiered_expr`。任务上报的 `seconds` 取自方舟 `usage.duration_ms / 1000`，保留毫秒精度。预留按任务允许的最大时长计算，成功后按实际用量结算。站点美元展示汇率为 7 时，每档基础美元费用为 `seconds × 每分钟人民币价格 / 420`，账户分组倍率由 New API 结算。

| 任务模式 | 每分钟基础价格（元） |
| --- | ---: |
| audio（含不带视频的参考生成） | 1 |
| video_reference（带参考视频） | 6 |
| dubbing（视频翻配） | 4 |
| separation（音频分轨） | 0.35 |

[方舟模型价格](https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-pricing) · [音频生成 API](https://console.volcengine.com/ark/region%3Acn-beijing/docs/generate-audio-api)

本地回归命令为 `node --test tests/seed-audio-relay.test.mjs`。
