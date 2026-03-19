## 1. 项目初始化

- [x] 1.1 创建 SvelteKit 项目（使用 create-svelte），配置 TypeScript
- [x] 1.2 安装并配置 Tailwind CSS + shadcn-svelte
- [x] 1.3 安装 D3.js 依赖（d3-hierarchy, d3-selection, d3-transition）
- [x] 1.4 创建基础页面布局：左侧控制面板 + 右侧可视化区域

## 2. Ollama 集成层

- [x] 2.1 创建 SvelteKit server route `GET /api/ollama/models`，代理 Ollama `/api/tags`，返回模型列表
- [x] 2.2 创建 SvelteKit server route `POST /api/ollama/compare`，接收 model、prompt 模板、itemA、itemB，调用 Ollama `/api/chat`，返回比较结果和耗时
- [x] 2.3 实现响应解析逻辑：从 LLM 回复中模糊匹配出获胜项（包含检测）
- [x] 2.4 错误处理：Ollama 不可用时返回友好错误信息

## 3. 控制面板 UI

- [x] 3.1 实现模型选择下拉框组件，页面加载时拉取模型列表
- [x] 3.2 实现 Prompt 模板编辑器，预填默认模板，支持 {A}/{B} 占位符
- [x] 3.3 实现待排序数据输入组件：可添加、删除条目，预填默认城市数据
- [x] 3.4 实现"开始排序"按钮，含禁用状态逻辑（无模型/数据不足时禁用）和排序中 loading 状态

## 4. 归并排序引擎

- [x] 4.1 实现核心并发归并排序算法：递归分治 + 同层 merge 并发（Promise.all）
- [x] 4.2 实现 SLM 比较函数：格式化 prompt → 调用 /api/ollama/compare → 解析结果
- [x] 4.3 实现事件驱动机制：每次比较 emit 事件（items, result, rawResponse, duration），通过 Svelte store 驱动 UI 更新
- [x] 4.4 构建排序树数据结构：记录分治过程中的所有节点和边，供 D3 可视化使用

## 5. 排序可视化

- [x] 5.1 实现 D3 归并排序树渲染：使用 d3-hierarchy tree layout 绘制分治结构
- [x] 5.2 实现排序动画：当前活跃的 merge 操作高亮，完成的节点状态变更
- [x] 5.3 实现当前比较展示区：显示正在进行的比较问题、LLM 回答、耗时
- [x] 5.4 实现比较历史日志：可滚动列表，显示序号、比较项、结果、耗时
- [x] 5.5 实现统计面板：总比较次数、总耗时、平均比较耗时

## 6. 传递性冲突检测

- [x] 6.1 实现有向图数据结构（邻接表），每次比较后添加边
- [x] 6.2 实现增量环检测算法（DFS），每次加边后检测
- [x] 6.3 实现冲突 UI 展示：传递性面板显示检测状态；发现冲突时高亮冲突比较记录并展示环路径

## 7. 集成与优化

- [x] 7.1 连接所有模块：控制面板 → 排序引擎 → 可视化 → 传递性检测的完整数据流
- [x] 7.2 添加 Ollama 连接状态检测：启动时检查服务可用性，不可用时显示提示
- [x] 7.3 添加排序项数量限制提示（建议 ≤ 12）和预估比较次数显示
- [x] 7.4 整体 UI 打磨：响应式布局、加载状态、过渡动画
