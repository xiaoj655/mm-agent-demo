## ADDED Requirements

### Requirement: Model selection
The system SHALL provide a dropdown/select component that lists all available Ollama models. The user MUST select a model before starting a sort.

#### Scenario: User selects a model
- **WHEN** user opens the model dropdown
- **THEN** all locally available Ollama models are listed, and selecting one sets it as the active model for comparisons

### Requirement: Custom prompt template
The system SHALL provide a text editor for the user to define their comparison prompt. The template MUST support `{A}` and `{B}` as placeholders that are substituted with the actual items during comparison. A sensible default prompt SHALL be provided.

#### Scenario: User edits prompt template
- **WHEN** user modifies the prompt template text
- **THEN** the new template is used for all subsequent comparisons

#### Scenario: Default prompt provided
- **WHEN** the page loads
- **THEN** a default prompt template is pre-filled (e.g., "比较 {A} 和 {B}，哪个更靠南？只回答其中一个名称。")

### Requirement: Custom sort data input
The system SHALL allow users to input their own list of items to sort. Users SHALL be able to add, remove, and reorder items. A default dataset SHALL be provided.

#### Scenario: User adds an item
- **WHEN** user types a new item and confirms
- **THEN** the item is added to the sort list

#### Scenario: User removes an item
- **WHEN** user clicks remove on an existing item
- **THEN** the item is removed from the sort list

#### Scenario: Default data provided
- **WHEN** the page loads
- **THEN** a default set of items is pre-populated (e.g., Chinese cities)

### Requirement: Start sort action
The system SHALL provide a button to start the sorting process. The button SHALL be disabled when no model is selected or fewer than 2 items are in the list. During sorting, the button SHALL indicate the sort is in progress.

#### Scenario: Start sorting
- **WHEN** user clicks "Start Sort" with a valid model and 2+ items
- **THEN** the merge sort begins, the button shows a loading state, and the visualization area starts updating
