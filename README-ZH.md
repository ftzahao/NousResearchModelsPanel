# NousResearch 模型面板

[English](README.md)

一个用于浏览和对比 [NousResearch 推理 API](https://inference-api.nousresearch.com) 可用模型的单页仪表板。

在线演示：**https://ftzahao.github.io/NousResearchModelsPanel/**

## 功能特性

- **模型浏览** — 可搜索/筛选的卡片，展示定价、上下文长度、模态和基准测试数据
- **多选筛选** — 支持同时选择多个提供商和模态，并提供推理模型、免费模型开关
- **数据分析图表** — 价格对比、智能指数 vs 编程指数散点图、上下文分布、提供商饼图
- **模型选择** — 全选当前结果、追加到已有选择、清空选择，并可弹窗查看已选模型
- **配置导出** — 将所选模型预览并下载为多种工具配置格式（见下表）
- **货币切换** — 价格支持 CNY/USD 显示，可使用实时汇率（open.er-api.com）或自定义汇率
- **中英双语** — 中英文切换
- **深色/浅色主题** — 支持主题切换
- **响应式适配** — 移动端友好布局
- **自动刷新** — 每次加载自动从 NousResearch API 获取最新数据

## 导出格式

勾选模型后，在导出菜单中选择格式。每种格式对应一个工具的配置结构，下载前均可预览：

| 格式                                      | 输出文件                       | 目标工具                                                                                                    |
| ----------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Codex 接入配置                            | `config.toml` + `models.json`  | Codex CLI 服务商配置 + 模型目录（已针对 CLI 0.154.0 实测验证）                                              |
| Codex 接入配置（Osaurus 代理）            | `config.toml` + `models.json`  | Codex CLI 经本地 [Osaurus](https://docs.osaurus.ai) 代理转发（服务商名 `nous`，模型寻址为 `nous/<模型ID>`） |
| GitHub Copilot `gcmp.compatibleModels`    | `gcmp-compatible-models.json`  | Copilot GCMP 兼容模型条目                                                                                   |
| GitHub Copilot `chatLanguageModels.json`  | `chatLanguageModels.json`      | Copilot 自定义端点提供商（`customendpoint` / `chat-completions`）                                           |
| ZCode `provider_config.json` 配置         | `zcode-provider-config.json`   | ZCode 个人提供商条目（`schemaVersion: 1`，ZCode 3.x）                                                       |
| DeepSeek Harness `settings.yaml` provider | `dsh-llm-pi-ai.yaml`           | DeepSeek Harness `llm-pi-ai` 提供商（YAML）                                                                 |
| DeepSeek Harness 桌面端补丁               | `dsh-desktop-cordis-patch.yml` | DeepSeek Harness 桌面端 profile 的 `cordis.patch.yml`（`llm-pi-ai` 条目）                                   |
| LiteLLM `config.yaml`                     | `litellm-config.yaml`          | LiteLLM 代理 `model_list` 条目（OpenAI 兼容上游）                                                           |
| CLIProxyAPI `config.yaml`                 | `cliproxyapi-config.yaml`      | CLIProxyAPI `openai-compatibility` 提供商片段                                                               |
| OpenCode `opencode.json`                  | `opencode.json`                | OpenCode 提供商（`@ai-sdk/openai-compatible`）                                                              |
| Crush `crush.json`                        | `crush.json`                   | Crush 提供商（`type: openai`）                                                                              |
| Chatbox 服务商导入配置                    | `chatbox-nous-provider.json`   | Chatbox 一键导入服务商 JSON                                                                                 |
| Cherry Studio 服务商配置                  | `cherry-studio-nous.json`      | Cherry Studio `data.providers.nous` 条目                                                                    |
| Zed `language_models` 配置                | `zed-language-models.json`     | Zed `language_models.openai_compatible` 片段                                                                |
| Xiaomi MiMo Desktop `mimocode.jsonc`      | `mimocode.jsonc`               | MiMo Desktop 提供商（`@ai-sdk/openai-compatible`）                                                          |

所有转换逻辑集中在 `src/model-export/`。各导出统一写入固定提供商 id（`nous`），重复导入时覆盖同一条目而非新增。Codex、LiteLLM、OpenCode、Crush、DeepSeek Harness（两种格式）、Zed 通过环境变量 `NOUS_API_KEY` 读取密钥（桌面端补丁由 Harness 内部解析该引用，写进 `~/.dsh/.env` 或桌面端 设置 → 模型 页面）；Chatbox、Cherry Studio、ZCode、CLIProxyAPI 提供占位符，导入后替换为真实 Key。Codex（Osaurus 代理）版不读取任何密钥：Codex 只访问本地回环地址，Nous Key 由 Osaurus 存放在 macOS 钥匙串中。

### 一键合并

下载导出文件后，一条命令即可把它们合并进各工具的目标配置——写入前自动生成 `.bak` 备份，且只改写相关片段，目标文件的其余内容与注释原样保留：

```bash
bun run merge                            # 扫描 ~/Downloads 中的导出文件并全部合并
bun run merge ~/Downloads/opencode.json  # 合并指定文件（也支持目录）
bun run merge -- --dry-run               # 只预览合并结果，不写入
bun run merge -- --list                  # 列出支持的格式与默认目标路径
bun run merge -- --api-key <你的Key>     # 用真实 Key 替换导出中的占位符
bun run merge -p codex=<模型ID>,<模型ID> -p opencode=<模型ID>   # 直接根据模型 ID 生成并合并，无需下载文件
```

`-p <程序>=<模型ID>[,<模型ID>...]` 会从 Nous API 拉取模型列表，按给定的 ID 生成对应程序的配置，并像合并下载的文件一样写入。可重复使用，一次配置多个程序。用 `--list` 查看可用的程序名。使用 Deno 时，该选项需要 `--allow-net` 权限。`--one` 与 `-p` 等价，专为面板「一条命令」导出设计：在导出预览中复制那条命令，粘贴到终端即可完成生成与合并，无需先下载任何文件。

例如，用 Gemini 4 Argon 配置 OpenCode 和 Crush：

```bash
$ bun run merge -p opencode=google/gemini-4-argon -p crush=google/gemini-4-argon --lang en
+ opencode.json → Created ~/.config/opencode/opencode.json
+ crush.json → Created ~/.config/crush/crush.json
Done: 0 merged · 2 created · 0 unchanged · 0 skipped · 0 failed
```

合并逻辑集中在单个 TypeScript 文件中，因此无需克隆仓库，Deno 可直接从 GitHub 远程执行：

```bash
deno run --no-lock --allow-read --allow-write --allow-env \
  https://raw.githubusercontent.com/ftzahao/NousResearchModelsPanel/main/scripts/merge.ts \
  ~/Downloads
```

Deno 需要读取、写入和环境变量权限，才能检查并更新本地配置；首次运行会下载固定版本的 YAML/TOML 解析模块。

导出文件按内容识别（文件名仅作兜底，`config (1).toml` 这类下载重名后缀会自动去掉）；Codex 的 `config.toml` 会自动带上同目录的 `models.json` 并把 `model_catalog_json` 指向其绝对路径；重复运行同一合并且结果不变时会报“无变化”且不写文件。每次合并都会把拼接后的文本重新解析、与预期合并结果深度比对，校验不通过就不写入。

## 技术栈

Bun + React 19 + Recharts + Tailwind CSS v4（通过 `bun-plugin-tailwind` 本地编译）+ Lucide Icons + BigNumber.js + YAML + smol-toml

## 项目结构

- `index.ts` — Bun 服务器（8092 端口，热重载），提供带缓存的 `/api/models` 上游代理
- `index.html` — HTML 入口：Tailwind 样式表引用、主题 CSS 变量、响应式覆盖样式
- `src/root.tsx` — React 挂载入口
- `src/app.tsx` — 主 `App` 组件：状态、筛选/排序、选择逻辑、导出器注册
- `src/components/` — `Header`、`StatsGrid`/`StatCard`、`FilterBar`、`ModelCard`、`ExportToolbar`、`ExportPreviewModal`、`SelectedModelsModal`、`Footer`、`charts.tsx`
- `src/hooks/` — `useModels.ts`（模型获取）、`useCurrency.ts`（货币与汇率状态）
- `src/model-export.ts` — 模型选择 → 各导出格式的转换逻辑
- `src/model-export.test.ts` — 导出构造器测试（`bun test`）
- `scripts/merge.ts` — 独立的 Bun/Deno 合并命令与文本拼接实现
- `src/contexts.tsx`、`src/i18n.ts`、`src/types.ts`、`src/utils.ts` — 主题/货币 Context、翻译、共享类型、工具函数
- `build.sh` — 静态构建脚本（将前端打包进 `docs/`）

## 本地开发

```bash
bun install
bun run dev
```

启动后访问 `http://localhost:8092`，支持热重载。

## 测试与类型检查

```bash
bun test
bun run typecheck
deno check --no-lock scripts/merge.ts
```

## 构建

```bash
bun run build
```

执行 `build.sh`，通过 `build.ts`（`Bun.build` + `bun-plugin-tailwind`）将 `index.html`、`src/root.tsx` 与 Tailwind CSS 打包为静态资源输出到 `docs/`。`docs/` 输出已被 gitignore，由 CI 构建，不提交到仓库。

## 部署到 GitHub Pages

项目已配置 GitHub Actions 工作流（`.github/workflows/deploy.yml`），每次推送到 `main` 分支时自动构建和部署。

1. 在 GitHub 仓库进入 **Settings → Pages**
2. **Source** 选择 **GitHub Actions**
3. 推送到 `main` — 自动开始部署
