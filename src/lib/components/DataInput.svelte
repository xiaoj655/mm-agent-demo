<script lang="ts">
	import { sortItems } from '$lib/stores';

	let newItem = $state('');

	function addItem() {
		const trimmed = newItem.trim();
		if (trimmed && !$sortItems.includes(trimmed)) {
			sortItems.update(items => [...items, trimmed]);
			newItem = '';
		}
	}

	function removeItem(index: number) {
		sortItems.update(items => items.filter((_, i) => i !== index));
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			addItem();
		}
	}
</script>

<div class="space-y-2">
	<div class="flex items-center justify-between">
		<span class="text-sm font-medium">待排序数据</span>
		<span class="text-xs text-muted-foreground">{$sortItems.length} 项</span>
	</div>

	{#if $sortItems.length > 12}
		<div class="text-xs text-amber-600 bg-amber-50 p-2 rounded-md">
			⚠️ 建议不超过 12 项，当前 {$sortItems.length} 项可能耗时较长
		</div>
	{/if}

	<div class="text-xs text-muted-foreground">
		预估比较次数: ~{Math.ceil($sortItems.length * Math.log2(Math.max($sortItems.length, 1)))} 次
	</div>

	<div class="flex gap-2">
		<input
			type="text"
			bind:value={newItem}
			onkeydown={handleKeydown}
			placeholder="添加新条目..."
			class="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
		/>
		<button
			onclick={addItem}
			disabled={!newItem.trim()}
			class="px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
		>
			添加
		</button>
	</div>

	<div class="space-y-1 max-h-48 overflow-y-auto">
		{#each $sortItems as item, i}
			<div class="flex items-center justify-between py-1 px-2 rounded-md hover:bg-muted/50 group">
				<span class="text-sm">{item}</span>
				<button
					onclick={() => removeItem(i)}
					class="text-xs text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
				>
					✕
				</button>
			</div>
		{/each}
	</div>
</div>
