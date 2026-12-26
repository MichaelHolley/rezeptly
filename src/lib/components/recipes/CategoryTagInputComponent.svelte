<script lang="ts">
	import type { createRecipe } from '#lib/api/recipes/recipes.remote.js';
	import type { TagCategory } from '#lib/server/types.js';
	import { TAG_CATEGORY_CONFIG } from '#lib/shared/tags.js';
	import TagInputComponent from './TagInputComponent.svelte';

	const FIELD_NAMES = {
		type: 'tagType',
		cuisine: 'tagCuisine',
		nutrition: 'tagNutrition',
		diet: 'tagDiet'
	} as const satisfies Record<TagCategory, string>;

	const PLACEHOLDERS: Record<TagCategory, string> = {
		type: 'e.g. Cake, Dessert, Pasta, Salad, Sauce …',
		cuisine: 'e.g. Italian, French, Mexican, German …',
		diet: 'e.g. Vegan, Chicken …',
		nutrition: 'e.g. High protein, Low carb …'
	};

	let {
		tags = $bindable(),
		fields,
		suggestedTags,
		class: className
	}: {
		tags: Record<TagCategory, string[]>;
		fields: Pick<typeof createRecipe.fields, (typeof FIELD_NAMES)[TagCategory]>;
		suggestedTags?: Record<TagCategory, string[]> | null;
		class?: string;
	} = $props();
</script>

<div class="flex flex-col gap-4 {className}">
	{#each TAG_CATEGORY_CONFIG as { key, label } (key)}
		<TagInputComponent
			{label}
			placeholder={PLACEHOLDERS[key]}
			category={key}
			bind:tags={tags[key]}
			suggestedTags={suggestedTags?.[key]}
		/>
		{#each tags[key] as tag, i (tag)}
			<input {...fields[FIELD_NAMES[key]][i].as('hidden', tag)} />
		{/each}
	{/each}
</div>
