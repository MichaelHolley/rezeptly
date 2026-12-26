<script lang="ts">
	import { createTag } from '#lib/api/tags/tags.remote.js';
	import FieldIssues from '#lib/components/common/FieldIssues.svelte';
	import FormError from '#lib/components/common/FormError.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import type { TagCategory } from '#lib/server/types.js';
	import { toAppError } from '#lib/shared/error.js';
	import PlusIcon from '@lucide/svelte/icons/plus';

	const { category }: { category: TagCategory } = $props();

	const form = $derived(createTag.for(category));

	let errorMessage = $state<string | null>(null);
</script>

<form
	{...form.enhance(async ({ submit, element }) => {
		errorMessage = null;
		try {
			if (await submit()) {
				element.reset();
			}
		} catch (error) {
			errorMessage = toAppError(error).message;
		}
	})}
	class="flex flex-row flex-wrap items-start gap-2"
>
	<div class="form-group flex-1">
		<Input
			placeholder="e.g. Pasta"
			required
			aria-label="Tag name"
			{...form.fields.name.as('text')}
		/>
		<FieldIssues issues={form.fields.name.issues()} />
	</div>
	<input {...form.fields.category.as('hidden', category)} />
	<Button type="submit" size="icon" title="Add tag" disabled={!!form.pending}>
		<PlusIcon />
	</Button>
	<FormError message={errorMessage} class="w-full" />
</form>
