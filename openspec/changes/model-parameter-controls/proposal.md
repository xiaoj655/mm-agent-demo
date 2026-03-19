## Why

当前 SLM Sort Demo 只使用默认模型参数调用 Ollama，用户无法控制 temperature、top_k、top_p 等关键生成参数。这些参数直接影响模型输出的确定性和一致性，对于排序比较的可重复性和结果质量至关重要。增加参数调节功能可以让用户实验不同配置，理解参数对 SLM 行为的影响。

## What Changes

- 新增模型参数控制面板组件，包含 temperature、top_k、top_p、seed 等参数的滑块/输入控件
- 每个参数下方显示简短说明文字，解释其作用
- 新增 Svelte store 管理模型参数状态
- 更新 API 端点 `/api/ollama/compare`，将模型参数传递给 Ollama
- 更新前端调用链路，将参数从 store 传递到 API 请求

## Capabilities

### New Capabilities
- `model-parameters-ui`: 模型参数调节 UI 面板，包含滑块、输入框及参数说明文字
- `model-parameters-api`: 将用户设定的模型参数传递到 Ollama API 请求中

### Modified Capabilities
- `ollama-integration`: 请求体增加 options 字段传递模型生成参数

## Impact

- **前端**: 新增 `ModelParametersPanel.svelte` 组件，修改 `+page.svelte` 布局集成新面板
- **Store**: `src/lib/stores/index.ts` 增加模型参数相关 store 和类型定义
- **API**: `src/routes/api/ollama/compare/+server.ts` 增加参数接收与转发
- **引擎**: `src/lib/engine/ollama.ts` 和 `mergeSort.ts` 更新参数传递
- **依赖**: 无新依赖，Ollama API 原生支持这些参数
