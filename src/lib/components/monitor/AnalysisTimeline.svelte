<script lang="ts">
	import { analysisResults } from '$lib/stores/monitor';

	function formatTime(ts: number): string {
		return new Date(ts).toLocaleTimeString('zh-CN', { hour12: false });
	}
</script>

<div class="flex flex-col h-full">
	<h3 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 shrink-0">分析历史</h3>

	{#if $analysisResults.length === 0}
		<div class="flex-1 flex items-center justify-center text-xs text-muted-foreground">
			暂无分析记录
		</div>
	{:else}
		<div class="flex-1 overflow-y-auto space-y-2 min-h-0">
			{#each $analysisResults as result (result.id)}
				<div class="flex gap-2 p-2 rounded-md border border-border bg-card/50">
					<img
						src={result.thumbnail}
						alt="截帧"
						class="w-16 h-12 object-cover rounded shrink-0"
					/>
					<div class="min-w-0 flex-1">
						<div class="flex items-center justify-between mb-0.5">
							<span class="text-[10px] text-muted-foreground">{formatTime(result.timestamp)}</span>
							<span class="text-[10px] font-mono text-muted-foreground">{(result.duration / 1000).toFixed(1)}s</span>
						</div>
						<p class="text-[11px] leading-tight text-foreground line-clamp-3">{result.analysis}</p>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
