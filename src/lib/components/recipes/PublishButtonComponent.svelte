<script lang="ts">
	import { setRecipePublished } from '#lib/api/recipes/recipes.remote.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { reportError } from '#lib/shared/toast.js';
	import { PermissionsStore } from '#lib/store/roles.svelte.js';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import SendIcon from '@lucide/svelte/icons/send';

	const { recipeId, publishedAt }: { recipeId: number; publishedAt: Date | null } = $props();

	const isDraft = $derived(publishedAt === null);

	const togglePublished = async () => {
		try {
			await setRecipePublished({ recipeId, published: isDraft });
		} catch (error) {
			reportError(error);
		}
	};
</script>

{#if PermissionsStore.canEdit}
	<Button
		variant={isDraft ? 'default' : 'outline'}
		class={isDraft
			? 'bg-draft text-draft-foreground hover:bg-draft/90'
			: 'border-draft/30 text-draft hover:bg-draft/10 hover:text-draft'}
		title={isDraft ? 'Publish this recipe' : 'Unpublish this recipe'}
		disabled={!!setRecipePublished.pending}
		onclick={togglePublished}
	>
		{#if !!setRecipePublished.pending}
			<Spinner class="size-4" />
		{:else if isDraft}
			<SendIcon />
		{:else}
			<EyeOffIcon />
		{/if}
		{isDraft ? 'Publish' : 'Unpublish'}
	</Button>
{/if}
