<script lang="ts">
	import { selectedModel, availableModels, ollamaConnected } from '$lib/stores';

	let loading = $state(false);
	let error = $state('');

	async function fetchModels() {
		loading = true;
		error = '';
		try {
			const res = await fetch('/api/ollama/models');
			const data = await res.json();
			if (res.ok) {
				availableModels.set(data.models);
				ollamaConnected.set(true);
				if (data.models.length > 0 && !$selectedModel) {
					selectedModel.set(data.models[0]);
				}
			} else {
				error = data.error || '无法连接 Ollama';
				ollamaConnected.set(false);
			}
		} catch {
			error = '无法连接 Ollama 服务';
			ollamaConnected.set(false);
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		fetchModels();
	});
</script>

<div class="space-y-2">
	<div class="flex items-center justify-between">
		<label for="model-select" class="text-sm font-medium">模型选择</label>
		<button
			onclick={fetchModels}
			class="text-xs text-muted-foreground hover:text-foreground transition-colors"
			disabled={loading}
		>
			{loading ? '加载中...' : '刷新'}
		</button>
	</div>

	{#if error}
		<div class="text-xs text-destructive bg-destructive/10 p-2 rounded-md">
			⚠️ {error}
		</div>
	{/if}

	<select
		id="model-select"
		bind:value={$selectedModel}
		class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
		disabled={loading || $availableModels.length === 0}
	>
		{#if $availableModels.length === 0}
			<option value="">
				{loading ? '加载模型列表...' : '无可用模型'}
			</option>
		{:else}
			{#each $availableModels as model}
				<option value={model}>{model}</option>
			{/each}
		{/if}
	</select>
</div>
