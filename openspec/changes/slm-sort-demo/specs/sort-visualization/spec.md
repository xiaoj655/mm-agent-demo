## ADDED Requirements

### Requirement: Merge sort tree visualization
The system SHALL render the merge sort process as an interactive tree diagram using D3.js. The tree SHALL show the divide phase (splitting arrays) and the conquer phase (merging results) with animated transitions.

#### Scenario: Initial state before sorting
- **WHEN** the user has entered items but not started sorting
- **THEN** the tree shows the full unsorted array as the root node

#### Scenario: Sort in progress
- **WHEN** sorting is running
- **THEN** the tree expands to show the divide-and-conquer structure, with the currently active merge operations highlighted

#### Scenario: Sort complete
- **WHEN** sorting finishes
- **THEN** the tree shows the complete sort process with the final sorted array at the root, and all intermediate steps visible

### Requirement: Current comparison display
The system SHALL display the current active comparison(s) prominently, showing the question sent to the LLM and the response received, with elapsed time.

#### Scenario: Active comparison shown
- **WHEN** one or more comparisons are in flight
- **THEN** the UI shows each active comparison's prompt and updates with the response when received

### Requirement: Comparison history log
The system SHALL maintain and display a scrollable log of all comparisons performed during the sort, including: sequence number, the two items, the result, and elapsed time.

#### Scenario: History updates in real-time
- **WHEN** a new comparison completes
- **THEN** it is appended to the history log with its sequence number, items, result, and duration

### Requirement: Sort statistics
The system SHALL display aggregate statistics: total comparisons, total elapsed time, and average comparison time.

#### Scenario: Statistics shown after sort
- **WHEN** sorting completes
- **THEN** the statistics panel shows total comparisons count, total wall-clock time, and average time per comparison
