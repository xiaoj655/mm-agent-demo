import { writable, derived } from 'svelte/store';
import type { MonitorScenario } from '$lib/engine/monitor-scenarios';
import { PRESET_SCENARIOS } from '$lib/engine/monitor-scenarios';

// Types
export interface AnalysisResult {
	id: number;
	timestamp: number;
	analysis: string;
	duration: number;
	thumbnail: string; // base64 data URI for display
	scenario: string;
}

export interface MonitorConfig {
	model: string;
	interval: number; // seconds between captures
	imageQuality: number; // 0.3 - 1.0
}

export type MonitorStatus = 'idle' | 'starting' | 'running' | 'analyzing' | 'error';

// Stores
export const monitorStatus = writable<MonitorStatus>('idle');
export const monitorError = writable<string>('');
export const currentScenario = writable<MonitorScenario>(PRESET_SCENARIOS[0]);
export const customPrompt = writable<string>('');
export const analysisResults = writable<AnalysisResult[]>([]);
export const monitorConfig = writable<MonitorConfig>({
	model: 'gemma3:4b',
	interval: 5,
	imageQuality: 0.7
});

// Derived
export const latestResult = derived(analysisResults, ($results) =>
	$results.length > 0 ? $results[0] : null
);

export const monitorStats = derived(analysisResults, ($results) => {
	const total = $results.length;
	const totalTime = $results.reduce((sum, r) => sum + r.duration, 0);
	const avgTime = total > 0 ? Math.round(totalTime / total) : 0;
	return { total, totalTime, avgTime };
});

// Connection status (shared concept but separate store for monitor page)
export const monitorOllamaConnected = writable<boolean | null>(null);

let nextId = 1;

export function addAnalysisResult(result: Omit<AnalysisResult, 'id'>) {
	analysisResults.update((results) => [{ ...result, id: nextId++ }, ...results]);
}

export function clearResults() {
	analysisResults.set([]);
	nextId = 1;
}

export function resetMonitorState() {
	monitorStatus.set('idle');
	monitorError.set('');
	analysisResults.set([]);
	nextId = 1;
}
