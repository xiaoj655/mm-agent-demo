<script lang="ts">
	import { modelParameters, resetModelParameters, MODEL_PARAMETER_DEFAULTS } from '$lib/stores';

	let expanded = $state(false);
</script>

<div class="space-y-2">
	<button
		onclick={() => expanded = !expanded}
		class="flex items-center justify-between w-full text-sm font-medium hover:text-foreground transition-colors"
	>
		<span>模型参数</span>
		<span class="text-xs text-muted-foreground transition-transform duration-200 {expanded ? 'rotate-180' : ''}">▼</span>
	</button>

	{#if expanded}
		<div class="space-y-4 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
			<!-- Temperature -->
			<div class="space-y-1">
				<div class="flex items-center justify-between">
					<label for="param-temperature" class="text-xs font-medium text-foreground">Temperature</label>
					<span class="text-xs font-mono text-muted-foreground">{$modelParameters.temperature.toFixed(1)}</span>
				</div>
				<input
					id="param-temperature"
					type="range"
					min="0"
					max="2"
					step="0.1"
					bind:value={$modelParameters.temperature}
					class="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
				/>
				<p class="text-[10px] leading-tight text-muted-foreground">
					控制输出的随机性。值越低，输出越确定和一致；值越高，输出越多样和随机。排序场景建议使用较低值(0.1-0.3)以获得一致结果。
				</p>
			</div>

			<!-- Top K -->
			<div class="space-y-1">
				<div class="flex items-center justify-between">
					<label for="param-topk" class="text-xs font-medium text-foreground">Top K</label>
					<span class="text-xs font-mono text-muted-foreground">{$modelParameters.topK}</span>
				</div>
				<input
					id="param-topk"
					type="number"
					min="1"
					max="100"
					step="1"
					bind:value={$modelParameters.topK}
					onchange={() => {
						if ($modelParameters.topK < 1) $modelParameters.topK = 1;
						if ($modelParameters.topK > 100) $modelParameters.topK = 100;
						$modelParameters.topK = Math.round($modelParameters.topK);
					}}
					class="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
				/>
				<p class="text-[10px] leading-tight text-muted-foreground">
					限制每次生成时考虑的候选词数量。值越小，输出越集中和可预测；值越大，输出越多样。
				</p>
			</div>

			<!-- Top P -->
			<div class="space-y-1">
				<div class="flex items-center justify-between">
					<label for="param-topp" class="text-xs font-medium text-foreground">Top P</label>
					<span class="text-xs font-mono text-muted-foreground">{$modelParameters.topP.toFixed(2)}</span>
				</div>
				<input
					id="param-topp"
					type="range"
					min="0"
					max="1"
					step="0.05"
					bind:value={$modelParameters.topP}
					class="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
				/>
				<p class="text-[10px] leading-tight text-muted-foreground">
					核采样阈值。控制累积概率的截断点。值越小，只考虑最可能的词；值为1.0时考虑所有词。与 Top K 配合使用。
				</p>
			</div>

			<!-- Seed -->
			<div class="space-y-1">
				<div class="flex items-center justify-between">
					<label for="param-seed" class="text-xs font-medium text-foreground">Seed</label>
					{#if $modelParameters.seed !== null}
						<button
							onclick={() => $modelParameters.seed = null}
							class="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
						>
							清除
						</button>
					{/if}
				</div>
				<input
					id="param-seed"
					type="number"
					min="0"
					step="1"
					value={$modelParameters.seed ?? ''}
					oninput={(e) => {
						const val = (e.target as HTMLInputElement).value;
						$modelParameters.seed = val === '' ? null : parseInt(val, 10);
					}}
					placeholder="留空为随机"
					class="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
				/>
				<p class="text-[10px] leading-tight text-muted-foreground">
					随机种子。设置相同的种子值可以让模型产生可重复的输出。留空则每次结果可能不同。注意：并非所有模型都支持此参数。
				</p>
			</div>

			<!-- Reset button -->
			<button
				onclick={resetModelParameters}
				class="w-full py-1.5 px-3 rounded-md text-xs border border-input bg-background hover:bg-muted transition-colors"
			>
				恢复默认
			</button>
		</div>
	{/if}
</div>
