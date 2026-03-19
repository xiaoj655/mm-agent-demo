## MODIFIED Requirements

### Requirement: Proxy Ollama chat requests
The system SHALL proxy all Ollama API calls through SvelteKit server routes to avoid CORS issues. The compare endpoint SHALL accept two items, a prompt template, and an optional `options` object containing model generation parameters. It SHALL call Ollama chat API with these parameters and return the parsed comparison result.

#### Scenario: Successful comparison request
- **WHEN** server receives a compare request with model, prompt template, item A, and item B
- **THEN** server calls Ollama `POST /api/chat` with the formatted prompt and returns the model's response along with response time in milliseconds

#### Scenario: Comparison request with model parameters
- **WHEN** server receives a compare request that includes an `options` field with generation parameters
- **THEN** server includes the `options` object in the Ollama `/api/chat` request body alongside existing fields
