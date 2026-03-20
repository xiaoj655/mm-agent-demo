<script lang="ts">
	import { lastResult } from '$lib/stores/compress';

	function formatBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		return `${(bytes / 1024).toFixed(1)} KB`;
	}

	function formatDuration(ms: number): string {
		if (ms < 1000) return `${ms} ms`;
		if (ms < 60000) return `${(ms / 1000).toFixed(1)} s`;
		return `${(ms / 60000).toFixed(1)} min`;
	}
</script>

{#if $lastResult}
	<div class="space-y-3 p-4 border border-border rounded-lg bg-card">
		<h3 class="text-sm font-medium">压缩统计</h3>

		<div class="grid grid-cols-2 gap-3">
			<!-- Input size -->
			<div class="space-y-0.5">
				<p class="text-xs text-muted-foreground">原文大小</p>
				<p class="text-lg font-semibold">{formatBytes($lastResult.inputSize)}</p>
			</div>

			<!-- Output size -->
			<div class="space-y-0.5">
				<p class="text-xs text-muted-foreground">
					{$lastResult.type === 'compress' ? '压缩后大小' : '解压后大小'}
				</p>
				<p class="text-lg font-semibold">{formatBytes($lastResult.outputSize)}</p>
			</div>

			<!-- Compression ratio -->
			{#if $lastResult.type === 'compress'}
				<div class="space-y-0.5">
					<p class="text-xs text-muted-foreground">压缩比</p>
					<p class="text-2xl font-bold text-emerald-600">{$lastResult.ratio.toFixed(2)}x</p>
				</div>
			{/if}

			<!-- Duration -->
			<div class="space-y-0.5">
				<p class="text-xs text-muted-foreground">耗时</p>
				<p class="text-lg font-semibold">{formatDuration($lastResult.duration)}</p>
			</div>
		</div>

		{#if $lastResult.type === 'compress' && $lastResult.ratio < 1}
			<p class="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
				压缩后数据比原文更大（Base64 编码会增加约 33% 的体积，加上短文本的压缩效率有限）
			</p>
		{/if}
	</div>
{/if}
