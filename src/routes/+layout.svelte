<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>SLM Sort Demo</title>
</svelte:head>

<div class="min-h-screen bg-background text-foreground">
	{@render children()}
</div>
