<script lang="ts">
	import { nonEmptyGroups, type IngredientGroup } from '#lib/shared/ingredients.js';

	const { groups, class: className }: { groups: IngredientGroup[]; class?: string } = $props();

	const visibleGroups = $derived(nonEmptyGroups(groups));
</script>

<div class={[className, 'flex max-w-sm flex-col gap-4']}>
	{#each visibleGroups as group (group.id ?? 'ungrouped')}
		<section class="flex flex-col gap-2">
			{#if group.heading}<h4 class="font-semibold">{group.heading}</h4>{/if}
			<ul class="flex flex-col gap-2">
				{#each group.items as ingredient (ingredient.id)}
					<li class="text-sm leading-snug text-wrap text-zinc-700">{ingredient.name}</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
