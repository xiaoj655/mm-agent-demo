import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const OLLAMA_BASE = 'http://127.0.0.1:11434';

export const GET: RequestHandler = async () => {
	try {
		const res = await fetch(`${OLLAMA_BASE}/api/tags`);
		if (!res.ok) {
			return json(
				{ error: 'Ollama 服务不可用', details: `Status: ${res.status}` },
				{ status: 502 }
			);
		}
		const data = await res.json();
		const models = (data.models || []).map((m: { name: string }) => m.name);
		return json({ models });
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
