// Text diff utility — Myers-like line-level diff with character-level refinement

export interface CharDiff {
	type: 'equal' | 'add' | 'remove';
	text: string;
}

export interface DiffLine {
	type: 'equal' | 'add' | 'remove';
	content: string;
	lineNumber: { old?: number; new?: number };
	charDiffs?: CharDiff[];
}

export interface DiffStats {
	equal: number;
	added: number;
	removed: number;
}

export interface DiffResult {
	lines: DiffLine[];
	stats: DiffStats;
	isIdentical: boolean;
}

/**
 * Compute line-level diff between two texts using Myers diff algorithm (simplified).
 * Also computes character-level diffs for changed line pairs.
 */
export function computeDiff(oldText: string, newText: string): DiffResult {
	if (oldText === newText) {
		const lines = oldText.split('\n');
		return {
			lines: lines.map((content, i) => ({
				type: 'equal' as const,
				content,
				lineNumber: { old: i + 1, new: i + 1 }
			})),
			stats: { equal: lines.length, added: 0, removed: 0 },
			isIdentical: true
		};
	}

	const oldLines = oldText.split('\n');
	const newLines = newText.split('\n');

	// Compute LCS-based diff
	const diffOps = myersDiff(oldLines, newLines);

	// Build DiffLine array with line numbers and char-level diffs
	const result: DiffLine[] = [];
	let oldIdx = 0;
	let newIdx = 0;

	for (const op of diffOps) {
		if (op.type === 'equal') {
			result.push({
				type: 'equal',
				content: oldLines[oldIdx],
				lineNumber: { old: oldIdx + 1, new: newIdx + 1 }
			});
			oldIdx++;
			newIdx++;
		} else if (op.type === 'remove') {
			result.push({
				type: 'remove',
				content: oldLines[oldIdx],
				lineNumber: { old: oldIdx + 1 }
			});
			oldIdx++;
		} else {
			result.push({
				type: 'add',
				content: newLines[newIdx],
				lineNumber: { new: newIdx + 1 }
			});
			newIdx++;
		}
	}

	// Compute char-level diffs for adjacent remove/add pairs
	computeCharDiffs(result);

	const stats: DiffStats = {
		equal: result.filter((l) => l.type === 'equal').length,
		added: result.filter((l) => l.type === 'add').length,
		removed: result.filter((l) => l.type === 'remove').length
	};

	return { lines: result, stats, isIdentical: false };
}

// --- Myers diff algorithm (simplified O(ND) implementation) ---

interface DiffOp {
	type: 'equal' | 'add' | 'remove';
}

function myersDiff(oldArr: string[], newArr: string[]): DiffOp[] {
	const N = oldArr.length;
	const M = newArr.length;
	const MAX = N + M;

	if (MAX === 0) return [];

	// Optimization for large inputs: fall back to LCS if too large
	if (MAX > 10000) {
		return lcsBasedDiff(oldArr, newArr);
	}

	// V array indexed from -MAX to MAX
	const V = new Map<number, number>();
	V.set(1, 0);

	const trace: Map<number, number>[] = [];

	for (let d = 0; d <= MAX; d++) {
		const newV = new Map(V);
		trace.push(new Map(V));

		for (let k = -d; k <= d; k += 2) {
			let x: number;
			if (k === -d || (k !== d && (V.get(k - 1) ?? 0) < (V.get(k + 1) ?? 0))) {
				x = V.get(k + 1) ?? 0; // move down
			} else {
				x = (V.get(k - 1) ?? 0) + 1; // move right
			}

			let y = x - k;

			// Follow diagonal (equal elements)
			while (x < N && y < M && oldArr[x] === newArr[y]) {
				x++;
				y++;
			}

			newV.set(k, x);
			V.set(k, x);

			if (x >= N && y >= M) {
				// Backtrack to build edit script
				return backtrack(trace, oldArr, newArr, d, newV);
			}
		}
	}

	// Fallback (shouldn't reach here)
	return lcsBasedDiff(oldArr, newArr);
}

