<script lang="ts">
	import { cn } from '#lib/utils.js';
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import * as InputGroup from '../ui/input-group/';

	let {
		searchTerm = $bindable(),
		placeholder = 'Search...',
		class: className
	}: { searchTerm: string; placeholder?: string; class?: string } = $props();
</script>

<InputGroup.Root class={cn('border-orange-500/50! bg-orange-500/3 ring-orange-500/20!', className)}>
	<InputGroup.Input
		bind:value={searchTerm}
		class={cn(
			'text-neutral-600 placeholder:text-orange-500/60 focus-visible:ring-orange-500/20',
			className
		)}
		{placeholder}
	/>
	<InputGroup.Addon>
		<SearchIcon class="stroke-orange-500/60" />
	</InputGroup.Addon>
	<InputGroup.Addon align="inline-end">
		{#if searchTerm}
			<button onclick={() => (searchTerm = '')} aria-label="Clear search">
				<XIcon class="size-4 stroke-orange-500/60" />
			</button>
		{/if}
	</InputGroup.Addon>
</InputGroup.Root>
