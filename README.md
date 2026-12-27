# AtlasPad Plugin for DeepSeek Harness (`@atlas-pad/dsh-plugin`)

[中文说明](./README.zh-CN.md) | [Website](https://atlaspad.ai) | [Community](https://github.com/atlas-pad/community) | [Discord](https://discord.gg/yRRkJKAUc)

Bring **AtlasPad** — a shared visual workspace for working with your AI — directly into the **DeepSeek Harness (`dsh`)** right sidebar — turning long, messy linear AI conversations into a persistent non-linear / spatial 2D canvas beside your chat.

## What Changes After Install

- **Live MCP App right sidebar**: Creating or opening an AtlasPad board automatically opens the borderless **AtlasPad** tab in DeepSeek Harness's right sidebar and fits the viewport.
- **Native visual formats**: Author Mermaid diagrams, structured tables/Kanban/timelines, slide decks, interactive HTML prototypes, and yellow decision comments from chat via `/atlas`.
- **Two-way collaboration**: Click comment discussions or decision cards on the whiteboard to send messages straight back into your active DeepSeek Harness session.
- **Zero-dependency bundle**: Pure ESM Host + Web Client bundle with no native build step or extra runtime dependencies.

## Prerequisites

1. A running local **AtlasPad** server at `http://127.0.0.1:4317` (get it at [atlaspad.ai](https://atlaspad.ai)).
2. **DeepSeek Harness** `>= 0.2.0` (verified on `0.2.2-rc.5`, supports both `web` and `desktop` profiles).

## Install

### Option 1: From npm (`dsh web` / CLI)

```sh
dsh plugin --profile web add @atlas-pad/dsh-plugin
```

### Option 2: From GitHub

```sh
dsh plugin --profile web add github:atlas-pad/dsh-plugin
```

### Option 3: DeepSeek Harness Desktop (`~/.dsh/profiles/desktop`)

Install via the **Plugins** panel inside DeepSeek Harness Desktop, or run `atlas setup` from your local AtlasPad installation to auto-detect `~/.dsh/profiles/desktop` and `web`.

## Custom Local Port

If your local AtlasPad runs on another port, override both rows in your profile's `cordis.patch.yml`:

```yaml
- id: atlas-mcp
  config:
    url: "http://127.0.0.1:4320/mcp"
- id: atlas-skill
  config:
    atlasUrl: "http://127.0.0.1:4320"
```

## Permissions, Network & Trust

- **Local-only network**: Connects only to your local AtlasPad instance (`http://127.0.0.1:4317/mcp` and `/api/local/host-events`). No external servers, no telemetry, and no API keys are transmitted by this plugin.
- **Reversible side effects**: All Cordis skill, sidebar tab, slot, and EventSource registrations are scoped to `ctx.effect` and cleanly disposed on unload.
- **License**: [MIT](./LICENSE).
