<script lang="ts">
	import ModelSelector from '$lib/components/ModelSelector.svelte';
	import ModelParametersPanel from '$lib/components/ModelParametersPanel.svelte';
	import PromptEditor from '$lib/components/PromptEditor.svelte';
	import SortPresets from '$lib/components/SortPresets.svelte';
	import DataInput from '$lib/components/DataInput.svelte';
	import StartButton from '$lib/components/StartButton.svelte';
	import SortTree from '$lib/components/SortTree.svelte';
	import CurrentComparison from '$lib/components/CurrentComparison.svelte';
	import ComparisonHistory from '$lib/components/ComparisonHistory.svelte';
	import StatsPanel from '$lib/components/StatsPanel.svelte';
	import TransitivityPanel from '$lib/components/TransitivityPanel.svelte';
	import { sortStatus, sortedResult, ollamaConnected } from '$lib/stores';
</script>

<div class="h-screen flex flex-col">
	<!-- Header -->
	<header class="border-b border-border px-6 py-3 flex items-center justify-between shrink-0">
		<div>
			<h1 class="text-lg font-bold">SLM Sort Demo</h1>
			<p class="text-xs text-muted-foreground">用小语言模型作为排序比较函数</p>
		</div>
		<div class="flex items-center gap-2">
			{#if $ollamaConnected === true}
				<span class="flex items-center gap-1 text-xs text-emerald-600">
					<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Ollama 已连接
				</span>
			{:else if $ollamaConnected === false}
				<span class="flex items-center gap-1 text-xs text-red-600">
					<span class="w-2 h-2 rounded-full bg-red-500"></span> Ollama 未连接
				</span>
			{:else}
				<span class="flex items-center gap-1 text-xs text-muted-foreground">
					<span class="w-2 h-2 rounded-full bg-gray-400 animate-pulse"></span> 检测中...
				</span>
			{/if}
		</div>
	</header>

	<!-- Main content -->
	<div class="flex flex-1 overflow-hidden">
		<!-- Left panel: Controls -->
		<aside class="w-80 border-r border-border p-4 overflow-y-auto shrink-0 space-y-6">
			<ModelSelector />
			<ModelParametersPanel />
			<SortPresets />
			<PromptEditor />
			<DataInput />
			<StartButton />

			{#if $sortStatus === 'done' && $sortedResult.length > 0}
				<div class="space-y-2">
					<h3 class="text-sm font-medium">排序结果</h3>
					<div class="bg-emerald-50 border border-emerald-200 rounded-md p-3">
						{#each $sortedResult as item, i}
							<div class="text-sm py-0.5">
								<span class="text-muted-foreground font-mono">{i + 1}.</span> {item}
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</aside>

		<!-- Right panel: Visualization -->
		<main class="flex-1 flex flex-col overflow-hidden">
			<!-- Sort tree visualization -->
			<div class="flex-1 p-4 overflow-auto border-b border-border">
				<SortTree />
			</div>

			<!-- Bottom panels -->
			<div class="h-72 shrink-0 flex border-t border-border overflow-hidden">
				<!-- Current comparison & Stats -->
				<div class="w-1/3 border-r border-border p-3 overflow-y-auto space-y-4">
					<CurrentComparison />
					<StatsPanel />
				</div>

				<!-- Comparison history -->
				<div class="w-1/3 border-r border-border p-3 overflow-y-auto">
					<ComparisonHistory />
				</div>

				<!-- Transitivity detection -->
				<div class="w-1/3 p-3 overflow-y-auto">
					<TransitivityPanel />
				</div>
			</div>
		</main>
	</div>
</div>
