import { writable, derived } from 'svelte/store';

// Types
export type CompressStatus = 'idle' | 'loading-model' | 'compressing' | 'decompressing' | 'done' | 'error';

export interface CompressProgress {
	percent: number;
	currentTokens: number;
	totalTokens: number;
	speed: string;
	eta: string;
	phase: string;
}

export interface CompressHistoryEntry {
	id: number;
	type: 'compress' | 'decompress';
	inputText: string;
	inputSize: number;
	outputSize: number;
	ratio: number;
	duration: number;
	timestamp: number;
	base64Result: string;
	decompressedText?: string;
}

export interface LlamaZipEnvStatus {
	ready: boolean;
	pythonAvailable: boolean;
	llamaZipInstalled: boolean;
	modelExists: boolean;
	modelPath: string;
	checked: boolean;
}

// Stores
export const compressStatus = writable<CompressStatus>('idle');
export const compressError = writable<string>('');

export const compressProgress = writable<CompressProgress>({
	percent: 0,
	currentTokens: 0,
	totalTokens: 0,
	speed: '',
	eta: '',
	phase: ''
});

export const compressHistory = writable<CompressHistoryEntry[]>([]);

export const compressConfig = writable({
	modelPath: '/Users/kk/repo/llama-zip/Meta-Llama-3.1-8B.Q4_K_M.gguf',
	maxInputSize: 32768
});

export const llamaZipEnv = writable<LlamaZipEnvStatus>({
	ready: false,
	pythonAvailable: false,
	llamaZipInstalled: false,
	modelExists: false,
	modelPath: '',
	checked: false
});

// Current operation result
export const lastResult = writable<{
	type: 'compress' | 'decompress';
	input: string;
	output: string;
	inputSize: number;
	outputSize: number;
	ratio: number;
	duration: number;
} | null>(null);

// Roundtrip verification result (compress → decompress → diff)
export const roundtripResult = writable<{
	originalText: string;
	decompressedText: string;
	isIdentical: boolean;
} | null>(null);

// Derived stats
export const compressStats = derived(compressHistory, ($history) => {
	const total = $history.length;
	const compressCount = $history.filter((h) => h.type === 'compress').length;
	const decompressCount = $history.filter((h) => h.type === 'decompress').length;
	const avgRatio =
		compressCount > 0
			? $history
					.filter((h) => h.type === 'compress')
					.reduce((sum, h) => sum + h.ratio, 0) / compressCount
			: 0;
	const totalDuration = $history.reduce((sum, h) => sum + h.duration, 0);
	return { total, compressCount, decompressCount, avgRatio, totalDuration };
});

// Next history ID
let nextHistoryId = 1;

export function addHistoryEntry(entry: Omit<CompressHistoryEntry, 'id' | 'timestamp'>) {
	compressHistory.update((h) => [
		{ ...entry, id: nextHistoryId++, timestamp: Date.now() },
		...h
	]);
}

export function resetCompressState() {
	compressStatus.set('idle');
	compressError.set('');
	compressProgress.set({
		percent: 0,
		currentTokens: 0,
		totalTokens: 0,
		speed: '',
		eta: '',
		phase: ''
	});
	lastResult.set(null);
	roundtripResult.set(null);
}
