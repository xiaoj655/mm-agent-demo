## 1. 导航栏与路由

- [x] 1.1 在 `+layout.svelte` 的 `navItems` 中添加 `{ href: '/monitor', label: 'AI 监控' }`
- [x] 1.2 创建 `src/routes/monitor/+page.svelte` 基础页面骨架，沿用现有页面布局风格（子 header + 左右分栏）

## 2. Ollama 多模态 API

- [x] 2.1 创建 `src/routes/api/ollama/vision/+server.ts`，POST 接口，接收 `{ model, prompt, image }` 参数（image 为纯 base64），调用 Ollama `/api/chat` 的多模态接口（messages 中含 images 字段），返回分析文本和耗时
- [x] 2.2 复用现有的 Ollama 连接检测逻辑，在页面加载时检查 Ollama 可用性

## 3. 摄像头捕获模块

- [x] 3.1 创建 `src/lib/engine/camera.ts`，封装摄像头操作：`startCamera(videoElement)` 获取 MediaStream 并绑定到 video 元素，`stopCamera()` 释放资源，`captureFrame(videoElement, quality)` 用 Canvas 截帧并返回 base64 字符串（JPEG, 去掉 data URI 前缀）
- [x] 3.2 在页面中集成 video 元素预览实时画面，处理摄像头权限拒绝的友好提示

## 4. 监控场景系统

- [x] 4.1 创建 `src/lib/engine/monitor-scenarios.ts`，定义场景接口 `MonitorScenario { id, name, icon, prompt, description }` 和预设场景数组：通用描述、安全监控、水杯监控、专注度分析、人数统计、情绪识别
- [x] 4.2 创建场景选择组件 `src/lib/components/monitor/ScenarioSelector.svelte`，以卡片网格形式展示所有场景，点击选中，支持"自定义"场景（用户输入 Prompt）

## 5. 控制面板

- [x] 5.1 创建 `src/lib/components/monitor/ControlPanel.svelte`，包含：模型选择（复用现有 models API，默认 gemma3:4b）、截帧间隔调节（滑块，3-30 秒）、图像质量调节（滑块，0.3-1.0）、开始/停止监控按钮
- [x] 5.2 创建监控状态 store `src/lib/stores/monitor.ts`，管理：监控运行状态、当前场景、分析结果列表、配置参数

## 6. 分析循环引擎

- [x] 6.1 创建 `src/lib/engine/monitor-loop.ts`，实现核心分析循环：截帧 → 调用 vision API → 解析结果 → 等待间隔 → 重复。支持启动/停止控制，每次分析完成通过回调或 store 更新通知 UI
- [x] 6.2 实现截帧计时器 UI：显示距离下次截帧的倒计时进度条

## 7. 分析结果展示

- [x] 7.1 创建 `src/lib/components/monitor/CurrentStatus.svelte`，大字体展示当前最新分析结论，含分析耗时和置信度指示
- [x] 7.2 创建 `src/lib/components/monitor/AnalysisTimeline.svelte`，历史时间线组件：每条记录包含时间戳、截帧缩略图（小图）、分析结果文本、耗时标签。可滚动，最新在上
- [x] 7.3 创建 `src/lib/components/monitor/StatsBar.svelte`，底部统计栏：总分析次数、平均耗时、运行时长

## 8. 页面集成与优化

- [x] 8.1 在 `+page.svelte` 中组装所有组件：左侧（场景选择 + 控制面板）、右上（摄像头预览 + 当前状态）、右下（历史时间线 + 统计）
- [x] 8.2 添加页面级状态管理：页面卸载时自动停止摄像头和分析循环（onDestroy），摄像头权限提示 overlay
- [x] 8.3 添加"AI 分析仅供参考"免责提示和"所有数据仅本地处理"隐私说明
