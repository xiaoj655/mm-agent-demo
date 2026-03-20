<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';

	let { children } = $props();

	const navItems = [
		{ href: '/', label: 'SLM 排序' },
		{ href: '/compress', label: 'LLM 压缩' },
		{ href: '/monitor', label: 'AI 监控' }
	];
</script>

<svelte:head>
	<title>SLM Demo Platform</title>
</svelte:head>

<div class="min-h-screen bg-background text-foreground flex flex-col">
	<!-- Shared header with navigation -->
	<header class="border-b border-border px-6 py-2 flex items-center justify-between shrink-0">
		<div class="flex items-center gap-6">
			<h1 class="text-lg font-bold">SLM Demo</h1>
			<nav class="flex gap-1">
				{#each navItems as item}
					<a
						href={item.href}
						class="px-3 py-1.5 rounded-md text-sm font-medium transition-colors {page.url.pathname === item.href
							? 'bg-primary text-primary-foreground'
							: 'text-muted-foreground hover:text-foreground hover:bg-muted'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>
		</div>
	</header>

	<!-- Page content -->
	<div class="flex-1 overflow-hidden">
		{@render children()}
	</div>
</div>
