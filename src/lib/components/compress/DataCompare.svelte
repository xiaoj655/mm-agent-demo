<script lang="ts">
	import { lastResult, roundtripResult } from '$lib/stores/compress';
	import DiffView from './DiffView.svelte';

	let copied = $state(false);
	let activeTab = $state<'side-by-side' | 'diff'>('side-by-side');

	// Auto-switch to diff tab when decompress or roundtrip result is available
	$effect(() => {
		if ($lastResult?.type === 'decompress' || $roundtripResult) {
			activeTab = 'diff';
		}
	});

	// Determine if diff view is available (need original text and decompressed text)
	let canShowDiff = $derived(
		($lastResult?.type === 'decompress') || $roundtripResult !== null
	);

	// Get diff source texts
	let diffOriginal = $derived.by(() => {
		if ($roundtripResult) return $roundtripResult.originalText;
		if ($lastResult?.type === 'decompress') return $lastResult.input;
		return '';
	});

	let diffModified = $derived.by(() => {
		if ($roundtripResult) return $roundtripResult.decompressedText;
		if ($lastResult?.type === 'decompress') return $lastResult.output;
		return '';
	});

	async function copyToClipboard(text: string) {
		await navigator.clipboard.writeText(text);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

{#if $lastResult}
	<div class="space-y-3 p-4 border border-border rounded-lg bg-card">
		<!-- Tab header -->
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-1 bg-muted rounded-md p-0.5">
				<button
					onclick={() => (activeTab = 'side-by-side')}
					class="px-2.5 py-1 text-xs rounded transition-colors {activeTab === 'side-by-side'
						? 'bg-background text-foreground shadow-sm font-medium'
						: 'text-muted-foreground hover:text-foreground'}"
				>
					并排对比
				</button>
				<button
					onclick={() => (activeTab = 'diff')}
					disabled={!canShowDiff}
					class="px-2.5 py-1 text-xs rounded transition-colors
						{activeTab === 'diff'
							? 'bg-background text-foreground shadow-sm font-medium'
							: 'text-muted-foreground hover:text-foreground'}
						disabled:opacity-40 disabled:cursor-not-allowed"
				>
					Diff 视图
				</button>
			</div>
			{#if !canShowDiff && activeTab !== 'diff'}
				<span class="text-[11px] text-muted-foreground">解压后可查看 Diff</span>
			{/if}
		</div>

		<!-- Side-by-side tab -->
		{#if activeTab === 'side-by-side'}
			<div class="grid grid-cols-2 gap-3">
				<!-- Original text -->
				<div class="space-y-1.5">
					<p class="text-xs text-muted-foreground">
						{$lastResult.type === 'compress' ? '原文' : '压缩数据 (Base64)'}
					</p>
					<div class="h-32 overflow-auto p-2 bg-muted rounded-md">
						<pre class="text-xs font-mono whitespace-pre-wrap break-all">{$lastResult.input}</pre>
					</div>
				</div>

				<!-- Compressed/Decompressed output -->
				<div class="space-y-1.5">
					<div class="flex items-center justify-between">
						<p class="text-xs text-muted-foreground">
							{$lastResult.type === 'compress' ? '压缩结果 (Base64)' : '解压结果'}
						</p>
						<button
							onclick={() => copyToClipboard($lastResult!.output)}
							class="text-xs text-muted-foreground hover:text-foreground transition-colors"
						>
							{copied ? '已复制 ✓' : '复制'}
						</button>
					</div>
					<div class="h-32 overflow-auto p-2 bg-muted rounded-md">
						<pre class="text-xs font-mono whitespace-pre-wrap break-all">{$lastResult.output}</pre>
					</div>
				</div>
			</div>
		{/if}

		<!-- Diff tab -->
		{#if activeTab === 'diff' && canShowDiff}
			{#if $roundtripResult}
				<p class="text-xs text-muted-foreground">压缩 → 解压 Roundtrip 验证结果</p>
			{:else}
				<p class="text-xs text-muted-foreground">压缩数据 (Base64) vs 解压结果</p>
			{/if}
			<DiffView original={diffOriginal} modified={diffModified} />
		{/if}
	</div>
{/if}
