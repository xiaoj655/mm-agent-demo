<script lang="ts">
	import { sortItems, promptTemplate, sortStatus } from '$lib/stores';

	interface SortPreset {
		name: string;
		icon: string;
		items: string[];
		promptTemplate: string;
	}

	const presets: SortPreset[] = [
		{
			name: '城市纬度',
			icon: '🌍',
			items: ['北京', '上海', '广州', '深圳', '成都', '杭州', '武汉', '西安'],
			promptTemplate: '比较 {A} 和 {B}，哪个更靠南？只回答其中一个名称，不要解释。'
		},
		{
			name: '历史人物时期',
			icon: '🕐',
			items: ['孔子', '屈原', '曹操', '李白', '苏轼', '朱熹', '王阳明', '鲁迅'],
			promptTemplate: '比较 {A} 和 {B}，谁生活的年代更早？只回答其中一个名称，不要解释。'
		},
		{
			name: '山峰海拔',
			icon: '🏔️',
			items: ['珠穆朗玛峰', '乞力马扎罗山', '泰山', '富士山', '黄山', '华山', '勃朗峰'],
			promptTemplate: '比较 {A} 和 {B}，哪个海拔更高？只回答其中一个名称，不要解释。'
		}
	];

	let activePreset = $state<string>('城市纬度');

	function selectPreset(preset: SortPreset) {
		if ($sortStatus === 'sorting') return;
		activePreset = preset.name;
		sortItems.set([...preset.items]);
		promptTemplate.set(preset.promptTemplate);
	}
</script>

<div class="space-y-2">
	<span class="text-sm font-medium">示例预设</span>
	<div class="grid grid-cols-3 gap-2">
		{#each presets as preset}
			<button
				onclick={() => selectPreset(preset)}
				disabled={$sortStatus === 'sorting'}
				class="flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs transition-colors
					{activePreset === preset.name
						? 'border-primary bg-primary/10 text-primary font-medium'
						: 'border-border bg-background text-foreground hover:bg-muted/50'}
					disabled:opacity-50 disabled:cursor-not-allowed"
			>
				<span class="text-base">{preset.icon}</span>
				<span class="leading-tight text-center">{preset.name}</span>
			</button>
		{/each}
	</div>
</div>
