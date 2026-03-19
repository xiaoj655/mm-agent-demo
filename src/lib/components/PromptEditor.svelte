<script lang="ts">
	import { promptTemplate } from '$lib/stores';
</script>

<div class="space-y-2">
	<label for="prompt-editor" class="text-sm font-medium">Prompt 模板</label>
	<p class="text-xs text-muted-foreground">
		使用 <code class="bg-muted px-1 rounded">{'{A}'}</code> 和
		<code class="bg-muted px-1 rounded">{'{B}'}</code> 作为占位符
	</p>
	<textarea
		id="prompt-editor"
		bind:value={$promptTemplate}
		rows="3"
		class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
		placeholder="输入比较 prompt 模板..."
	></textarea>
</div>
