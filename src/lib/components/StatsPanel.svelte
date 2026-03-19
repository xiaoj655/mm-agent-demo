<script lang="ts">
	import { stats, sortStatus } from '$lib/stores';
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">统计信息</h3>

	<div class="grid grid-cols-3 gap-2">
		<div class="bg-muted/30 rounded-md p-2 text-center">
			<div class="text-lg font-bold">{$stats.total}</div>
			<div class="text-xs text-muted-foreground">总比较次数</div>
		</div>
		<div class="bg-muted/30 rounded-md p-2 text-center">
			<div class="text-lg font-bold">
				{$stats.totalTime > 1000
					? ($stats.totalTime / 1000).toFixed(1) + 's'
					: $stats.totalTime + 'ms'}
			</div>
			<div class="text-xs text-muted-foreground">总耗时</div>
		</div>
		<div class="bg-muted/30 rounded-md p-2 text-center">
			<div class="text-lg font-bold">
				{$stats.avgTime > 0 ? Math.round($stats.avgTime) + 'ms' : '-'}
			</div>
			<div class="text-xs text-muted-foreground">平均耗时</div>
		</div>
	</div>
</div>
