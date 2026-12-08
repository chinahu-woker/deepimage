# 国内聊天渠道传输修复

## 创作技能库

中转站在 `/api/deepoperation/skills/v1/` 提供只读目录和资源。插件按需读取 `catalogue.json`、固定哈希的 `objects/` 正文及预览，静态视频支持 HTTP Range。目录内未授权再分发的官方预览由 `linked/` 按固定的 Varg 来源即时转发，中转站无持久副本。

构建时使用 Varg 官方 Git 仓库以及插件内 `catalogue.js` 固定的提交，运行 `node integrations/newapi-relay/build-skill-library.mjs <Varg 仓库路径> <新的输出目录>`。原脚本仅用于构建数据，不随任一技能执行。

将输出的 `objects/` 合并到 `/opt/deepoperation-skill-library/objects/`，将其余文件放入该目录的一个版本子目录，再将 `current` 原子切换到该版本。在 `token.aikna.cn` 的 Nginx 站点扩展目录放入 `nginx-skill-library.conf`，执行 `nginx -t` 通过后再热重载。保留已发布的哈希对象，旧版客户端的缓存目录仍可按原哈希补取。回滚时复位 `current`，验证 Nginx 配置后热重载。

`set-domestic-transport.py` 在中转主机运行，将 DeepSeek（渠道 1）和阿里百炼聊天（渠道 24）的 `setting.http_protocol` 改为 `http1`，保留其他字段，通过 `sync_channels` 热更新。原设置备份至 `/opt/deepoperation-relay-transport/日期时间/channels-before.json`。不重启 New API，不改视频、音频或 ComfyUI 渠道。

## 小包对照实验（已回滚）

2026-12-04 的完整复测未证明小包策略能稳定改善两个渠道。线上已停用对应定时器、删除自有路由和 TCPMSS 子链，保留 HTTP/1.1 渠道修复。以下脚本及单元仅供后续隔离诊断与复现。

`domestic-mtu.py` 仅对 `api.deepseek.com` 和 `dashscope.aliyuncs.com` 当前解析出的公网 IPv4 地址添加 MTU 1240 / MSS 1200 的主机路由，并通过独立的 `mangle/FORWARD` 子链在 HTTPS 的 SYN / SYN-ACK 上协商 MSS 1200。普通数据包不匹配规则，不改变放行或拦截策略。容器新连接不必先等待路径 MTU 探测。已有自定义主机路由不会被覆盖。已添加的路由记在 `/opt/deepoperation-relay-transport/domestic-mtu.json`。实验用定时器每五分钟检查 DNS 变化。

安装时将脚本放到 `/opt/deepoperation-relay-transport/`，两个 systemd 单元放到 `/etc/systemd/system/`，执行 `systemctl daemon-reload` 和 `systemctl enable --now domestic-mtu.timer`。不会更换默认路由或全局 TCP 拥塞控制算法。

回滚网络设置：先停用定时器，再执行 `python3 /opt/deepoperation-relay-transport/domestic-mtu.py --restore`。只删除仍符合本脚本配置的自有路由。渠道协议回滚应按备份还原对应渠道的 `setting`，再发送一次 `sync_channels`。

验证包含真实短文本流式调用和使用无效模型的 1 MB 上传探测。无效模型探测不触发生成。短文本、长上下文与网络上传的耗时分别统计，不能将其中一种测试的结果代表所有请求。

## 2026-12-04 长会话验收

插件在对话回合空闲、项目无活动回合、供应商任务均已结束后正常关闭并重新启动。New API 容器没有重启；两个国内聊天渠道仍为 HTTP/1.1，切换后日志未再出现 HTTP/2 错误。

Harness 的压缩和工具结果裁剪服务在预设中隔离，使用 `agentPresets.serviceFor(agent, name)` 读取，不能从根上下文直接取属性。托管会话在约 64K token 时预先裁剪并压缩，保留最新用户指令、完整工具调用对以及近期记录。独立 Studio 循环另行限制发出的历史视图，原始消息、请求编号和回执保留在数据库；旧记录可通过 `studio_context` 分页读取。17 项 Studio 工具的初始详细目录缩为 4 项（含目录读取工具），描述与参数从 11,771 字节降到 1,770 字节，后续按组加载，角色权限保持生效。

使用真实长会话的隔离副本，不修改源会话、不重放历史操作。以下是同一组真实文本和工具历史的单轮流式对照，推理关闭、短回复；历史图片仅保留文本标记，未重复上传图片：

| 模型 | 原请求大小 | 压缩后请求大小 | 原输入 token | 压缩后输入 token | 原首字时间 | 压缩后首字时间 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen4 Max | 380,977 B | 21,983 B | 119,367 | 5,386 | 8.136 s | 3.330 s |
| DeepSeek Flash | 380,989 B | 21,995 B | 115,097 | 5,335 | 9.495 s | 3.095 s |

压缩后的对照请求各命中 2,304 个缓存 token，原请求未命中缓存；这些是一次观测，包含网络、缓存与供应商处理差异，不能视为所有请求的延迟保证。手动压缩一次耗时 20.681 秒，之后的请求才享受较小上下文。

