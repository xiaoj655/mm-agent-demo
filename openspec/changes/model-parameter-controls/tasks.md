## 1. Store 与类型定义

- [x] 1.1 在 `src/lib/stores/index.ts` 中新增 `ModelParameters` 接口，包含 temperature (number)、topK (number)、topP (number)、seed (number | null) 字段
- [x] 1.2 新增 `modelParameters` writable store，初始值为 `{ temperature: 0.7, topK: 40, topP: 0.9, seed: null }`
- [x] 1.3 新增 `resetModelParameters()` 函数，将 store 重置为默认值

## 2. API 端点更新

- [x] 2.1 修改 `src/routes/api/ollama/compare/+server.ts`，在请求体中接受可选的 `options` 对象
- [x] 2.2 将收到的 `options` 对象透传到 Ollama `/api/chat` 请求体中
- [x] 2.3 确保无 `options` 时保持向后兼容（不发送 options 字段）

## 3. 引擎层参数传递

- [x] 3.1 修改 `src/lib/engine/ollama.ts` 中的 `compareItems()` 函数签名，增加可选的 `options` 参数
- [x] 3.2 更新 `src/lib/engine/mergeSort.ts` 中的比较调用，将 options 传递到 `compareItems()`
- [x] 3.3 从调用入口（`+page.svelte` 或 `StartButton.svelte`）读取 `modelParameters` store 并构建 options 对象，过滤掉默认值

## 4. UI 组件开发

- [x] 4.1 创建 `src/lib/components/ModelParametersPanel.svelte` 组件框架，包含可折叠面板结构
- [x] 4.2 实现 temperature 滑块控件（range 0-2, step 0.1），绑定 store，下方显示说明文字
- [x] 4.3 实现 top_k 数字输入控件（range 1-100, step 1），绑定 store，下方显示说明文字
- [x] 4.4 实现 top_p 滑块控件（range 0-1, step 0.05），绑定 store，下方显示说明文字
- [x] 4.5 实现 seed 输入控件（number input + 清除按钮），绑定 store，下方显示说明文字
- [x] 4.6 实现"恢复默认"按钮，调用 `resetModelParameters()`

## 5. 页面集成

- [x] 5.1 在 `src/routes/+page.svelte` 左侧面板中引入 `ModelParametersPanel`，放在 ModelSelector 下方、PromptEditor 上方
- [x] 5.2 确保面板默认折叠，展开/收起动画流畅
- [x] 5.3 验证整体布局在不同视口宽度下表现正常

## 6. 验证与测试

- [ ] 6.1 手动验证：修改参数后发起排序，确认 API 请求中包含正确的 options
- [ ] 6.2 手动验证：使用默认参数排序，确认请求中不包含 options 字段
- [ ] 6.3 手动验证：设置 seed 后多次对相同数据排序，确认结果一致性
- [ ] 6.4 手动验证：点击"恢复默认"按钮，确认所有参数恢复初始值
