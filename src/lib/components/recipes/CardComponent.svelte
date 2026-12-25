<script lang="ts">
	import ImagePlaceholderComponent from '#lib/components/common/ImagePlaceholderComponent.svelte';
	import DraftBadgeComponent from '#lib/components/recipes/DraftBadgeComponent.svelte';
	import TagsContainerComponent from '#lib/components/recipes/TagsContainerComponent.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import type { RecipeMetadata } from '#lib/server/types.js';
	import { COURSE_LABELS } from '#lib/shared/course.js';
	import { formatDuration } from '#lib/shared/duration.js';
	import { viewTransition } from '#lib/utils.js';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import UsersIcon from '@lucide/svelte/icons/users';
	import type { Component } from 'svelte';
	import { COURSE_ICONS } from './course-icons';

	interface Props {
		recipe: RecipeMetadata;
	}

	const { recipe }: Props = $props();

	let isImageBroken = $state(false);

	const handleImageError = () => {
		isImageBroken = true;
	};
</script>

{#snippet stat(
	Icon: Component<{ class?: string }>,
	iconClass: string,
	label: string,
	value: string | number | null
)}
	<div class="flex min-w-0 items-center gap-2 px-3 py-3.5">
		<Icon class="size-4 shrink-0 {iconClass}" />
		<div class="min-w-0">
			<dt class="text-[9px] leading-none font-medium tracking-wider text-zinc-400 uppercase">
				{label}
			</dt>
			<dd class="mt-1 text-xs leading-tight font-semibold">{value}</dd>
		</div>
	</div>
{/snippet}

<Card.Root class="group h-full gap-0 overflow-hidden bg-none px-0 py-0">
	<Card.Header class="p-0">
		<div class="relative h-48 overflow-hidden">
			<DraftBadgeComponent publishedAt={recipe.publishedAt} class="absolute top-2 left-2 z-10" />
			{#if recipe.imageUrl && !isImageBroken}
				<img
					src={recipe.imageUrl}
					alt={`Image for ${recipe.name}`}
					loading="lazy"
					class="h-full w-full object-cover object-center transition-all duration-300 group-hover:scale-102"
					onerror={handleImageError}
				/>
			{:else}
				<div class="flex h-full justify-center bg-neutral-50">
					<ImagePlaceholderComponent variant={recipe.imageUrl ? 'broken' : 'empty'} />
				</div>
			{/if}
		</div>
	</Card.Header>
	<Card.Content class="flex flex-1 flex-col py-4">
		<TagsContainerComponent
			tags={recipe.tags.map((t) => t.name)}
			class="-mx-1 mb-3"
			viewTransitionPrefix={`recipe-tag-${recipe.id}`}
		/>
		<Card.Title class="line-clamp-2 font-fraunces text-xl leading-tight" title={recipe.name}>
			<span {@attach viewTransition(`recipe-title-${recipe.id}`)}>{recipe.name}</span>
		</Card.Title>
		{#if recipe.description}
			<p class="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-500">
				{recipe.description}
			</p>
		{/if}
	</Card.Content>
	{#if recipe.durationMinutes != null || recipe.portions != null || recipe.course != null}
		<dl
			class={[
				'grid auto-cols-fr grid-flow-col divide-x border-t bg-white',
				recipe.durationMinutes != null &&
					recipe.portions != null &&
					recipe.course != null &&
					'grid-cols-[1fr_0.8fr_1.25fr]'
			]}
		>
			{#if recipe.durationMinutes != null}
				{@render stat(
					ClockIcon,
					'text-orange-600',
					'Ready in',
					formatDuration(recipe.durationMinutes)
				)}
			{/if}
			{#if recipe.portions != null}
				{@render stat(UsersIcon, 'text-zinc-500', 'Portions', recipe.portions)}
			{/if}
			{#if recipe.course != null}
				{@render stat(
					COURSE_ICONS[recipe.course],
					'text-zinc-500',
					'Course',
					COURSE_LABELS[recipe.course]
				)}
			{/if}
		</dl>
	{/if}
</Card.Root>
