import type { RequestHandler } from './$types';
import { createLlamaZipStream, DEFAULT_MODEL_PATH } from '$lib/server/llama-zip';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { compressed, modelPath } = await request.json();

		if (!compressed || typeof compressed !== 'string') {
			return new Response(JSON.stringify({ error: '请提供 Base64 编码的压缩数据' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		// Basic base64 validation
		const base64Regex = /^[A-Za-z0-9+/]*=*$/;
		if (!base64Regex.test(compressed)) {
			return new Response(JSON.stringify({ error: '无效的 Base64 数据' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		const stream = createLlamaZipStream({
			mode: 'decompress',
			input: compressed,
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
