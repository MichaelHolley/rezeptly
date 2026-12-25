<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import * as InputGroup from '../ui/input-group/';

	let { searchTerm = $bindable() }: { searchTerm: string } = $props();
</script>

<InputGroup.Root class="border-orange-500/50! bg-orange-500/3 ring-orange-500/20!">
	<InputGroup.Input
		bind:value={searchTerm}
		class="text-neutral-600 placeholder:text-orange-500/60 focus-visible:ring-orange-500/20"
		placeholder="Search..."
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
