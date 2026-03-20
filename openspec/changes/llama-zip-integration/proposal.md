## Why

llama-zip 是一个利用 LLM 作为算术编码概率模型的无损压缩工具，能在文本数据上实现远超传统压缩工具（gzip、zstd、bzip2）的压缩比。将它集成到现有的 SLM Demo 平台中，可以展示 SLM 的另一个独特能力：**作为压缩引擎**。这与已有的"SLM 排序"形成互补——排序展示了推理能力，压缩展示了预测能力。用户可以直观地在 Web UI 上体验 LLM 压缩/解压，观察压缩过程，对比不同输入的压缩效果。

## What Changes

- 新增 `/compress` 路由页面，作为 llama-zip 压缩工具的 Web 前端
- 创建 SvelteKit server route 作为后端代理，调用本地 llama-zip Python 进程执行压缩/解压
- 实现压缩/解压看板 Dashboard：实时进度、压缩比统计、输入/输出对比
- 实现压缩历史记录，展示不同输入的压缩效果对比
- 在主页导航中添加入口，与现有排序 Demo 并列

## Capabilities

### New Capabilities
- `llama-zip-backend`: SvelteKit server routes 代理层，通过子进程调用 llama-zip CLI 执行压缩/解压操作，支持流式进度输出
- `compress-dashboard`: 压缩/解压看板页面，包含：
  - 文本输入区（支持手动输入和文件拖拽）
  - 压缩/解压操作按钮
  - 实时进度条（基于 token 处理进度）
  - 压缩结果展示（原文大小、压缩后大小、压缩比、耗时）
  - Base64 编码的压缩数据展示（可复制）
- `compression-history`: 压缩历史面板，记录每次操作的输入摘要、压缩比、耗时，支持重新解压验证
- `compression-stats`: 统计可视化，展示不同输入类型的压缩比对比（类似 llama-zip README 中的表格）

### Modified Capabilities
- 主页导航：添加"LLM 压缩"入口，与"SLM 排序"并列

## Impact

- **新增依赖**: 无新增前端依赖（复用现有 Tailwind + bits-ui）
- **外部依赖**: 需要本地安装 llama-zip（Python）和 GGUF 模型文件
- **API 路由**: 新增 `/api/llama-zip/compress` 和 `/api/llama-zip/decompress` server routes
- **Python 子进程**: Server routes 通过 `child_process.spawn` 调用 llama-zip CLI
- **页面路由**: 新增 `/compress` 页面
