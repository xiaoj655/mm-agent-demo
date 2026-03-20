<script lang="ts">
	import { onMount } from 'svelte';
	import ModelPathConfig from '$lib/components/compress/ModelPathConfig.svelte';
	import TextInput from '$lib/components/compress/TextInput.svelte';
	import Base64Input from '$lib/components/compress/Base64Input.svelte';
	import TextPresets from '$lib/components/compress/TextPresets.svelte';
	import ProgressCard from '$lib/components/compress/ProgressCard.svelte';
	import StatsCard from '$lib/components/compress/StatsCard.svelte';
	import DataCompare from '$lib/components/compress/DataCompare.svelte';
	import HistoryTable from '$lib/components/compress/HistoryTable.svelte';
	import {
		compressStatus,
		compressError,
		compressProgress,
		compressConfig,
		llamaZipEnv,
		lastResult,
		roundtripResult,
		addHistoryEntry,
		resetCompressState,
		type CompressProgress
	} from '$lib/stores/compress';

	let inputText = $state('');
	let base64Input = $state('');
	let abortController: AbortController | null = null;
	let isVerifying = $state(false);

	let isOperating = $derived(
		$compressStatus === 'loading-model' ||
		$compressStatus === 'compressing' ||
		$compressStatus === 'decompressing'
	);

	let inputByteSize = $derived(new TextEncoder().encode(inputText).length);
	let canCompress = $derived(
		inputText.trim().length > 0 &&
		inputByteSize <= $compressConfig.maxInputSize &&
		!isOperating &&
		$llamaZipEnv.ready
	);
	let canDecompress = $derived(
		base64Input.trim().length > 0 &&
		!isOperating &&
		$llamaZipEnv.ready
	);

	onMount(() => {
		checkEnvironment();
	});

	async function checkEnvironment() {
		try {
			const res = await fetch('/api/llama-zip/status');
			const data = await res.json();
			llamaZipEnv.set({ ...data, checked: true });
		} catch {
			llamaZipEnv.set({
				ready: false,
				pythonAvailable: false,
				llamaZipInstalled: false,
				modelExists: false,
				modelPath: '',
				checked: true
			});
		}
	}

	async function handleSSE(url: string, body: Record<string, unknown>, mode: 'compress' | 'decompress') {
		resetCompressState();
		compressStatus.set('loading-model');

		abortController = new AbortController();

		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body),
				signal: abortController.signal
			});

			if (!res.ok) {
				const err = await res.json();
				throw new Error(err.error || '请求失败');
			}

			const reader = res.body!.getReader();
			const decoder = new TextDecoder();
			let buffer = '';

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split('\n');
				buffer = lines.pop() || '';

				let eventType = '';
				for (const line of lines) {
					if (line.startsWith('event: ')) {
						eventType = line.slice(7).trim();
					} else if (line.startsWith('data: ') && eventType) {
						const data = JSON.parse(line.slice(6));
						handleEvent(eventType, data, mode);
						eventType = '';
					}
				}
			}
		} catch (err) {
			if (err instanceof Error && err.name === 'AbortError') {
				compressStatus.set('idle');
				return;
			}
			compressStatus.set('error');
			compressError.set(err instanceof Error ? err.message : '未知错误');
		} finally {
			abortController = null;
		}
	}

	function handleEvent(event: string, data: Record<string, unknown>, mode: 'compress' | 'decompress') {
		switch (event) {
			case 'status': {
				const phase = data.phase as string;
				if (phase === 'loading-model') {
					compressStatus.set('loading-model');
				}
				break;
			}
			case 'progress': {
				compressStatus.set(mode === 'compress' ? 'compressing' : 'decompressing');
				compressProgress.set({
					percent: data.percent as number,
					currentTokens: data.current as number,
					totalTokens: data.total as number,
					speed: data.speed as string,
					eta: data.eta as string,
					phase: data.phase as string
				});
				break;
			}
			case 'result': {
				const output = data.output as string;
				const duration = data.duration as number;

				if (mode === 'compress') {
					const inputSize = new TextEncoder().encode(inputText).length;
					// Base64 output — calculate raw compressed bytes (base64 is ~4/3 of raw)
					const outputSize = Math.ceil(output.length * 3 / 4);
					const ratio = inputSize / outputSize;

					lastResult.set({
						type: 'compress',
						input: inputText,
						output,
						inputSize,
						outputSize,
						ratio,
						duration
					});

					addHistoryEntry({
						type: 'compress',
						inputText,
						inputSize,
						outputSize,
						ratio,
						duration,
						base64Result: output
					});

					// Auto-fill base64 input for easy decompression
					base64Input = output;
				} else {
					const inputSize = base64Input.length;
					const outputSize = new TextEncoder().encode(output).length;

					lastResult.set({
						type: 'decompress',
						input: base64Input,
						output,
						inputSize,
						outputSize,
						ratio: outputSize / inputSize,
						duration
					});

					addHistoryEntry({
						type: 'decompress',
						inputText: base64Input.slice(0, 50),
						inputSize,
						outputSize,
						ratio: outputSize / inputSize,
						duration,
						base64Result: base64Input,
						decompressedText: output
					});
				}

				compressStatus.set('done');
				break;
			}
			case 'error': {
				compressStatus.set('error');
				compressError.set(data.message as string);
				break;
			}
		}
	}

	function compress() {
		handleSSE('/api/llama-zip/compress', {
			text: inputText,
			modelPath: $compressConfig.modelPath
		}, 'compress');
	}

	function decompress() {
		handleSSE('/api/llama-zip/decompress', {
			compressed: base64Input.trim(),
			modelPath: $compressConfig.modelPath
		}, 'decompress');
	}

	function cancel() {
		abortController?.abort();
		resetCompressState();
	}

	// Roundtrip verification: after compress, auto-decompress and diff
	let canVerify = $derived(
		$lastResult?.type === 'compress' &&
		$compressStatus === 'done' &&
		!isVerifying
	);

	async function verifyRoundtrip() {
		if (!$lastResult || $lastResult.type !== 'compress') return;

		const originalText = $lastResult.input;
		const compressedBase64 = $lastResult.output;
		isVerifying = true;

		try {
			const res = await fetch('/api/llama-zip/decompress', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					compressed: compressedBase64,
					modelPath: $compressConfig.modelPath
				})
			});

			if (!res.ok) {
				const err = await res.json();
				throw new Error(err.error || '验证失败');
			}

			const reader = res.body!.getReader();
			const decoder = new TextDecoder();
			let buffer = '';
			let decompressedOutput = '';

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split('\n');
				buffer = lines.pop() || '';

				let eventType = '';
				for (const line of lines) {
					if (line.startsWith('event: ')) {
						eventType = line.slice(7).trim();
					} else if (line.startsWith('data: ') && eventType) {
						const data = JSON.parse(line.slice(6));
						if (eventType === 'progress') {
							// Update progress display during verification
							compressStatus.set('decompressing');
							compressProgress.set({
								percent: data.percent as number,
								currentTokens: data.current as number,
								totalTokens: data.total as number,
								speed: data.speed as string,
								eta: data.eta as string,
								phase: data.phase as string
							});
						} else if (eventType === 'result') {
							decompressedOutput = data.output as string;
						} else if (eventType === 'error') {
							throw new Error(data.message as string);
						}
						eventType = '';
					}
				}
			}

			roundtripResult.set({
				originalText,
				decompressedText: decompressedOutput,
				isIdentical: originalText === decompressedOutput
			});

			compressStatus.set('done');
		} catch (err) {
			compressError.set(err instanceof Error ? err.message : '验证失败');
		} finally {
			isVerifying = false;
		}
	}
