<script lang="ts">
	import { goto } from '$app/navigation';
	import { importRecipeFromImage } from '#lib/api/recipes/recipes.remote.js';
	import FormError from '#lib/components/common/FormError.svelte';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import BreadcrumbComponent from '#lib/components/common/navigation/BreadcrumbComponent.svelte';
	import { toAppError } from '#lib/shared/error.js';
	import { PUBLIC_UPLOAD_ALLOWED_TYPES } from '$app/env/public';
	import SparklesIcon from '@lucide/svelte/icons/sparkles';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let fileInput = $state<HTMLInputElement | null>(null);
	let isDragOver = $state(false);
	let isImporting = $state(false);
	let errorMessage = $state<string | null>(null);

	const runImport = async (file: File | null | undefined) => {
		if (!file || isImporting) return;

		isImporting = true;
		errorMessage = null;

		try {
			const { slug } = await importRecipeFromImage(file);
			await goto(`/${slug}`);
		} catch (e) {
			const { code, message } = toAppError(e);
			errorMessage =
				code === 'UNHANDLED_ERROR'
					? 'Import failed. Please try again with a different image.'
					: message;
		} finally {
			isImporting = false;
			if (fileInput) fileInput.value = '';
		}
	};

	const handleDrop = (e: DragEvent) => {
		e.preventDefault();
		isDragOver = false;
		runImport(e.dataTransfer?.files?.[0]);
	};

	const handlePaste = (e: ClipboardEvent) => {
		if (!data.features.imageImport) return;
		const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'));
		if (!file) return;
		e.preventDefault();
		runImport(file);
	};
</script>

<svelte:window onpaste={handlePaste} />

<svelte:head>
	<title>rezeptly | Import</title>
</svelte:head>

<BreadcrumbComponent breadcrumbs={[{ name: 'Import Recipe', href: '/import' }]} />

<div class="mt-10 flex flex-col gap-4 md:max-w-[50%]">
	{#if !data.features.imageImport}
		<p class="text-sm text-zinc-500">Recipe import is not configured on this instance.</p>
	{:else}
		<p class="text-sm text-zinc-500">
			Upload a photo of a recipe. It is read once and discarded — the imported recipe is saved as a
			draft for you to review.
		</p>

		<input
			bind:this={fileInput}
			type="file"
			accept={PUBLIC_UPLOAD_ALLOWED_TYPES}
			oninput={(e) => runImport(e.currentTarget.files?.[0])}
			class="hidden"
		/>

		<button
			type="button"
			disabled={isImporting}
			onclick={() => fileInput?.click()}
			ondragover={(e) => {
				e.preventDefault();
				isDragOver = true;
			}}
			ondragleave={() => (isDragOver = false)}
			ondrop={handleDrop}
			class="flex w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed py-16 transition-colors disabled:cursor-default {isDragOver
				? 'border-ai/50 bg-ai/5'
				: 'border-ai/30 bg-transparent hover:cursor-pointer hover:bg-ai/5'}"
		>
			{#if isImporting}
				<Spinner class="h-8 w-8 text-ai" />
				<span class="text-sm text-zinc-500">Reading the recipe…</span>
			{:else}
				<span class="flex items-center gap-1.5 text-sm text-ai">
					<SparklesIcon class="size-4" />
					Import from image
				</span>
				<span class="text-xs text-zinc-400">Click, drag & drop, or paste</span>
			{/if}
		</button>

		<FormError message={errorMessage} />
	{/if}
</div>