function backtrack(
	trace: Map<number, number>[],
	oldArr: string[],
	newArr: string[],
	D: number,
	lastV: Map<number, number>
): DiffOp[] {
	const ops: DiffOp[] = [];
	let x = oldArr.length;
	let y = newArr.length;

	for (let d = D; d > 0; d--) {
		const k = x - y;
		const V = trace[d - 1] || new Map();

		let prevK: number;
		if (k === -d || (k !== d && (V.get(k - 1) ?? 0) < (V.get(k + 1) ?? 0))) {
			prevK = k + 1;
		} else {
			prevK = k - 1;
		}

		const prevX = V.get(prevK) ?? 0;
		const prevY = prevX - prevK;

		// Diagonal moves (equal)
		while (x > prevX + (prevK < k ? 1 : 0) && y > prevY + (prevK > k ? 1 : 0)) {
			x--;
			y--;
			ops.push({ type: 'equal' });
		}

		if (d > 0) {
			if (prevK < k) {
				// Move right = remove from old
				x--;
				ops.push({ type: 'remove' });
			} else {
				// Move down = add from new
				y--;
				ops.push({ type: 'add' });
			}
		}
	}

	// Remaining diagonal at d=0
	while (x > 0 && y > 0) {
		x--;
		y--;
		ops.push({ type: 'equal' });
	}

	return ops.reverse();
}

/**
 * Fallback LCS-based diff for very large inputs
 */
function lcsBasedDiff(oldArr: string[], newArr: string[]): DiffOp[] {
	// Simple greedy matching
	const ops: DiffOp[] = [];
	let i = 0;
	let j = 0;

	while (i < oldArr.length && j < newArr.length) {
		if (oldArr[i] === newArr[j]) {
			ops.push({ type: 'equal' });
			i++;
			j++;
		} else {
			// Look ahead to find match
			const matchInNew = newArr.indexOf(oldArr[i], j);
			const matchInOld = oldArr.indexOf(newArr[j], i);

			if (matchInNew !== -1 && (matchInOld === -1 || matchInNew - j <= matchInOld - i)) {
				// Add lines from new until we find match
				while (j < matchInNew) {
					ops.push({ type: 'add' });
					j++;
				}
			} else if (matchInOld !== -1) {
				// Remove lines from old until we find match
				while (i < matchInOld) {
					ops.push({ type: 'remove' });
					i++;
				}
			} else {
				ops.push({ type: 'remove' });
				ops.push({ type: 'add' });
				i++;
				j++;
			}
		}
	}

	while (i < oldArr.length) {
		ops.push({ type: 'remove' });
		i++;
	}
	while (j < newArr.length) {
		ops.push({ type: 'add' });
		j++;
	}

	return ops;
}

/**
 * Compute character-level diffs for adjacent remove/add pairs
 */
function computeCharDiffs(lines: DiffLine[]): void {
	for (let i = 0; i < lines.length - 1; i++) {
		if (lines[i].type === 'remove' && lines[i + 1].type === 'add') {
			const oldChars = lines[i].content;
			const newChars = lines[i + 1].content;
			const { oldDiffs, newDiffs } = charLevelDiff(oldChars, newChars);
			lines[i].charDiffs = oldDiffs;
			lines[i + 1].charDiffs = newDiffs;
			i++; // Skip the 'add' line since we've already processed it
		}
	}
}

function charLevelDiff(
	oldStr: string,
	newStr: string
): { oldDiffs: CharDiff[]; newDiffs: CharDiff[] } {
	// Find common prefix
	let prefixLen = 0;
	while (prefixLen < oldStr.length && prefixLen < newStr.length && oldStr[prefixLen] === newStr[prefixLen]) {
		prefixLen++;
	}

	// Find common suffix
	let suffixLen = 0;
	while (
		suffixLen < oldStr.length - prefixLen &&
		suffixLen < newStr.length - prefixLen &&
		oldStr[oldStr.length - 1 - suffixLen] === newStr[newStr.length - 1 - suffixLen]
	) {
		suffixLen++;
	}

	const prefix = oldStr.slice(0, prefixLen);
	const oldMiddle = oldStr.slice(prefixLen, oldStr.length - suffixLen);
	const newMiddle = newStr.slice(prefixLen, newStr.length - suffixLen);
	const suffix = oldStr.slice(oldStr.length - suffixLen);

	const oldDiffs: CharDiff[] = [];
	const newDiffs: CharDiff[] = [];

	if (prefix) {
		oldDiffs.push({ type: 'equal', text: prefix });
		newDiffs.push({ type: 'equal', text: prefix });
	}
	if (oldMiddle) {
		oldDiffs.push({ type: 'remove', text: oldMiddle });
	}
	if (newMiddle) {
		newDiffs.push({ type: 'add', text: newMiddle });
	}
	if (suffix) {
		oldDiffs.push({ type: 'equal', text: suffix });
		newDiffs.push({ type: 'equal', text: suffix });
	}

	return { oldDiffs, newDiffs };
}
