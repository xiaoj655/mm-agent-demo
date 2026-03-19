## ADDED Requirements

### Requirement: Display model parameter controls panel
The system SHALL display a collapsible panel labeled "模型参数" in the left sidebar, positioned between the model selector and prompt editor. The panel SHALL default to collapsed state.

#### Scenario: User expands parameter panel
- **WHEN** user clicks the "模型参数" panel header
- **THEN** the panel expands to reveal all parameter controls with their current values and description text

#### Scenario: User collapses parameter panel
- **WHEN** user clicks the expanded panel header
- **THEN** the panel collapses, hiding all parameter controls

### Requirement: Temperature control with description
The system SHALL provide a range slider for temperature parameter with values from 0.0 to 2.0 (step 0.1), defaulting to 0.7. Below the control, the system SHALL display description text: "控制输出的随机性。值越低，输出越确定和一致；值越高，输出越多样和随机。排序场景建议使用较低值(0.1-0.3)以获得一致结果。"

#### Scenario: User adjusts temperature
- **WHEN** user moves the temperature slider to 0.3
- **THEN** the displayed value updates to 0.3 and the store value is updated accordingly

#### Scenario: Temperature default display
- **WHEN** the parameter panel is first rendered
- **THEN** temperature slider shows value 0.7

### Requirement: Top K control with description
The system SHALL provide a number input for top_k parameter with values from 1 to 100 (step 1), defaulting to 40. Below the control, the system SHALL display description text: "限制每次生成时考虑的候选词数量。值越小，输出越集中和可预测；值越大，输出越多样。"

#### Scenario: User changes top_k value
- **WHEN** user enters 20 in the top_k input field
- **THEN** the store value updates to 20

#### Scenario: Top K input validation
- **WHEN** user enters a value outside range 1-100
- **THEN** the input is clamped to the valid range

### Requirement: Top P control with description
The system SHALL provide a range slider for top_p parameter with values from 0.0 to 1.0 (step 0.05), defaulting to 0.9. Below the control, the system SHALL display description text: "核采样阈值。控制累积概率的截断点。值越小，只考虑最可能的词；值为1.0时考虑所有词。与 top_k 配合使用。"

#### Scenario: User adjusts top_p
- **WHEN** user moves the top_p slider to 0.5
- **THEN** the displayed value updates to 0.5 and the store value is updated accordingly

### Requirement: Seed control with description
The system SHALL provide a number input for seed parameter, defaulting to empty (no seed). Below the control, the system SHALL display description text: "随机种子。设置相同的种子值可以让模型产生可重复的输出。留空则每次结果可能不同。注意：并非所有模型都支持此参数。"

#### Scenario: User sets a seed value
- **WHEN** user enters 42 in the seed input
- **THEN** the store value updates to 42 and subsequent API calls include seed parameter

#### Scenario: User clears seed
- **WHEN** user clears the seed input field
- **THEN** the seed is not included in API requests

### Requirement: Reset parameters to defaults
The system SHALL provide a "恢复默认" button that resets all parameters to their default values (temperature: 0.7, top_k: 40, top_p: 0.9, seed: empty).

#### Scenario: User resets parameters
- **WHEN** user clicks "恢复默认" button
- **THEN** all parameter controls return to their default values
