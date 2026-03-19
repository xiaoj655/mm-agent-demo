<script lang="ts">
	import { detectedCycles, comparisonHistory } from '$lib/stores';
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">传递性检测</h3>

	{#if $detectedCycles.length === 0}
		<div class="bg-emerald-50 border border-emerald-200 rounded-md p-3 text-sm text-emerald-700">
			{#if $comparisonHistory.length === 0}
				等待比较开始...
			{:else}
				✓ 已检测 {$comparisonHistory.length} 次比较，未发现冲突
			{/if}
		</div>
	{:else}
		<div class="space-y-2">
			<div class="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
				⚠️ 发现 {$detectedCycles.length} 个传递性冲突
			</div>
			{#each $detectedCycles as cycle, i}
				<div class="bg-red-50/50 border border-red-100 rounded-md p-2 text-xs">
					<span class="font-medium text-red-600">冲突 #{i + 1}:</span>
					<span class="text-red-700">{cycle.join(' → ')}</span>
				</div>
			{/each}
		</div>
	{/if}
</div>
