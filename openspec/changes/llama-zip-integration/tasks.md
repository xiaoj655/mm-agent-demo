## 1. 导航系统改造

- [x] 1.1 修改 `+layout.svelte`，添加顶部 Tab 导航（排序 | 压缩），使用 SvelteKit 路由高亮当前页
- [x] 1.2 将排序 Demo 的 header 内容（Ollama 连接状态等）移入 layout 级别，两个页面共享

## 2. llama-zip 后端 API

- [x] 2.1 创建 `POST /api/llama-zip/compress` server route：接收 `{ text, modelPath }` → spawn llama-zip 进程执行压缩 → 返回 SSE 流（进度事件 + 最终结果）
- [x] 2.2 创建 `POST /api/llama-zip/decompress` server route：接收 `{ compressed, modelPath }` → spawn llama-zip 进程执行解压 → 返回 SSE 流（进度事件 + 最终结果）
- [x] 2.3 实现 tqdm stderr 解析工具函数：正则匹配进度百分比、当前/总 token 数、速率、预估剩余时间
- [x] 2.4 实现子进程管理：超时处理（可配置，默认 5 分钟）、请求取消时 kill 子进程、防止并发泄漏
- [x] 2.5 实现环境检测 endpoint `GET /api/llama-zip/status`：检查 Python 可用性、llama-zip 安装、模型文件是否存在

## 3. 压缩功能 Stores

- [x] 3.1 创建 `$lib/stores/compress.ts`：定义压缩状态 store（idle/loading-model/compressing/decompressing/done/error）
- [x] 3.2 定义压缩历史 store：记录每次操作的 `{ id, type, inputText, inputSize, outputSize, ratio, duration, timestamp, base64Result }`
- [x] 3.3 定义进度 store：`{ percent, currentTokens, totalTokens, speed, eta }`
- [x] 3.4 定义配置 store：`{ modelPath, maxInputSize }`，含 llama-zip 环境就绪状态

## 4. 压缩页面 UI — 左侧控制面板

- [x] 4.1 创建 `/compress` 路由页面 (`src/routes/compress/+page.svelte`)，左右分栏布局
- [x] 4.2 实现模型路径配置组件：显示当前模型路径，带编辑功能（默认指向已知的 GGUF 路径）
- [x] 4.3 实现文本输入区组件：大文本域，带字符/字节计数，支持粘贴和拖拽文本文件，含大小限制提示
- [x] 4.4 实现操作按钮组：「压缩」和「解压」按钮，含 loading 状态、取消按钮
- [x] 4.5 实现 Base64 数据输入区：用于解压模式，输入 Base64 编码的压缩数据

## 5. 压缩页面 UI — 右侧看板

- [x] 5.1 实现操作状态卡片：显示当前操作类型、进度条（带百分比、token 数、速率、ETA）、阶段指示（加载模型 → 处理中 → 完成）
- [x] 5.2 实现压缩统计卡片：原文大小、压缩后大小（bytes）、压缩比（倍数）、耗时，用大号数字突出显示压缩比
- [x] 5.3 实现数据对比区：左右分栏对比原文和 Base64 压缩结果，压缩结果带一键复制按钮
- [x] 5.4 实现压缩历史表格：所有操作记录，列：时间、类型（压缩/解压）、输入摘要、大小变化、压缩比、耗时，点击行可查看详情或重新解压

## 6. 环境检测与错误处理

- [x] 6.1 页面加载时调用 `/api/llama-zip/status` 检测环境，未就绪时在页面顶部显示配置引导
- [x] 6.2 操作失败时的错误展示：区分模型加载失败、压缩失败、超时等不同错误类型，给出针对性提示
- [x] 6.3 添加示例文本预设按钮（如 Lorem ipsum、诗歌、代码片段），方便用户快速体验

## 7. 集成与打磨

- [x] 7.1 连接前后端完整数据流：文本输入 → API 调用 → SSE 进度 → 结果展示 → 历史记录
- [x] 7.2 添加压缩比参考基线：在统计卡片中显示同等数据 gzip 的压缩比作为对比参考
- [x] 7.3 整体 UI 一致性：与排序页面保持相同的色彩、间距、字体风格
- [x] 7.4 边界情况处理：空输入、超大输入、无效 Base64、进程异常退出
