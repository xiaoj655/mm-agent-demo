<script lang="ts">
	import { monitorStats, analysisResults, monitorStatus } from '$lib/stores/monitor';
	import { onMount, onDestroy } from 'svelte';

	let elapsed = $state(0);
	let startTime = $state(0);
	let intervalId: ReturnType<typeof setInterval> | null = null;

	$effect(() => {
		if ($monitorStatus === 'running' || $monitorStatus === 'analyzing') {
			if (!intervalId) {
				if (startTime === 0) startTime = Date.now();
				intervalId = setInterval(() => {
					elapsed = Math.round((Date.now() - startTime) / 1000);
				}, 1000);
			}
		} else if ($monitorStatus === 'idle') {
			if (intervalId) {
				clearInterval(intervalId);
				intervalId = null;
			}
			startTime = 0;
			elapsed = 0;
		}
	});

	onDestroy(() => {
		if (intervalId) clearInterval(intervalId);
	});

	function formatElapsed(s: number): string {
		const m = Math.floor(s / 60);
		const sec = s % 60;
		return `${m}:${sec.toString().padStart(2, '0')}`;
	}
</script>

<div class="flex items-center justify-between px-3 py-1.5 border-t border-border text-[11px] text-muted-foreground">
	<div class="flex items-center gap-4">
		<span>分析 <strong class="text-foreground">{$monitorStats.total}</strong> 次</span>
		<span>平均 <strong class="text-foreground">{($monitorStats.avgTime / 1000).toFixed(1)}s</strong></span>
	</div>
	{#if elapsed > 0}
		<span>运行 {formatElapsed(elapsed)}</span>
	{/if}
</div>
