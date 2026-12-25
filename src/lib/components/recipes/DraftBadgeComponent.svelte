<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { cn } from '#lib/utils.js';

	const { publishedAt, class: className }: { publishedAt: Date | null; class?: string } = $props();
</script>

{#if publishedAt === null}
	<Badge class={cn('border-transparent bg-draft text-draft-foreground shadow-sm', className)}
		>Draft</Badge
	>
{/if}
