<script lang="ts">
	import { compressConfig } from '$lib/stores/compress';

	let editing = $state(false);
	let editValue = $state('');

	function startEdit() {
		editValue = $compressConfig.modelPath;
		editing = true;
	}

	function saveEdit() {
		compressConfig.update((c) => ({ ...c, modelPath: editValue.trim() }));
		editing = false;
	}

	function cancelEdit() {
		editing = false;
	}
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">模型路径</h3>
	{#if editing}
		<div class="space-y-2">
			<input
				type="text"
				bind:value={editValue}
				class="w-full px-2 py-1.5 text-xs font-mono border border-input rounded-md bg-background"
				onkeydown={(e) => e.key === 'Enter' && saveEdit()}
			/>
			<div class="flex gap-2">
				<button
					onclick={saveEdit}
					class="px-2 py-1 text-xs bg-primary text-primary-foreground rounded-md hover:opacity-90"
				>
					保存
				</button>
				<button
					onclick={cancelEdit}
					class="px-2 py-1 text-xs border border-border rounded-md hover:bg-muted"
				>
					取消
				</button>
			</div>
		</div>
	{:else}
		<div
			class="flex items-center gap-2 px-2 py-1.5 bg-muted rounded-md cursor-pointer hover:bg-muted/80"
			role="button"
			tabindex="0"
			onclick={startEdit}
			onkeydown={(e) => e.key === 'Enter' && startEdit()}
		>
			<span class="text-xs font-mono truncate flex-1">{$compressConfig.modelPath.split('/').pop()}</span>
			<span class="text-xs text-muted-foreground shrink-0">编辑</span>
		</div>
	{/if}
</div>
