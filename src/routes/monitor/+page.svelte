<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import ScenarioSelector from '$lib/components/monitor/ScenarioSelector.svelte';
	import ControlPanel from '$lib/components/monitor/ControlPanel.svelte';
	import CurrentStatus from '$lib/components/monitor/CurrentStatus.svelte';
	import AnalysisTimeline from '$lib/components/monitor/AnalysisTimeline.svelte';
	import StatsBar from '$lib/components/monitor/StatsBar.svelte';
	import { startCamera, stopCamera } from '$lib/engine/camera';
	import { setVideoElement, stopMonitorLoop } from '$lib/engine/monitor-loop';
	import {
		monitorStatus,
		monitorOllamaConnected,
		resetMonitorState,
		clearResults
	} from '$lib/stores/monitor';

	let videoEl: HTMLVideoElement | undefined = $state();
	let stream: MediaStream | null = $state(null);
	let cameraError = $state('');
	let cameraReady = $state(false);

	onMount(async () => {
		// Check Ollama connection
		try {
			const res = await fetch('/api/ollama/models');
			$monitorOllamaConnected = res.ok;
		} catch {
			$monitorOllamaConnected = false;
		}

		// Start camera
		if (videoEl) {
			try {
				stream = await startCamera(videoEl);
				setVideoElement(videoEl);
				cameraReady = true;
			} catch (err: any) {
				if (err.name === 'NotAllowedError') {
					cameraError = '摄像头权限被拒绝，请在浏览器设置中允许访问摄像头';
				} else if (err.name === 'NotFoundError') {
					cameraError = '未检测到摄像头设备';
				} else {
					cameraError = `摄像头启动失败: ${err.message}`;
				}
			}
		}
	});

	onDestroy(() => {
		stopMonitorLoop();
		stopCamera(stream);
		resetMonitorState();
	});
</script>

<div class="h-full flex flex-col">
	<!-- Sub-header -->
	<div class="border-b border-border px-6 py-2 flex items-center justify-between shrink-0">
		<p class="text-xs text-muted-foreground">用多模态小模型持续分析摄像头画面</p>
		<div class="flex items-center gap-3">
			{#if $monitorStatus === 'analyzing'}
				<span class="flex items-center gap-1 text-xs text-amber-600">
					<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> 分析中
				</span>
			{:else if $monitorStatus === 'running'}
				<span class="flex items-center gap-1 text-xs text-emerald-600">
					<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> 监控中
				</span>
			{/if}
			<span class="text-[10px] text-muted-foreground">所有数据仅本地处理</span>
		</div>
	</div>

	<!-- Main content -->
	<div class="flex-1 flex overflow-hidden">
		<!-- Left panel: scenarios + controls -->
		<div class="w-64 shrink-0 border-r border-border p-4 overflow-y-auto space-y-4">
			<ScenarioSelector disabled={$monitorStatus !== 'idle' && $monitorStatus !== 'error'} />
			<div class="border-t border-border pt-3">
				<ControlPanel disabled={!cameraReady} />
			</div>
			<div class="border-t border-border pt-3">
				<p class="text-[10px] text-muted-foreground leading-relaxed">
					⚠️ AI 分析仅供参考，不应作为安全决策依据。
				</p>
			</div>
		</div>

		<!-- Right panel -->
		<div class="flex-1 flex flex-col min-w-0">
			<!-- Top: camera + current status -->
			<div class="p-4 space-y-3 shrink-0">
				<div class="flex gap-4">
					<!-- Camera preview -->
					<div class="relative w-80 shrink-0">
						<video
							bind:this={videoEl}
							class="w-full rounded-lg border border-border bg-black"
							autoplay
							playsinline
							muted
						></video>
						{#if cameraError}
							<div class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/80">
								<div class="text-center px-4">
									<p class="text-sm text-red-400 mb-2">📷</p>
									<p class="text-xs text-red-300">{cameraError}</p>
								</div>
							</div>
						{:else if !cameraReady}
							<div class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/60">
								<p class="text-xs text-white/70">正在启动摄像头...</p>
							</div>
						{/if}
					</div>

					<!-- Current status -->
					<div class="flex-1 min-w-0">
						<CurrentStatus />
					</div>
				</div>
			</div>

			<!-- Bottom: timeline -->
			<div class="flex-1 overflow-hidden px-4 pb-2 min-h-0">
				<AnalysisTimeline />
			</div>

			<!-- Stats bar -->
			<StatsBar />
		</div>
	</div>
</div>
