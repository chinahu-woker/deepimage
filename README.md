# deepOperation 开发工作区

当前插件的源码、配置和测试统一在 [dist/media-desk-integration](dist/media-desk-integration/) 下。开发宿主使用本仓库的 `.dsh-dev` 配置。

在仓库根目录启动现有调试工作台：

```sh
DSH_HOME="$PWD/.dsh-dev" pnpm exec dsh --profile media-dev --host 127.0.0.1 --port 55751 --no-open
```

在根目录执行 `npm run build:client` 可重新构建客户端。插件签名和安装器构建见[安装说明](dist/media-desk-integration/installer/README.md)。

## 许可证

本仓库原创部分采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。带有独立版权声明或许可证的第三方组件及上游代码继续适用其原有许可。
