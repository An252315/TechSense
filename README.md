<p align="center">
  <a href="https://www.npmjs.com/package/techsense">
    <img src="https://img.shields.io/npm/v/techsense?style=for-the-badge&label=NPM&color=cb3837" />
  </a>
  <a href="https://github.com/An252315/TechSense/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/An252315/TechSense?style=for-the-badge&label=LICENSE&color=2ecc71" />
  </a>
  <img src="https://img.shields.io/badge/NODE-%3E%3D18-339933?style=for-the-badge" />
  <img src="https://img.shields.io/badge/TYPESCRIPT-CLI-3178c6?style=for-the-badge" />
</p>
# TechSense

**技术语境翻译器** — Translate technical English like a developer, not a dictionary.

TechSense 不是普通翻译器。它理解技术语境，知道 Hook 不是"挂钩"，props 不是"道具"，token 在不同场景下含义不同。

> v0.1.1 — 支持中英混合输入，聚焦英文技术文本 → 中文开发者表达

---

## Quick Start

```bash
npx techsense translate "Use the `useState` hook to manage component state."
```

输出：

```
── React ──

使用 `useState` Hook 管理组件状态。
```

---

## Why TechSense?

普通翻译器不懂技术。Google Translate 会把 hook 翻成"挂钩"，把 props 翻成"道具"，把 Docker image 翻成"图像"。这些翻译在技术语境下都是错的。

TechSense 是专为中文开发者设计的**技术语境翻译器**：

| Input | Google Translate | TechSense |
|-------|-----------------|-----------|
| `Use the useState hook` | 使用 useState **挂钩** | 使用 `useState` **Hook** |
| `Pass props to the child` | 将**道具**传递给子项 | 将 **props** 传递给子组件 |
| `The token expires in 24h` | **代币**在 24 小时后过期 | **token** 在 24 小时后过期 |
| `Build a Docker image` | 构建 Docker **图像** | 构建 Docker **镜像** |
| `Mount a volume` | 挂载**音量** | 挂载 **volume** |
| `Merge the branch` | 合并**树枝** | 合并**分支** |
| `Commit your changes` | **承诺**你的更改 | **提交**你的更改 |
| `The container exposes a port` | **集装箱**暴露端口 | **容器**暴露端口 |

TechSense 的核心能力：
- **中英混合支持**：理解中文开发者常见的中英混合表达，保留已有中文，翻译英文技术片段
- **上下文感知**：同一个词在不同领域有不同翻译（token 在 LLM 中是"文本切分单位"，在 Auth 中是"身份令牌"）
- **代码保护**：inline code、code block、URL、文件路径永不翻译
- **Markdown 保真**：翻译后自动检查 code block、URL、frontmatter 是否被破坏
- **术语解释**：`--mode explain` 输出术语解释，`--mode beginner` 输出初学者理解
- **领域识别**：自动识别 React、Vue、Docker、Git、LLM、RAG、Agent、Python、Backend、Auth

---

## Install

```bash
# 全局安装
npm install -g techsense

# 直接使用（不安装）
npx techsense translate "Hello world"

# 从源码安装
git clone https://github.com/user/techsense.git
cd techsense
npm install
npm run build
npm link
```

---

## Usage

### 基本翻译

```bash
techsense translate "Use the `useState` hook to manage component state."
# → 使用 `useState` Hook 管理组件状态。
```

### 术语解释模式

```bash
techsense translate "The middleware intercepts the request." --mode explain

── Backend ──

中间件会拦截该请求。

📖 术语解释：
  • middleware → 中间件：请求进入核心业务逻辑前后的处理层。
```

### 初学者模式

```bash
techsense translate "The middleware intercepts the request." --mode beginner

── Backend ──

中间件会拦截该请求。

📖 术语解释：
  • middleware → 中间件：请求进入核心业务逻辑前后的处理层。

💡 初学者理解：
  想象你去银行办业务，门口有个接待员（中间件）先检查你的证件……
```

### 上下文感知的 token 翻译

```bash
# Auth 语境：token = 身份令牌
techsense translate "The token is used to authenticate API requests." --mode explain
# → 该 token 用于验证 API 请求的身份。
# → 📖 token：身份令牌，用于验证用户或服务的身份。

# LLM 语境：token = 文本切分单位
techsense translate "The model has a context window of 128K tokens." --mode explain
# → 该模型拥有 128K tokens 的上下文窗口。
# → 📖 tokens：大模型处理文本的基本单位。
```

### 中英混合输入

中文开发者经常用中英混合的方式交流技术。TechSense 能理解这种表达，保留已有的中文，翻译英文技术片段：

