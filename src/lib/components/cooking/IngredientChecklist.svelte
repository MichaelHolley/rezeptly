<script lang="ts">
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { nonEmptyGroups, type IngredientGroup } from '#lib/shared/ingredients.js';

	type Props = {
		groups: IngredientGroup[];
		checked: Set<number>;
		onToggle: (id: number) => void;
	};
	const { groups, checked, onToggle }: Props = $props();

	const visibleGroups = $derived(nonEmptyGroups(groups));
</script>

{#if visibleGroups.length === 0}
	<p class="text-sm text-zinc-500">This recipe lists no ingredients.</p>
{:else}
	<div class="flex flex-col gap-6">
		{#each visibleGroups as group (group.id ?? 'ungrouped')}
			<section class="flex flex-col gap-1">
				{#if group.heading}
					<h3 class="mb-1 font-fraunces text-lg font-semibold tracking-tight">{group.heading}</h3>
				{/if}
				<ul class="flex flex-col">
					{#each group.items as ingredient (ingredient.id)}
						{@const isChecked = checked.has(ingredient.id)}
						<li>
							<label
								class="flex cursor-pointer items-start gap-3 rounded-md py-2.5 text-base leading-snug transition-colors {isChecked
									? 'text-zinc-400 line-through decoration-zinc-300'
									: 'text-zinc-800'}"
							>
								<Checkbox
									checked={isChecked}
									onCheckedChange={() => onToggle(ingredient.id)}
									class="mt-0.5 size-5"
								/>
								{ingredient.name}
							</label>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
{/if}
