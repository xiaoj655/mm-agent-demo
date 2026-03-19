## ADDED Requirements

### Requirement: SLM-powered comparison function
The system SHALL use SLM (via Ollama) as the comparison function for merge sort. Each comparison SHALL send a formatted prompt to the selected model and parse the response to determine ordering.

#### Scenario: Single comparison
- **WHEN** the sort engine needs to compare item A and item B
- **THEN** it sends the user's prompt template (with {A} and {B} substituted) to Ollama and parses the response to determine which item ranks first

### Requirement: Parallel merge sort execution
The system SHALL execute merge sort with concurrency at the merge-group level. Independent merge operations within the same level of the recursion tree SHALL execute in parallel (via Promise.all). Comparisons within a single merge operation SHALL execute sequentially.

#### Scenario: Two independent merges at the same level
- **WHEN** the sort tree has two or more independent merge operations at the same depth level
- **THEN** those merge operations execute concurrently, reducing total wall-clock time

#### Scenario: Sequential comparisons within a single merge
- **WHEN** a merge operation compares two sub-arrays
- **THEN** each comparison waits for the previous comparison's result before proceeding to the next

### Requirement: Comparison event emission
The system SHALL emit an event for every comparison performed, including: the two items compared, the result (winner), the model's raw response, and the elapsed time in milliseconds. These events SHALL drive UI updates in real-time.

#### Scenario: Event emitted on comparison
- **WHEN** a comparison completes
- **THEN** an event is emitted with items, result, raw response, and duration, and the UI updates accordingly
