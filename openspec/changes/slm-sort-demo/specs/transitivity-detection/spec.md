## ADDED Requirements

### Requirement: Directed graph construction from comparisons
The system SHALL maintain a directed graph where each comparison result adds an edge from the winner to the loser (or the "more X" to the "less X" item, depending on the sort dimension).

#### Scenario: Edge added after comparison
- **WHEN** the SLM determines that item A ranks before item B
- **THEN** a directed edge A → B is added to the comparison graph

### Requirement: Cycle detection for transitivity violations
The system SHALL perform incremental cycle detection (DFS-based) on the comparison graph after each new edge is added. If a cycle is detected, the system SHALL identify and report the conflicting comparisons.

#### Scenario: No cycle detected
- **WHEN** a new comparison result is added and no cycle exists in the graph
- **THEN** the transitivity panel shows "No conflicts detected" with a count of consistent comparisons

#### Scenario: Cycle detected — transitivity violation
- **WHEN** a new comparison creates a cycle (e.g., A > B, B > C, C > A)
- **THEN** the system highlights the conflicting comparisons in the history log, displays the cycle path in the transitivity panel, and visually marks the conflicting edges

### Requirement: Transitivity conflict visualization
The system SHALL visually distinguish transitivity conflicts from consistent comparisons. Conflicting comparisons SHALL be highlighted in the comparison history and optionally in the tree visualization.

#### Scenario: Conflict highlighted in history
- **WHEN** a transitivity violation is detected
- **THEN** the involved comparison entries in the history log are marked with a warning indicator and the cycle path is displayed
