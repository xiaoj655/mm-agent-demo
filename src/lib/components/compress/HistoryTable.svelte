<script lang="ts">
	import { compressHistory } from '$lib/stores/compress';

	function formatBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		return `${(bytes / 1024).toFixed(1)} KB`;
	}

	function formatDuration(ms: number): string {
		if (ms < 1000) return `${ms}ms`;
		if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
		return `${(ms / 60000).toFixed(1)}min`;
	}

	function formatTime(ts: number): string {
		return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
	}

	function truncate(text: string, maxLen: number): string {
		return text.length > maxLen ? text.slice(0, maxLen) + '...' : text;
	}
</script>

<div class="space-y-3 p-4 border border-border rounded-lg bg-card">
	<h3 class="text-sm font-medium">操作历史</h3>

	{#if $compressHistory.length === 0}
		<p class="text-xs text-muted-foreground py-2">暂无操作记录</p>
	{:else}
		<div class="max-h-60 overflow-y-auto">
			<table class="w-full text-xs">
				<thead class="sticky top-0 bg-card">
					<tr class="border-b border-border">
						<th class="text-left py-1.5 font-medium">时间</th>
						<th class="text-left py-1.5 font-medium">类型</th>
						<th class="text-left py-1.5 font-medium">输入</th>
						<th class="text-right py-1.5 font-medium">大小变化</th>
						<th class="text-right py-1.5 font-medium">压缩比</th>
						<th class="text-right py-1.5 font-medium">耗时</th>
					</tr>
				</thead>
				<tbody>
					{#each $compressHistory as entry (entry.id)}
						<tr class="border-b border-border/50 hover:bg-muted/50">
							<td class="py-1.5 text-muted-foreground">{formatTime(entry.timestamp)}</td>
							<td class="py-1.5">
								<span class="px-1.5 py-0.5 rounded text-xs {entry.type === 'compress'
									? 'bg-blue-50 text-blue-700'
									: 'bg-purple-50 text-purple-700'}">
									{entry.type === 'compress' ? '压缩' : '解压'}
								</span>
							</td>
							<td class="py-1.5 font-mono max-w-[120px] truncate">
								{truncate(entry.inputText, 30)}
							</td>
							<td class="py-1.5 text-right text-muted-foreground">
								{formatBytes(entry.inputSize)} → {formatBytes(entry.outputSize)}
							</td>
							<td class="py-1.5 text-right font-semibold {entry.ratio >= 1 ? 'text-emerald-600' : 'text-amber-600'}">
								{entry.ratio.toFixed(2)}x
							</td>
							<td class="py-1.5 text-right text-muted-foreground">
								{formatDuration(entry.duration)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
