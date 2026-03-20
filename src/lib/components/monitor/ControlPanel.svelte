<script lang="ts">
	import { monitorConfig, monitorStatus, monitorOllamaConnected } from '$lib/stores/monitor';
	import { startMonitorLoop, stopMonitorLoop } from '$lib/engine/monitor-loop';
	import { onMount } from 'svelte';

	let { disabled = false }: { disabled?: boolean } = $props();
	let models: string[] = $state([]);
	let loadingModels = $state(true);

	onMount(async () => {
		try {
			const res = await fetch('/api/ollama/models');
			if (res.ok) {
				const data = await res.json();
				models = data.models || [];
				$monitorOllamaConnected = true;
				// Set default model
				if (models.includes('gemma3:4b')) {
					$monitorConfig.model = 'gemma3:4b';
				} else if (models.length > 0) {
					$monitorConfig.model = models[0];
				}
			} else {
				$monitorOllamaConnected = false;
			}
		} catch {
			$monitorOllamaConnected = false;
		}
		loadingModels = false;
	});

	function toggle() {
		if ($monitorStatus === 'idle' || $monitorStatus === 'error') {
			startMonitorLoop();
		} else {
			stopMonitorLoop();
		}
	}

	let isActive = $derived($monitorStatus !== 'idle' && $monitorStatus !== 'error');
</script>

<div class="space-y-3">
	<h3 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">控制面板</h3>

	<!-- Model selector -->
	<div class="space-y-1">
		<label class="text-xs text-muted-foreground" for="model-select">模型</label>
		{#if loadingModels}
			<div class="text-xs text-muted-foreground">加载中...</div>
		{:else if models.length === 0}
			<div class="text-xs text-red-500">未找到可用模型</div>
		{:else}
			<select
				id="model-select"
				class="w-full px-2 py-1 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
				bind:value={$monitorConfig.model}
				disabled={isActive || disabled}
			>
				{#each models as model}
					<option value={model}>{model}</option>
				{/each}
			</select>
		{/if}
	</div>

	<!-- Interval slider -->
	<div class="space-y-1">
		<div class="flex justify-between">
			<label class="text-xs text-muted-foreground" for="interval-slider">截帧间隔</label>
			<span class="text-xs font-mono text-foreground">{$monitorConfig.interval}s</span>
		</div>
		<input
			id="interval-slider"
			type="range"
			min="3"
			max="30"
			step="1"
			class="w-full h-1 accent-primary"
			bind:value={$monitorConfig.interval}
			disabled={isActive || disabled}
		/>
	</div>

	<!-- Quality slider -->
	<div class="space-y-1">
		<div class="flex justify-between">
			<label class="text-xs text-muted-foreground" for="quality-slider">图像质量</label>
			<span class="text-xs font-mono text-foreground">{$monitorConfig.imageQuality.toFixed(1)}</span>
		</div>
		<input
			id="quality-slider"
			type="range"
			min="0.3"
			max="1.0"
			step="0.1"
			class="w-full h-1 accent-primary"
			bind:value={$monitorConfig.imageQuality}
			disabled={isActive || disabled}
		/>
	</div>

	<!-- Start/Stop button -->
	<button
		class="w-full py-2 rounded-md text-sm font-medium transition-colors {isActive
			? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
			: 'bg-primary text-primary-foreground hover:bg-primary/90'}"
		onclick={toggle}
		disabled={disabled || models.length === 0 || $monitorOllamaConnected === false}
	>
		{#if isActive}
			⏹ 停止监控
		{:else}
			▶ 开始监控
		{/if}
	</button>

	<!-- Connection status -->
	{#if $monitorOllamaConnected === true}
		<div class="flex items-center gap-1 text-[11px] text-emerald-600">
			<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Ollama 已连接
		</div>
	{:else if $monitorOllamaConnected === false}
		<div class="flex items-center gap-1 text-[11px] text-red-500">
			<span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> Ollama 未连接
		</div>
	{/if}
</div>
