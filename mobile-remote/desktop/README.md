# deepOperation 内置手机连接模块

本目录仅是现有 deepOperation 插件的内部构建模块，不是另一个插件，无需单独安装。
`npm run build --workspace desktop` 将后端代码输出为主插件 `src/mobile-remote.js`；手机绑定界面直接维护在主插件 `client.js` 中。

入口是 deepOperation 功能宫格中的「手机绑定」。用户登录 New API 后，填写 Relay 地址、启用并创建五分钟配对二维码；手机同账号扫码并由电脑确认。

模块保留出站 WSS、原版 Noise、owner 入口权限、原子凭据刷新和按 Relay 隔离的身份文件。视频仅按已提交的会话结果及附件标识读取，单块 512 KiB，上限 256 MiB。

MIT；包含 ds-harness-remote 和 DeepSeek Harness SDK 的修改/组合代码，适用声明保留于主插件源码与随包许可文件。

电脑身份按当前操作系统用户、中转服务和 New API 用户保存到 `~/.deepoperation/mobile-hosts/`，不随 Harness 版本或 profile 目录变化。首次启用会验证并迁移当前 profile 的旧身份、授权和信任记录；后续升级继续使用原电脑 ID。重复启用和重新配对不重新注册设备；关闭手机访问、切换或退出账号仍按原规则撤销授权。

同一电脑身份同一时间只允许一个 Harness 实例开启手机访问，避免多个 profile 抢占同一个中转连接。历史上已经生成的不同身份不会仅凭同名自动合并。
