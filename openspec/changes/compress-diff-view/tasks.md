## 1. 文本 Diff 工具函数

- [x] 1.1 创建 `src/lib/utils/text-diff.ts`，实现行级 diff 算法（基于 LCS）
  - 输入：两段文本字符串
  - 输出：`DiffResult { lines: DiffLine[], stats, isIdentical }`
  - 支持行号映射（old/new 双行号）
- [x] 1.2 实现字符级 diff：对差异行进一步做字符级比较，输出 `CharDiff[]`
- [x] 1.3 编写简单的测试用例验证 diff 正确性（可在浏览器 console 中手动验证）

## 2. DiffView 组件

- [x] 2.1 创建 `src/lib/components/compress/DiffView.svelte`
  - Props: `original: string`, `modified: string`
  - 调用 text-diff 工具函数生成 diff 结果
- [x] 2.2 实现零差异状态 UI：绿色确认框，显示"内容完全一致"+ 字节数信息
- [x] 2.3 实现差异展示 UI（unified diff 风格）：
  - 双列行号（old/new）
  - 删除行红色背景 (`bg-red-50`)，新增行绿色背景 (`bg-emerald-50`)
  - 字符级差异用深色背景高亮 (`bg-red-200`/`bg-emerald-200`)
  - 统计摘要栏：显示 +added / -removed / ~unchanged
  - 等宽字体，可滚动，最大高度限制

## 3. DataCompare 组件改造

- [x] 3.1 在 DataCompare 组件顶部增加 Tab 切换：「并排对比」|「Diff 视图」
- [x] 3.2 「并排对比」Tab 保持现有布局不变
- [x] 3.3 「Diff 视图」Tab 渲染 DiffView 组件
  - 压缩模式：暂不显示 diff（输入是文本，输出是 base64，无法对比）
  - 解压模式：展示"原始压缩前文本" vs "解压后文本"的 diff
- [x] 3.4 解压完成后自动切换到 Diff 视图 Tab

## 4. Roundtrip 验证流程

- [x] 4.1 在 `compress.ts` store 中新增 `roundtripResult` 状态
- [x] 4.2 在 `+page.svelte` 中，压缩完成后显示「验证一致性」按钮
- [x] 4.3 点击后自动调用解压 API（用压缩结果 base64 作为输入），并将解压结果与原文传入 DiffView
- [x] 4.4 验证过程复用现有 `handleSSE` 逻辑，完成后将原文和解压文本存入 `roundtripResult`

## 5. 输入大小限制提升

- [x] 5.1 修改 `src/lib/stores/compress.ts`：`maxInputSize: 8196` → `32768`
- [x] 5.2 修改 `src/routes/api/llama-zip/compress/+server.ts`：将 `text.length > 8196` 改为 `new TextEncoder().encode(text).length > 32768`，错误信息更新为"32KB"
- [x] 5.3 修改 `src/lib/components/compress/TextInput.svelte`：无需修改（已通过 props 接收 maxSize）
