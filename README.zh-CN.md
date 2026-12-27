# AtlasPad DeepSeek Harness 插件（`@atlas-pad/dsh-plugin`）

[English](./README.md) | [官网](https://atlaspad.ai) | [社区与反馈](https://github.com/atlas-pad/community) | [Discord](https://discord.gg/yRRkJKAUc)

把 **AtlasPad（和 AI 共用的可视化工作区）** 直接装进 **DeepSeek Harness（`dsh`）** 右侧边栏，把冗长混乱的线性 AI 对话变成可随时鸟瞰全局的非线性 / 空间化 2D 思考画布。

## 安装后有什么变化

- **右侧栏实时 MCP App 白板**：在对话里发 `/atlas` 创建或打开白板时，右侧边栏自动展开无边框 **AtlasPad** 标签页并自动适配视区。
- **原生可视化组件**：支持 Mermaid 流程图/架构图、表格/看板/时间线、幻灯片、交互式 HTML 原型以及黄色决策评论。
- **人机双向回流**：在白板上发起评论讨论或决策操作，直接通过 `sessionController.prompt` 回传到当前 DeepSeek Harness 对话。
- **零依赖、免编译**：纯 JS 双面插件（Host + Web Client），不依赖构建脚本，避开 `pnpm allowBuilds` 安装限制。

## 前置条件

1. 本机已运行 **AtlasPad**（默认地址 `http://127.0.0.1:4317`，前往 [atlaspad.ai](https://atlaspad.ai) 获取）。
2. **DeepSeek Harness** `>= 0.2.0`（已在 `0.2.2-rc.5` 实测通过，支持 `web` 与 `desktop` profile）。

## 安装方式

### 方式一：通过 npm 安装（`dsh web` / CLI）

```sh
dsh plugin --profile web add @atlas-pad/dsh-plugin
```

### 方式二：通过 GitHub 安装

```sh
dsh plugin --profile web add github:atlas-pad/dsh-plugin
```

### 方式三：DeepSeek Harness Desktop（桌面端）

在桌面端 **Plugins** 面板直接安装 `@atlas-pad/dsh-plugin`，或在安装本地 AtlasPad 时运行 `atlas setup` 自动探测并写入 `~/.dsh/profiles/desktop`。

## 自定义本地端口

如果本地 AtlasPad 运行在其他端口，在 profile 的 `cordis.patch.yml` 里覆盖以下两项：

```yaml
- id: atlas-mcp
  config:
    url: "http://127.0.0.1:4320/mcp"
- id: atlas-skill
  config:
    atlasUrl: "http://127.0.0.1:4320"
```

## 权限、网络与安全说明

- **纯本地连接**：仅连接本机 `http://127.0.0.1:4317`（`/mcp` 与 `/api/local/host-events`），不请求外部服务器、不收集遥测、不需要额外 API Key。
- **可逆生命周期**：所有 Cordis Skill、侧边栏标签与 SSE 订阅均绑定到 `ctx.effect`，卸载时自动清理。
- **开源协议**：[MIT](./LICENSE)。
