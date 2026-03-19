## ADDED Requirements

### Requirement: 预设示例列表展示
系统 SHALL 在排序页面左侧面板中展示预设示例列表，每个预设以卡片/按钮形式显示，包含图标和名称。

#### Scenario: 页面加载时显示预设列表
- **WHEN** 用户打开排序页面
- **THEN** 左侧面板 DataInput 上方 SHALL 显示至少 3 个预设示例卡片

#### Scenario: 预设卡片显示内容
- **WHEN** 预设列表渲染完成
- **THEN** 每个预设卡片 SHALL 显示图标和中文名称

### Requirement: 内置预设数据
系统 SHALL 内置至少 3 个排序预设示例，每个预设包含名称、图标、待排序数据列表和对应的 prompt 模板。

#### Scenario: 历史人物时期排序预设
- **WHEN** 系统加载预设数据
- **THEN** SHALL 包含"历史人物时期"预设，数据为中国历史人物（如孔子、李白、苏轼等），prompt 为判断谁生活年代更早的模板

#### Scenario: 城市纬度排序预设
- **WHEN** 系统加载预设数据
- **THEN** SHALL 包含"城市纬度"预设，数据为中国城市（如北京、上海、广州等），prompt 为判断哪个城市更靠南的模板

#### Scenario: 山峰海拔排序预设
- **WHEN** 系统加载预设数据
- **THEN** SHALL 包含"山峰海拔"预设，数据为中外名山（如珠穆朗玛峰、泰山、黄山等），prompt 为判断哪个山更高的模板

### Requirement: 点击预设加载数据
用户点击预设卡片后，系统 SHALL 将预设的数据和 prompt 模板填充到对应的输入区域。

#### Scenario: 点击预设填充数据
- **WHEN** 用户点击任一预设卡片
- **THEN** `sortItems` store SHALL 被更新为该预设的数据列表
- **AND** `promptTemplate` store SHALL 被更新为该预设的 prompt 模板

#### Scenario: 排序进行中禁止切换预设
- **WHEN** 排序状态为 `sorting`
- **THEN** 预设卡片 SHALL 显示为禁用状态，不可点击

### Requirement: 当前预设高亮
系统 SHALL 高亮显示当前选中的预设卡片，以便用户知道当前加载了哪个示例。

#### Scenario: 选中预设视觉反馈
- **WHEN** 用户点击某个预设卡片
- **THEN** 该卡片 SHALL 显示选中/高亮样式，其他卡片恢复默认样式