```bash
techsense translate "这个 component 的 state 怎么用 hook 管理？"

── React ──

这个组件的状态怎么用 Hook 管理？
```

```bash
techsense translate "帮我看看这个 middleware 是不是没处理 token 验证？" --mode explain

── Auth ──

帮我看看这个中间件是不是没处理 token 验证？

📖 术语解释：
  • middleware → 中间件：请求进入核心业务逻辑前后的处理层。
  • token → 令牌：身份令牌，用于验证用户身份。
```

```bash
techsense translate "RAG 的 embedding 和 chunk 怎么配合使用？"

── RAG / AI ──

RAG 的 embedding 和 chunk 怎么配合使用？
```

```bash
techsense translate "这个 Docker container 的 volume 挂载路径对吗？"

── Docker ──

这个 Docker 容器的 volume 挂载路径对吗？
```

```bash
techsense translate "git commit 之前要不要先 stash 一下？"

── Git ──

git commit 之前要不要先 stash 一下？
```

TechSense 处理中英混合输入的原则：
- ✅ 保留已有的自然中文表达
- ✅ 翻译英文技术片段为中文术语
- ✅ 统一术语风格（hook → Hook，component → 组件）
- ✅ 不把整句改写成僵硬书面语
- ✅ 代码、inline code、命令、路径仍然保护不翻译

### Markdown 文件翻译

```bash
techsense translate README.md --to zh -o README.zh.md
techsense translate docs/api.md --to zh --mode explain -o docs/api.zh.md
```

翻译后自动检查 Markdown 完整性（code block、URL、frontmatter 等）。

### JSON 输出

```bash
techsense translate "Use the useState hook." --mode explain --json
```

### 其他命令

```bash
# 解释概念
techsense explain "What is middleware in Express?"

# 提取术语
techsense terms README.md

# 初始化术语表
techsense glossary init
```

---

## CLI Reference

```
techsense translate <input> [options]
techsense explain <text> [options]
techsense terms <input> [options]
techsense glossary init [options]
```

| Option | Description | Default |
|--------|-------------|---------|
| `--to <lang>` | 目标语言 | `zh` |
| `--mode <mode>` | 输出模式：clean, explain, beginner | `clean` |
| `--json` | JSON 输出 | `false` |
| `--provider <provider>` | 翻译提供者：mock, openai-compatible | `mock` |
| `--base-url <url>` | API Base URL | - |
| `--model <model>` | 模型名称 | - |
| `--api-key <key>` | API Key | - |
| `--glossary <path>` | 自定义术语表路径 | - |
| `-o, --output <path>` | 输出文件路径 | - |

---

## Real API

TechSense 支持任何 OpenAI 兼容 API（OpenAI、DeepSeek、Moonshot 等）。`mock` 提供者用于无 API Key 的本地测试。

### 环境变量配置

```bash
export TECHSENSE_BASE_URL=https://api.openai.com/v1
export TECHSENSE_API_KEY=sk-xxx
export TECHSENSE_MODEL=gpt-4o-mini

techsense translate "Build a Docker image." --provider openai-compatible
```

### DeepSeek

```bash
export TECHSENSE_BASE_URL=https://api.deepseek.com/v1
export TECHSENSE_API_KEY=sk-xxx
export TECHSENSE_MODEL=deepseek-chat
```

### Moonshot (Kimi)

```bash
export TECHSENSE_BASE_URL=https://api.moonshot.cn/v1
export TECHSENSE_API_KEY=sk-xxx
export TECHSENSE_MODEL=moonshot-v1-8k
```

### 配置文件

创建 `techsense.config.yaml` 避免重复输入参数：

```yaml
provider: openai-compatible
base-url: https://api.deepseek.com/v1
model: deepseek-chat
mode: explain
```

优先级：**CLI 参数 > 环境变量 > 配置文件 > 默认值**

配置文件搜索顺序：`techsense.config.yaml` → `techsense.config.yml` → `.techsenserc`

---

## Glossary

TechSense 使用 YAML 术语表控制翻译行为：

```bash
techsense glossary init  # 创建 tech-glossary.yaml
```

```yaml
# 保留不翻译
preserve:
  - React
  - useState
  - props

# 翻译映射
translate:
  component: 组件
  middleware: 中间件

# 术语解释
explain:
  hook: React 中的一类特殊函数机制，通常保留英文 Hook。
  token: 根据语境可能指身份令牌或文本切分单位。
```

---

## Markdown Fidelity

翻译 Markdown 文件后，TechSense 自动检查完整性：

- ✅ Fenced code blocks
- ✅ Inline code
- ✅ URLs
- ✅ Markdown link URLs
- ✅ Image paths
- ✅ Frontmatter（日期、引号、数组、缩进）
- ✅ MDX components

