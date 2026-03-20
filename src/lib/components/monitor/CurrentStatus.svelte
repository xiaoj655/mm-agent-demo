<script lang="ts">
	import { latestResult, monitorStatus } from '$lib/stores/monitor';
</script>

<div class="rounded-lg border border-border bg-card p-4">
	{#if $latestResult}
		<div class="space-y-2">
			<div class="flex items-center justify-between">
				<span class="text-xs text-muted-foreground">{$latestResult.scenario}</span>
				<span class="text-xs font-mono text-muted-foreground">{($latestResult.duration / 1000).toFixed(1)}s</span>
			</div>
			<p class="text-sm leading-relaxed text-foreground">{$latestResult.analysis}</p>
			{#if $monitorStatus === 'analyzing'}
				<div class="flex items-center gap-1.5 text-xs text-amber-600">
					<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
					正在分析新一帧...
				</div>
			{/if}
		</div>
	{:else if $monitorStatus === 'analyzing'}
		<div class="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
			<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
			正在分析第一帧...
		</div>
	{:else}
		<div class="text-center py-4 text-sm text-muted-foreground">
			点击「开始监控」查看 AI 分析结果
		</div>
	{/if}
</div>
