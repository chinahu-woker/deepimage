# AutoDL MiniMax H3 中转插件

模型名为 `autodl-minimax-h3`。用户使用自己的中转站令牌调用，AutoDL 特惠令牌由渠道管理员保管。插件会把模型名映射为上游的 `MiniMax-H3`。

## 提交、查询和下载

在终端设置环境变量 `RELAY_TOKEN` 后，以下示例提交一个 4 秒、竖屏、768P 的静音视频任务。提交成功会触发计费。

```bash
curl --fail-with-body https://token.aikna.cn/v1/videos \
  -H "Authorization: Bearer ${RELAY_TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"model":"autodl-minimax-h3","prompt":"雨停了，站台上的乘客合上雨伞。","seconds":"4","metadata":{"resolution":"768P","ratio":"9:16","generate_audio":false}}'
```

从返回的 `id` 取中转站任务编号并设为 `TASK_ID`。查询返回 `completed` 后再下载。

```bash
curl --fail-with-body "https://token.aikna.cn/v1/videos/${TASK_ID}" \
  -H "Authorization: Bearer ${RELAY_TOKEN}"

curl --fail --location "https://token.aikna.cn/v1/videos/${TASK_ID}/content" \
  -H "Authorization: Bearer ${RELAY_TOKEN}" -o output.mp4
```

原生格式可用 `POST /autodl-minimax-h3/v2/video_generation` 提交，读取 `task_id`，使用 `GET /autodl-minimax-h3/v2/query/video_generation/{task_id}` 查询。两种入口均使用中转站令牌和同一公开模型名。提交超时后先核对任务记录，以免重复生成。

## 参考素材与生成参数

发送 JSON。OpenAI 视频入口接受 `prompt` 配合 `metadata.content`，原生入口接受含一项文本的 `content`。例如让一个角色参考另一段视频的运镜，可以发送以下 JSON，并将两个示例 URL 替换为可访问的素材地址。

```json
{
  "model": "autodl-minimax-h3",
  "duration": 6,
  "resolution": "2K",
  "ratio": "16:9",
  "content": [
    {"type": "text", "text": "主体沿用参考图中的角色，跟随参考视频的运镜向前推进。"},
    {"type": "image_url", "role": "reference_image", "image_url": {"url": "https://example.org/actor.png"}},
    {"type": "video_url", "role": "reference_video", "video_url": {"url": "https://example.org/camera.mp4"}}
  ]
}
```

- 输出支持 4–15 整秒、768P 和 2K。文生视频默认 5 秒、768P、16:9，可选择 21:9、16:9、4:3、1:1、3:4、9:16。
- 首帧和尾帧使用 `first_frame` 和 `last_frame`，输出沿用素材比例。多模态参考使用 `reference_image`、`reference_video`、`reference_audio`，支持自适应或指定比例。声音使用布尔值 `generate_audio` 控制。
- 最多 9 张图片、3 段视频、3 段音频，媒体合计最多 12 个。音频须搭配图片或视频。MiniMax v2 要求输入视频和音频每段 2–15 秒，每类总长不超过 15 秒。插件校验数量，上游检验实际媒体时长及文件格式。
- 素材支持 HTTPS 地址或相应媒体类型的 base64 data URL。提示词上限为 7000 字符。

## 管理员配置

1. 在「插件」中上传同目录的 `plugin.js` 并启用。新建「任务插件」渠道，绑定 `autodl-minimax-h3`。默认上游地址为 `https://www.autodl.art/api/v1/minimax`。
2. 在渠道密钥栏填写 AutoDL 特惠分组令牌，添加模型 `autodl-minimax-h3`，选择可调用的用户分组。
3. 为该模型配置任务表达式定价。插件提供计费参数 `resolution`、`seconds`（输出秒数）、`input_video_seconds`（输入视频秒数）、`extra_images`（超出前五张的数量）。带参考视频时先按 15 秒预留输入视频用量，成功后按上游返回的实际用量结算。若上游漏报某项用量，中转站保留该项预留值。
4. 按 AutoDL 页面标价举例，人民币基础费用为「输出秒数 + 输入视频秒数」乘对应档位秒价，再加超额图片费。768P 为 ¥0.50/秒，2K 为 ¥0.80/秒，超额图片 ¥0.20/张。任务表达式以美元为单位。若站内换算为 1 美元兑 7 元人民币，可用以下原价示例。用户分组倍率另计。

```text
tier("AutoDL", ((u("seconds") + u("input_video_seconds")) * (u("resolution") == "2K" ? 0.8 : 0.5) + u("extra_images") * 0.2) / 7)
```

本地验证可运行 `node --test tests/autodl-minimax-h3.test.mjs`。价格和模型能力见 [AutoDL 模型页](https://www.autodl.art/large-model/market/80/MiniMax-H3) 与 [MiniMax 原生接口](https://platform.minimax.io/docs/api-reference/video-generation-v2-create)。