重载后的真实 Harness 回合也已验证：自动压缩约 12.689 秒，含压缩的首轮共 24.147 秒、约 43K 输入 token；后续回合没有重复压缩，7.374 秒完成。两轮均只回复验收文本，没有调用工具。原会话事件完全未改动，现有生成任务、审批和 Studio 循环记录在重载前后保持一致。

验收通过 29 项 Node 回归测试及 5 项 Python 传输配置测试。较小上下文和按需目录减少了国内渠道需要上传的内容；未启用未经稳定验证的小包网络策略。

## 纯 Harness 客户端提前压缩（2026-12-05）

**已安装 deepOperation 的客户端无需手动编辑预设。** 插件在登录、模型全量同步时保存每个对话模型的提前压缩策略，并通过现有 `agent/pre-step` 在步骤边界使用原生压缩器执行。模型同步版本升级后，已有账号下一次会话恢复也会自动补齐。策略与模型目录同一保存边界提交、失败回滚，全量刷新同时移除旧策略。原生预设、共享服务配置、主请求窗口、输出和推理参数保持不变，不重启或重建 Agent，不操作视频/图片/音频/ComfyUI 执行器。以下独立生成器仅供没有插件的纯 Harness 使用。

插件接入的隔离验收记录见 [`../harness-compaction/plugin-verification.json`](../harness-compaction/plugin-verification.json)：rc.5 原生 Cordis 服务代理及原生摘要流程，合成历史 507,982 → 18,297 token，摘要调用上限 4,096。运行摘要时切换同步配置不会打断该次操作，原事件、最近指令、未完成工具调用和主请求参数保持原样。供应商流由测试实现提供，未触碰 live profile 或真实任务，不作为真实延迟测量。

请求 `202612050302426819178528268d9d6JjSiLsmK` 来自 Harness `0.2.2-rc.5` 的 Messages 接口，模型为 `qwen3.8-max`。上游返回 2,543 个未缓存输入 token、705,536 个缓存输入 token，以及 8,527 个输出 token。该请求的完整抓取体因超过抓取上限而被省略（2,079,249 字节），因此无法从服务端确认客户端的服务商 ID、智能体预设和实际压缩开关。响应没有 Harness 原生压缩摘要的结构标记。

核对 rc.5 官方实现后可确认：自动压缩默认为开启，默认阈值为真实上下文窗口的 80%，并受输出预留和额外余量约束。对 1,000,000 窗口、65,536 输出预留的配置，默认阈值为 800,000。708,079 输入 token 尚未到默认阈值；不能将这条请求直接判定为“客户端关闭了压缩”。插件的提前压缩逻辑只在加载了对应插件的客户端生效，中转无法修改另一台纯 Harness 客户端的开关。

[`../harness-compaction/policy.mjs`](../harness-compaction/policy.mjs) 生成原生 `compaction-basic` 设置：保留真实上下文窗口，对指定服务商和模型提前到 65,536 token 压缩，保留 16,384 token 最近历史，摘要输出上限 4,096。`maxTokens` 是压缩摘要的上限，不修改主请求的输出上限或推理强度。

在目标客户端的模型设置中找到**服务商 ID**（不是中转渠道 24、账号 22，也不是显示名称），运行：

```sh
node integrations/harness-compaction/policy.mjs --provider 实际服务商ID --model qwen3.8-max --context-window 1000000 --out qwen-compaction.json
```

如果当前 `compaction-basic` 已有自定义配置，先将它的 **config 对象**另存为 JSON，增加 `--config 当前压缩配置.json`；生成器会保留其他模型策略和已有摘要模型，并只更新指定服务商/模型的策略。输出文件必须是新文件，不会覆盖已有文件。模型真实窗口不是 1,000,000 时，传入其实际值，不要缩小模型能力声明。

应用位置：目标客户端的**智能体预设编辑器**中，找到当前会话使用的预设，再定位 `id: compaction` 组内 `id: compaction-basic`，将生成的 JSON 作为该项的 `config`（JSON 也是有效 YAML）。不要将它替换成整个智能体预设或整个 profile。若此预设没有压缩组件，应从官方标准预设恢复该组及其 `compaction` 服务隔离设置，再配置。示例 [`../harness-compaction/qwen3.8-max.example.json`](../harness-compaction/qwen3.8-max.example.json) 中的 `YOUR_HARNESS_PROVIDER_ID` 必须替换为实际 ID，否则策略不会命中。

先等待该客户端当前回合和后台生成完成，再应用设置。已有 Agent 可能仍绑定旧预设版本，应在客户端空闲后完整退出并重新打开，再在原会话发送下一条消息；不要通过中转重启、删除会话、清理任务或重新提交生成来强制生效。首次可手动使用 `/compact` 整理已有超长历史，之后由提前压缩策略处理后续请求。

隔离验证使用 rc.5 原生配置解析器和压缩执行代码：默认阈值 800,000，新阈值 65,536；合成工具历史 507,982 → 18,318 token。原事件、最新指令、未完成工具调用、主请求推理强度/输出上限保持不变，其他服务商策略保持原样，下一次小请求不重复压缩。摘要由固定测试实现提供，验证的是原生触发、范围选择及追加检查点，不代表真实模型的摘要质量或耗时承诺；未调用供应商、未改线上配置。记录见 [`../harness-compaction/verification.json`](../harness-compaction/verification.json)。生成器回归验证：`node --test tests/harness-compaction-policy.test.mjs`。