</script>

<div class="h-full flex flex-col">
	<!-- Page sub-header -->
	<div class="border-b border-border px-6 py-2 flex items-center justify-between shrink-0">
		<p class="text-xs text-muted-foreground">用 LLM 作为算术编码概率模型的无损压缩</p>
		<div class="flex items-center gap-2">
			{#if $llamaZipEnv.checked}
				{#if $llamaZipEnv.ready}
					<span class="flex items-center gap-1 text-xs text-emerald-600">
						<span class="w-2 h-2 rounded-full bg-emerald-500"></span> llama-zip 就绪
					</span>
				{:else}
					<span class="flex items-center gap-1 text-xs text-red-600">
						<span class="w-2 h-2 rounded-full bg-red-500"></span> 环境未就绪
					</span>
				{/if}
			{:else}
				<span class="flex items-center gap-1 text-xs text-muted-foreground">
					<span class="w-2 h-2 rounded-full bg-gray-400 animate-pulse"></span> 检测中...
				</span>
			{/if}
		</div>
	</div>

	<!-- Environment warning banner -->
	{#if $llamaZipEnv.checked && !$llamaZipEnv.ready}
		<div class="bg-amber-50 border-b border-amber-200 px-6 py-3 shrink-0">
			<p class="text-sm text-amber-800 font-medium">环境配置不完整</p>
			<ul class="text-xs text-amber-700 mt-1 space-y-0.5">
				{#if !$llamaZipEnv.pythonAvailable}
					<li>✗ Python 虚拟环境未找到 ({$llamaZipEnv.modelPath || '/Users/kk/repo/llama-zip/.venv'})</li>
				{/if}
				{#if $llamaZipEnv.pythonAvailable && !$llamaZipEnv.llamaZipInstalled}
					<li>✗ llama-zip 未安装（请在 llama-zip 目录运行 <code class="bg-amber-100 px-1 rounded">pip install .</code>）</li>
				{/if}
				{#if !$llamaZipEnv.modelExists}
					<li>✗ 模型文件未找到（需要 GGUF 格式模型）</li>
				{/if}
			</ul>
		</div>
	{/if}

	<!-- Main content -->
	<div class="flex flex-1 overflow-hidden">
		<!-- Left panel: Controls -->
		<aside class="w-80 border-r border-border p-4 overflow-y-auto shrink-0 space-y-5">
			<ModelPathConfig />
			<TextPresets onselect={(text) => (inputText = text)} />
			<TextInput bind:value={inputText} maxSize={$compressConfig.maxInputSize} disabled={isOperating} />
			<Base64Input bind:value={base64Input} disabled={isOperating} />

			<!-- Action buttons -->
			<div class="space-y-2">
				{#if isOperating}
					<button
						onclick={cancel}
						class="w-full px-3 py-2 text-sm font-medium bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
					>
						取消操作
					</button>
				{:else}
					<button
						onclick={compress}
						disabled={!canCompress}
						class="w-full px-3 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md
						       hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
					>
						压缩文本
					</button>
					<button
						onclick={decompress}
						disabled={!canDecompress}
						class="w-full px-3 py-2 text-sm font-medium border border-border rounded-md
						       hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						解压数据
					</button>
					{#if canVerify}
						<button
							onclick={verifyRoundtrip}
							class="w-full px-3 py-2 text-sm font-medium border border-emerald-300 text-emerald-700 bg-emerald-50 rounded-md
							       hover:bg-emerald-100 transition-colors"
						>
							验证一致性
						</button>
					{/if}
					{#if isVerifying}
						<div class="flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
							<span class="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
							正在验证...
						</div>
					{/if}
				{/if}
			</div>

			<!-- Error display -->
			{#if $compressStatus === 'error' && $compressError}
				<div class="bg-red-50 border border-red-200 rounded-md p-3">
					<p class="text-xs text-red-700 font-medium">操作失败</p>
					<p class="text-xs text-red-600 mt-1">{$compressError}</p>
				</div>
			{/if}
		</aside>

		<!-- Right panel: Dashboard -->
		<main class="flex-1 p-4 overflow-y-auto space-y-4">
			<ProgressCard />
			<StatsCard />
			<DataCompare />
			<HistoryTable />
		</main>
	</div>
</div>
