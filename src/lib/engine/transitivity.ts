// Directed graph for transitivity detection
// Uses DFS-based cycle detection

export class TransitivityGraph {
	private adjacency: Map<string, Set<string>> = new Map();

	addEdge(from: string, to: string): string[] | null {
		if (!this.adjacency.has(from)) {
			this.adjacency.set(from, new Set());
		}
		this.adjacency.get(from)!.add(to);

		// Check for cycle involving this new edge
		const cycle = this.detectCycleFrom(to, from);
		return cycle;
	}

	// DFS from 'start' trying to reach 'target' — if we can, there's a cycle
	private detectCycleFrom(start: string, target: string): string[] | null {
		const visited = new Set<string>();
		const path: string[] = [];

		const dfs = (node: string): boolean => {
			if (node === target) {
				path.push(node);
				return true;
			}
			if (visited.has(node)) return false;
			visited.add(node);
			path.push(node);

			const neighbors = this.adjacency.get(node);
			if (neighbors) {
				for (const neighbor of neighbors) {
					if (dfs(neighbor)) return true;
				}
			}

			path.pop();
			return false;
		};

		if (dfs(start)) {
			return path;
		}
		return null;
	}

	getAdjacency(): Map<string, Set<string>> {
		return new Map(this.adjacency);
	}

	reset() {
		this.adjacency = new Map();
	}
}
