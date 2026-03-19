// Merge Sort Engine with SLM as comparator
// Same-level merges run in parallel; comparisons within a merge run sequentially.

import type { ComparisonEvent, SortTreeNode } from '$lib/stores';

export type CompareFn = (a: string, b: string) => Promise<{ winner: string; rawResponse: string; duration: number }>;
export type OnComparisonFn = (event: ComparisonEvent) => void;
export type OnTreeUpdateFn = (root: SortTreeNode) => void;

let comparisonCounter = 0;

export function resetCounter() {
	comparisonCounter = 0;
}

interface MergeSortOptions {
	compare: CompareFn;
	onComparison: OnComparisonFn;
	onTreeUpdate: OnTreeUpdateFn;
}

export async function mergeSort(
	items: string[],
	options: MergeSortOptions
): Promise<string[]> {
	comparisonCounter = 0;
	const root = buildTree(items);
	options.onTreeUpdate(root);
	const result = await mergeSortRecursive(root, options);
	return result;
}

function buildTree(items: string[]): SortTreeNode {
	if (items.length <= 1) {
		return {
			id: generateId(),
			items: [...items],
			status: 'done',
			mergedResult: [...items]
		};
	}

	const mid = Math.floor(items.length / 2);
	const left = buildTree(items.slice(0, mid));
	const right = buildTree(items.slice(mid));

	return {
		id: generateId(),
		items: [...items],
		children: [left, right],
		status: 'pending'
	};
}

async function mergeSortRecursive(
	node: SortTreeNode,
	options: MergeSortOptions
): Promise<string[]> {
	if (!node.children || node.children.length === 0) {
		return node.items;
	}

	// Recursively sort children in parallel (same-level concurrency)
	node.children.forEach(c => { c.status = 'active'; });
	options.onTreeUpdate(getRoot(node, options));

	const sortedChildren = await Promise.all(
		node.children.map(child => mergeSortRecursive(child, options))
	);

	// Now merge the two sorted halves
	node.status = 'active';
	options.onTreeUpdate(getRoot(node, options));

	const merged = await merge(sortedChildren[0], sortedChildren[1], node.id, options);

	node.mergedResult = merged;
	node.status = 'done';
	options.onTreeUpdate(getRoot(node, options));

	return merged;
}

async function merge(
	left: string[],
	right: string[],
	nodeId: string,
	options: MergeSortOptions
): Promise<string[]> {
	const result: string[] = [];
	let i = 0;
	let j = 0;

	while (i < left.length && j < right.length) {
		const { winner, rawResponse, duration } = await options.compare(left[i], right[j]);
		comparisonCounter++;

		const event: ComparisonEvent = {
			id: comparisonCounter,
			itemA: left[i],
			itemB: right[j],
			winner,
			rawResponse,
			duration,
			timestamp: Date.now()
		};
		options.onComparison(event);

		if (winner === left[i]) {
			result.push(left[i]);
			i++;
		} else {
			result.push(right[j]);
			j++;
		}
	}

	while (i < left.length) result.push(left[i++]);
	while (j < right.length) result.push(right[j++]);

	return result;
}

let idCounter = 0;
function generateId(): string {
	return `node-${idCounter++}`;
}

// Helper to find root (we just store/return the root from the initial call)
let _rootRef: SortTreeNode | null = null;
function getRoot(node: SortTreeNode, options: MergeSortOptions): SortTreeNode {
	// The root is the one initially passed, which we track via onTreeUpdate
	return _rootRef || node;
}

export function setRootRef(root: SortTreeNode) {
	_rootRef = root;
	idCounter = 0;
}
