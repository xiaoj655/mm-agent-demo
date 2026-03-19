## Why

当前 Sort 页面默认只有一个"城市纬度"排序示例，用户需要手动输入数据和编写 prompt 才能体验不同的排序场景。增加预设示例（如历史人物按时期排序）可以让用户一键加载，降低上手门槛，同时展示 SLM 排序的多样化应用场景。

## What Changes

- 新增"示例预设"组件，在 DataInput 区域上方或旁边展示可选示例
- 每个预设包含：名称、待排序数据列表、对应的 prompt 模板
- 内置至少 3 个示例：
  - 🕐 **历史人物时期排序**：如孔子、李白、苏轼等，prompt 为"谁生活的年代更早？"
  - 🌍 **城市纬度排序**（现有默认示例迁移）
  - 🏔️ **山峰海拔排序**：如珠穆朗玛峰、泰山、黄山等，prompt 为"哪个更高？"
- 点击预设后自动填充 `sortItems` 和 `promptTemplate`

## Capabilities

### New Capabilities
- `sort-presets`: 预设示例数据管理与 UI 交互，包含示例定义、选择交互、数据填充逻辑

### Modified Capabilities

（无现有 spec 需要修改）

## Impact

- 新增组件：`SortPresets.svelte`
- 修改文件：`+page.svelte`（引入预设组件）、`$lib/stores`（可选：添加预设数据或直接在组件内定义）
- 无 API 变更，无依赖变更，无 breaking change
