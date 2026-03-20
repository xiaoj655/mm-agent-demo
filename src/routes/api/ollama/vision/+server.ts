import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const OLLAMA_BASE = 'http://127.0.0.1:11434';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { model, prompt, image } = await request.json();

		if (!model || !prompt || !image) {
			return json({ error: '缺少必要参数 (model, prompt, image)' }, { status: 400 });
		}

		const start = performance.now();

		const body = {
			model,
			messages: [
				{
					role: 'user',
					content: prompt,
					images: [image] // pure base64, no data URI prefix
				}
			],
			stream: false,
			think: false
		};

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
		const analysis = data.message?.content || '';

		return json({ analysis, duration });
	} catch (err) {
		return json(
			{
				error: 'Ollama 服务不可用',
				details: '请确保 Ollama 正在运行 (http://127.0.0.1:11434) 且已拉取 gemma3:4b 模型'
			},
			{ status: 502 }
		);
	}
};
