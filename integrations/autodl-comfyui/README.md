# AutoDL ComfyUI 工作流

在中转站创建一个「AutoDL ComfyUI」渠道，并在「API 密钥」栏填写 AutoDL 令牌管理里 **ComfyUI 分组**的令牌。公开标识为 `autodl-comfyui`。调用者使用自己的中转站令牌。每个工作流的 ID、可用输入和分辨率枚举来自 [AutoDL 工作流目录](https://www.autodl.art/docs/comfyui_online/)。

## 从提交到下载

以下示例运行「H3 文生视频」，输出 1 秒、480p 竖屏视频。提交会产生费用。将自己的中转站令牌设为环境变量 `RELAY_TOKEN`。

```bash
curl --fail-with-body 'https://token.aikna.cn/autodl-comfyui/workflows/minimax_h3_lightx2v_no_pic' \
  -H "Authorization: Bearer ${RELAY_TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"清晨的车站，一辆列车缓缓驶入。","resolution":"480p竖","duration":1}'
```

从响应中取出 `task_id`，设为环境变量 `TASK_ID`，然后查询进度。

```bash
curl --fail-with-body "https://token.aikna.cn/autodl-comfyui/tasks/${TASK_ID}" \
  -H "Authorization: Bearer ${RELAY_TOKEN}"
```

状态为 `SUCCESS` 时，`results` 中每个文件都有 `key`、`type` 和 `url`。用同一中转站令牌下载相应结果；若返回相对路径，以中转站地址为前缀。AutoDL 的结果文件有效期为 24 小时。提交后连接中断时，先核对中转站的任务日志。见 [AutoDL 工作流 API](https://www.autodl.art/docs/comfyui_api/)。

### 语音与动作迁移

- **IndexTTS2** 使用工作流 `indextts2-v1`。请求体示例为 `{"prompt_text":"列车即将到站。","prompt_simple":"https://example.org/voice.wav"}`。将 URL 替换成有权使用的参考音频。情绪控制参数可从该工作流目录中查看。
- **Wan 动作迁移** 使用 `wan2.2animate-v4-motion_retargeting`。请求体示例为 `{"ref_image":"https://example.org/actor.png","ref_video":"https://example.org/motion.mp4"}`。两个 URL 分别指向人物图片和动作视频。

## 在 deepOperation 中使用

打开「工具 → 模型配置 → 同步模型」，在「工作流」标签页搜索目录。项目画布顶部的「工作流」可查看参数和提交任务，每个媒体位支持上传本地文件、从项目画布选材或填写已有 HTTPS 地址。在项目侧栏 @ 素材后，可以直接指定工作流和提示词。首尾帧、音色和情绪参考等用途不同的素材位可明确指定。Harness 主对话使用 `workbench_workflow`，支持 `materials`、`list`、`detail`、`start`、`runs`、`status`。完成的输出保存到项目并显示为对应的画布媒体节点。

1.1.0 的 `POST /autodl-comfyui/v2/workflows/:workflow_id` 支持在线目录。请求包含 `inputs` 和 `quote`。报价字段为 `kind`、`peak`、`offPeak`、`minimum`、`seconds`，金额单位为千分之一元。按输出长度结算的语音和视频工作流使用 `seconds: null`。中转站按官方工作流详情重新校验输入和报价后才提交。原提交路径继续支持下表中的工作流。

## 文件输入

`POST /autodl-comfyui/media` 接收原始文件字节。使用包含 `autodl-comfyui` 权限的中转站 Bearer 令牌，并提供实际的 `Content-Type` 和 `Content-Length`。成功返回 201、相对 `path`、毫秒时间戳 `expires`。使用中转站 HTTPS 地址加上该路径填写工作流媒体字段。地址可供上游读取 24 小时，单文件上限 100 MiB。画布与 Agent 自动完成这一步。此操作只暂存素材，工作流提交时才按工作流规则计费。

`workbench_workflow` 的 `materials` 操作按项目列出素材。将返回的编号作为 `{"materialId":"素材编号"}` 填入 `inputs` 对应字段。示例工作流 `minimax_h3_zm_u24` 支持 9 张图片和 3 段音频，另有视频参考字段的工作流可上传 MP4 或 WebM。各工作流的实际格式见 `detail.fields.*.accept_types`。

`media/` 内的独立服务使用中转站本机 3000 端口校验模型权限。systemd 使用专用状态目录保存临时文件；将随附 Nginx 配置加入中转站 HTTPS 虚拟主机即可提供上传和限时读取。

## 工作流目录

| 工作流 | 提交路径末尾的 ID |
| --- | --- |
| H3多图多音频生视频(升级画质) | `minimax_h3_zm_u24` |
| H3多图多音频生视频15秒 | `minimax_h3_image_audio_to_video_v2_15s` |
| H3多图多音频生视频(超清画质) | `minimax_h3_zm_u30` |
| H3多图生视频15秒 | `minimax_h3_lightx2v_v5_15s` |
| indextts2 | `indextts2-v1` |
| H3多图多音频生视频(影视画质) | `minimax_h3_zm_nono` |
| H3九图三音15s(画质增强版) | `minimax_h3_803` |
| H3多图参考生视频 | `minimax_h3_lightx2v_v5` |
| H3文生视频 | `minimax_h3_lightx2v_no_pic` |
| H3首尾帧生成视频 | `minimax_h3_lightx2v` |
| H3多图多音频生视频 | `minimax_h3_image_audio_to_video_v2` |
| H3多图多音频生视频(高速版) | `minimax_h3_zm_u08` |
| 动作迁移 | `wan2.2animate-v4-motion_retargeting` |
| H3九图15s(无字幕版) | `minimax_h3_801` |
| H3全自动多角色动迁替换 | `minimax_h3_zm_titim` |
| H3多图多音频生视频(短剧带货版) | `minimax_h3_zm_u22` |
| H3九图三音15s(多模式版) | `minimax_h3_805` |
| H3九图15s(画质增强版) | `minimax_h3_802` |
| H3六图生视频（多图一致性创作） | `minimax_h3_z0902` |
| H3图生视频-音频同步(自动对口型) | `minimax_h3_image_audio_to_video` |
| H3全自动角色动迁替换 | `minimax_h3_zm_titi` |
| H3九图15s(多模式版) | `minimax_h3_804` |
| H3首尾帧生成视频 | `minimax_h3_b99_002` |
| H3文生视频（高质量创意直出） | `minimax_h3_z0901` |
| H3多图生视频12秒 | `minimax_h3_b99_003_12s` |
| H3六图三音频生视频（高质量音画融合） | `minimax_h3_z0903` |
| H3文生视频 | `minimax_h3_b99_001` |

## 基础定价与核验

插件以千分之一元人民币记录工作流用量。在模型定价的「默认价格」中，将 `milli_cny` 的价格设为 **¥0.001/credit**，每次请求加收 ¥0。站内已有的用户分组和请求倍率仍会参与最终结算。

- H3 的中转站计费使用所选工作流、分辨率和请求中的生成秒数。上游返回的 MP4 播放时长可能略有差异。按北京时间，00:00 到 08:00 使用空闲价，其余时段使用高峰价。以 H3 文生视频 480p 为例，5 秒高峰 ¥0.20，空闲 ¥0.15。提交之前会读取 AutoDL 的公开报价，若选定档位的单价有变，先更新插件目录再提交。
- IndexTTS2 每秒 ¥0.001，每次最低 ¥0.01。Wan 动作迁移高峰每秒 ¥0.04，空闲每秒 ¥0.03。两者在任务提交时预留一秒费用或最低消费，成功后从输出 WAV 或 MP4 的媒体头读取实际时长结算。若上游更换存储域名或媒体格式，需核对新域名或格式后更新插件。轮询只查询原任务。
- 安装检验使用 `node --test tests/autodl-comfyui.test.mjs tests/autodl-minimax-h3.test.mjs`。生产核费可用上述 1 秒示例，核对结果下载和中转站、AutoDL 两边的任务账单。
