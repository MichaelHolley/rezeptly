<script lang="ts">
	const { issues }: { issues: { message: string }[] | undefined } = $props();
</script>

{#each issues ?? [] as issue, i (i)}
	<p role="alert" class="text-sm text-destructive">{issue.message}</p>
{/each}
