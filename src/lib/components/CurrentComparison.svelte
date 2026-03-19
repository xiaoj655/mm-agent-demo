<script lang="ts">
	import { activeComparisons } from '$lib/stores';
</script>

{#if $activeComparisons.length > 0}
	<div class="space-y-2">
		<h3 class="text-sm font-medium flex items-center gap-2">
			<span class="animate-pulse text-amber-500">●</span> 当前比较
		</h3>
		{#each $activeComparisons as comp}
			<div class="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm">
				<div class="font-medium text-amber-800">
					{comp.itemA} vs {comp.itemB}
				</div>
				<div class="text-xs text-amber-600 mt-1">
					等待 LLM 响应...
				</div>
			</div>
		{/each}
	</div>
{/if}
