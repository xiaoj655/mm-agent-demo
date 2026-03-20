## Context

在现有的 SLM Demo 平台（SvelteKit + Tailwind + Svelte 5）上新增一个 llama-zip 压缩工具的 Web 前端页面。

当前状态：项目已有"SLM 排序 Demo"功能完整运行。现在需要在 `/compress` 路由添加一个新的 Demo 页面，展示 LLM 作为算术编码概率模型实现高压缩比文本压缩的能力。

外部依赖：
- llama-zip Python 包（已安装在 `/Users/kk/repo/llama-zip/.venv`）
- GGUF 模型文件（如 `Meta-Llama-3.1-8B.Q4_K_M.gguf`）
- Python 3 环境

## Goals / Non-Goals

**Goals:**
- 提供直观的 Web UI 执行 llama-zip 压缩/解压操作
- 实时展示压缩进度（基于 tqdm 输出解析）
- 清晰的压缩看板：输入大小、输出大小、压缩比、耗时
- 支持文本输入和 Base64 压缩数据解压
- 压缩历史记录，方便对比不同输入的压缩效果
- 与现有排序 Demo 通过顶部导航统一入口

**Non-Goals:**
- 不做模型管理/下载功能（假设用户已有模型文件）
- 不做文件上传（首版仅支持文本输入，限制大小）
- 不做压缩参数高级配置（window-overlap、n-ctx 等使用默认值）
- 不做压缩数据持久化到数据库
- 不做移动端适配

## Decisions

### Decision 1: 后端通信 — 子进程调用 llama-zip CLI

**选择**: SvelteKit server routes 通过 `child_process.spawn` 调用 llama-zip CLI
**替代方案**: 用 Python FastAPI 包装 llama-zip API、用 WebSocket 长连接
**理由**: 最简单的集成方式，无需额外启动 Python 服务。llama-zip 已有完善的 CLI 接口，直接调用 `-c`（压缩）和 `-d`（解压）模式即可。通过 stderr 的 tqdm 输出可以获取进度信息。缺点是每次调用都要加载模型，但对 Demo 来说可以接受。

路由设计：
- `POST /api/llama-zip/compress` → spawn `llama-zip <model> -f base64 -c`，stdin 传入文本，stdout 接收 base64 压缩结果
- `POST /api/llama-zip/decompress` → spawn `llama-zip <model> -f base64 -d`，stdin 传入 base64 数据，stdout 接收解压文本

### Decision 2: 进度追踪 — 解析 tqdm stderr 输出

**选择**: 解析 llama-zip 的 tqdm 进度条输出
**替代方案**: 无进度显示、修改 llama-zip 源码输出 JSON 进度
**理由**: llama-zip 使用 `--verbose` 模式时，tqdm 会在 stderr 输出进度信息（如 `Compressing: 45%|████ | 9/20 [00:12<00:15, 1.12s/tok]`）。解析这些输出可以提供实时进度反馈，无需修改 llama-zip 代码。通过 Server-Sent Events (SSE) 将进度推送到前端。

### Decision 3: 页面布局 — 看板式 Dashboard

**选择**: 左右分栏布局，左侧输入控制 + 右侧结果看板
**理由**: 与排序 Demo 保持一致的布局风格。左侧为文本输入、操作按钮、模型配置；右侧为压缩看板（包括进度、统计、历史记录）。

看板区域包含：
1. **操作状态卡片**: 当前操作（压缩/解压）、进度条、耗时
2. **压缩统计卡片**: 原文大小、压缩后大小、压缩比、对比传统压缩工具
3. **数据对比区**: 左右对比原文和 Base64 压缩数据
4. **历史记录**: 所有操作的表格，包含时间、输入摘要、压缩比、耗时

### Decision 4: 导航系统 — 顶部标签页

**选择**: 在 header 添加 Tab 导航（排序 | 压缩）
**替代方案**: 侧边栏导航、独立页面无导航
**理由**: Demo 项目目前只有两个功能，Tab 切换最简洁直观。使用 SvelteKit 的路由系统，`/` 为排序，`/compress` 为压缩。

### Decision 5: 状态管理 — 独立 Stores

**选择**: 为压缩功能创建独立的 Svelte stores（不与排序共享）
**理由**: 两个 Demo 功能完全独立，数据不互通。各自维护独立的状态更清晰。

## Risks / Trade-offs

- **[模型加载耗时]** → 每次压缩/解压都需要加载模型（约 10-30 秒），UI 上明确展示加载阶段。未来可考虑常驻 Python 服务
- **[大文本压缩极慢]** → 限制输入文本大小（建议 ≤ 1KB），并展示预估耗时提示
- **[Python 环境依赖]** → 需要用户本地有 llama-zip 安装和模型文件，启动时检测并给出友好提示
- **[tqdm 输出解析不稳定]** → 做好正则匹配的容错处理，解析失败时降级为不显示进度
- **[子进程管理]** → 需要处理超时、中断、并发请求的场景，避免资源泄漏
