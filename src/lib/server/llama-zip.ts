import { spawn, type ChildProcess } from 'child_process';

const LLAMA_ZIP_VENV = '/Users/kk/repo/llama-zip/.venv';
const DEFAULT_MODEL_PATH = '/Users/kk/repo/llama-zip/Meta-Llama-3.1-8B.Q4_K_M.gguf';
const DEFAULT_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export { DEFAULT_MODEL_PATH };

// Parse tqdm stderr output like: "Compressing:  45%|████ | 9/20 [00:12<00:15, 1.12s/tok]"
export interface TqdmProgress {
	percent: number;
	current: number;
	total: number;
	elapsed: string;
	eta: string;
	speed: string;
	phase: string;
}

export function parseTqdmLine(line: string): TqdmProgress | null {
	// Match: "Phase: XX%|...| current/total [elapsed<eta, speed]"
	const match = line.match(
		/(\w+):\s*(\d+)%\|[^|]*\|\s*(\d+)\/(\d+)\s*\[([^\]<]*)<([^\],]*),?\s*([^\]]*)\]/
	);
	if (!match) return null;

	return {
		phase: match[1],
		percent: parseInt(match[2], 10),
		current: parseInt(match[3], 10),
		total: parseInt(match[4], 10),
		elapsed: match[5].trim(),
		eta: match[6].trim(),
		speed: match[7].trim()
	};
}

// Track active processes for cleanup
const activeProcesses = new Set<ChildProcess>();

export function killAllProcesses() {
	for (const proc of activeProcesses) {
		proc.kill('SIGTERM');
	}
	activeProcesses.clear();
}

export interface LlamaZipOptions {
	modelPath?: string;
	mode: 'compress' | 'decompress';
	input: string;
	timeout?: number;
	onProgress?: (progress: TqdmProgress) => void;
	signal?: AbortSignal;
}

export interface LlamaZipResult {
	output: string;
	duration: number;
}

export function runLlamaZip(options: LlamaZipOptions): Promise<LlamaZipResult> {
	const {
		modelPath = DEFAULT_MODEL_PATH,
		mode,
		input,
		timeout = DEFAULT_TIMEOUT,
		onProgress,
		signal
	} = options;

	return new Promise((resolve, reject) => {
		const startTime = Date.now();
		const flag = mode === 'compress' ? '-c' : '-d';
		const llamaZipBin = `${LLAMA_ZIP_VENV}/bin/llama-zip`;

		const proc = spawn(llamaZipBin, [modelPath, '-f', 'base64', flag], {
			stdio: ['pipe', 'pipe', 'pipe'],
			env: {
				...process.env,
				VIRTUAL_ENV: LLAMA_ZIP_VENV,
				PATH: `${LLAMA_ZIP_VENV}/bin:${process.env.PATH}`
			}
		});

		activeProcesses.add(proc);

		let stdout = '';
		let stderr = '';

		proc.stdout.on('data', (data: Buffer) => {
			stdout += data.toString();
		});

		proc.stderr.on('data', (data: Buffer) => {
			const chunk = data.toString();
			stderr += chunk;

			if (onProgress) {
				// tqdm uses \r for progress updates, split on that
				const lines = chunk.split(/\r|\n/);
				for (const line of lines) {
					const progress = parseTqdmLine(line);
					if (progress) {
						onProgress(progress);
					}
				}
			}
		});

		// Write input to stdin and close it
		proc.stdin.write(input);
		proc.stdin.end();

		// Timeout handling
		const timer = setTimeout(() => {
			proc.kill('SIGTERM');
			activeProcesses.delete(proc);
			reject(new Error(`llama-zip timeout after ${timeout / 1000}s`));
		}, timeout);

		// Abort signal handling
		if (signal) {
			signal.addEventListener('abort', () => {
				proc.kill('SIGTERM');
				activeProcesses.delete(proc);
				clearTimeout(timer);
				reject(new Error('Operation cancelled'));
			});
		}

		proc.on('close', (code: number | null) => {
			clearTimeout(timer);
			activeProcesses.delete(proc);
			const duration = Date.now() - startTime;

			if (code === 0) {
				resolve({ output: stdout.trim(), duration });
			} else {
				reject(
					new Error(`llama-zip exited with code ${code}: ${stderr.slice(-500)}`)
				);
			}
		});

		proc.on('error', (err: Error) => {
			clearTimeout(timer);
			activeProcesses.delete(proc);
			reject(new Error(`Failed to start llama-zip: ${err.message}`));
		});
	});
}

// SSE stream helper for llama-zip operations
export function createLlamaZipStream(options: Omit<LlamaZipOptions, 'onProgress'>): ReadableStream {
	return new ReadableStream({
		async start(controller) {
			const encoder = new TextEncoder();

			function sendEvent(event: string, data: unknown) {
				controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
			}

			try {
				sendEvent('status', { phase: 'loading-model', message: '正在加载模型...' });

				const result = await runLlamaZip({
					...options,
					onProgress: (progress) => {
						sendEvent('progress', progress);
					}
				});

				sendEvent('result', {
					output: result.output,
					duration: result.duration
				});

				sendEvent('done', { success: true });
			} catch (err) {
				const message = err instanceof Error ? err.message : 'Unknown error';
				sendEvent('error', { message });
			} finally {
				controller.close();
			}
		}
	});
}

// Check environment
export interface EnvStatus {
	pythonAvailable: boolean;
	llamaZipInstalled: boolean;
	modelExists: boolean;
	modelPath: string;
	pythonPath: string;
}

export async function checkEnvironment(): Promise<EnvStatus> {
	const status: EnvStatus = {
		pythonAvailable: false,
		llamaZipInstalled: false,
		modelExists: false,
		modelPath: DEFAULT_MODEL_PATH,
		pythonPath: `${LLAMA_ZIP_VENV}/bin/python`
	};

	const { existsSync } = await import('fs');

	// Check python
	status.pythonAvailable = existsSync(status.pythonPath);

	// Check llama-zip CLI binary
	const llamaZipBin = `${LLAMA_ZIP_VENV}/bin/llama-zip`;
	status.llamaZipInstalled = existsSync(llamaZipBin);

	// Check model file
	status.modelExists = existsSync(DEFAULT_MODEL_PATH);

	return status;
}
