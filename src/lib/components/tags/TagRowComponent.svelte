<script lang="ts">
	import { updateTag } from '#lib/api/tags/tags.remote.js';
	import FieldIssues from '#lib/components/common/FieldIssues.svelte';
	import FormError from '#lib/components/common/FormError.svelte';
	import SingleSelectComponent from '#lib/components/common/SingleSelectComponent.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import type { TagWithUsage } from '#lib/server/services/tag.service.js';
	import type { TagCategory } from '#lib/server/types.js';
	import { toAppError } from '#lib/shared/error.js';
	import { TAG_CATEGORY_SELECT_OPTIONS } from '#lib/shared/tags.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import XIcon from '@lucide/svelte/icons/x';
	import { untrack } from 'svelte';
	import DeleteTagConfirmationModal from './DeleteTagConfirmationModal.svelte';

	const { tag, tags }: { tag: TagWithUsage; tags: TagWithUsage[] } = $props();

	const editForm = $derived(updateTag.for(tag.id));

	let editing = $state(false);
	let category = $state<TagCategory>(untrack(() => tag.category));
	let errorMessage = $state<string | null>(null);

	const stopEditing = () => {
		editForm.element?.reset();
		editing = false;
		category = tag.category;
		errorMessage = null;
	};
</script>

<li class="border-b border-zinc-100 py-2 last:border-b-0">
	{#if editing}
		<form
			{...editForm.enhance(async ({ submit }) => {
				errorMessage = null;
				try {
					if (await submit()) {
						editing = false;
					}
				} catch (error) {
					errorMessage = toAppError(error).message;
				}
			})}
			class="flex flex-row flex-wrap items-center gap-2"
		>
			<input {...editForm.fields.tagId.as('hidden', tag.id)} />
			<input {...editForm.fields.category.as('hidden', category)} />
			<div class="form-group w-auto flex-1">
				<Input {...editForm.fields.name.as('text', tag.name)} required aria-label="Tag name" />
				<FieldIssues issues={editForm.fields.name.issues()} />
			</div>
			<SingleSelectComponent
				label="Category"
				options={TAG_CATEGORY_SELECT_OPTIONS}
				value={category}
				onchange={(v) => (category = v ?? category)}
				clearable={false}
				hideLabel
			/>
			<Button type="submit" size="icon" title="Save" disabled={!!editForm.pending}>
				<CheckIcon />
			</Button>
			<Button
				variant="secondary"
				size="icon"
				title="Cancel"
				onclick={stopEditing}
				disabled={!!editForm.pending}
			>
				<XIcon />
			</Button>
			<FormError message={errorMessage} class="w-full" />
		</form>
	{:else}
		<div class="flex flex-row items-center gap-2">
			<span class="flex-1 text-sm">{tag.name}</span>
			<span class="text-xs text-zinc-500">
				{tag.recipeCount}
				{tag.recipeCount === 1 ? 'recipe' : 'recipes'}
			</span>
			<Button variant="ghost" size="icon" title="Edit {tag.name}" onclick={() => (editing = true)}>
				<PencilIcon />
			</Button>
			<DeleteTagConfirmationModal
				tagId={tag.id}
				tagName={tag.name}
				recipeCount={tag.recipeCount}
				{tags}
			/>
		</div>
	{/if}
</li>
