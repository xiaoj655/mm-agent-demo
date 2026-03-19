## ADDED Requirements

### Requirement: Pass model parameters to Ollama API
The system SHALL include user-configured model parameters in the Ollama chat API request body under the `options` field. Only parameters that differ from their default values SHALL be included.

#### Scenario: Custom parameters sent to Ollama
- **WHEN** user has set temperature to 0.3 and top_k to 20 (other parameters at defaults)
- **THEN** the Ollama API request body SHALL include `options: { temperature: 0.3, top_k: 20 }` and omit default-valued parameters

#### Scenario: All defaults - no options sent
- **WHEN** all parameters are at their default values
- **THEN** the Ollama API request body SHALL NOT include the `options` field

### Requirement: Accept model parameters in compare endpoint
The compare API endpoint (`POST /api/ollama/compare`) SHALL accept an optional `options` object in the request body containing model generation parameters, and forward it to the Ollama API call.

#### Scenario: Compare request with custom parameters
- **WHEN** server receives a compare request with `options: { temperature: 0.1, seed: 42 }`
- **THEN** server includes these options in the Ollama `/api/chat` request body

#### Scenario: Compare request without parameters
- **WHEN** server receives a compare request without an `options` field
- **THEN** server calls Ollama without additional options (backward compatible)

### Requirement: Store model parameters in Svelte store
The system SHALL maintain a `modelParameters` writable store containing the current values of temperature, top_k, top_p, and seed. The store SHALL be initialized with default values.

#### Scenario: Store initialization
- **WHEN** the application loads
- **THEN** the modelParameters store contains `{ temperature: 0.7, topK: 40, topP: 0.9, seed: null }`

#### Scenario: Store update propagation
- **WHEN** user changes temperature in the UI
- **THEN** the modelParameters store updates and subsequent compare calls use the new value
