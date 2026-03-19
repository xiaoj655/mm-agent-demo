<script lang="ts">
	import {
		selectedModel,
		sortItems,
		sortStatus,
		promptTemplate,
		comparisonHistory,
		activeComparisons,
		sortTreeRoot,
		sortedResult,
		transitivityGraph,
		detectedCycles,
		resetSortState,
		modelParameters,
		buildModelOptions
	} from '$lib/stores';
	import { mergeSort, setRootRef, resetCounter } from '$lib/engine/mergeSort';
	import { TransitivityGraph } from '$lib/engine/transitivity';
	import type { ComparisonEvent, SortTreeNode } from '$lib/stores';

	const canStart = $derived(
		$selectedModel !== '' && $sortItems.length >= 2 && $sortStatus !== 'sorting'
	);

	const graph = new TransitivityGraph();

	async function startSort() {
		resetSortState();
		graph.reset();
		resetCounter();
		sortStatus.set('sorting');

		const items = [...$sortItems];
		const model = $selectedModel;
		const template = $promptTemplate;
		const options = buildModelOptions($modelParameters);

		try {
			const result = await mergeSort(items, {
				compare: async (a: string, b: string) => {
					activeComparisons.update(ac => [...ac, { itemA: a, itemB: b, startTime: Date.now() }]);

					const res = await fetch('/api/ollama/compare', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ model, promptTemplate: template, itemA: a, itemB: b, options })
					});

					activeComparisons.update(ac =>
						ac.filter(c => !(c.itemA === a && c.itemB === b))
					);

					if (!res.ok) {
						const err = await res.json();
						throw new Error(err.error || 'Compare failed');
					}

					return await res.json();
				},
				onComparison: (event: ComparisonEvent) => {
					// Add to transitivity graph
					const loser = event.winner === event.itemA ? event.itemB : event.itemA;
					const cycle = graph.addEdge(event.winner, loser);

					if (cycle) {
						detectedCycles.update(c => [...c, cycle]);
						event.conflicting = true;
					}

					comparisonHistory.update(h => [...h, event]);
					transitivityGraph.set(graph.getAdjacency());
				},
				onTreeUpdate: (root: SortTreeNode) => {
					setRootRef(root);
					// Deep clone to trigger reactivity
					sortTreeRoot.set(JSON.parse(JSON.stringify(root)));
				}
			});

			sortedResult.set(result);
			sortStatus.set('done');
		} catch (err) {
			console.error('Sort failed:', err);
			sortStatus.set('idle');
		}
	}
</script>

<button
	onclick={startSort}
	disabled={!canStart}
	class="w-full py-2.5 px-4 rounded-md text-sm font-medium transition-colors
		{$sortStatus === 'sorting'
			? 'bg-amber-500 text-white cursor-wait'
			: canStart
				? 'bg-primary text-primary-foreground hover:bg-primary/90'
				: 'bg-muted text-muted-foreground cursor-not-allowed'}"
>
	{#if $sortStatus === 'sorting'}
		<span class="inline-flex items-center gap-2">
			<span class="animate-spin">⏳</span> 排序中...
		</span>
	{:else if $sortStatus === 'done'}
		重新排序
	{:else}
		开始排序
	{/if}
</button>

{#if !$selectedModel}
	<p class="text-xs text-muted-foreground mt-1">请先选择模型</p>
{:else if $sortItems.length < 2}
	<p class="text-xs text-muted-foreground mt-1">至少需要 2 个排序项</p>
{/if}
