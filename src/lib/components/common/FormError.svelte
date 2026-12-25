<script lang="ts">
	import { cn } from '#lib/utils.js';

	const { message, class: className }: { message: string | null | undefined; class?: string } =
		$props();
</script>

{#if message}
	<p role="alert" class={cn('text-sm text-destructive', className)}>{message}</p>
{/if}
