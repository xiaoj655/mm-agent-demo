<script lang="ts">
	import { compressProgress, compressStatus } from '$lib/stores/compress';

	let statusLabel = $derived(
		$compressStatus === 'idle'
			? '就绪'
			: $compressStatus === 'loading-model'
				? '加载模型中...'
				: $compressStatus === 'compressing'
					? '压缩中...'
					: $compressStatus === 'decompressing'
						? '解压中...'
						: $compressStatus === 'done'
							? '完成'
							: '错误'
	);

	let statusColor = $derived(
		$compressStatus === 'done'
			? 'bg-emerald-500'
			: $compressStatus === 'error'
				? 'bg-red-500'
				: $compressStatus === 'idle'
					? 'bg-gray-400'
					: 'bg-blue-500 animate-pulse'
	);

	let isActive = $derived(
		$compressStatus === 'loading-model' ||
		$compressStatus === 'compressing' ||
		$compressStatus === 'decompressing'
	);
</script>

<div class="space-y-3 p-4 border border-border rounded-lg bg-card">
	<div class="flex items-center justify-between">
		<h3 class="text-sm font-medium">操作状态</h3>
		<div class="flex items-center gap-1.5">
			<span class="w-2 h-2 rounded-full {statusColor}"></span>
			<span class="text-xs text-muted-foreground">{statusLabel}</span>
		</div>
	</div>

	{#if isActive}
		<!-- Progress bar -->
		<div class="space-y-1.5">
			<div class="w-full h-2 bg-muted rounded-full overflow-hidden">
				<div
					class="h-full bg-blue-500 rounded-full transition-all duration-300"
					style="width: {$compressProgress.percent}%"
				></div>
			</div>
			<div class="flex items-center justify-between text-xs text-muted-foreground">
				<span>{$compressProgress.percent}%</span>
				<span>
					{#if $compressProgress.totalTokens > 0}
						{$compressProgress.currentTokens}/{$compressProgress.totalTokens} tokens
					{/if}
				</span>
			</div>
			{#if $compressProgress.speed}
				<div class="flex items-center justify-between text-xs text-muted-foreground">
					<span>速率: {$compressProgress.speed}</span>
					{#if $compressProgress.eta && $compressProgress.eta !== '?'}
						<span>预计剩余: {$compressProgress.eta}</span>
					{/if}
				</div>
			{/if}
		</div>

		<!-- Phase indicator -->
		<div class="flex items-center gap-2 text-xs">
			<span class="flex items-center gap-1 {$compressStatus === 'loading-model' ? 'text-blue-600 font-medium' : 'text-muted-foreground'}">
				<span class="w-1.5 h-1.5 rounded-full {$compressStatus === 'loading-model' ? 'bg-blue-500' : 'bg-gray-300'}"></span>
				加载模型
			</span>
			<span class="text-muted-foreground">→</span>
			<span class="flex items-center gap-1 {$compressStatus === 'compressing' || $compressStatus === 'decompressing' ? 'text-blue-600 font-medium' : 'text-muted-foreground'}">
				<span class="w-1.5 h-1.5 rounded-full {$compressStatus === 'compressing' || $compressStatus === 'decompressing' ? 'bg-blue-500' : 'bg-gray-300'}"></span>
				处理中
			</span>
			<span class="text-muted-foreground">→</span>
			<span class="flex items-center gap-1 text-muted-foreground">
				<span class="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
				完成
			</span>
		</div>
	{/if}
</div>
