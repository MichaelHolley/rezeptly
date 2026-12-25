<script lang="ts">
	import { cn } from '#lib/utils.js';
	import TagComponent from './TagComponent.svelte';

	const {
		tags,
		viewTransitionPrefix,
		class: className
	}: {
		tags: string[];
		viewTransitionPrefix: string;
		class?: string;
	} = $props();
</script>

<div class={cn('flex flex-row flex-wrap items-center gap-1', className)}>
	{#each tags as tag (tag)}
		<TagComponent viewTransitionName={`${viewTransitionPrefix}-${tag}`}>{tag}</TagComponent>
	{/each}
</div>
