<script lang="ts">
	import { createRecipe } from '#lib/api/recipes/recipes.remote.js';
	import FieldIssues from '#lib/components/common/FieldIssues.svelte';
	import BreadcrumbComponent from '#lib/components/common/navigation/BreadcrumbComponent.svelte';
	import SingleSelectComponent from '#lib/components/common/SingleSelectComponent.svelte';
	import CategoryTagInputComponent from '#lib/components/recipes/CategoryTagInputComponent.svelte';
	import CoursePickerComponent from '#lib/components/recipes/CoursePickerComponent.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import type { RecipeCourse } from '#lib/shared/course.js';
	import { DURATION_BUCKETS, formatDuration } from '#lib/shared/duration.js';
	import { toAppError } from '#lib/shared/error.js';
	import { PUBLIC_UPLOAD_ALLOWED_TYPES } from '$app/env/public';
	import type { PageData } from './$types';
	import SparklesIcon from '@lucide/svelte/icons/sparkles';

	let { data }: { data: PageData } = $props();

	let errorMessage = $state<string | null>(null);
	let typeTags = $state<string[]>([]);
	let cuisineTags = $state<string[]>([]);
	let nutritionTags = $state<string[]>([]);
	let dietTags = $state<string[]>([]);
	let durationMinutes = $state<number | null>(null);
	let course = $state<RecipeCourse | null>(null);
	let importImageName = $state<string | null>(null);
	let importImageInput = $state<HTMLInputElement | null>(null);
	let isImportDragOver = $state(false);

	const handleImportDrop = (e: DragEvent) => {
		e.preventDefault();
		isImportDragOver = false;
		const file = e.dataTransfer?.files?.[0];
		if (!file || !importImageInput) return;
		const dt = new DataTransfer();
		dt.items.add(file);
		importImageInput.files = dt.files;
		importImageName = file.name;
	};

	const durationOptions = DURATION_BUCKETS.map((min) => ({
		value: min,
		label: formatDuration(min)!
	}));
</script>

<svelte:head>
	<title>rezeptly | New</title>
</svelte:head>

<BreadcrumbComponent breadcrumbs={[{ name: 'Create Recipe', href: '/create' }]} />

<form
	{...createRecipe.enhance(async ({ submit }) => {
		errorMessage = null;
		try {
			await submit();
		} catch (error) {
			errorMessage = toAppError(error).message;
		}
	})}
	enctype="multipart/form-data"
	class="flex flex-col gap-4"
>
	<div class="form-group">
		<Label for="name">Name</Label>
		<Input id="name" placeholder="Name" required {...createRecipe.fields.name.as('text')} />
		<FieldIssues issues={createRecipe.fields.name.issues()} />
	</div>
	<div class="form-group">
		<Label for="description">Description</Label>
		<Textarea
			id="description"
			placeholder="Short Recipe Description"
			required
			{...createRecipe.fields.description.as('text')}
		/>
		<FieldIssues issues={createRecipe.fields.description.issues()} />
	</div>
	<div class="flex flex-row flex-wrap gap-2">
		<SingleSelectComponent
			label="Duration"
			options={durationOptions}
			value={durationMinutes}
			onchange={(v) => (durationMinutes = v)}
		/>
	</div>
	{#if durationMinutes != null}
		<input {...createRecipe.fields.durationMinutes.as('number', durationMinutes)} class="hidden" />
	{/if}
	<CoursePickerComponent bind:value={course} />
	{#if course != null}
		<input {...createRecipe.fields.course.as('hidden', course)} />
	{/if}
	<CategoryTagInputComponent bind:typeTags bind:cuisineTags bind:nutritionTags bind:dietTags />
	{#each typeTags as tag, i (tag)}
		<input {...createRecipe.fields.tagType[i].as('hidden', tag)} />
	{/each}
	{#each cuisineTags as tag, i (tag)}
		<input {...createRecipe.fields.tagCuisine[i].as('hidden', tag)} />
	{/each}
	{#each nutritionTags as tag, i (tag)}
		<input {...createRecipe.fields.tagNutrition[i].as('hidden', tag)} />
	{/each}
	{#each dietTags as tag, i (tag)}
		<input {...createRecipe.fields.tagDiet[i].as('hidden', tag)} />
	{/each}
	{#if data.features.imageImport}
		<div class="form-group mt-6">
			<input
				bind:this={importImageInput}
				accept={PUBLIC_UPLOAD_ALLOWED_TYPES}
				{...createRecipe.fields.importImage.as('file')}
				oninput={(e) => {
					importImageName = e.currentTarget.files?.[0]?.name ?? null;
				}}
				class="hidden"
			/>
			<button
				type="button"
				onclick={() => importImageInput?.click()}
				ondragover={(e) => {
					e.preventDefault();
					isImportDragOver = true;
				}}
				ondragleave={() => {
					isImportDragOver = false;
				}}
				ondrop={handleImportDrop}
				class="flex w-full flex-col items-center justify-center gap-1 rounded-sm border-2 border-dashed py-6 transition-colors hover:cursor-pointer {isImportDragOver
					? 'border-ai/50 bg-ai/5'
					: 'border-ai/30 bg-transparent hover:bg-ai/5'}"
			>
				<span class="text-ai flex items-center gap-1.5 text-sm">
					<SparklesIcon class="size-4" />
					{importImageName ?? 'Import from image (optional)'}
				</span>
				<span class="text-xs text-zinc-400">Click or drag & drop</span>
			</button>
		</div>
	{/if}
	{#if errorMessage}
		<p role="alert" class="text-destructive text-sm">{errorMessage}</p>
	{/if}
	<div class="flex flex-row justify-end">
		<Button type="submit" disabled={!!createRecipe.pending}>+ Create</Button>
	</div>
</form>
