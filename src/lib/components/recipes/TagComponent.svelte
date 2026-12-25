<script lang="ts">
	import { Badge, badgeVariants } from '#lib/components/ui/badge/index.js';
	import { cn, viewTransition } from '#lib/utils.js';
	import type { Snippet } from 'svelte';

	const {
		onSelect,
		label,
		children,
		viewTransitionName,
		class: className
	}: {
		onSelect?: () => void;
		label?: string;
		children: Snippet;
		viewTransitionName?: string;
		class?: string;
	} = $props();
</script>

{#if onSelect}
	<button
		type="button"
		class={cn(badgeVariants({ variant: 'secondary' }), 'hover:cursor-pointer', className)}
		aria-label={label}
		onclick={onSelect}
	>
		{@render children()}
	</button>
{:else}
	<Badge variant="secondary" class={className} {@attach viewTransition(viewTransitionName)}>
		{@render children()}
	</Badge>
{/if}
