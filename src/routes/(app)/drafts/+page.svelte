<script lang="ts">
	import { getDraftRecipesMetadata } from '#lib/api/recipes/recipes.remote.js';
	import ErrorComponent from '#lib/components/common/ErrorComponent.svelte';
	import BreadcrumbComponent from '#lib/components/common/navigation/BreadcrumbComponent.svelte';
	import RecipeListComponent from '#lib/components/recipes/RecipeListComponent.svelte';
</script>

<svelte:head>
	<title>rezeptly | Drafts</title>
</svelte:head>

<BreadcrumbComponent breadcrumbs={[{ name: 'Drafts', href: '/drafts' }]} />

<svelte:boundary>
	{@const recipes = await getDraftRecipesMetadata()}

	<RecipeListComponent {recipes} />

	{#snippet failed(error, retry)}
		<ErrorComponent {error} {retry} />
	{/snippet}
</svelte:boundary>
