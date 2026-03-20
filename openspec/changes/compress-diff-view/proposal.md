## Why

当前压缩页面的 DataCompare 组件只是简单地并排展示输入和输出文本，无法直观判断压缩→解压后的内容是否与原文完全一致。对于"无损压缩"工具来说，**验证解压后内容与原文一致**是核心诉求。用户需要一种类似 git diff 的方式来高亮差异（或确认零差异），同时当前 8KB 的输入限制偏小，限制了对更长文本的测试。

## What Changes

- 新增 `DiffView` 组件：以 git diff 风格（unified diff）展示压缩前原文与解压后文本的对比
  - 零差异时显示绿色"完全一致"状态
  - 有差异时以红/绿高亮行级差异（删除行红色背景，新增行绿色背景）
  - 支持逐字符差异高亮（word-level diff）
  - 包含统计摘要（添加/删除/不变行数）
- 改造 DataCompare 组件：增加 Tab 切换，可在"并排对比"和"Diff 视图"之间切换
- 提升输入文本大小限制：从 8KB 提升到 32KB（前后端同步修改）

## Capabilities

### New Capabilities
- `diff-view`: Git diff 风格的文本差异对比组件，支持 unified diff 格式展示、行级+字符级差异高亮、零差异确认
- `compress-decompress-roundtrip`: 支持"压缩→自动解压→对比"一键验证流程（在完成压缩后，自动用压缩结果执行解压，然后展示 diff）

### Modified Capabilities
- `data-compare`: DataCompare 组件增加 Tab 切换，支持并排对比和 diff 视图两种模式
- `text-input-limit`: 输入文本大小限制从 8KB 提升到 32KB

## Impact

- **新增依赖**: 无（纯前端实现文本 diff 算法，不引入外部库）
- **修改文件**:
  - `src/lib/components/compress/DiffView.svelte`（新增）
  - `src/lib/components/compress/DataCompare.svelte`（改造）
  - `src/lib/stores/compress.ts`（修改限制值、增加 roundtrip 相关状态）
  - `src/routes/api/llama-zip/compress/+server.ts`（修改大小限制）
  - `src/routes/compress/+page.svelte`（增加 roundtrip 按钮）
- **性能考虑**: diff 算法在前端运行，32KB 文本的 diff 计算在毫秒级完成，无性能问题
