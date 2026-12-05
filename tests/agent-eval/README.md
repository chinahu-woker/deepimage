# 创作 Agent 评测

30 条一句话需求，海报、PPT、网页/UI、图片、视频各 6 条，每类 3 条口语。`cases.json` 固定需求和期望；版本及 corpusHash 用于对比同一评测集。

## 本地诊断（不收费）

```sh
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
node tests/agent-eval/run.mjs --output tests/agent-eval/results/current.json
```

调用生产 `createStudioAgent` 和工具目录，模型仅返回无实际产物的“已完成”。检查是否识别目标产出，以及是否会把空交付当完成。诊断轮数仅描述脚本模型，不能当作真实模型轮数或成品质量。

初始基线：`results/baseline.json`，源码提交 `83a6e93`，识别并拦截 15/30。真实模型的成品率、轮数、token、冲突和点击次数未测，使用 null，不能用 0 或本地诊断冒充。

## 真实评测记录

使用隔离项目、相同模型及同一版本需求，从实际执行收集每条记录：

```json
[{"caseId":"poster-01","metrics":{"delivered":true,"editable":true,"modelRounds":3,"tokens":null,"versionConflicts":0,"userClicks":1},"evidence":["实际导出路径、版本和人工编辑验证记录"]}]
```

```sh
node tests/agent-eval/run.mjs --records /absolute/path/records.json --output tests/agent-eval/results/phase-p0.json
```

- `delivered`：实际文件/可播放媒体可用，且符合需求。分镜、提纲、任务接单和“已完成”文字均不算。
- `editable`：海报/PPT 逐元素编辑，网页源码，视频时间线经过保存后重读；图片以实际原文件为准。
- `modelRounds`：全部主 Agent、分类器、子角色及重试流请求；使用 `meteredLlm` 包装本次隔离评测的 llm；不能只数工具调用。
- `tokens`：服务商返回的输入与输出 token 合计，缺一轮 usage 即为 null；原始 usage 保留，不能用字符估算替代。
- `versionConflicts`：本条所有失败回执中的 REVISION_CONFLICT 次数，包括已修复的冲突。
- `userClicks`：需求提交、费用确认、补充信息/继续操作实际点击次数。纯观察/播放不计，自动续跑不算点击。

未完成的真实样本记 false；未运行的样本保持 null。报告只对已测样本统计，并显示覆盖数量，不把缺失当成功。真实调用仍经过工作台收费授权，评测不会自动批准未知费用。基线与阶段结果需使用相同模型/输入/授权策略，否则不声称“轮数下降 30%”。
