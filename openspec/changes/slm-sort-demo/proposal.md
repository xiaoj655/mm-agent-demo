## Why

我们需要一个交互式 Demo 来展示 SLM（小语言模型）的实际能力。核心创意：将 SLM 作为排序算法中的"比较函数"——传统排序只能比数值，但 SLM 可以比较"常识性知识"（哪个城市更靠南、哪个动物更重等）。这个 Demo 同时具备教学价值（排序算法可视化）和 AI 展示价值（SLM 的推理能力与局限性）。

## What Changes

- 新建 SvelteKit 项目，搭建完整的前端应用
- 集成 Ollama API（127.0.0.1:11434），支持模型列表获取和 chat 调用
- 实现归并排序引擎，SLM 充当比较函数，同层 merge 操作并发执行
- 实现 D3.js 驱动的归并排序树可视化，逐步动画展示排序过程
- 实现传递性冲突检测（有向图环检测），实时标注 SLM 自相矛盾的比较结果
- 用户可自定义：选择模型、编辑 Prompt 模板（{A}/{B} 占位符）、输入待排序数据

## Capabilities

### New Capabilities
- `ollama-integration`: Ollama API 集成层，包括模型列表获取、chat 请求代理（通过 SvelteKit server routes 避免 CORS）
- `merge-sort-engine`: 并发归并排序引擎，SLM 作为比较函数，同层 merge 并行执行，每次比较 emit 事件驱动 UI 更新
- `sort-visualization`: D3.js 归并排序树可视化，包括分治过程动画、当前比较高亮、比较历史日志
- `transitivity-detection`: 传递性冲突检测，基于有向图环检测（DFS），每次比较后增量检测，冲突实时标注
- `sort-controls`: 用户控制面板，包括模型选择下拉框、Prompt 模板编辑器（{A}/{B}占位符）、待排序数据输入

### Modified Capabilities

（无，全新项目）

## Impact

- **新增依赖**: SvelteKit, shadcn-svelte, Tailwind CSS, D3.js
- **外部服务**: 依赖本地 Ollama 服务运行在 127.0.0.1:11434
- **API 路由**: 新增 SvelteKit server routes 代理 Ollama 请求
- **构建**: 需要 Node.js 环境，标准 SvelteKit 构建流程
