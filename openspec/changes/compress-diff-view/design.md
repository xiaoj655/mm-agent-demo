## 架构概述

在现有 DataCompare 组件基础上，增加 DiffView 子组件和 roundtrip 验证流程。

```
+page.svelte
  ├── [压缩] → SSE → lastResult (compress)
  │     └── [一键验证] → 自动解压 → roundtripResult
  │           └── DiffView (original vs decompressed)
  └── DataCompare.svelte
        ├── Tab: 并排对比 (现有)
        └── Tab: Diff 视图 (新增 DiffView)
```

## Diff 算法设计

采用 **Myers diff 算法**的简化版本（行级 LCS），纯前端实现：

1. **行级 diff**: 将两段文本按行分割，计算最长公共子序列（LCS），生成 unified diff 格式
2. **字符级 diff**: 对有差异的行，进一步做字符级比较，高亮具体变化的字符
3. **输出格式**: 类 git diff 的 unified format，带行号和 +/- 前缀

```typescript
// src/lib/utils/text-diff.ts
interface DiffLine {
  type: 'equal' | 'add' | 'remove';
  content: string;
  lineNumber: { old?: number; new?: number };
  charDiffs?: CharDiff[];  // 字符级差异（仅 add/remove 行）
}

interface CharDiff {
  type: 'equal' | 'add' | 'remove';
  text: string;
}

interface DiffResult {
  lines: DiffLine[];
  stats: { equal: number; added: number; removed: number };
  isIdentical: boolean;
}
```

## DiffView 组件设计

### 零差异状态
```
┌──────────────────────────────────────┐
│  ✓ 内容完全一致                        │
│  原文 1,234 字节 → 解压后 1,234 字节    │
└──────────────────────────────────────┘
```

### 有差异状态（unified diff 风格）
```
┌─ 差异对比 ── +2 -1 ~45 ─────────────┐
│  45  45 │  这是相同的行               │
│  46     │- 这是原文中被删除的行        │
│     46  │+ 这是解压后新增的行          │
│     47  │+ 另一行新增内容              │
│  47  48 │  又是相同的行               │
└──────────────────────────────────────┘
```

- 使用 `bg-red-50`/`text-red-700` 标记删除行
- 使用 `bg-emerald-50`/`text-emerald-700` 标记新增行
- 字符级差异用更深的背景色（`bg-red-200`/`bg-emerald-200`）高亮
- 等宽字体 `font-mono`，行号右对齐

## DataCompare 改造

在现有并排布局上方增加 Tab 栏：

```
[并排对比] [Diff 视图]
```

- 默认：解压操作完成后自动切换到 Diff 视图 Tab
- Tab 使用简单的 `$state` 切换，不引入额外 UI 组件

## Roundtrip 验证流程

在压缩完成后，提供"验证一致性"按钮：

1. 用户点击后，自动将压缩结果（base64）发送到解压 API
2. 解压完成后，将原文与解压结果传入 DiffView
3. 新增 store 状态 `roundtripResult` 存储验证结果

## 输入限制提升

### 当前限制分析
- 前端: `compressConfig.maxInputSize = 8196` bytes
- 后端: `text.length > 8196` 检查

### 提升到 32KB 的理由
- llama-zip 本身**无输入大小限制**，它逐 token 处理，理论上可以处理任意长度
- 当前 8KB 限制是人为设定的安全边界
- 32KB 可以覆盖大多数文本测试场景（一篇中等长度的文章）
- 超过 32KB 后压缩时间会显著增加（Meta-Llama-3.1-8B 模型下，预计 >5 分钟），超出当前 5 分钟超时设定
- 如需支持更大文本，应同步提升 timeout

### 修改点
- `src/lib/stores/compress.ts`: `maxInputSize: 8196` → `32768`
- `src/routes/api/llama-zip/compress/+server.ts`: `text.length > 8196` → `new TextEncoder().encode(text).length > 32768`（改为字节检查以保持一致）
