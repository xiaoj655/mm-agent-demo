import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const OLLAMA_BASE = 'http://127.0.0.1:11434';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { model, promptTemplate, itemA, itemB, options } = await request.json();

		if (!model || !promptTemplate || !itemA || !itemB) {
			return json({ error: '缺少必要参数' }, { status: 400 });
		}

		const prompt = promptTemplate
			.replace(/\{A\}/g, itemA)
			.replace(/\{B\}/g, itemB);

		const start = performance.now();

		const body: Record<string, unknown> = {
			model,
			messages: [{ role: 'user', content: prompt }],
			stream: false,
			think: false,
		};

		if (options && typeof options === 'object' && Object.keys(options).length > 0) {
			body.options = options;
		}

		const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		});

		if (!res.ok) {
			return json(
				{ error: 'Ollama 请求失败', details: `Status: ${res.status}` },
				{ status: 502 }
			);
		}

		const data = await res.json();
		const duration = Math.round(performance.now() - start);
		const rawResponse = data.message?.content || '';

		// Parse winner using fuzzy matching
		const winner = parseWinner(rawResponse, itemA, itemB);

		return json({ winner, rawResponse, duration });
	} catch (err) {
		return json(
			{
				error: 'Ollama 服务不可用',
				details: '请确保 Ollama 正在运行 (http://127.0.0.1:11434)'
			},
			{ status: 502 }
		);
	}
};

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

	// Both contained — pick first occurrence
	if (containsA && containsB) {
		return cleaned.indexOf(itemA) < cleaned.indexOf(itemB) ? itemA : itemB;
	}

	// Fallback
	return itemA;
}
