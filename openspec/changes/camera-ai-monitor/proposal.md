## Why

平台已有两个页面展示 SLM 的文本能力（排序、压缩），但缺少多模态能力的展示。Gemma3 是 Google 发布的多模态小模型，4B 版本可以在本地通过 Ollama 运行，支持图像理解。我们要添加第三个页面，利用浏览器摄像头持续捕获画面，配合 gemma3:4b 的视觉能力，实现实时智能场景监控——让用户直观感受到一个 4B 参数的小模型也能"看懂"画面并给出有用的分析。

## What Changes

- 新增 `/monitor` 路由页面，作为平台第三个 Demo
- 实现浏览器摄像头捕获，定时截帧并编码为 base64
- 新增 SvelteKit server route，调用 Ollama 的多模态 chat API（传入图像）
- 实现多个预设"监控场景"：摔倒检测、水杯状态、专注度分析、通用场景描述等
- 支持自定义监控 Prompt，用户可自由发挥
- 实时展示 AI 分析结果，含历史记录和状态变化提醒

## Capabilities

### New Capabilities
- `camera-capture`: 浏览器摄像头接入，定时截帧（可配置间隔），帧画面预览，base64 编码
- `multimodal-ollama-api`: 新增 server route 支持 Ollama 多模态 chat（图像+文本），使用 gemma3:4b 模型
- `monitor-scenarios`: 预设监控场景系统，每个场景含专用 Prompt 和结果解析逻辑
- `analysis-dashboard`: 分析结果展示面板，含当前状态、历史时间线、状态变化告警

### Modified Capabilities
- `layout-navigation`: 在全局导航栏添加第三个页面入口"AI 监控"

## Impact

- **新增路由**: `/monitor` 页面 + `/api/ollama/vision` server route
- **浏览器 API**: 使用 `navigator.mediaDevices.getUserMedia` 和 Canvas API
- **模型要求**: 需要 Ollama 已拉取 `gemma3:4b` 模型（支持视觉）
- **隐私**: 摄像头数据仅在本地处理，图像通过 server route 发送到本地 Ollama，不外传
