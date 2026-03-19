// Ollama API integration layer

const OLLAMA_BASE = 'http://127.0.0.1:11434';

export async function fetchModels(): Promise<string[]> {
	const res = await fetch(`${OLLAMA_BASE}/api/tags`);
	if (!res.ok) {
		throw new Error(`Ollama service unavailable: ${res.status}`);
	}
	const data = await res.json();
	return (data.models || []).map((m: { name: string }) => m.name);
}

export interface CompareRequest {
	model: string;
	promptTemplate: string;
	itemA: string;
	itemB: string;
	options?: Record<string, number>;
}

export interface CompareResponse {
	winner: string;
	rawResponse: string;
	duration: number;
}

export async function compareItems(req: CompareRequest): Promise<CompareResponse> {
	const prompt = req.promptTemplate
		.replace(/\{A\}/g, req.itemA)
		.replace(/\{B\}/g, req.itemB);

	const start = performance.now();

	const body: Record<string, unknown> = {
		model: req.model,
		messages: [{ role: 'user', content: prompt }],
		stream: false
	};

	if (req.options && Object.keys(req.options).length > 0) {
		body.options = req.options;
	}

	const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		throw new Error(`Ollama compare request failed: ${res.status}`);
	}

	const data = await res.json();
	const duration = Math.round(performance.now() - start);
	const rawResponse = data.message?.content || '';

	const winner = parseWinner(rawResponse, req.itemA, req.itemB);

	return { winner, rawResponse, duration };
}

function parseWinner(response: string, itemA: string, itemB: string): string {
	const cleaned = response.trim();

	// Exact match
	if (cleaned === itemA) return itemA;
	if (cleaned === itemB) return itemB;

	// Contains check
	const containsA = cleaned.includes(itemA);
	const containsB = cleaned.includes(itemB);

	if (containsA && !containsB) return itemA;
	if (containsB && !containsA) return itemB;

	// If both contained, pick the one that appears first
	if (containsA && containsB) {
		const idxA = cleaned.indexOf(itemA);
		const idxB = cleaned.indexOf(itemB);
		return idxA < idxB ? itemA : itemB;
	}

	// Fallback: return itemA as default
	return itemA;
}

export async function checkConnection(): Promise<boolean> {
	try {
		const res = await fetch(`${OLLAMA_BASE}/api/tags`, {
			signal: AbortSignal.timeout(3000)
		});
		return res.ok;
	} catch {
		return false;
	}
}
