<script lang="ts">
	import { sortTreeRoot, sortStatus } from '$lib/stores';
	import type { SortTreeNode } from '$lib/stores';
	import * as d3Hierarchy from 'd3-hierarchy';
	import * as d3Selection from 'd3-selection';
	import * as d3Transition from 'd3-transition';

	// Ensure d3-transition is registered
	d3Transition;

	let svgEl = $state<SVGSVGElement>(undefined!);
	let containerEl = $state<HTMLDivElement>(undefined!);

	function getStatusColor(status: string): string {
		switch (status) {
			case 'active': return '#f59e0b';
			case 'done': return '#10b981';
			default: return '#94a3b8';
		}
	}

	function getStatusBg(status: string): string {
		switch (status) {
			case 'active': return '#fef3c7';
			case 'done': return '#d1fae5';
			default: return '#f1f5f9';
		}
	}

	function renderTree(root: SortTreeNode) {
		if (!svgEl || !containerEl) return;

		const width = containerEl.clientWidth || 600;
		const hierarchy = d3Hierarchy.hierarchy(root, d => d.children);
		const treeHeight = (hierarchy.height + 1) * 80;
		const svgHeight = Math.max(treeHeight + 60, 200);

		const svg = d3Selection.select(svgEl);
		svg.attr('width', width).attr('height', svgHeight);

		const treeLayout = d3Hierarchy.tree<SortTreeNode>().size([width - 80, treeHeight]);
		const treeData = treeLayout(hierarchy);

		const g = svg.selectAll<SVGGElement, null>('g.tree-root').data([null]);
		const gEnter = g.enter().append('g').attr('class', 'tree-root');
		const gMerged = gEnter.merge(g).attr('transform', 'translate(40, 30)');

		// Links
		const links = gMerged.selectAll<SVGPathElement, d3Hierarchy.HierarchyPointLink<SortTreeNode>>('path.link')
			.data(treeData.links(), d => `${d.source.data.id}-${d.target.data.id}`);

		links.enter()
			.append('path')
			.attr('class', 'link')
			.attr('fill', 'none')
			.attr('stroke', '#cbd5e1')
			.attr('stroke-width', 1.5)
			.merge(links)
			.attr('d', d =>
				`M${d.source.x},${d.source.y} C${d.source.x},${(d.source.y + d.target.y) / 2} ${d.target.x},${(d.source.y + d.target.y) / 2} ${d.target.x},${d.target.y}`
			);

		links.exit().remove();

		// Nodes
		const nodes = gMerged.selectAll<SVGGElement, d3Hierarchy.HierarchyPointNode<SortTreeNode>>('g.node')
			.data(treeData.descendants(), d => d.data.id);

		const nodesEnter = nodes.enter()
			.append('g')
			.attr('class', 'node');

		nodesEnter.append('rect').attr('rx', 4).attr('ry', 4);
		nodesEnter.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('font-size', '10');

		const nodesMerged = nodesEnter.merge(nodes)
			.attr('transform', d => `translate(${d.x},${d.y})`);

		nodesMerged.select('rect')
			.attr('width', d => Math.max(d.data.items.length * 28, 40))
			.attr('height', 24)
			.attr('x', d => -Math.max(d.data.items.length * 28, 40) / 2)
			.attr('y', -12)
			.attr('fill', d => getStatusBg(d.data.status))
			.attr('stroke', d => getStatusColor(d.data.status))
			.attr('stroke-width', d => d.data.status === 'active' ? 2 : 1);

		nodesMerged.select('text')
			.text(d => {
				const items = d.data.mergedResult || d.data.items;
				return items.length > 4 ? items.slice(0, 3).join(', ') + '...' : items.join(', ');
			})
			.attr('fill', d => d.data.status === 'active' ? '#92400e' : '#334155');

		nodes.exit().remove();
	}

	$effect(() => {
		const root = $sortTreeRoot;
		if (root) {
			// Use tick to ensure DOM is ready
			requestAnimationFrame(() => renderTree(root));
		}
	});
</script>

<div bind:this={containerEl} class="w-full overflow-x-auto">
	{#if $sortStatus === 'idle' && !$sortTreeRoot}
		<div class="flex items-center justify-center h-48 text-muted-foreground text-sm">
			配置参数后点击"开始排序"查看可视化
		</div>
	{:else}
		<svg bind:this={svgEl} class="w-full"></svg>
	{/if}
</div>
