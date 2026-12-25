<script lang="ts">
	import { Label } from '#lib/components/ui/label/index.js';
	import type { TagCategory } from '#lib/server/types.js';
	import { AvailableTagsStore } from '#lib/store/available-tags.svelte.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import XIcon from '@lucide/svelte/icons/x';
	import { SvelteSet } from 'svelte/reactivity';
	import * as InputGroup from '../ui/input-group';
	import TagComponent from './TagComponent.svelte';

	let {
		tags = $bindable(),
		label = 'Tags',
		placeholder = 'Enter a tag-name and confirm with Enter-Key',
		category,
		inputId = 'tagsinput',
		suggestedTags = []
	}: {
		tags: string[];
		label?: string;
		placeholder?: string;
		category?: TagCategory;
		inputId?: string;
		suggestedTags?: string[];
	} = $props();

	const SUGGESTION_CAP = 3;

	let tagInputValue = $state('');
	const availableTags = $derived(AvailableTagsStore.tags);

	const normalizeTag = (value: string) => value.trim().toLowerCase();

	const aiSuggestedTags = $derived.by(() => {
		const selectedTags = new Set(tags.map((tag) => normalizeTag(tag)));

		const seen = new SvelteSet<string>();
		return suggestedTags.filter((tag) => {
			const normalized = normalizeTag(tag);
			if (selectedTags.has(normalized) || seen.has(normalized)) return false;
			seen.add(normalized);
			return true;
		});
	});

	const recommendedTags = $derived.by(() => {
		const input = normalizeTag(tagInputValue);
		const selectedTags = new Set(tags.map((tag) => normalizeTag(tag)));
		const suggested = new Set(aiSuggestedTags.map((tag) => normalizeTag(tag)));

		const seen = new SvelteSet<string>();
		return availableTags
			.filter((tag) => {
				const normalized = normalizeTag(tag.name);
				if (
					(!category || tag.category === category) &&
					!selectedTags.has(normalized) &&
					!suggested.has(normalized) &&
					(!input || normalized.includes(input)) &&
					!seen.has(normalized)
				) {
					seen.add(normalized);
					return true;
				}
				return false;
			})
			.slice(0, Math.max(0, SUGGESTION_CAP - aiSuggestedTags.length))
			.map((tag) => tag.name);
	});

	function addTag(tagValue: string) {
		const trimmedValue = tagValue.trim();

		if (!trimmedValue) {
			return;
		}

		if (tags.some((tag) => normalizeTag(tag) === normalizeTag(trimmedValue))) {
			tagInputValue = '';
			return;
		}

		tags = [...tags, trimmedValue];
		tagInputValue = '';
	}

	function handleInputKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			addTag(tagInputValue);
		}
	}

	function removeTag(tag: string) {
		tags = tags.filter((t) => t !== tag);
	}
</script>

<div class="form-group">
	<Label for={inputId}>{label}</Label>

	<InputGroup.Root class="h-fit!">
		<InputGroup.Input
			id={inputId}
			type="text"
			{placeholder}
			bind:value={tagInputValue}
			onkeydown={handleInputKeydown}
		/>
		{#if tags.length > 0}
			<InputGroup.Addon align="inline-start">
				<div class="flex flex-row flex-wrap gap-2">
					{#each tags as tag (tag)}
						<TagComponent label={`Remove ${tag}`} onSelect={() => removeTag(tag)}>
							{tag}
							<XIcon />
						</TagComponent>
					{/each}
				</div>
			</InputGroup.Addon>
		{/if}
	</InputGroup.Root>
	<div class="flex flex-row flex-wrap gap-2">
		<p class="text-neutral-500"><small>Suggestions:</small></p>
		{#each aiSuggestedTags as tag (tag)}
			<TagComponent
				class="outline-2 outline-ai/50"
				label={`Add ${tag}`}
				onSelect={() => addTag(tag)}
			>
				{tag}
				<PlusIcon class="text-ai" />
			</TagComponent>
		{/each}
		{#each recommendedTags as tag (tag)}
			<TagComponent label={`Add ${tag}`} onSelect={() => addTag(tag)}>
				{tag}
				<PlusIcon class="text-orange-500" />
			</TagComponent>
		{/each}
	</div>
</div>
