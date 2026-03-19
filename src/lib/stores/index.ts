import { writable, derived } from 'svelte/store';

// Types
export interface ComparisonEvent {
	id: number;
	itemA: string;
	itemB: string;
	winner: string;
	rawResponse: string;
	duration: number;
	timestamp: number;
	conflicting?: boolean;
}

export interface ActiveComparison {
	itemA: string;
	itemB: string;
	startTime: number;
}

export interface SortTreeNode {
	id: string;
	items: string[];
	children?: SortTreeNode[];
	status: 'pending' | 'active' | 'done';
	mergedResult?: string[];
}

export type SortStatus = 'idle' | 'sorting' | 'done';

export interface ModelParameters {
	temperature: number;
	topK: number;
	topP: number;
	seed: number | null;
}

export const MODEL_PARAMETER_DEFAULTS: ModelParameters = {
	temperature: 0.7,
	topK: 40,
	topP: 0.9,
	seed: null
};

// Stores
export const selectedModel = writable<string>('');
export const availableModels = writable<string[]>([]);
export const promptTemplate = writable<string>(
	'比较 {A} 和 {B}，哪个更靠南？只回答其中一个名称，不要解释。'
);
export const sortItems = writable<string[]>([
	'北京', '上海', '广州', '深圳', '成都', '杭州', '武汉', '西安'
]);
export const sortStatus = writable<SortStatus>('idle');
export const comparisonHistory = writable<ComparisonEvent[]>([]);
export const activeComparisons = writable<ActiveComparison[]>([]);
export const sortTreeRoot = writable<SortTreeNode | null>(null);
export const sortedResult = writable<string[]>([]);

// Transitivity graph
export const transitivityGraph = writable<Map<string, Set<string>>>(new Map());
export const detectedCycles = writable<string[][]>([]);

// Statistics
export const stats = derived(comparisonHistory, ($history) => {
	const total = $history.length;
	const totalTime = $history.reduce((sum, c) => sum + c.duration, 0);
	const avgTime = total > 0 ? totalTime / total : 0;
	return { total, totalTime, avgTime };
});

// Connection status
export const ollamaConnected = writable<boolean | null>(null);

// Model parameters
export const modelParameters = writable<ModelParameters>({ ...MODEL_PARAMETER_DEFAULTS });

export function resetModelParameters() {
	modelParameters.set({ ...MODEL_PARAMETER_DEFAULTS });
}

// Build options object for Ollama API, omitting default values
export function buildModelOptions(params: ModelParameters): Record<string, number> | undefined {
	const opts: Record<string, number> = {};
	if (params.temperature !== MODEL_PARAMETER_DEFAULTS.temperature) opts.temperature = params.temperature;
	if (params.topK !== MODEL_PARAMETER_DEFAULTS.topK) opts.top_k = params.topK;
	if (params.topP !== MODEL_PARAMETER_DEFAULTS.topP) opts.top_p = params.topP;
	if (params.seed !== null) opts.seed = params.seed;
	return Object.keys(opts).length > 0 ? opts : undefined;
}

// Reset all sort state
export function resetSortState() {
	sortStatus.set('idle');
	comparisonHistory.set([]);
	activeComparisons.set([]);
	sortTreeRoot.set(null);
	sortedResult.set([]);
	transitivityGraph.set(new Map());
	detectedCycles.set([]);
}
