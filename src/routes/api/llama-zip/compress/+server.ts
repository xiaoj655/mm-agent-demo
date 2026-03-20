import type { RequestHandler } from './$types';
import { createLlamaZipStream, DEFAULT_MODEL_PATH } from '$lib/server/llama-zip';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { text, modelPath } = await request.json();

		if (!text || typeof text !== 'string') {
			return new Response(JSON.stringify({ error: '请提供要压缩的文本' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		const inputBytes = new TextEncoder().encode(text).length;
		if (inputBytes > 32768) {
			return new Response(JSON.stringify({ error: '文本过长，请限制在 32KB 以内' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		const stream = createLlamaZipStream({
			mode: 'compress',
			input: text,
			modelPath: modelPath || DEFAULT_MODEL_PATH
		});

		return new Response(stream, {
			headers: {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				'Connection': 'keep-alive'
			}
		});
	} catch (err) {
		return new Response(
			JSON.stringify({ error: '请求处理失败', details: String(err) }),
			{ status: 500, headers: { 'Content-Type': 'application/json' } }
		);
	}
};
