<script lang="ts">
	import { PRESET_SCENARIOS, type MonitorScenario } from '$lib/engine/monitor-scenarios';
	import { currentScenario, customPrompt } from '$lib/stores/monitor';

	let { disabled = false }: { disabled?: boolean } = $props();

	const allScenarios: MonitorScenario[] = [
		...PRESET_SCENARIOS,
		{
			id: 'custom',
			name: '自定义',
			icon: '✏️',
			prompt: '',
			description: '输入自定义 Prompt'
		}
	];

	function select(scenario: MonitorScenario) {
		if (disabled) return;
		$currentScenario = scenario;
	}
</script>

<div class="space-y-2">
	<h3 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">监控场景</h3>
	<div class="grid grid-cols-2 gap-1.5">
		{#each allScenarios as scenario}
			<button
				class="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-xs transition-colors border {$currentScenario.id === scenario.id
					? 'border-primary bg-primary/5 text-foreground'
					: 'border-transparent hover:bg-muted text-muted-foreground'}"
				onclick={() => select(scenario)}
				{disabled}
			>
				<span class="text-sm shrink-0">{scenario.icon}</span>
				<div class="min-w-0">
					<div class="font-medium truncate">{scenario.name}</div>
				</div>
			</button>
		{/each}
	</div>

	{#if $currentScenario.id === 'custom'}
		<textarea
			class="w-full px-2 py-1.5 text-xs rounded-md border border-border bg-background resize-none focus:outline-none focus:ring-1 focus:ring-ring"
			rows="3"
			placeholder="输入你的自定义 Prompt..."
			bind:value={$customPrompt}
			{disabled}
		></textarea>
	{:else}
		<p class="text-[11px] text-muted-foreground px-1">{$currentScenario.description}</p>
	{/if}
</div>
