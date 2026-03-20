<script lang="ts">
	const presets = [
		{
			label: 'Lorem Ipsum',
			text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
		},
		{
			label: '唐诗',
			text: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。'
		},
		{
			label: 'Python 代码',
			text: `def fibonacci(n):\n    if n <= 1:\n        return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b`
		},
		{
			label: '重复文本',
			text: 'the quick brown fox jumps over the lazy dog. '.repeat(5).trim()
		}
	];

	let { onselect }: { onselect: (text: string) => void } = $props();
</script>

<div class="space-y-2">
	<h3 class="text-sm font-medium">示例文本</h3>
	<div class="flex flex-wrap gap-1.5">
		{#each presets as preset}
			<button
				onclick={() => onselect(preset.text)}
				class="px-2 py-1 text-xs border border-border rounded-md hover:bg-muted transition-colors"
			>
				{preset.label}
			</button>
		{/each}
	</div>
</div>
