# 中转站模型目录核查

核查日期：2026-11-03。模型广场显示全站启用 344 项，默认分组展示 91 项，详见下表。展示或列入渠道不等于已逐个实际调用成功；实际账号和密钥的分组、白名单与渠道状态会影响可用性。

## 已添加上下文窗口

| 模型 | 上下文窗口（tokens） |
| --- | ---: |
| qwen3-vl-plus | 262144 |
| qwen3.8-max | 1000000 |
| qwen3.8-flash | 1000000 |
| qwen3.7-flash | 1000000 |
| qwen3.7-plus | 1000000 |
| qwen3.8-max-0902 | 1000000 |
| deepseek-v4-pro | 1000000 |
| MiniMax-M2.1 | 204800 |
| MiniMax-M2.5 | 204800 |

窗口以厂商规格为依据，部署和输入模式可能另有限制。模型管理中 qwen3.7-max 的既有资料标为 256K，而百炼文档为 1000000，需确认实际部署，暂未填写插件标签。视频、图像、嵌入和重排模型不统一套用对话上下文。

模型广场显示 MiniMax-M2.5 的输入及输出价格均为 ¥525 / 100 万 tokens；实际结算还受配置及分组影响，建议在启用前复核，未更改价格。

资料来源：[百炼模型列表](https://help.aliyun.com/zh/model-studio/text-generation-model)、[Qwen3-VL-Plus](https://help.aliyun.com/zh/model-studio/qwen3-vl-plus)、[Qwen3.8-Max](https://help.aliyun.com/zh/model-studio/qwen3-8-max)、[Qwen3.8-Flash](https://help.aliyun.com/en/model-studio/qwen3-8-flash)、[Qwen3.7-Flash](https://help.aliyun.com/zh/model-studio/qwen3-7-flash)、[Qwen3.7-Plus](https://help.aliyun.com/zh/model-studio/coding-plan-faq)、[DeepSeek V4 Pro](https://help.aliyun.com/zh/model-studio/deepseek-v4-pro)、[MiniMax M2.1](https://help.aliyun.com/zh/model-studio/minimax-m2)、[MiniMax M2.5](https://help.aliyun.com/zh/model-studio/minimax-m2-5)。

## 默认分组展示的 91 项

- `cmaas-glm-5.3`
- `deepseek-flash`
- `deepseek-v4-pro`
- `deepseek-v4.1-flash-1017`
- `glm-5.3-prime`
- `I2V-01`
- `I2V-01-Director`
- `I2V-01-live`
- `kimi/kimi-k3.1-pro`
- `kimi/kimi-k3.1-pro-highspeed`
- `MiniMax-H3`
- `minimax-h3-full-1080p`
- `MiniMax-Hailuo-02`
- `MiniMax-Hailuo-2.3`
- `MiniMax-Hailuo-2.3-Fast`
- `MiniMax-M2`
- `MiniMax-M2.1`
- `MiniMax-M2.1-highspeed`
- `MiniMax-M2.5`
- `MiniMax-M2.5-highspeed`
- `MiniMax-M2.7`
- `MiniMax-M2.7-highspeed`
- `MiniMax-M3`
- `MiniMax-M3.1-Flash`
- `qwen-image`
- `qwen-image-2.0`
- `qwen-image-2.0-2026-03-03`
- `qwen-image-2.0-pro`
- `qwen-image-2.0-pro-2026-03-03`
- `qwen-image-2.0-pro-2026-04-22`
- `qwen-image-2.0-pro-2026-06-22`
- `qwen-image-3.0`
- `qwen-image-3.0-pro`
- `qwen-image-edit`
- `qwen-image-edit-max`
- `qwen-image-edit-max-2026-01-16`
- `qwen-image-edit-plus`
- `qwen-image-edit-plus-2025-10-30`
- `qwen-image-edit-plus-2025-12-15`
- `qwen-image-max`
- `qwen-image-max-2025-12-30`
- `qwen-image-plus`
- `qwen-image-plus-2026-01-09`
- `qwen3-vl-plus`
- `qwen3.7-flash`
- `qwen3.7-max`
- `qwen3.7-plus`
- `qwen3.7-text-embedding`
- `qwen3.7-text-rerank`
- `qwen3.8-flash`
- `qwen3.8-max`
- `qwen3.8-max-0902`
- `S2V-01`
- `T2V-01`
- `T2V-01-Director`
- `wan2.2-i2v-flash`
- `wan2.2-i2v-plus`
- `wan2.2-kf2v-flash`
- `wan2.2-s2v`
- `wan2.2-t2i-flash`
- `wan2.2-t2i-plus`
- `wan2.2-t2v-plus`
- `wan2.5-i2i-preview`
- `wan2.5-i2v-preview`
- `wan2.5-t2i-preview`
- `wan2.5-t2v-preview`
- `wan2.6-i2v`
- `wan2.6-i2v-flash`
- `wan2.6-i2v-us`
- `wan2.6-image`
- `wan2.6-t2i`
- `wan2.6-t2v`
- `wan2.6-t2v-us`
- `wan2.7-i2v`
- `wan2.7-i2v-2026-04-25`
- `wan2.7-image`
- `wan2.7-image-pro`
- `wan2.7-t2v`
- `wan2.7-t2v-2026-04-25`
- `wan2.7-t2v-2026-06-12`
- `wan3.0-video`
- `wan3.0-video-prime`
- `wanx2.0-t2i-turbo`
- `wanx2.1-i2v-plus`
- `wanx2.1-i2v-turbo`
- `wanx2.1-imageedit`
- `wanx2.1-t2i-plus`
- `wanx2.1-t2i-turbo`
- `wanx2.1-t2v-plus`
- `wanx2.1-t2v-turbo`
- `z-image-turbo`
