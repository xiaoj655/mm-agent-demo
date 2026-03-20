<script lang="ts">
	let {
		value = $bindable(''),
		disabled = false
	}: {
		value: string;
		disabled?: boolean;
	} = $props();
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">Base64 压缩数据</h3>
	<textarea
		bind:value
		{disabled}
		placeholder="粘贴 Base64 编码的压缩数据以进行解压..."
		class="w-full h-24 px-3 py-2 text-xs font-mono border border-input rounded-md bg-background resize-none
		       focus:outline-none focus:ring-1 focus:ring-ring
		       disabled:opacity-50 disabled:cursor-not-allowed"
	></textarea>
</div>
