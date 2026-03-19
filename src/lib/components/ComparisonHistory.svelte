<script lang="ts">
	import { comparisonHistory } from '$lib/stores';

	let listEl = $state<HTMLDivElement>(undefined!);

	$effect(() => {
		// Auto-scroll to bottom when new items added
		if ($comparisonHistory.length > 0 && listEl) {
			requestAnimationFrame(() => {
				listEl.scrollTop = listEl.scrollHeight;
			});
		}
	});
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">比较历史</h3>

	{#if $comparisonHistory.length === 0}
		<div class="text-xs text-muted-foreground py-4 text-center">
			暂无比较记录
		</div>
	{:else}
		<div bind:this={listEl} class="space-y-1 max-h-64 overflow-y-auto pr-1">
			{#each $comparisonHistory as comp}
				<div
					class="text-xs p-2 rounded-md border
						{comp.conflicting
							? 'bg-red-50 border-red-200'
							: 'bg-muted/30 border-border'}"
				>
					<div class="flex items-center justify-between">
						<span class="font-mono text-muted-foreground">#{comp.id}</span>
						<span class="text-muted-foreground">{comp.duration}ms</span>
					</div>
					<div class="mt-1">
						<span class={comp.winner === comp.itemA ? 'font-bold text-emerald-600' : ''}>{comp.itemA}</span>
						<span class="text-muted-foreground"> vs </span>
						<span class={comp.winner === comp.itemB ? 'font-bold text-emerald-600' : ''}>{comp.itemB}</span>
					</div>
					{#if comp.conflicting}
						<div class="text-red-600 mt-1">⚠️ 传递性冲突</div>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>
