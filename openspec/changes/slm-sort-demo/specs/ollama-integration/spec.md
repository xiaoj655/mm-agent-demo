## ADDED Requirements

### Requirement: Fetch available models from Ollama
The system SHALL query Ollama API (`GET /api/tags`) to retrieve all locally available models and present them as a selectable list.

#### Scenario: Models loaded successfully
- **WHEN** the page loads or user refreshes models
- **THEN** system displays a dropdown populated with all model names returned by Ollama

#### Scenario: Ollama service unreachable
- **WHEN** the Ollama service at 127.0.0.1:11434 is not responding
- **THEN** system displays an error message indicating the service is unavailable

### Requirement: Proxy Ollama chat requests
The system SHALL proxy all Ollama API calls through SvelteKit server routes to avoid CORS issues. The compare endpoint SHALL accept two items and a prompt template, call Ollama chat API, and return the parsed comparison result.

#### Scenario: Successful comparison request
- **WHEN** server receives a compare request with model, prompt template, item A, and item B
- **THEN** server calls Ollama `POST /api/chat` with the formatted prompt and returns the model's response along with response time in milliseconds
