<script lang="ts">
	import { computeDiff, type DiffLine, type CharDiff, type DiffResult } from '$lib/utils/text-diff';

	let {
		original = '',
		modified = ''
	}: {
		original: string;
		modified: string;
	} = $props();

	let diff: DiffResult = $derived(computeDiff(original, modified));

	let originalBytes = $derived(new TextEncoder().encode(original).length);
	let modifiedBytes = $derived(new TextEncoder().encode(modified).length);

	// Context collapsing: only show N lines of context around changes
	const CONTEXT_LINES = 3;

	let visibleLines = $derived.by(() => {
		if (diff.isIdentical) return diff.lines;

		// Mark which lines should be visible (changed lines + context)
		const visible = new Array(diff.lines.length).fill(false);
		for (let i = 0; i < diff.lines.length; i++) {
			if (diff.lines[i].type !== 'equal') {
				for (let j = Math.max(0, i - CONTEXT_LINES); j <= Math.min(diff.lines.length - 1, i + CONTEXT_LINES); j++) {
					visible[j] = true;
				}
			}
		}

		// Build segments with separators
		const segments: (DiffLine | { type: 'separator'; count: number })[] = [];
		let hiddenCount = 0;

		for (let i = 0; i < diff.lines.length; i++) {
			if (visible[i]) {
				if (hiddenCount > 0) {
					segments.push({ type: 'separator', count: hiddenCount });
					hiddenCount = 0;
				}
				segments.push(diff.lines[i]);
			} else {
				hiddenCount++;
			}
		}
		if (hiddenCount > 0) {
			segments.push({ type: 'separator', count: hiddenCount });
		}

		return segments;
	});
</script>

{#if diff.isIdentical}
	<!-- Zero diff: identical content -->
	<div class="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
		<div class="flex items-center justify-center w-8 h-8 bg-emerald-100 rounded-full shrink-0">
			<svg class="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
				<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
			</svg>
		</div>
		<div>
			<p class="text-sm font-medium text-emerald-800">内容完全一致</p>
			<p class="text-xs text-emerald-600 mt-0.5">
				原文 {originalBytes.toLocaleString()} 字节 → 解压后 {modifiedBytes.toLocaleString()} 字节，无任何差异
			</p>
		</div>
	</div>
{:else}
	<!-- Has diffs -->
	<div class="border border-border rounded-lg overflow-hidden">
		<!-- Stats header -->
		<div class="flex items-center gap-3 px-3 py-2 bg-muted/50 border-b border-border text-xs">
			<span class="font-medium text-foreground">差异对比</span>
			<div class="flex items-center gap-2 ml-auto">
				{#if diff.stats.added > 0}
					<span class="text-emerald-600 font-mono">+{diff.stats.added}</span>
				{/if}
				{#if diff.stats.removed > 0}
					<span class="text-red-600 font-mono">-{diff.stats.removed}</span>
				{/if}
				<span class="text-muted-foreground font-mono">~{diff.stats.equal}</span>
			</div>
		</div>

		<!-- Diff lines -->
		<div class="max-h-80 overflow-auto">
			<table class="w-full text-xs font-mono border-collapse">
				<tbody>
					{#each visibleLines as line, idx (idx)}
						{#if 'count' in line && line.type === 'separator'}
							<tr class="bg-blue-50/50">
								<td colspan="3" class="px-3 py-1 text-center text-blue-400 text-[11px] select-none">
									··· {line.count} 行相同 ···
								</td>
							</tr>
						{:else if line.type === 'equal'}
							<tr class="hover:bg-muted/30">
								<td class="w-8 px-1.5 py-0.5 text-right text-muted-foreground/50 select-none border-r border-border/50 tabular-nums">{line.lineNumber.old}</td>
								<td class="w-8 px-1.5 py-0.5 text-right text-muted-foreground/50 select-none border-r border-border/50 tabular-nums">{line.lineNumber.new}</td>
								<td class="px-2 py-0.5 whitespace-pre-wrap break-all"> {line.content}</td>
							</tr>
						{:else if line.type === 'remove'}
							<tr class="bg-red-50">
								<td class="w-8 px-1.5 py-0.5 text-right text-red-400 select-none border-r border-red-100 tabular-nums">{line.lineNumber.old}</td>
								<td class="w-8 px-1.5 py-0.5 text-right text-red-400 select-none border-r border-red-100 tabular-nums"></td>
								<td class="px-2 py-0.5 text-red-700 whitespace-pre-wrap break-all">
									<span class="select-none text-red-400">-</span>{#if line.charDiffs}{#each line.charDiffs as cd, ci (ci)}{#if cd.type === 'remove'}<span class="bg-red-200/70 rounded-sm">{cd.text}</span>{:else}{cd.text}{/if}{/each}{:else}{line.content}{/if}
								</td>
							</tr>
						{:else if line.type === 'add'}
							<tr class="bg-emerald-50">
								<td class="w-8 px-1.5 py-0.5 text-right text-emerald-400 select-none border-r border-emerald-100 tabular-nums"></td>
								<td class="w-8 px-1.5 py-0.5 text-right text-emerald-400 select-none border-r border-emerald-100 tabular-nums">{line.lineNumber.new}</td>
								<td class="px-2 py-0.5 text-emerald-700 whitespace-pre-wrap break-all">
									<span class="select-none text-emerald-400">+</span>{#if line.charDiffs}{#each line.charDiffs as cd, ci (ci)}{#if cd.type === 'add'}<span class="bg-emerald-200/70 rounded-sm">{cd.text}</span>{:else}{cd.text}{/if}{/each}{:else}{line.content}{/if}
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{/if}