如有破坏会输出警告：

```
⚠️  Markdown 完整性检查警告：
  - 🔴 inline code 可能被破坏：`npm install`
```

---

## Supported Domains

| Domain | 触发关键词 |
|--------|----------|
| React | useState, useEffect, hook, props, component, JSX, virtual DOM |
| Vue | ref, reactive, computed, directive, v-model |
| Docker | Dockerfile, image, container, compose, volume |
| Git | commit, branch, merge, rebase, pull request, repository |
| LLM | token, embedding, prompt, context window, inference, fine-tune |
| RAG | retrieval, vector database, rerank, chunk, embedding |
| Agent | tool calling, planning, memory, action, observation |
| Python | venv, pip, requirements.txt, FastAPI, Django |
| Backend | middleware, route handler, controller, request, response |
| Auth | JWT, authentication, authorization, token, OAuth, session |

---

## Eval

TechSense 内置 eval harness，用于验证翻译质量：

```bash
# Mock 提供者（无需 API Key）
npm run eval:mock

# 真实 API（需要 API Key）
npm run eval:real
```

59 条 eval cases 覆盖 10 个领域 + 7 个多义词场景 + 15 条中英混合场景。详见 [eval-results.md](./eval-results.md)。

无 API Key 时 `eval:real` 会友好跳过。

---

## Development

```bash
npm install          # 安装依赖
npm run build        # 构建
npm test             # 运行测试
npm run eval:mock    # 运行 eval（59 cases）
npm run smoke        # npm pack 冒烟测试
npm run sample:mock  # 翻译 samples/ 示例文件
npm run typecheck    # 类型检查
npm run dev -- translate "Hello"  # 开发模式
```

---

## Release Validation

发布前必须通过以下所有检查：

```bash
npm run build        # 构建成功
npm test             # 所有测试通过
npm run eval:mock    # 59 eval cases 全部通过
npm run smoke        # npm pack → 安装 → CLI 可用
npm run sample:mock  # samples/ 翻译，fidelity 0 warnings
```

### 真实 API Eval

使用 OpenAI 兼容 API 运行 eval（需要 API Key）：

```bash
export TECHSENSE_BASE_URL=https://api.openai.com/v1
export TECHSENSE_API_KEY=sk-xxx
export TECHSENSE_MODEL=gpt-4o-mini

npm run eval:real
```

无 API Key 时会友好跳过。支持任何 OpenAI 兼容端点（DeepSeek、Moonshot 等）。

### 发布前标准

- [ ] `npm run build` 无错误
- [ ] `npm test` 全部通过
- [ ] `npm run eval:mock` 59/59 通过
- [ ] `npm run smoke` 通过（npm pack 安装后 CLI 可用）
- [ ] `npm run sample:mock` 通过（fidelity 0 warnings）
- [ ] auth 领域优先级正确（token + authenticate → auth，不是 backend）
- [ ] 多义词处理正确（hook ≠ 挂钩，props ≠ 道具，token ≠ 代币）

---

## What TechSense is NOT

- ❌ 不是通用翻译器（那是 Google Translate / DeepL）
- ❌ 不是文档本地化平台（那是 Crowdin / Lokalise）
- ❌ 不是机器翻译 API（那是 Google Cloud Translation）

TechSense 是**开发者工具**，用于翻译 README、文档、注释、技术博客等英文技术文本为自然的中文开发者表达。

---

## Roadmap

- [x] P0: CLI + mock translator
- [x] P0: Markdown 翻译 + 代码保护
- [x] P0: 术语表 + 术语解释
- [x] P0: 初学者模式
- [x] P0.5: 配置文件自动加载
- [x] P0.5: OpenAI Compatible 稳定性
- [x] P0.5: Markdown fidelity checker
- [x] P0.5: 上下文感知 token 翻译
- [x] P0.5: Backend/Auth 领域识别
- [x] P0.75: Raw frontmatter 保真
- [x] P0.75: Fidelity checker 0 误报
- [x] P0.75: Eval harness（44 cases）
- [x] P0.9: npm pack smoke test
- [x] P0.9: eval-results.md
- [x] v0.1.0: Auth 领域优先级
- [x] v0.1.0: 样例文件（samples/）
- [x] v0.1.0: 发布验证流程
- [x] v0.1.1: 中英混合输入支持
- [x] v0.1.1: 语言混合检测（detectLanguageMix）
- [x] v0.1.1: 中英混合 eval cases（15 条）
- [ ] P1: 真实 API 集成测试
- [ ] P1: 翻译缓存
- [ ] P2: Web UI
- [ ] P2: VS Code 插件

---

## License

MIT
