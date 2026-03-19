## Context

全新项目，从零搭建一个 SvelteKit Web 应用，用于演示 SLM 作为排序比较函数的能力。

当前状态：空项目，仅有 OpenSpec 脚手架。目标是构建一个单页面 Demo 应用，左侧为控制面板，右侧为排序可视化区域。

外部依赖：本地 Ollama 服务运行在 127.0.0.1:11434，提供模型列表和 chat API。

## Goals / Non-Goals

**Goals:**
- 构建可交互的 SLM 排序 Demo，用户可自定义模型、Prompt、数据
- 归并排序同层并发执行，减少总等待时间
- 清晰的排序过程可视化（D3 树状图 + 动画）
- 实时传递性冲突检测，展示 SLM 的局限性
- 每次比较的详细日志（问题、回答、耗时）

**Non-Goals:**
- 不做用户认证/多用户系统
- 不做排序结果持久化/历史记录存储
- 不支持除归并排序外的其他排序算法（首版）
- 不做移动端适配（桌面优先）
- 不做 Ollama 服务健康监控

## Decisions

### Decision 1: UI 框架 — shadcn-svelte + Tailwind CSS

**选择**: shadcn-svelte
**替代方案**: Skeleton UI, Flowbite Svelte
**理由**: shadcn-svelte 组件直接拷贝到项目中，定制性最强；Tailwind 生态成熟；社区活跃度高。适合 Demo 项目快速搭建且保持视觉质量。

### Decision 2: 排序树可视化 — D3.js

**选择**: D3.js 的树布局 (d3-hierarchy + d3-transition)
**替代方案**: Svelte Flow, 纯 SVG 手绘
**理由**: D3 的 tree layout 天然适合归并排序的二叉树结构；transition 系统成熟，动画过渡流畅；虽然比较重，但排序树可视化是核心功能，值得引入。

### Decision 3: Ollama 通信 — SvelteKit Server Routes 代理

**选择**: 通过 SvelteKit 的 +server.ts 路由代理所有 Ollama 请求
**替代方案**: 前端直连 Ollama
**理由**: 避免浏览器 CORS 限制；可以在服务端做请求格式化和响应解析；统一错误处理。

路由设计：
- `GET /api/ollama/models` → 代理 Ollama `GET /api/tags`
- `POST /api/ollama/compare` → 代理 Ollama `POST /api/chat`，封装比较逻辑

### Decision 4: 并发归并排序策略

**选择**: 同层 merge 并发，单个 merge 内串行
**理由**: 归并排序中，同一层的 merge 操作之间无数据依赖，可以用 Promise.all 并发执行。但单个 merge 内部的比较是串行的（下一次比较依赖上一次的结果决定指针移动）。这将总时间从 O(n·log n·latency) 降到约 O(n·latency)。

### Decision 5: 传递性检测 — 有向图增量环检测

**选择**: 维护比较结果有向图，每次加边后 DFS 检测环
**理由**: 不需要正确答案，只检测 LLM 自身的逻辑一致性。纯前端计算，不额外请求 LLM。每次新比较结果加入图后增量检测，发现环立即高亮冲突边。

### Decision 6: 状态管理 — Svelte Stores

**选择**: Svelte 原生 writable/derived stores
**替代方案**: 引入外部状态管理库
**理由**: Demo 应用状态相对简单（排序状态、比较历史、设置），Svelte stores 完全够用，无需额外依赖。

## Risks / Trade-offs

- **[SLM 响应延迟]** → 并发 merge 缓解；UI 上展示 loading 状态和进度
- **[SLM 输出格式不可控]** → Prompt 中强制要求只回答名称；解析时做模糊匹配（包含检测）
- **[Ollama 服务不可用]** → 启动时检测连接状态，未连接时显示友好提示
- **[大量数据排序耗时过长]** → 前端限制最大排序项数（建议 ≤ 12），并显示预估比较次数
- **[D3 + Svelte 集成]** → D3 操作 DOM，Svelte 也操作 DOM，需要用 Svelte 的 action 或 bind:this 隔离 D3 的渲染区域
