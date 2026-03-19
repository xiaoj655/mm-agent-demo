## 1. 预设数据定义

- [x] 1.1 创建 `SortPresets.svelte` 组件文件，定义预设数据类型接口（`SortPreset`：name, icon, items, promptTemplate）
- [x] 1.2 编写内置预设数据：历史人物时期（孔子、李白、苏轼、屈原、曹操、朱熹、王阳明、鲁迅）、城市纬度（迁移现有默认数据）、山峰海拔（珠穆朗玛峰、乞力马扎罗山、泰山、富士山、黄山、华山、阿尔卑斯山勃朗峰）

## 2. 预设 UI 组件

- [x] 2.1 实现预设卡片 UI：每个预设显示为带图标和中文名称的可点击按钮/卡片，使用 Tailwind 样式
- [x] 2.2 实现选中高亮：当前选中的预设卡片显示高亮/选中样式
- [x] 2.3 实现排序中禁用：当 `sortStatus` 为 `sorting` 时，预设卡片显示为禁用不可点击状态

## 3. 数据填充逻辑

- [x] 3.1 实现点击预设卡片后更新 `sortItems` 和 `promptTemplate` store 的逻辑
- [x] 3.2 更新 stores 中 `sortItems` 和 `promptTemplate` 的默认值为"城市纬度"预设（保持现有默认行为一致）

## 4. 页面集成

- [x] 4.1 在 `+page.svelte` 中引入 `SortPresets` 组件，放置在左侧面板 `DataInput` 上方
- [x] 4.2 验证页面加载后预设列表正常展示，点击切换功能正常工作
