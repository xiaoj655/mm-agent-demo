import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkEnvironment } from '$lib/server/llama-zip';

export const GET: RequestHandler = async () => {
	try {
		const status = await checkEnvironment();
		const ready = status.pythonAvailable && status.llamaZipInstalled && status.modelExists;
		return json({ ...status, ready });
	} catch (err) {
		return json(
			{ ready: false, error: String(err) },
			{ status: 500 }
		);
	}
};
