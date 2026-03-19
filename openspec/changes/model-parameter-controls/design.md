## Context

SLM Sort Demo 当前使用 Ollama 进行模型比较排序，但所有 API 调用均使用 Ollama 默认参数。用户无法调节 temperature、top_k、top_p 等生成参数。

现有架构：前端 store → `compareItems()` → `POST /api/ollama/compare` → Ollama `/api/chat`。参数传递链路已建立，只需在每个环节增加 model parameters 字段。

UI 采用左右分栏布局，左侧面板 (`w-80`) 包含模型选择、提示词编辑、数据输入等控件，新参数面板将嵌入左侧面板。

## Goals / Non-Goals

**Goals:**
- 用户可以通过 UI 调节 temperature、top_k、top_p、seed 四个核心参数
- 每个参数配备中文说明文字，解释其作用和影响
- 参数通过完整调用链传递到 Ollama API
- 提供"恢复默认"按钮快速重置所有参数
- 参数面板可折叠，不影响现有界面简洁性

**Non-Goals:**
- 不做参数持久化（刷新页面恢复默认）
- 不支持 Ollama 全部参数（如 repeat_penalty、tfs_z 等高级参数）
- 不做参数预设/模板功能
- 不做不同模型的参数范围自动适配

## Decisions

### 1. 参数范围选择：4 个核心参数
**决定**: 只暴露 temperature、top_k、top_p、seed 四个参数。

**理由**: 这四个参数是最常用且对输出影响最大的。temperature 控制随机性，top_k/top_p 控制采样范围，seed 控制可重复性。其余参数（repeat_penalty、tfs_z 等）过于专业，对排序场景影响有限。

**备选方案**: 暴露所有 Ollama 参数 → 界面过于复杂；只暴露 temperature → 功能不足。

### 2. UI 组件选择：原生 range + number input
**决定**: temperature、top_p 使用 range 滑块 + 数值显示，top_k 使用 number input，seed 使用 text input + 随机按钮。

**理由**: 滑块对连续浮点值直观，number input 对整数值更精确。使用 Tailwind 原生样式保持一致性，无需引入额外 UI 库。

### 3. 面板位置与交互：左侧面板可折叠区域
**决定**: 参数面板放在 ModelSelector 下方、PromptEditor 上方，默认折叠。

**理由**: 模型参数与模型选择关联性最强，放在一起符合认知流程。默认折叠减少界面噪音，高级用户按需展开。

### 4. 数据流：Svelte store + API 透传
**决定**: 新增 `modelParameters` writable store，存储 `ModelParameters` 接口。通过 `compareItems()` 函数参数传递到 API 端点，再作为 Ollama 请求的 `options` 字段发送。

**理由**: 复用现有 store 模式，最小化架构改动。Ollama API 原生支持 `options` 对象传递参数。

### 5. 默认值策略：不发送默认值
**决定**: 当参数值等于默认值时，不将其包含在 API 请求中，让 Ollama 使用自己的默认行为。只有用户明确修改的参数才发送。

**理由**: 避免覆盖不同模型的最优默认值。减少请求体大小。

## Risks / Trade-offs

- **[不同模型参数范围不同]** → 使用通用范围（temperature 0-2），在说明文字中提示用户常用范围
- **[seed 可重复性依赖模型支持]** → 在说明文字中注明并非所有模型都支持 seed 参数
- **[参数不持久化]** → 刷新页面后参数重置。可在后续版本使用 localStorage 解决
