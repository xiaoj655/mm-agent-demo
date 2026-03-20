// Monitor analysis loop engine
import { captureFrame } from './camera';
import {
	monitorStatus,
	monitorConfig,
	currentScenario,
	customPrompt,
	addAnalysisResult,
	type MonitorConfig
} from '$lib/stores/monitor';
import { get } from 'svelte/store';

let running = false;
let videoElement: HTMLVideoElement | null = null;
let timeoutId: ReturnType<typeof setTimeout> | null = null;

export function setVideoElement(el: HTMLVideoElement) {
	videoElement = el;
}

export function startMonitorLoop() {
	if (running) return;
	running = true;
	monitorStatus.set('running');
	runNext();
}

export function stopMonitorLoop() {
	running = false;
	if (timeoutId) {
		clearTimeout(timeoutId);
		timeoutId = null;
	}
	monitorStatus.set('idle');
}

export function isRunning() {
	return running;
}

async function runNext() {
	if (!running || !videoElement) {
		stopMonitorLoop();
		return;
	}

	monitorStatus.set('analyzing');

	try {
		const config = get(monitorConfig);
		const scenario = get(currentScenario);
		const custom = get(customPrompt);

		// Capture frame
		const base64 = captureFrame(videoElement, config.imageQuality);
		const thumbnail = `data:image/jpeg;base64,${base64}`;

		// Determine prompt
		const prompt = scenario.id === 'custom' ? custom : scenario.prompt;

		// Call vision API
		const res = await fetch('/api/ollama/vision', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model: config.model,
				prompt,
				image: base64
			})
		});

		if (!res.ok) {
			const err = await res.json();
			throw new Error(err.error || 'API 请求失败');
		}

		const data = await res.json();

		addAnalysisResult({
			timestamp: Date.now(),
			analysis: data.analysis,
			duration: data.duration,
			thumbnail,
			scenario: scenario.name
		});

		monitorStatus.set('running');
	} catch (err: any) {
		monitorStatus.set('error');
		console.error('Monitor analysis error:', err);
		// Don't stop the loop on error, try again after interval
		monitorStatus.set('running');
	}

	// Schedule next if still running
	if (running) {
		const config = get(monitorConfig);
		timeoutId = setTimeout(runNext, config.interval * 1000);
	}
}
