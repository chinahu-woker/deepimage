# deepOperation 官网与管理后台

本项目基于 [Payload 官方 Website 模板 v3.75.0](https://github.com/payloadcms/payload/tree/v3.75.0/templates/website)，使用 Next.js、Payload CMS 和 SQLite。模板许可见 `PAYLOAD-LICENSE.md`。

## 本地运行

需要 Node.js 22 和 pnpm 10。

```sh
cd website
pnpm install --frozen-lockfile
cp .env.example .env
```

将 `.env` 的 `PAYLOAD_SECRET` 和 `PREVIEW_SECRET` 分别替换为独立的长随机字符串（可以用 `openssl rand -hex 32` 生成），然后运行：

```sh
pnpm dev
```

访问 `http://localhost:3000`。第一次访问 `/admin` 时创建管理员账号；**部署公开网站前，务必先在受控环境完成首次管理员创建**，否则第一个访问后台的人可能取得管理权限。邮箱默认仅写入服务端日志，正式使用密码重置等邮件功能需要配置邮件服务。

## 内容和下载管理

- `/admin` → **软件包与安装器**：上传 ZIP 或 TGZ，填写文件名称、独立版本号、类型、平台、版本类型和更新说明。勾选「公开下载」后文件出现在下载中心；取消勾选即可下架。上传时计算 SHA-256。未公开的记录及文件仅授权管理员读取。
- `/admin` → **教程管理**：新建文章、填写标题与 slug、编辑内容并发布；已发布文章出现在 `/guides` 的「更多教程」。教程首页的快速入门内容位于 `src/app/(frontend)/guides/page.tsx`。
- `/admin` → **技能商店**：上传 ZIP 技能包，填写技能名称、标识、版本、简介和详细介绍；可选择封面并按顺序添加图片、GIF 或视频作为预览。勾选「发布到商店」后才公开；取消勾选即可下架。上传文件的 SHA-256 会自动计算。
- `/admin` → **媒体文件**：上传教程和技能预览素材。媒体文件默认公开；未发布技能的 ZIP 文件仅管理员可读。
- 下载页展示后台已发布的软件包。列表为空时显示“暂无已发布的安装包”。

在后台「首页主题模板」中选择「暖影创作室」或「星空探索」，保存后刷新首页生效。两套首页的文案和布局分别位于 `src/home/WarmHome.tsx` 与 `src/home/CosmosHome.tsx`；后台的主题选项用于切换模板。后台中的「页面」等是保留的 Payload 模板能力。


## 技能包和插件同步

技能包为 ZIP，包含根目录 `SKILL.md` 或单个文件夹中的 `SKILL.md`，可附带 `references/`、`scripts/` 等文件。`SKILL.md` 须有 YAML 头部，`name` 使用小写字母、数字和连字符，并与后台填写的技能标识一致；`description` 必填。示例：

```text
my-skill.zip
├── SKILL.md
└── references/
    └── guide.md
```

```yaml
---
name: my-skill
description: 描述何时使用这个技能
---
```

发布后，技能显示在 `/skills`。安装了支持技能商店的新版本 deepOperation 的用户可在插件设置的「技能商店」中加载列表并选择同步，安装到 `$DSH_HOME/skills/<技能标识>`（默认 `~/.dsh/skills/`）。插件校验包摘要和 ZIP 路径，不覆盖非商店安装或已由用户修改的同名技能。上传新版技能包时应修改版本号；下架不会自动删除用户已安装的技能。技能包上限 20 MB，解压后上限 50 MB。

## 与现有插件更新的关系

网站后台的文件与 GitHub Releases 是**两套独立发布记录**。现有安装器仍按 `vX.Y.Z` 和 `newapi-vX.Y.Z` 区分开源版、封装版，从 GitHub 获取插件并校验 SHA-256；现有插件内更新机制也没有修改。上传官网文件不会发布 GitHub Release，也不会让安装器或已安装插件改用官网更新。需要让现有更新继续可用时，仍按仓库原有流程发布对应 GitHub Release。安装器版本和安装时实际拉取的插件版本不一定相同。

## 部署与数据

这是有服务端和管理后台的 Node.js 应用，不是纯静态站。配置 `NEXT_PUBLIC_SERVER_URL` 为正式 HTTPS 地址、设置独立随机密钥后：

```sh
pnpm install --frozen-lockfile
NODE_ENV=production pnpm payload migrate
pnpm build
pnpm start
```

初始 SQLite migration 已包含在 `src/migrations/`。将 `DATABASE_URL` 指向可持久化目录中的 SQLite 文件；持久化并备份该数据库、`storage/packages/`、`storage/skills/` 及 `public/media/`，应用重新部署不能覆盖这些目录。也可通过 `PACKAGE_STORAGE_DIR` 和 `SKILL_STORAGE_DIR` 分别指定安装包、技能包的持久路径。运行进程必须有这些目录的读写权限。SQLite 适合单实例，扩展为多实例前应迁移到共享数据库及对象存储。请根据安装包大小配置反向代理和托管平台的上传大小限制。不要将 `.env`、数据库、上传文件或密钥提交到仓库。

两套首页分别使用本地生成的暖色山谷图和星空图作静态封面；暖影首页和功能展示使用参考提示词中提供的外部视频地址，外部资源不可用时显示静态封面。上线前请确认素材授权和目标地区的可访问性；Google Fonts 不可访问时使用系统回退字体。

## 验证

```sh
pnpm generate:types
pnpm generate:importmap
pnpm exec tsc --noEmit
node --import tsx tests/local/packages.ts
node --import tsx tests/local/theme.ts
pnpm build
```

软件包测试使用临时 SQLite 数据库与存储目录，校验上传、SHA-256、发布可见性和匿名写入限制。

### 同步 SkillHub 技能

在后台「技能商店」搜索 SkillHub，点击「同步 / 更新」。新同步的技能默认隐藏；检查技能内容后，在技能记录中勾选「对官网和插件用户可见」才会出现在公开目录，并可被插件安装。重新同步已导入技能时，系统校验作者和版本、保留已有的介绍及可见状态。隐藏后，匿名用户不能再读取目录记录或下载该技能包。已经安装到用户设备上的技能不会被远程删除。

同步时检查 ZIP 结构和 SKILL.md 格式；遇到标识冲突或作者不一致会拒绝覆盖。SkillHub 有可能对同名技能返回不同的作者与版本；若无法核实对应关系请勿强行同步。第三方技能的运行行为和使用权限应在公开前由管理员核实。
