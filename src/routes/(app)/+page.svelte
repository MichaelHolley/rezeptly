<script lang="ts">
	import { getRecipesMetadata } from '#lib/api/recipes/recipes.remote.js';
	import ErrorComponent from '#lib/components/common/ErrorComponent.svelte';
	import RecipeListComponent from '#lib/components/recipes/RecipeListComponent.svelte';
</script>

<svelte:head>
	<title>rezeptly</title>
	<meta name="description" content="Your personal recipe manager" />
</svelte:head>

<svelte:boundary>
	{@const recipes = await getRecipesMetadata()}

	<RecipeListComponent {recipes} />

	{#snippet failed(error, retry)}
		<ErrorComponent {error} {retry} />
	{/snippet}
</svelte:boundary>
