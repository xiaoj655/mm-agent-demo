<script lang="ts">
	let {
		value = $bindable(''),
		maxSize = 8196,
		disabled = false
	}: {
		value: string;
		maxSize?: number;
		disabled?: boolean;
	} = $props();

	let byteSize = $derived(new TextEncoder().encode(value).length);
	let isOverLimit = $derived(byteSize > maxSize);

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		const file = e.dataTransfer?.files[0];
		if (file && file.type.startsWith('text/')) {
			const reader = new FileReader();
			reader.onload = () => {
				value = reader.result as string;
			};
			reader.readAsText(file);
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
	}
</script>

<div class="space-y-2">
	<div class="flex items-center justify-between">
		<h3 class="text-sm font-medium">输入文本</h3>
		<span class="text-xs {isOverLimit ? 'text-red-500' : 'text-muted-foreground'}">
			{byteSize} / {maxSize} bytes
		</span>
	</div>
	<textarea
		bind:value
		{disabled}
		ondrop={handleDrop}
		ondragover={handleDragOver}
		placeholder="输入要压缩的文本，或拖拽文本文件到此处..."
		class="w-full h-40 px-3 py-2 text-sm border border-input rounded-md bg-background resize-none
		       focus:outline-none focus:ring-1 focus:ring-ring
		       disabled:opacity-50 disabled:cursor-not-allowed"
	></textarea>
	{#if isOverLimit}
		<p class="text-xs text-red-500">文本超出大小限制，请缩短内容</p>
	{/if}
</div>
